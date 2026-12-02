import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const port = Number(process.env.QA_PORT || 4187),
  origin = "http://127.0.0.1:" + port;
Object.assign(process.env, {
  APP_ORIGIN: origin,
  DATA_DIR: "memory://",
  DATABASE_URL: "",
  NODE_ENV: "test",
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
});
const { makeApp } = await import("../src/server.ts"),
  { closeDb } = await import("../src/db.ts");
const app = await makeApp();
await app.listen({ host: "127.0.0.1", port });
const engine = process.env.QA_BROWSER || "chromium",
  bt = { chromium, firefox, webkit }[engine];
let browser;
try {
  browser = await bt.launch({
    headless: true,
    ...(engine === "chromium" && process.env.QA_CHANNEL !== ""
      ? { channel: process.env.QA_CHANNEL || "chrome" }
      : {}),
  });
} catch (e) {
  await app.close();
  await closeDb();
  throw e;
}
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  timezoneId: "Asia/Seoul",
  locale: "ko-KR",
  reducedMotion: "reduce",
});
const p = await context.newPage(),
  errors = [],
  report = {
    engine,
    browser: browser.version(),
    checks: [],
    a11y: {},
    errors,
    heap: [],
    screens: [],
    layout: [],
    timings: {},
  };
p.on("pageerror", (e) => errors.push(e.message));
p.on("crash", () => errors.push("page crash"));
p.setDefaultTimeout(8000);
p.setDefaultNavigationTimeout(30000);
const dir = "docs/screenshots";
await mkdir(dir, { recursive: true });
const wait = async (sel) => p.locator(sel).first().waitFor();
const snap = async (name) => {
  if (engine !== "chromium") return;
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => i.decode().catch(() => {})),
    );
  });
  await p.screenshot({
    path: dir + "/" + name + ".png",
    fullPage: !name.endsWith("vaccine-form"),
  });
  report.screens.push(name);
};
const act = (s) =>
  p
    .locator('[data-act="' + s + '"]')
    .first()
    .click();
const type = (name, v) =>
  p.locator('dialog[open] [name="' + name + '"]').fill(v);
