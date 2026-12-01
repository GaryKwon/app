import assert from "node:assert/strict";
import { chromium } from "playwright";
import { writeFile, mkdir } from "node:fs/promises";
const origin = "http://127.0.0.1:4196";
Object.assign(process.env, {
  APP_ORIGIN: origin,
  DATA_DIR: "memory://",
  DATABASE_URL: "",
  NODE_ENV: "test",
});
const { makeApp } = await import("../src/server.ts"),
  { closeDb } = await import("../src/db.ts");
const app = await makeApp();
await app.listen({ host: "127.0.0.1", port: 4196 });
const browser = await chromium.launch({
  headless: true,
  channel: process.env.QA_CHANNEL ?? "chrome",
});
const checks = [],
  errors = [];
const check = (name) => {
  checks.push(name);
  console.log("PASS", name);
};
async function guardian(name) {
  const ctx = await browser.newContext();
  const call = async (method, path, data) => {
    const res = await ctx.request.fetch(origin + "/api" + path, {
      method,
      data,
      headers: { Origin: origin },
    });
    assert(res.ok(), path + " " + res.status());
    return res.json();
  };
  await call("POST", "/trial", {});
  await call("PUT", "/settings", {
    nickname: name,
    timezone: "Asia/Seoul",
    reminder_days: 7,
  });
  const { id } = await call("POST", "/pets", { name, species: "강아지" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => errors.push(e.message));
  return { ctx, call, page, id };
}
try {
  const A = await guardian("QA A"),
    B = await guardian("QA B"),
    p = A.page;
  const go = async (v) => {
    await p.goto(origin + "/app/" + A.id + "/" + v);
    await p.locator("#content").waitFor();
  };
  const act = (v, page = p) =>
    page
      .locator('[data-act="' + v + '"]')
      .first()
      .click();
  const dialog = p.locator("dialog[open]");
  const fill = (field, value) =>
    dialog.locator('[name="' + field + '"]').fill(value);
  const submit = async (page = p) => {
    const d = page.locator("dialog[open]");
    await d.locator("[type=submit]").click();
    await d.waitFor({ state: "hidden" });
  };
  const bundle = () => A.call("GET", "/pets/" + A.id);
  await go("diary");
  await act("new:diary");
  await fill("title", "산책 & 기록");
  await fill("memo", "벚꽃길의 하루");
  await dialog.locator("[name=visibility]").selectOption("public");
  await submit();
  await p.locator(".filterbox summary").click();
  await p.locator("#filters [name=q]").fill("없는 제목");
  await p.locator("#filters button").click();
  assert.match(
    await p.locator("#content").innerText(),
    /해당하는 기록이 없습니다/,
  );
  await p.locator("#filters [name=q]").fill("산책");
  await p.locator("#filters button").click();
  const diary = (await bundle()).records[0];
  await act("detail:" + diary.id);
  await act("edit:" + diary.id);
  await fill("memo", "수정한 기록");
  await submit();
  assert.equal((await bundle()).records[0].details.memo, "수정한 기록");
  check("Diary write, filter, detail-to-edit modal and saved text");
  await go("albums");
  await act("album:new");
  await fill("name", "봄 앨범");
  await submit();
  let album = (await bundle()).albums[0];
  await act("new:photo");
  await fill("title", "QA 봄 사진");
  await dialog.locator("[name=album_id]").selectOption(album.id);
  await dialog.locator("[name=upload]").setInputFiles("static/art/pet.png");
  await submit();
  await p.locator(".filterbox summary").click();
  await p.locator("#filters [name=group]").selectOption(album.id);
  await p.locator("#filters button").click();
  await act("album:" + album.id);
  await fill("name", "봄 사진첩");
  await submit();
  const pic = (await bundle()).records.find((x) => x.kind === "photo");
  await act("detail:" + pic.id);
  await dialog.locator("img").waitFor();
  await p.keyboard.press("Escape");
  check("Album create/rename, photo upload, filtered gallery and image viewer");
  await go("vaccine");
  await act("schedule:new");
  await fill("title", "예약 A");
  await fill("due", "2027-02-10");
  await submit();
  let s = (await bundle()).schedules[0];
  await act("schedule:" + s.id);
  await fill("due", "2027-02-11");
  await submit();
  await act("complete:" + s.id);
  await fill("title", "첫 접종");
  await fill("day", "2024-02-29");
  await fill("nextDue", "2027-03-10");
  await submit();
  let b = await bundle();
  assert.equal(b.schedules.find((x) => x.id === s.id).state, "done");
  s = b.schedules.find((x) => x.state === "planned");
  await act("cancel:" + s.id);
  await submit();
  assert.equal(
    (await bundle()).schedules.find((x) => x.id === s.id).state,
    "cancelled",
  );
  const downloading = p.waitForEvent("download");
  await act("csv");
  assert.equal(
    (await downloading).suggestedFilename(),
    "petworld-vaccines.csv",
  );
  check("Schedule add/edit/complete/cancel and CSV through real UI");
  await go("calendar");
  await act("new:event");
  await fill("title", "기념일");
  await submit();
  b = await bundle();
  const event = b.records.find((x) => x.kind === "event");
  await act("detail:" + event.id);
  await act("delete:" + event.id);
  await submit();
  assert(!(await bundle()).records.some((x) => x.kind === "event"));
  check("Calendar event creation, drill-down and confirmed deletion");
  await go("settings");
  await act("editpet");
  await dialog.locator("[name=visibility]").selectOption("public");
  await submit();
  const slug = (await bundle()).pet.slug;
  const pb = B.page;
  await pb.goto(origin + "/p/" + slug);
  await act("social:request", pb);
  await submit(pb);
  await go("friends");
  const friend = await A.call("GET", "/friends");
  await act("friendAccept:" + friend[0].id);
  await pb.reload();
  await pb.locator(".public-book").waitFor();
  await act("guest:new", pb);
  await pb.locator("dialog textarea").fill("반가워요");
  await submit(pb);
  await p.goto(origin + "/p/" + slug);
  const entry = (await A.call("GET", "/public/" + slug)).entries[0];
  await act("guestBlock:" + entry.id);
  await submit();
  await pb.reload();
  await pb.getByRole("heading", { name: "페이지를 열 수 없습니다" }).waitFor();
  check(
    "Public pet, friend request/accept, guestbook and owner block across two browser contexts",
  );
  await go("settings");
  const exporting = p.waitForEvent("download");
  await act("export");
  assert.equal((await exporting).suggestedFilename(), "petworld.json");
  await p.getByText("삭제 관리", { exact: true }).click();
  await act("delaccount");
  await fill("confirm", "계정 삭제");
  await submit();
  assert.equal((await A.call("GET", "/me")).account, null);
  check("Owner export and typed account deletion through settings");
  assert.deepEqual(errors, []);
} finally {
  await mkdir("docs/evidence", { recursive: true });
  await writeFile(
    "docs/evidence/workflows.json",
    JSON.stringify({ checks, errors }, null, 2),
  );
  await browser.close();
  await app.close();
  await closeDb();
}
