import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { admin, type Query } from "./db.ts";
import { fail, str, uuid, localDay } from "./domain.ts";
import { one } from "./store.ts";
const blocked = async (q: Query, a: string, b: string) =>
  !!(
    await q(
      "SELECT 1 FROM blocks WHERE (actor=$1 AND target=$2) OR (actor=$2 AND target=$1)",
      [a, b],
    )
  ).length;
async function lockRelationship(q: Query, a: string, b: string) {
  const key = [a.toLowerCase(), b.toLowerCase()].sort().join("/");
  await q("SELECT pg_advisory_xact_lock(hashtextextended($1,1))", [key]);
}
async function access(q: Query, slug: string, who: any, writing = false) {
  const pet = one(
    await q(
      "SELECT p.id,p.owner_id,p.name,p.species,p.profile,p.visibility,p.slug,p.skin,p.template,p.room,p.archived,a.timezone FROM pets p JOIN accounts a ON a.id=p.owner_id WHERE p.slug=$1" +
        (writing ? " FOR SHARE OF p" : ""),
      [str(slug, 80, true)],
    ),
  );
  const self = who?.id === pet.owner_id;
  if (writing && who && !self) await lockRelationship(q, who.id, pet.owner_id);
  if (
    !self &&
    (pet.archived ||
      pet.visibility === "private" ||
      (who && (await blocked(q, who.id, pet.owner_id))))
  )
    fail(404, "미니홈피를 찾을 수 없습니다.");
  const pair = who ? [who.id, pet.owner_id].sort() : [];
  const rel =
    who && !self
      ? (
          await q(
            "SELECT requester,accepted FROM friendships WHERE a=$1 AND b=$2",
            pair,
          )
        )[0]
      : null;
  if (!self && pet.visibility === "friends" && !rel?.accepted)
    fail(404, "친구에게만 공개한 미니홈피입니다.");
  return { pet, self, friend: rel?.accepted === true, rel };
}
export function registerSocial(app: FastifyInstance) {
  app.get("/api/public/:slug", async (r: any) =>
    admin(async (q) => {
      const { pet, self, friend, rel } = await access(
        q,
        r.params.slug,
        r.account,
      );
      const preview = self && r.query.preview === "public";
      const allow =
        (friend || self) && !preview ? ["public", "friends"] : ["public"];
      const records = await q(
        "SELECT r.id,r.kind,r.title,r.day::text,r.details->>'memo' AS memo,m.id AS media_id FROM records r LEFT JOIN media m ON m.record_id=r.id AND m.purpose='image' WHERE r.pet_id=$1 AND kind IN ('diary','photo') AND coalesce(details->>'draft','')!='yes' AND details->>'visibility'=ANY($2::text[]) ORDER BY r.day DESC LIMIT 100",
        [pet.id, allow],
      );
      const entries = await q(
        "SELECT g.id,g.body,a.nickname,(g.author=$2) AS mine FROM guestbook g JOIN accounts a ON a.id=g.author WHERE pet_id=$1 AND NOT reported AND NOT EXISTS(SELECT FROM blocks b WHERE (b.actor IN ($2,$3) AND b.target=g.author) OR (b.actor=g.author AND b.target IN ($2,$3))) ORDER BY g.created_at DESC LIMIT 50",
        [pet.id, r.account?.id || null, pet.owner_id],
      );
      const stats = (
        await q(
          "SELECT count(*)::int AS total,count(*) FILTER (WHERE day=$2)::int AS today FROM visits WHERE pet_id=$1",
          [pet.id, localDay(pet.timezone)],
        )
      )[0];
      return {
        pet: {
          name: pet.name,
          species: pet.species,
          status: pet.profile.status,
          skin: pet.skin,
          template: pet.template,
          room: pet.room,
          slug: pet.slug,
        },
        records,
        entries,
        stats,
        self,
        preview,
        visibility: self ? pet.visibility : undefined,
        relation: self
          ? "self"
          : friend
            ? "friends"
            : rel
              ? rel.requester === r.account?.id
                ? "sent"
                : "received"
              : "none",
      };
    }),
  );
  app.get("/api/public/:slug/image/:id", async (r: any, reply) => {
    const data = await admin(async (q) => {
      const { pet, friend, self } = await access(q, r.params.slug, r.account);
      return one(
        await q(
          "SELECT encode(m.bytes,'base64') AS data FROM media m JOIN records r ON r.id=m.record_id WHERE m.id=$1 AND m.pet_id=$2 AND m.purpose='image' AND r.kind IN ('diary','photo') AND coalesce(r.details->>'draft','')!='yes' AND r.details->>'visibility'=ANY($3::text[])",
          [
            uuid(r.params.id),
            pet.id,
            friend || self ? ["friends", "public"] : ["public"],
          ],
        ),
      ).data;
    });
    return reply.type("image/webp").send(Buffer.from(data, "base64"));
  });
  app.post(
    "/api/public/:slug/action",
    { config: { rateLimit: { max: 50, timeWindow: "1 minute" } } },
    async (r: any) => {
      const u = r.account || fail(401, "로그인이 필요합니다.");
      return admin(async (q) => {
        const { pet, self, rel } = await access(q, r.params.slug, u, true),
          a = u.id,
          b = pet.owner_id,
          pair = [a, b].sort(),
          body = r.body;
        if (body.action === "blockAuthor") {
          if (!self) fail(403, "소유자만 작성자를 차단할 수 있습니다.");
          const author = one(
            await q("SELECT author FROM guestbook WHERE id=$1 AND pet_id=$2", [
              uuid(body.id),
              pet.id,
            ]),
          ).author;
          if (author === a) fail(400, "자신을 차단할 수 없습니다.");
          await lockRelationship(q, a, author);
          await q("INSERT INTO blocks VALUES($1,$2) ON CONFLICT DO NOTHING", [
            a,
            author,
          ]);
          await q(
            "DELETE FROM friendships WHERE a=$1 AND b=$2",
            [a, author].sort(),
          );
        } else if (
          ["message", "edit", "remove", "report"].includes(body.action)
        ) {
          if (body.action === "message")
            await q(
              "INSERT INTO guestbook(id,pet_id,author,body) VALUES($1,$2,$3,$4)",
              [randomUUID(), pet.id, a, str(body.text, 500, true)],
            );
          if (body.action === "edit")
            one(
              await q(
                "UPDATE guestbook SET body=$4 WHERE id=$1 AND pet_id=$2 AND author=$3 AND NOT reported RETURNING id",
                [uuid(body.id), pet.id, a, str(body.text, 500, true)],
              ),
            );
          if (body.action === "remove")
            one(
              await q(
                "DELETE FROM guestbook WHERE id=$1 AND pet_id=$2 AND (author=$3 OR $4) RETURNING id",
                [uuid(body.id), pet.id, a, self],
              ),
            );
          if (body.action === "report")
            one(
              await q(
                "UPDATE guestbook g SET reported=true WHERE id=$1 AND pet_id=$2 AND NOT reported AND NOT EXISTS(SELECT FROM blocks b WHERE (b.actor IN ($3,$4) AND b.target=g.author) OR (b.actor=g.author AND b.target IN ($3,$4))) RETURNING id",
                [uuid(body.id), pet.id, a, b],
              ),
            );
        } else if (body.action === "visit") {
          if (!self)
            await q(
              "INSERT INTO visits VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
              [pet.id, a, localDay(pet.timezone)],
            );
        } else {
          if (self) fail(400, "자기 계정에는 적용할 수 없습니다.");
          if (body.action === "request")
            await q(
              "INSERT INTO friendships(a,b,requester) VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
              [...pair, a],
            );
          else if (body.action === "accept") {
            if (!rel || rel.requester === a)
              fail(403, "받은 요청만 수락할 수 있습니다.");
            await q(
              "UPDATE friendships SET accepted=true WHERE a=$1 AND b=$2",
              pair,
            );
          } else if (body.action === "unlink" || body.action === "block") {
            await q("DELETE FROM friendships WHERE a=$1 AND b=$2", pair);
            if (body.action === "block")
              await q(
                "INSERT INTO blocks VALUES($1,$2) ON CONFLICT DO NOTHING",
                [a, b],
              );
          } else fail(400, "알 수 없는 작업입니다.");
        }
        return { ok: true };
      });
    },
  );
  app.get("/api/friends", async (r: any) => {
    const u = r.account || fail(401, "로그인이 필요합니다.");
    return admin((q) =>
      q(
        "SELECT f.accepted,f.requester=$1 AS outgoing,a.id,a.nickname,(SELECT slug FROM pets WHERE owner_id=a.id AND (visibility='public' OR (f.accepted AND visibility='friends')) AND NOT archived ORDER BY (visibility='public') DESC,created_at LIMIT 1) AS slug FROM friendships f JOIN accounts a ON a.id=CASE WHEN f.a=$1 THEN f.b ELSE f.a END WHERE $1 IN(f.a,f.b) AND NOT EXISTS(SELECT FROM blocks b WHERE (b.actor=f.a AND b.target=f.b) OR (b.actor=f.b AND b.target=f.a))",
        [u.id],
      ),
    );
  });
  app.post("/api/friends/manage", async (r: any) => {
    const u = r.account || fail(401, "로그인이 필요합니다."),
      other = uuid(r.body.id).toLowerCase(),
      pair = [u.id, other].sort();
    return admin(async (q) => {
      await lockRelationship(q, u.id, other);
      if (await blocked(q, u.id, other))
        fail(404, "친구 관계를 찾을 수 없습니다.");
      if (r.body.action === "accept")
        one(
          await q(
            "UPDATE friendships SET accepted=true WHERE a=$1 AND b=$2 AND requester<>$3 RETURNING a",
            [...pair, u.id],
          ),
        );
      else if (r.body.action === "unlink")
        await q("DELETE FROM friendships WHERE a=$1 AND b=$2", pair);
      else fail(400, "잘못된 요청입니다.");
      return { ok: true };
    });
  });
  app.post("/api/discover", async (r: any) => {
    const term = str(r.body.query, 60, true);
    return admin((q) =>
      q(
        "SELECT slug,name,species FROM pets WHERE visibility='public' AND NOT archived AND (lower(name)=lower($1) OR slug=$1) AND NOT EXISTS (SELECT FROM blocks b WHERE (b.actor=$2 AND b.target=owner_id) OR (b.target=$2 AND b.actor=owner_id)) ORDER BY name LIMIT 20",
        [term, r.account?.id || null],
      ),
    );
  });
}
