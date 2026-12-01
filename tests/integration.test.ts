import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
process.env.DATA_DIR = "memory://";
process.env.DATABASE_URL = process.env.PETWORLD_TEST_DATABASE || "";
process.env.APP_ORIGIN = "http://127.0.0.1:4173";
process.env.NODE_ENV = "test";
delete process.env.GOOGLE_CLIENT_ID;
delete process.env.GOOGLE_CLIENT_SECRET;
if (
  process.env.DATABASE_URL &&
  !/_tests?$/.test(new URL(process.env.DATABASE_URL).pathname)
)
  throw Error("Use a dedicated database ending in _test or _tests");
const { makeApp } = await import("../src/server.ts"),
  { admin, transaction, closeDb } = await import("../src/db.ts");
const { localDay, date, dateDiff, num } = await import("../src/domain.ts"),
  { distance } = await import("../src/places.ts");
import { gridPoint, isoPos } from "../client/grid.ts";
const stamp = "2024-02-29";
test("PetWorld integration on isolated PostgreSQL", async (t) => {
  let fixtureStatus = 200,
    elements: any[] = [
      {
        type: "node",
        id: 82,
        lat: 37.55,
        lon: 126.92,
        tags: { name: "Fixture vet" },
      },
    ],
    calls = 0;
  const fetcher: typeof fetch = async (url) => {
    calls++;
    return Response.json(
      String(url).includes("nominatim")
        ? [{ display_name: "Seoul test city", lat: "37.55", lon: "126.92" }]
        : { elements },
      { status: fixtureStatus },
    );
  };
  const app = await makeApp(fetcher);
  t.after(async () => {
    await app.close();
    await closeDb();
  });
  const call = async (
    method: any,
    url: string,
    cookie = "",
    body?: any,
    code = 200,
  ) => {
    const r = await app.inject({
      method,
      url: "/api" + url,
      headers: { origin: process.env.APP_ORIGIN!, cookie },
      payload: body,
    });
    assert.equal(
      r.statusCode,
      code,
      method + " " + url + " " + r.body.slice(0, 300),
    );
    return r;
  };
  const json = async (
    method: any,
    url: string,
    cookie = "",
    body?: any,
    code = 200,
  ) => (await call(method, url, cookie, body, code)).json();
  const trial = async () =>
    (await call("POST", "/trial", "", {})).headers[
      "set-cookie"
    ]!.toString().split(";")[0];
  await t.test("body boundaries, coordinate types and hosted upload feedback", async () => {
    assert.equal(num("0", -90, 90), 0);
    for (const v of [true, [], " "]) assert.throws(() => num(v, -90, 90));
    assert.equal((await json("GET","/me")).uploadMiB, 10);
    await call("POST","/pets","",{name:"a".repeat(65536)},401);
    await call("POST","/geocode","",{query:"a".repeat(65536)},413);
  });
  const A = await trial(),
    B = await trial(),
    userA = (await json("GET", "/me", A)).account,
    userB = (await json("GET", "/me", B)).account;
  const addPet = async (c: string, name: string) =>
    (await json("POST", "/pets", c, { name, species: "강아지" })).id;
  const pet = await addPet(A, "가상 보리"),
    other = await addPet(A, "가상 별이"),
    bob = await addPet(B, "가상 달이");
  await addPet(B, "가상 하늘");
  const path = "/pets/" + pet,
    body = {
      kind: "vaccine",
      title: "QA 백신",
      day: stamp,
      details: { clinic: "QA clinic", memo: "private medical note" },
      id: randomUUID(),
      nextDue: "2027-02-14",
    };
  const file = {
    name: "qa.png",
    type: "image/png",
    data: (await readFile("static/art/pet.png")).toString("base64"),
  };
  const get = async () => json("GET", path, A);
  let sid = "",
    med = "",
    slug = "",
    album = "",
    photo = "";
  await t.test(
    "auth boundaries, missing provider and expired callback",
    async () => {
      await call("GET", "/pets", "", undefined, 401);
      const invalid = await app.inject({
        method: "POST",
        url: "/api/pets",
        headers: { cookie: A },
        payload: { name: "untrusted origin" },
      });
      assert.equal(invalid.statusCode, 403);
      assert.equal(
        (await app.inject("/auth/google")).headers.location,
        "/login?error=setup",
      );
      assert.equal(
        (await app.inject("/auth/callback")).headers.location,
        "/login?error=expired",
      );
      await call("PUT", "/settings", A, {
        nickname: "QA Alice",
        timezone: "America/Los_Angeles",
        reminder_days: 7,
        selected_pet: pet,
      });
      await call("PUT", "/settings", B, {
        nickname: "QA Bob",
        timezone: "Asia/Seoul",
        reminder_days: 7,
        selected_pet: bob,
      });
    },
  );
  await t.test("owner scoped pets and session refresh", async () => {
    assert.equal((await json("GET", "/pets", A)).length, 2);
    assert.equal((await json("GET", "/me", A)).account.selected_pet, pet);
    await call("GET", path, B, undefined, 404);
    const b = await get();
    slug = b.pet.slug;
    assert.equal(b.pet.visibility, "private");
    await call("GET", "/public/" + slug, "", undefined, 404);
  });
  await t.test("date-only DST, user zones, leap day and kg", () => {
    assert.equal(
      localDay("America/Los_Angeles", new Date("2026-03-08T07:30:00Z")),
      "2026-03-07",
    );
    assert.equal(
      localDay("Asia/Seoul", new Date("2026-03-08T07:30:00Z")),
      "2026-03-08",
    );
    assert.equal(dateDiff("2026-11-02", "2026-11-01"), 1);
    assert.equal(date(stamp), stamp);
    assert.throws(() => date("2023-02-29"));
  });
  await t.test("atomic vaccine, certificate and retry", async () => {
    await Promise.all([
      call("POST", path + "/records", A, { ...body, file }),
      call("POST", path + "/records", A, { ...body, file }),
    ]);
    const v = await get();
    assert.equal(v.records.length, 1);
    assert.equal(v.schedules.length, 1);
    sid = v.schedules[0].id;
    med = v.records[0].media_id;
    const image = await call("GET", "/media/" + med, A);
    assert.equal(image.headers["content-type"], "image/webp");
    assert.equal((await sharp(image.rawPayload).metadata()).exif, undefined);
    await call("GET", "/media/" + med, B, undefined, 404);
    await call("GET", "/media/" + med, "", undefined, 401);
    await call(
      "POST",
      path + "/records",
      A,
      { ...body, id: randomUUID(), day: "2099-01-01" },
      400,
    );
  });
  await t.test(
    "edit, complete, reopen after deletion and cancel appointment",
    async () => {
      await call("PUT", path + "/records/" + body.id, A, {
        ...body,
        nextDue: "2027-02-15",
      });
      assert.equal((await get()).schedules[0].due, "2027-02-15");
      const next = randomUUID(),
        done = { ...body, id: next, nextDue: null, completeSchedule: sid };
      await call("POST", path + "/records", A, done);
      await call("POST", path + "/records", A, done);
      await call(
        "POST",
        path + "/records",
        A,
        { ...done, id: randomUUID() },
        409,
      );
      assert.equal((await get()).schedules[0].completed_id, next);
      await call("DELETE", path + "/records/" + next, A);
      const s = (await get()).schedules[0];
      assert.equal(s.state, "planned");
      await call("PUT", path + "/schedules/" + sid, A, {
        ...s,
        state: "cancelled",
      });
      assert.equal((await get()).schedules[0].state, "cancelled");
      await call("PUT", path + "/records/" + body.id, A, {
        ...body,
        nextDue: "2027-03-01",
      });
      const followups = (await get()).schedules;
      assert.equal(followups.length, 2);
      assert(
        followups.some(
          (s: any) => s.state === "planned" && s.due === "2027-03-01",
        ),
      );
    },
  );
  await t.test(
    "pet and account RLS read, insert, update and delete",
    async () => {
      assert.equal((await json("GET", "/pets/" + other, A)).records.length, 0);
      const sql = await readFile("supabase/tests/owner-boundary.sql", "utf8");
      await transaction(userB.id, async (q) => {
        assert.deepEqual((await q(sql, [pet]))[0], {
          pets: 0,
          records: 0,
          files: 0,
          schedules: 0,
          albums: 0,
        });
        assert.equal(
          (
            await q("UPDATE records SET title='no' WHERE id=$1 RETURNING id", [
              body.id,
            ])
          ).length,
          0,
        );
        assert.equal(
          (await q("DELETE FROM pets WHERE id=$1 RETURNING id", [pet])).length,
          0,
        );
      });
      await assert.rejects(
        transaction(userB.id, (q) =>
          q(
            "INSERT INTO pets(id,owner_id,name,species,slug) VALUES($1,$2,'x','dog',$3)",
            [randomUUID(), userA.id, randomUUID()],
          ),
        ),
      );
      await call("PUT", "/pets/" + other + "/records/" + body.id, A, body, 404);
      await call(
        "POST",
        "/pets/" + other + "/records",
        A,
        { ...body, id: randomUUID(), completeSchedule: sid },
        409,
      );
    },
  );
  await t.test(
    "album/photo create, invalid attachment rollback and private derivatives",
    async () => {
      album = (await json("POST", path + "/albums", A, { name: "QA 앨범" })).id;
      await call("PUT", path + "/albums/" + album, A, { name: "햇살" });
      const item = {
        id: randomUUID(),
        kind: "photo",
        day: stamp,
        title: "QA photo",
        details: { visibility: "public" },
        album_id: album,
      };
      await call(
        "POST",
        path + "/records",
        A,
        { ...item, file: { ...file, type: "image/jpeg" } },
        400,
      );
      assert.equal((await get()).records.length, 1);
      photo = (await json("POST", path + "/records", A, { ...item, file })).id;
      await call("PUT", path + "/records/" + photo, A, {
        ...item,
        title: "revised",
      });
    },
  );
  await t.test("diary, health, events, favorites and walks CRUD", async () => {
    for (const kind of [
      "diary",
      "weight",
      "visit",
      "medicine",
      "dose",
      "allergy",
      "walk",
      "event",
      "favorite",
    ]) {
      const item = {
        kind,
        title: "QA " + kind,
        day: stamp,
        details: {
          memo: "테스트",
          value: 10,
          unit: kind === "weight" ? "lb" : "",
          minutes: 5,
          km: 1,
          providerId: "node/82",
        },
      };
      const r = await json("POST", path + "/records", A, item);
      const found = (await get()).records.find((x: any) => x.id === r.id);
      if (kind === "weight") assert.equal(found.details.kg, 4.5359);
      await call("PUT", path + "/records/" + r.id, A, {
        ...item,
        title: "QA update",
      });
      await call("DELETE", path + "/records/" + r.id, A);
    }
  });
  await t.test("isometric projection and pointer hit testing", () => {
    for (let x = 0; x <= 8; x++)
      for (let y = 0; y <= 8; y++) {
        const pt = isoPos(x, y);
        assert.deepEqual(gridPoint(pt.left, pt.top), { x, y });
      }
  });
  await t.test(
    "room persistence, conflicts and coordinate bounds",
    async () => {
      const edit = {
        skin: "sage",
        items: [{ item: 11, x: 2, y: 3, flip: true }],
        version: 0,
      };
      await call("PUT", path + "/room", A, edit);
      await call("PUT", path + "/room", A, edit, 409);
      assert.deepEqual((await get()).pet.room, edit.items);
      await call(
        "PUT",
        path + "/room",
        A,
        { ...edit, version: 1, items: [{ item: 1, x: 20, y: 0 }] },
        400,
      );
    },
  );
  await t.test(
    "public allowlist, hidden certificates and instant privacy withdrawal",
    async () => {
      await call("PUT", path, A, {
        name: "가상 보리",
        species: "강아지",
        visibility: "public",
      });
      const p = await json("GET", "/public/" + slug);
      assert.deepEqual(
        p.records.map((r: any) => r.id),
        [photo],
      );
      assert(!JSON.stringify(p).includes("private medical note"));
      await call(
        "GET",
        "/public/" + slug + "/image/" + med,
        "",
        undefined,
        404,
      );
      const photoId = p.records[0].media_id;
      await call("GET", "/public/" + slug + "/image/" + photoId);
      await call("PUT", path, A, {
        name: "가상 보리",
        species: "강아지",
        visibility: "private",
      });
      await call(
        "GET",
        "/public/" + slug + "/image/" + photoId,
        "",
        undefined,
        404,
      );
      await call("PUT", path, A, {
        name: "가상 보리",
        species: "강아지",
        visibility: "public",
      });
    },
  );
  await t.test(
    "friend lifecycle, guestbook report, visit dedupe, block",
    async () => {
      const action = "/public/" + slug + "/action";
      await call("POST", action, B, { action: "visit" });
      await call("POST", action, B, { action: "visit" });
      assert.equal((await json("GET", "/public/" + slug)).stats.total, 1);
      await call("POST", action, B, { action: "request" });
      await call("POST", action, B, { action: "request" });
        await call("PUT", "/pets/" + bob, B, { name: "가상 달이", species: "강아지", visibility: "friends" });
        const pending = await json("GET", "/friends", A);
        assert.equal(pending.length, 1);
        assert.equal(pending[0].slug, null);
      await call("POST", "/friends/manage", A, {
        id: userB.id,
        action: "accept",
      });
      assert((await json("GET", "/friends", B))[0].accepted);
        assert.equal((await json("GET", "/friends", A))[0].slug, (await json("GET", "/pets/" + bob, B)).pet.slug);
      await call("POST", action, B, { action: "message", text: "Hello" });
      const id = (await json("GET", "/public/" + slug)).entries[0].id;
      await call("POST", action, B, {
        action: "edit",
        id,
        text: "Hello again",
      });
      await call("POST", action, A, { action: "report", id });
      assert.equal((await json("GET", "/public/" + slug)).entries.length, 0);
      await call("POST", action, B, { action: "unlink" });
      await call("POST", action, B, { action: "block" });
      await call("GET", "/public/" + slug, B, undefined, 404);
        assert.deepEqual(await json("GET", "/friends", B), []);
    },
  );
  await t.test(
    "map distance, validation, normalization, cache and manual lookup",
    async () => {
      const b = { lat: 37.55, lon: 126.92, radius: 1, category: "vet" };
      assert.equal(distance(0, 0, 0, 0), 0);
      assert(distance(0, 0, 0, 1) > 111);
      await call("POST", "/places", "", { ...b, lat: 91 }, 400);
      const p = await json("POST", "/places", "", b);
      assert.equal(p.places[0].id, "node/82");
      await call("POST", "/places", "", b);
      assert.equal(calls, 1);
      const city = await json("POST", "/geocode", "", { query: "Seoul" });
      assert.equal(city.length, 1);
      await call("POST", "/places", "", { ...b, radius: 5 }, 429);
      await new Promise((r) => setTimeout(r, 1150));
      fixtureStatus = 503;
      await call("POST", "/places", "", { ...b, radius: 5 }, 503);
      await new Promise((r) => setTimeout(r, 1150));
      fixtureStatus = 200;
      elements = [];
      assert.equal(
        (await json("POST", "/places", "", { ...b, radius: 5 })).places.length,
        0,
      );
    },
  );
  await t.test(
    "300 additional synthetic records, sorted and scoped in one bundle",
    async () => {
      await transaction(userA.id, (q) =>
        q(
          "INSERT INTO records(id,owner_id,pet_id,kind,title,day) SELECT gen_random_uuid(),$1,$2,'weight','Bulk QA',date '2024-01-01'+i FROM generate_series(1,300) AS i",
          [userA.id, other],
        ),
      );
      const bulk = await json("GET", "/pets/" + other, A);
      assert.equal(bulk.records.length, 300);
      assert(bulk.records[0].day >= bulk.records[299].day);
    },
  );
  await t.test(
    "second independent session for same owner, expiry and logout isolation",
    async () => {
      const raw = randomBytes(24).toString("base64url"),
        token = createHash("sha256").update(raw).digest("hex");
      await admin((q) =>
        q("INSERT INTO sessions VALUES($1,$2,now()+interval '1 hour')", [
          token,
          userA.id,
        ]),
      );
      const c = "pw_session=" + raw;
      assert.equal((await json("GET", path, c)).records[0].pet_id, pet);
      await admin((q) =>
        q(
          "UPDATE sessions SET expires=now()-interval '1 second' WHERE token=$1",
          [token],
        ),
      );
      await call("GET", path, c, undefined, 401);
      await call("GET", path, A);
    },
  );
  await t.test("isolated export and cascade removal", async () => {
    const ex = await json("GET", "/export", A);
    assert.equal(ex.images.length, 2);
    const manifest=await json("GET","/export?media=separate",A);
    for(const item of manifest.images) {
      assert.equal(item.webp, undefined);
      const content=await call("GET","/media/"+item.id,A);
      assert.deepEqual(content.rawPayload, Buffer.from(ex.images.find((v:any)=>v.id===item.id).webp,"base64"));
    }
    assert(!JSON.stringify(ex).includes(bob));
    await call("DELETE", path + "/albums/" + album, A);
    assert.equal(
      (await get()).records.some((r: any) => r.id === photo),
      false,
    );
    await call("DELETE", path, A, { confirm: pet });
    await call("GET", "/media/" + med, A, undefined, 404);
    await call("DELETE", "/account", A, { confirm: "계정 삭제" });
    await call("GET", "/pets", A, undefined, 401);
    assert.equal((await json("GET", "/pets", B)).length, 2);
    await call("POST", "/logout", B, {});
    await call("GET", "/pets", B, undefined, 401);
  });
  console.log(
    "DB engine",
    await admin((q) => q("SELECT version() AS version")),
  );
});