const save = async () => {
  await p.locator("dialog[open] button[type=submit]").click();
  await p.locator("dialog[open]").waitFor({ state: "hidden" });
};
const check = (v) => {
  report.checks.push(v);
  console.log("PASS", v);
};
let base = "";
const api = async (method, path, data) => {
  const r = await context.request.fetch(origin + "/api" + path, {
    method,
    data,
    headers: { Origin: origin },
  });
  assert(r.ok(), method + " " + path + " " + (await r.text()));
  return r.json();
};
async function go(v) {
  await p.goto(origin + (v.startsWith("/") ? v : base + "/" + v), { waitUntil: "domcontentloaded" });
  await p
    .locator(
      v === "places"
        ? "#map"
        : v.startsWith("/p/")
          ? ".public-book"
          : v === "/login"
            ? ".welcome"
            : "#content",
    )
    .waitFor();
}
async function audit(key) {
  const results = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  report.a11y[key] = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    nodes: v.nodes.map((n) => ({
      target: n.target,
      summary: n.failureSummary,
    })),
  }));
}
try {
  await go("/");
  await snap("desktop-01-landing");
  await audit("home");
  await p.locator('.note-actions a[href$="/places"]').click();
  await act("openmap");
  await wait(".leaflet-control-attribution");
  assert.equal(await p.locator("dialog[open]").count(), 0);
  check("A demo visitor can open the nearby map without an account prompt");
  await go("/login");
  await snap("desktop-02-login");
  await act("trial");
  await wait("#setup");
  await snap("desktop-03-onboarding");
  await p.locator("[name=nickname]").fill("가상 보호자");
  await p.locator("#setup button").click();
  await act("addpet");
  await type("name", "보리");
  await type("breed", "웰시코기");
  await type("birthday", "2021-04-12");
  await type("adopted", "2021-06-05");
  await type("bio", "햇살과 산책을 좋아하는 보리의 소소한 하루를 모아요.");
  await type("mood", "행복");
  await p.locator("dialog [name=sex]").selectOption("여아");
  await p
    .locator("dialog [name=upload]")
    .setInputFiles("static/art/photo-1.jpg");
  await save();
  await wait("#content");
  const pet = (await api("GET", "/pets"))[0];
  base = "/app/" + pet.id;
  const apiBase = "/pets/" + pet.id;
  check(
    "Local-only onboarding, profile image, account and pet persisted via browser",
  );
  const now = await p.evaluate(() =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
        new Date(),
      ),
    ),
    shift = (n) =>
      new Date(Date.parse(now) + n * 86400000).toISOString().slice(0, 10);
  for (let i = 0; i < 3; i++) {
    const title = ["잔디 위에서 한 컷", "바람을 가르며", "바다를 만난 날"][i];
    await api("POST", apiBase + "/records", {
      kind: "photo",
      day: shift(-i),
      title,
      details: { visibility: "public" },
      file: {
        type: "image/jpeg",
        name: "sample.jpg",
        data: (await readFile("static/art/photo-" + (i + 1) + ".jpg")).toString(
          "base64",
        ),
      },
    });
  }
  for (const [kind, title, memo, day] of [
    [
      "diary",
      "오후 햇살 속 동네 산책",
      "보리와 풀밭에 앉아 바람을 쐬었다.",
      -1,
    ],
    ["diary", "새 장난감이 생긴 날", "작은 공을 물고 신나게 뛰었다.", -2],
    ["diary", "보리와 바닷가 나들이", "해 질 무렵 해변에 다녀왔다.", -3],
    ["weight", "오전 체중 측정", "아침 산책 전 기록", -2],
    ["visit", "정기 검진 방문", "수의사의 설명을 수첩에 적어 두었다.", -3],
    ["walk", "동네 공원 산책", "가상 기록", -1],
  ])
    await api("POST", apiBase + "/records", {
      kind,
      title,
      day: shift(day),
      details: {
        memo,
        value: 9.2,
        unit: "kg",
        minutes: 30,
        km: 1.2,
        visibility: "public",
      },
    });
  for (const [offset, value] of [[-9, 9.0], [-17, 8.8]]) {
    await api("POST", apiBase + "/records", {
      kind: "weight", title: "체중 측정", day: shift(offset), details: { value, unit: "kg" },
    });
  }
  await go("vaccine");
  await act("new:vaccine");
  await type("title", "가상 접종 기록");
  await type("day", shift(-2));
  await type("clinic", "예시 동물병원");
  await type("nextDue", shift(7));
  await p.locator("dialog [name=upload]").setInputFiles("static/art/pet.png");
  await snap("desktop-09-vaccine-form");
  await audit("vaccineForm");
  await save();
  await p.locator(".entry").filter({ hasText: "가상 접종 기록" }).first().waitFor();
  await p.reload();
  await wait(".entry");
  assert((await p.locator("#content").innerText()).includes("가상 접종 기록"));
  check("Vaccine UI, private certificate, next schedule and refresh");
  const other = await api("POST", "/pets", { name: "별이", species: "고양이" });
  await p.reload();
  await wait("#switch");
  await p.locator("#switch").selectOption(other.id);
  await p.waitForFunction(() =>
    document.querySelector("h1")?.textContent.includes("별이"),
  );
  assert(!(await p.locator("body").innerText()).includes("가상 접종 기록"));
  await p.locator("#switch").selectOption(pet.id);
  await p.waitForFunction(() =>
    document.querySelector("h1")?.textContent.includes("보리"),
  );
  check("Pet switch, isolated records and remembered selection");
  await go("room");
  await p.locator("[name=template]").selectOption("garden");
  await act("fadd");
  await act("undo");
  await act("redo");
  await p.locator("[name=x]").selectOption("7");
  await p.locator("[name=y]").selectOption("4");
  await act("fsave");
  await p.waitForFunction(
    () => !document.querySelector("[data-act=undo]") && document.querySelector("[name=x]")?.value === "7",
  );
  await p.reload();
  await wait(".furniture");
  assert.equal(await p.locator("[name=x]").inputValue(), "7");
  assert.equal(await p.locator("[name=template]").inputValue(), "garden");
  await p.locator("[name=template]").selectOption("classic");
  const restored = p.waitForResponse(res=>res.url()===origin+'/api'+apiBase && res.request().method()==='GET' && res.ok());
  await act("fsave");await restored;
  await p.waitForFunction(()=>!document.querySelector('[data-act=undo]')&&document.querySelector('[name=template]')?.value==='classic');
  check("Room coordinates survive save and reload");
  const petInfo = (await api("GET", apiBase)).pet;
  await api("PUT", apiBase, { ...petInfo, visibility: "public" });
  await go("health");
  assert.match(await p.locator(".folio").innerText(), /보호자만/);
  await p.locator(".weight-summary summary").click();
  const measurements = await p.locator(".weight-summary tbody tr").allTextContents();
  assert.equal(measurements.length, 3);
  assert.match(measurements[0], /9\.2 kg/);
  assert.match(measurements[2], /8\.8 kg/);
  await go("vaccine");
  assert.match(await p.locator(".folio").innerText(), /보호자만/);
  await act("duefilter:today");
  assert.equal(await p.locator("#content .entry").count(), 0);
  assert.equal(await p.locator("#filters select").inputValue(), "today");
  await act("duefilter:today");
  assert.equal(await p.locator("#content .entry").count(), 2);
  check("Private health labels, dated weight history and reversible vaccine filters");
  for (const [v, file] of [
    ["home", "04-minihome"],
    ["diary", "05-diary"],
    ["albums", "06-albums"],
    ["health", "07-health"],
    ["vaccine", "08-vaccinations"],
    ["calendar", "10-calendar"],
    ["room", "12-room-editor"],
    ["settings", "13-settings"],
  ]) {
    await go(v);
    await snap("desktop-" + file);
  }
  await go("calendar");
  await p.locator("[name=month]").fill(shift(7).slice(0, 7));
  await p.locator("[name=month]").dispatchEvent("change");
  await act("day:" + shift(7));
  assert((await p.locator("#content").innerText()).includes("가상 접종 기록"));
  check("Linked due date appears on its actual calendar day");
  await go("/p/" + pet.slug);
  await snap("desktop-14-public-minihome");
  assert(
    !(await p.locator(".public-book").innerText()).includes("예시 동물병원"),
  );
  await go("places");
  await act("openmap");
  await wait(".leaflet-control-attribution");
  await p.waitForTimeout(1200);
  if (engine === "chromium" && process.env.QA_LIVE_MAP === "1") {
    for (let attempt = 1; attempt <= 2; attempt++) {
      await act("search");
      await p.waitForFunction(
        () => {
          const s = document.querySelector("#mapstatus")?.textContent;
          return s && !s.includes("검색하고 있습니다");
        },
        {},
        { timeout: 25000 },
      );
      const status = await p.locator("#mapstatus").innerText();
      if (status.includes("곳 · OpenStreetMap")) break;
      if (attempt === 2) throw Error("Live provider: " + status);
      await p.waitForTimeout(2500);
    }
    report.livePOI = await p.locator(".place-pin").count();
    assert(report.livePOI > 0);
    check("Live server-side facility query displayed actual markers and list");
  }
  await snap("desktop-11-nearby-places");
  const ctxTiles = await p.locator(".leaflet-tile-loaded").count();
  report.tileCount = ctxTiles;
  await p.route("**/api/places", (r) =>
    r.fulfill({
      json: {
        places: [
          {
            id: "node/81",
            name: "QA 가상 시설",
            lat: 37.555,
            lon: 126.925,
            km: 0.2,
          },
        ],
        source: "OpenStreetMap",
        checked: new Date().toISOString(),
      },
    }),
  );
  await context.grantPermissions(["geolocation"], { origin });
  await context.setGeolocation({
    latitude: 37.555,
    longitude: 126.925,
    accuracy: 20,
  });
  await act("geo");
  await wait(".place-pin");
  await act("save:0");
  await p.waitForFunction(() =>
    document.querySelector("#saved")?.textContent.includes("QA 가상 시설"),
  );
  check(
    "Permission allowed, synchronized marker/list and persisted favorite (fixture POI)",
  );
  await p.route("**/api/geocode", (r) =>
    r.fulfill({ json: [{ name: "가상 지역", lat: 37.555, lon: 126.925 }] }),
  );
  await p.locator("[name=city]").fill("가상 지역");
  await p.locator(".searchform button").click();
  await act("city:0");
  await wait(".place-pin");
  check("Explicit regional lookup then POI search (fixture)");
  await go("places");
  await p.evaluate(() =>
    Object.defineProperty(navigator, "geolocation", {
      value: { getCurrentPosition: (ok, err) => err({ code: 1 }) },
      configurable: true,
    }),
  );
  await act("geo");
  assert.match(await p.locator("#mapstatus").innerText(), /거부/);
  check("Denied location offers manual fallback");
  for (const [w, h] of [
    [1280, 800],
    [390, 844],
    [360, 800],
    [320, 740],
    [768, 1024],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width: w, height: h });
    for (const v of ["home", "vaccine", "room", "places", "settings"]) {
      await go(v);
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth > innerWidth + 1,
      );
      report.layout.push({ viewport: w + "x" + h, view: v, overflow });
      assert(!overflow, v + " overflow " + w);
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await go("home");
  const menu = p.locator(".index-toggle");
  await menu.click();
  assert.equal(await p.locator("#book-index a:visible").count(), 11);
  await p.keyboard.press("Tab");
  await p.keyboard.press("Escape");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert(await menu.evaluate((el) => el === document.activeElement));
  await menu.click();
  await p.locator('#book-index a[href$="/places"]').click();
  await wait("#map");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  await p.waitForFunction(() => document.activeElement?.tagName === "H1");
  check("Mobile book index exposes all 11 sections and restores keyboard focus");
  for (const [v, file] of [
    ["home", "01-minihome"],
    ["vaccine", "02-vaccinations"],
    ["places", "04-map"],
    ["room", "05-room-editor"],
  ]) {
    await go(v);
    if (v === "places") {
      await act("openmap");
      await p.waitForTimeout(400);
    }
    await snap("mobile-" + file);
  }
  await go("vaccine");
  await act("new:vaccine");
  assert(
    await p.locator("dialog button[type=submit]").evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight;
    }),
  );
  await snap("mobile-03-vaccine-form");
  await p.keyboard.press("Escape");
  check(
    engine === "chromium"
      ? "30 viewport/view combinations and 19 requested captures"
      : "30 viewport/view combinations",
  );
  await p.setViewportSize({ width: 1440, height: 900 });
  await go("home");
  const cdp = engine === "chromium" ? await context.newCDPSession(p) : null;
  if (cdp) {
    await cdp.send("Performance.enable");
    const heap = async (label) => {
      await cdp.send("HeapProfiler.collectGarbage");
      const perf = await cdp.send("Performance.getMetrics");
      report.heap.push({
        label,
        ...Object.fromEntries(
          perf.metrics
            .filter((m) =>
              [
                "JSHeapUsedSize",
                "Documents",
                "JSEventListeners",
                "Nodes",
              ].includes(m.name),
            )
            .map((m) => [m.name, m.value]),
        ),
      });
    };
    await p.route("**/tile.openstreetmap.org/**", (r) => r.abort());
    await heap("before");
    for (let i = 0; i < 30; i++) {
      await p.locator('nav a[href$="/places"]').click();
      await act("openmap");
      await p.locator('nav a[href$="/home"]').click();
      await wait(".home-room");
      if (i === 9 || i === 19 || i === 29) await heap("after " + (i + 1));
    }
    check("30 SPA map creation/removal cycles, post-GC heap/listener samples");
  }
  await go("home");
  report.timings = await p.evaluate(() => ({
    navigationMs: performance.getEntriesByType("navigation")[0]?.duration,
    firstContentfulPaintMs: performance.getEntriesByName(
      "first-contentful-paint",
    )[0]?.startTime,
    appTransfer: performance
      .getEntriesByType("resource")
      .find((r) => r.name.endsWith("/app.js"))?.transferSize,
  }));
  if (cdp) {
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 200000,
      uploadThroughput: 94000,
    });
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await p.goto(origin + "/");
    await wait(".home-room");
    await p.waitForTimeout(600);
    report.timings.slowCold = await p.evaluate(() => ({
      navigationMs: performance.getEntriesByType("navigation")[0].duration,
      firstContentfulPaintMs: performance.getEntriesByName(
        "first-contentful-paint",
      )[0]?.startTime,
    }));
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1,
    });
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
    check("Cold desktop lab navigation at 150ms latency and 1.6 Mbit/s");
  }
  await go("home");
  await act("alerts");
  assert(
    await p
      .locator("dialog")
      .evaluate((el) => el.contains(document.activeElement)),
  );
  await p.keyboard.press("Escape");
  await p.locator("dialog[open]").waitFor({ state: "hidden" });
  await p.waitForFunction(
    () => document.activeElement?.getAttribute("data-act") === "alerts",
  );
  assert(
    await p
      .locator("[data-act=alerts]")
      .evaluate((el) => el === document.activeElement),
  );
  check("Keyboard dialog focus and Escape return");
  await audit("ownerHome");
  await go("room");
  await audit("room");
  await go("settings");
  await audit("settings");
  const longProfile = await api("GET", apiBase);
  const longName = "W".repeat(50);
  await api("PUT", apiBase, { ...longProfile.pet, name: longName });
  await p.setViewportSize({ width: 360, height: 800 });
  await go("home");
  assert.equal(await p.locator(".profile-name h2").innerText(), longName);
  assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check("50-character pet name fits a 360px viewport");
  assert.deepEqual(errors, []);
  assert.deepEqual(Object.values(report.a11y).flat(), []);
  check("No uncaught page exceptions or browser crashes on exercised paths");
} finally {
  await mkdir("docs/evidence", { recursive: true });
  await writeFile(
    "docs/evidence/browser-" + engine + ".json",
    JSON.stringify(report, null, 2),
  );
  await browser.close();
  await app.close();
  await closeDb();
}
