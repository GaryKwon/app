import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:4197";
Object.assign(process.env, {
  APP_ORIGIN: origin,
  DATA_DIR: "memory://",
  DATABASE_URL: "",
  NODE_ENV: "test",
});
const { makeApp } = await import("../src/server.ts"),
  { closeDb } = await import("../src/db.ts");
const app = await makeApp();
await app.listen({ host: "127.0.0.1", port: 4197 });
const browser = await chromium.launch({
    headless: true,
    channel: process.env.QA_CHANNEL ?? "chrome",
  }),
  report = [],
  pages = [
    "home",
    "diary",
    "albums",
    "health",
    "vaccine",
    "calendar",
    "places",
    "room",
    "walk",
    "friends",
    "settings",
  ];
const output = "docs/evidence";
await mkdir(output, { recursive: true });
try {
  for (const [width, height] of [
    [1280, 800],
    [360, 800],
  ]) {
    const ctx = await browser.newContext({
        viewport: { width, height },
        locale: "ko-KR",
      }),
      p = await ctx.newPage();
    p.setDefaultTimeout(5000);
    const call = async (method, path, data) => {
      const r = await ctx.request.fetch(origin + "/api" + path, {
        method,
        data,
        headers: { Origin: origin },
      });
      assert(r.ok());
      return r.json();
    };
    const thumbs = [];
    async function capture(label, form = false) {
      await p.evaluate(() => document.fonts.ready);
      const problems = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const dim = await p.evaluate(() => ({
        viewport: innerWidth,
        width: document.documentElement.scrollWidth,
      }));
      const saveVisible =
        !form ||
        (await p.locator("dialog button[type=submit]").evaluate((el) => {
          const r = el.getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight;
        }));
      report.push({
        label,
        width,
        height,
        overflow: dim.width > dim.viewport + 1,
        saveVisible,
        violations: problems.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      });
      const image = await p.screenshot();
      thumbs.push({
        label,
        image: await sharp(image)
          .resize({ width: width === 360 ? 180 : 320 })
          .png()
          .toBuffer(),
      });
    }
    for (const [url, label, sel] of [
      ["/login", "login", ".welcome"],
      ["/privacy", "privacy", ".public-book"],
      ["/terms", "terms", ".public-book"],
      ["/static/photo-credits.html", "credits", "h1"],
    ]) {
      await p.goto(origin + url);
      await p.locator(sel).waitFor();
      await capture(label);
    }
    await call("POST", "/trial", {});
    await p.goto(origin + "/app");
    await p.locator("#setup").waitFor();
    await capture("onboarding");
    await call("PUT", "/settings", {
      nickname: "가상 보호자",
      timezone: "Asia/Seoul",
      reminder_days: 7,
    });
    const { id } = await call("POST", "/pets", {
      name: "보리",
      species: "강아지",
      profile: { bio: "햇살이 들면 창가에 앉아 쉬어요.", mood: "행복" },
    });
    const base = "/app/" + id + "/";
    for (const tab of pages) {
      await p.goto(origin + base + tab);
      await p
        .locator(
          tab === "places"
            ? "#map"
            : tab === "friends"
              ? "#discover"
              : "#content",
        )
        .waitFor();
      await capture(tab);
    }
    await call("PUT", "/pets/" + id, {
      name: "햇살이와 함께하는 아주 긴 이름의 반려동물 미니홈피",
      species: "고양이",
      visibility: "public",
    });
    const slug = (await call("GET", "/pets/" + id)).pet.slug;
    await p.goto(origin + "/p/" + slug);
    await p.locator(".public-book").waitFor();
    await capture("public-long");
    for (const [tab, act, label] of [
      ["diary", "new:diary", "diary-form"],
      ["albums", "new:photo", "photo-form"],
      ["vaccine", "new:vaccine", "vaccine-form"],
      ["vaccine", "schedule:new", "schedule-form"],
      ["walk", "new:walk", "walk-form"],
      ["settings", "account", "account-form"],
      ["settings", "editpet", "profile-form"],
      ["room", "fclear", "confirm"],
    ]) {
      await p.goto(origin + base + tab);
      await p
        .locator('[data-act="' + act + '"]')
        .first()
        .click();
      await capture(label, true);
      await p.keyboard.press("Escape");
    }
    await p.goto(origin + base + "health");
    for (const kind of ["weight", "visit", "medicine", "dose", "allergy"]) {
      await p.locator("[name=healthKind]").selectOption(kind);
      await p.locator("[data-act=newhealth]").click();
      await capture(kind + "-form", true);
      await p.keyboard.press("Escape");
    }
    const tw = width === 360 ? 180 : 320,
      th = width === 360 ? 400 : 200;
    for (let start = 0; start < thumbs.length; start += 10) {
      const group = thumbs.slice(start, start + 10),
        cols = 5,
        rows = Math.ceil(group.length / cols),
        composites = [];
      for (let i = 0; i < group.length; i++) {
        const left = (i % cols) * tw,
          top = Math.floor(i / cols) * (th + 22);
        composites.push(
          { input: group[i].image, left, top },
          {
            input: Buffer.from(
              '<svg width="' +
                tw +
                '" height="22"><rect width="100%" height="100%" fill="#fff"/><text x="3" y="15" font-size="12" font-family="Arial">' +
                group[i].label +
                "</text></svg>",
            ),
            left,
            top: top + th,
          },
        );
      }
      await sharp({
        create: {
          width: tw * cols,
          height: rows * (th + 22),
          channels: 3,
          background: "#fff",
        },
      })
        .composite(composites)
        .jpeg({ quality: 82 })
        .toFile(output + "/review-" + width + "-" + (start / 10 + 1) + ".jpg");
    }
    await ctx.close();
    console.log("Reviewed", width, thumbs.length);
  }
} finally {
  await writeFile(
    output + "/design-checks.json",
    JSON.stringify(report, null, 2),
  );
  await browser.close();
  await app.close();
  await closeDb();
}
const failed = report.filter(
  (r) => r.overflow || !r.saveVisible || r.violations.length,
);
assert.deepEqual(failed, []);
