import sharp from "sharp";
import { uploadMiB } from "./auth.ts";
import { randomUUID } from "node:crypto";
import {
  fail,
  uuid,
  date,
  record,
  choice,
  str,
  validateRoom,
  skins,
  profile,
} from "./domain.ts";
import { transaction, admin, type Query } from "./db.ts";
import type { FastifyInstance } from "fastify";
export const one = (rows: any[]) =>
  rows[0] || fail(404, "페이지나 기록을 찾을 수 없습니다.");
export const owned = async (q: Query, id: string) =>
  one(await q("SELECT * FROM pets WHERE id=$1", [uuid(id)]));
const recordSelect =
  "SELECT r.id,r.pet_id,r.kind,r.title,r.day::text,r.details,r.album_id,r.updated_at,m.id AS media_id FROM records r LEFT JOIN media m ON m.record_id=r.id";
export async function bundle(q: Query, id: string) {
  const pet = await owned(q, id);
  const records = await q(
    recordSelect + " WHERE r.pet_id=$1 ORDER BY r.day DESC,r.created_at DESC",
    [id],
  );
  return {
    pet,
    records,
    schedules: await q(
      "SELECT id,title,due::text,state,source_id,completed_id FROM schedules WHERE pet_id=$1 ORDER BY due",
      [id],
    ),
    albums: await q(
      "SELECT id,name FROM albums WHERE pet_id=$1 ORDER BY name",
      [id],
    ),
    portrait:
      (
        await q("SELECT id FROM media WHERE pet_id=$1 AND purpose='profile'", [
          id,
        ])
      )[0]?.id || null,
  };
}
export async function safeImage(input: any) {
  if (
    !input ||
    typeof input.data !== "string" ||
    input.data.length > 14_000_000
  )
    fail(400, "사진 크기를 확인하세요.");
  const buf = Buffer.from(input.data, "base64");
  if (buf.length > uploadMiB * 1024 * 1024)
    fail(413, uploadMiB + "MB 이하의 사진을 선택하세요.");
  const types: any = {
    jpeg: ["image/jpeg", /\.jpe?g$/i],
    png: ["image/png", /\.png$/i],
    webp: ["image/webp", /\.webp$/i],
  };
  const supplied = Object.entries(types).find(([, definition]: [string, any]) =>
    input.type === definition[0] && typeof input.name === "string" && definition[1].test(input.name))?.[0];
  const magic = buf.subarray(0, 12);
  const headerMatches = supplied === "jpeg" ? magic.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    : supplied === "png" ? magic.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    : supplied === "webp" && magic.toString("ascii",0,4) === "RIFF" && magic.toString("ascii",8,12) === "WEBP";
  if (!headerMatches) fail(400, "사진 형식과 확장자를 확인하세요.");
  try {
    const image = sharp(buf, {
      limitInputPixels: 24_000_000,
      failOn: "warning",
    });
    const meta = await image.metadata();
    const type = types[meta.format || ""];
    if (
      !type ||
      input.type !== type[0] ||
      !type[1].test(input.name) ||
      Number(meta.pages || 1) > 1
    )
      fail(400, "JPEG, PNG, WebP 정지 사진만 첨부할 수 있습니다.");
    const make = (width: number) =>
      image
        .clone()
        .rotate()
        .resize({
          width,
          height: width,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 83 })
        .toBuffer();
    return {
      full: (await make(2048)).toString("base64"),
      thumb: (await make(480)).toString("base64"),
    };
  } catch {
    fail(400, "파일을 읽을 수 없습니다. 사진 형식과 해상도를 확인하세요.");
  }
}
async function putMedia(
  q: Query,
  owner: string,
  pet: string,
  rec: string | null,
  purpose: string,
  img: any,
) {
  if (rec) await q("DELETE FROM media WHERE record_id=$1", [rec]);
  else
    await q("DELETE FROM media WHERE pet_id=$1 AND purpose='profile'", [pet]);
  const usage = await q(
    "SELECT coalesce(sum(octet_length(bytes)+octet_length(thumb)),0)::text AS size FROM media",
  );
  if (
    Number(usage[0].size) + (img.full.length + img.thumb.length) * 0.75 >
    64 * 1024 * 1024
  )
    fail(413, "계정 사진 용량 64MB를 초과했습니다.");
  await q(
    "INSERT INTO media VALUES($1,$2,$3,$4,$5,decode($6,'base64'),decode($7,'base64'))",
    [randomUUID(), owner, pet, rec, purpose, img.full, img.thumb],
  );
}
export function registerStore(app: FastifyInstance) {
  const route = (
    method: any,
    path: string,
    fn: (q: Query, u: any, r: any) => Promise<any>,
  ) =>
    app.route({
      method,
      url: "/api" + path,
      ...(["POST", "PUT"].includes(method) && ["/pets", "/pets/:pet", "/pets/:pet/records", "/pets/:pet/records/:id"].includes(path)
        ? { bodyLimit: Math.ceil(uploadMiB * 1024 * 1024 * 4 / 3) + 64 * 1024 }
        : {}),
      onRequest: async (r: any) => { if (!r.account) fail(401, "로그인이 필요합니다."); },
      handler: async (r: any) => {
        const u = r.account || fail(401, "로그인이 필요합니다.");
        return transaction(u.id, async (q) => {
          if (method !== "GET")
            await q("SELECT pg_advisory_xact_lock(hashtextextended($1,0))", [
              u.id,
            ]);
          if (r.params.pet) await owned(q, r.params.pet);
          return fn(q, u, r);
        });
      },
    });
  route("GET", "/pets", async (q) =>
    q("SELECT * FROM pets ORDER BY created_at"),
  );
  route("POST", "/pets", async (q, u, r) => {
    const p = profile(r.body),
      id = r.body.id ? uuid(r.body.id) : randomUUID();
    if ((await q("SELECT 1 FROM pets WHERE id=$1", [id])).length) return { id };
    if ((await q("SELECT 1 FROM pets LIMIT 31")).length >= 30)
      fail(400, "펫은 30마리까지 등록할 수 있습니다.");
    await q(
      "INSERT INTO pets(id,owner_id,name,species,profile,slug) VALUES($1,$2,$3,$4,$5,$6)",
      [id, u.id, p.name, p.species, p.profile, "p-" + id.slice(0, 18)],
    );
    if (r.body.file)
      await putMedia(
        q,
        u.id,
        id,
        null,
        "profile",
        await safeImage(r.body.file),
      );
    return { id };
  });
  route("GET", "/pets/:pet", async (q, u, r) => bundle(q, r.params.pet));
  route("PUT", "/pets/:pet", async (q, u, r) => {
    const p = profile(r.body);
    await q(
      "UPDATE pets SET name=$2,species=$3,profile=$4,visibility=$5,archived=$6 WHERE id=$1",
      [
        r.params.pet,
        p.name,
        p.species,
        p.profile,
        choice(r.body.visibility || "private", [
          "public",
          "private",
          "friends",
        ]),
        r.body.archived === true,
      ],
    );
    if (r.body.file)
      await putMedia(
        q,
        u.id,
        r.params.pet,
        null,
        "profile",
        await safeImage(r.body.file),
      );
    return { ok: true };
  });
  route("DELETE", "/pets/:pet", async (q, u, r) => {
    if (r.body?.confirm !== r.params.pet) fail(400, "삭제 확인이 필요합니다.");
    await q("DELETE FROM pets WHERE id=$1", [r.params.pet]);
    return { ok: true };
  });
  route("PUT", "/pets/:pet/room", async (q, u, r) => {
    const items = validateRoom(r.body),
      skin = choice(r.body.skin, skins);
    if (
      !(
        await q(
          "UPDATE pets SET room=$2,skin=$3,template=$5,room_version=room_version+1 WHERE id=$1 AND room_version=$4 RETURNING id",
          [
            r.params.pet,
            JSON.stringify(items),
            skin,
            r.body.version,
            choice(r.body.template || "classic", [
              "classic",
              "garden",
              "study",
            ]),
          ],
        )
      ).length
    )
      fail(409, "다른 창에서 방을 수정했습니다. 다시 불러온 뒤 적용하세요.");
    return { ok: true };
  });
  for (const method of ["POST", "PUT"])
    route(
      method,
      "/pets/:pet/records" + (method === "PUT" ? "/:id" : ""),
      async (q, u, r) => {
        const pet = r.params.pet,
          b = r.body,
          v = record(b, u.timezone),
          id = method === "PUT" ? uuid(r.params.id) : v.id;
        const existing = (
          await q("SELECT kind FROM records WHERE id=$1 AND pet_id=$2", [
            id,
            pet,
          ])
        )[0];
        if (existing && existing.kind !== v.kind)
          fail(409, "기록 종류를 바꿀 수 없습니다.");
        if (method === "POST" && existing) return { id };
        if (method === "PUT" && !existing)
          fail(404, "기록을 찾을 수 없습니다.");
        if (
          v.album &&
          !(
            await q("SELECT 1 FROM albums WHERE id=$1 AND pet_id=$2", [
              v.album,
              pet,
            ])
          ).length
        )
          fail(400, "사진첩을 확인하세요.");
        if (method === "POST")
          await q(
            "INSERT INTO records(id,owner_id,pet_id,kind,title,day,details,album_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
            [id, u.id, pet, v.kind, v.title, v.day, v.details, v.album],
          );
        else
          await q(
            "UPDATE records SET title=$2,day=$3,details=$4,album_id=$5,updated_at=now() WHERE id=$1",
            [id, v.title, v.day, v.details, v.album],
          );
        if (b.file)
          await putMedia(
            q,
            u.id,
            pet,
            id,
            v.kind === "vaccine"
              ? "certificate"
              : v.kind === "visit"
                ? "document"
                : "image",
            await safeImage(b.file),
          );
        else if (b.removeFile)
          await q("DELETE FROM media WHERE record_id=$1", [id]);
        if (
          v.kind === "photo" &&
          !(await q("SELECT 1 FROM media WHERE record_id=$1", [id])).length
        )
          fail(400, "사진을 첨부해 주세요.");
        if (v.kind === "vaccine") {
          if (b.completeSchedule) {
            const done = await q(
              "UPDATE schedules SET state='done',completed_id=$3 WHERE id=$1 AND pet_id=$2 AND state='planned' RETURNING id",
              [uuid(b.completeSchedule), pet, id],
            );
            if (!done.length) fail(409, "이미 처리된 일정입니다.");
          }
          if (b.nextDue) {
            const due = date(b.nextDue);
            if (due < v.day) fail(400, "다음 예정일은 접종일 이후여야 합니다.");
            await q(
              "INSERT INTO schedules(id,pet_id,owner_id,title,due,source_id) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(source_id) WHERE state='planned' DO UPDATE SET title=EXCLUDED.title,due=EXCLUDED.due",
              [randomUUID(), pet, u.id, v.title, due, id],
            );
          } else if (b.cancelNext === true)
            await q(
              "UPDATE schedules SET state='cancelled' WHERE source_id=$1 AND state='planned'",
              [id],
            );
        }
        return { id };
      },
    );
  route("DELETE", "/pets/:pet/records/:id", async (q, u, r) => {
    const id = uuid(r.params.id),
      pet = r.params.pet;
    await q(
      "UPDATE schedules SET state='planned',completed_id=null WHERE completed_id=$1 AND pet_id=$2",
      [id, pet],
    );
    await q(
      "UPDATE schedules SET state='cancelled' WHERE source_id=$1 AND pet_id=$2 AND state='planned'",
      [id, pet],
    );
    one(
      await q("DELETE FROM records WHERE id=$1 AND pet_id=$2 RETURNING id", [
        id,
        pet,
      ]),
    );
    return { ok: true };
  });
  route("POST", "/pets/:pet/schedules", async (q, u, r) => {
    const b = r.body,
      id = uuid(b.id);
    await q(
      "INSERT INTO schedules(id,pet_id,owner_id,title,due) VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING",
      [id, r.params.pet, u.id, str(b.title, 150, true), date(b.due)],
    );
    return { id };
  });
  route("PUT", "/pets/:pet/schedules/:id", async (q, u, r) => {
    const b = r.body;
    one(
      await q(
        "UPDATE schedules SET title=$3,due=$4,state=$5 WHERE pet_id=$1 AND id=$2 AND state='planned' RETURNING id",
        [
          r.params.pet,
          uuid(r.params.id),
          str(b.title, 150, true),
          date(b.due),
          choice(b.state || "planned", ["planned", "cancelled"]),
        ],
      ),
    );
    return { ok: true };
  });
  route("POST", "/pets/:pet/albums", async (q, u, r) => {
    const id = randomUUID();
    await q("INSERT INTO albums VALUES($1,$2,$3,$4)", [
      id,
      r.params.pet,
      u.id,
      str(r.body.name, 100, true),
    ]);
    return { id };
  });
  route("PUT", "/pets/:pet/albums/:id", async (q, u, r) => {
    one(
      await q(
        "UPDATE albums SET name=$3 WHERE pet_id=$1 AND id=$2 RETURNING id",
        [r.params.pet, uuid(r.params.id), str(r.body.name, 100, true)],
      ),
    );
    return { ok: true };
  });
  route("DELETE", "/pets/:pet/albums/:id", async (q, u, r) => {
    one(
      await q("DELETE FROM albums WHERE pet_id=$1 AND id=$2 RETURNING id", [
        r.params.pet,
        uuid(r.params.id),
      ]),
    );
    return { ok: true };
  });
  app.get("/api/media/:id", async (r: any, reply) => {
    const u = r.account || fail(401, "로그인이 필요합니다.");
    const img = await transaction(u.id, async (q) =>
      one(
        await q(
          "SELECT encode(" +
            (r.query.size === "thumb" ? "thumb" : "bytes") +
            ",'base64') AS data FROM media WHERE id=$1",
          [uuid(r.params.id)],
        ),
      ),
    );
    return reply.type("image/webp").send(Buffer.from(img.data, "base64"));
  });
  route("GET", "/export", async (q, u, r) => {
    const result = [];
    for (const pet of await q("SELECT id FROM pets"))
      result.push(await bundle(q, pet.id));
    return {
      schema: 1,
      account: {
        nickname: u.nickname,
        timezone: u.timezone,
        reminder_days: u.reminder_days,
        selected_pet: u.selected_pet,
      },
      pets: result,
      images: await q(
        r.query.media === "separate" ? "SELECT id,pet_id,record_id,purpose FROM media" : "SELECT id,pet_id,record_id,purpose,encode(bytes,'base64') AS webp FROM media",
      ),
    };
  });
  app.put("/api/settings", async (r: any) => {
    const u = r.account || fail(401, "로그인이 필요합니다."),
      b = r.body;
    const zone = str(b.timezone, 80, true);
    try {
      new Intl.DateTimeFormat("ko", { timeZone: zone });
    } catch {
      fail(400, "시간대를 확인하세요.");
    }
    const days = Number(b.reminder_days);
    if (!Number.isInteger(days) || days < 0 || days > 365)
      fail(400, "알림 일수를 확인하세요.");
    await admin(async (q) => {
      if (
        b.selected_pet &&
        !(
          await q("SELECT id FROM pets WHERE owner_id=$1 AND id=$2", [
            u.id,
            uuid(b.selected_pet),
          ])
        ).length
      )
        fail(404, "펫을 찾을 수 없습니다.");
      await q(
        "UPDATE accounts SET nickname=$2,timezone=$3,reminder_days=$4,selected_pet=$5 WHERE id=$1",
        [u.id, str(b.nickname, 50, true), zone, days, b.selected_pet || null],
      );
    });
    return { ok: true };
  });
}
