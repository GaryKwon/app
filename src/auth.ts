import { randomUUID, randomBytes, createHash } from "node:crypto";
import * as oidc from "openid-client";
import type { FastifyInstance } from "fastify";
import { admin } from "./db.ts";
import { fail } from "./domain.ts";
if (process.env.VERCEL && (!process.env.APP_ORIGIN?.startsWith("https://") || !process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET))
  throw Error("Configure the production HTTPS origin and Google OAuth credentials on Vercel.");
export const uploadMiB = process.env.VERCEL ? 3 : 10;
export const origin = new URL(process.env.APP_ORIGIN || "http://127.0.0.1:4173")
  .origin;
export const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(
  new URL(origin).hostname,
);
const prod = process.env.NODE_ENV === "production";
if (!loopback && !origin.startsWith("https://"))
  throw new Error("Remote APP_ORIGIN requires HTTPS.");
export const localTrial = !process.env.VERCEL && !prod && loopback;
export const googleReady = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
const cookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: origin.startsWith("https:"),
  path: "/",
};
const token = () => randomBytes(32).toString("base64url");
let config: oidc.Configuration | undefined;
async function google() {
  return (config ??= await oidc.discovery(
    new URL("https://accounts.google.com"),
    process.env.GOOGLE_CLIENT_ID!,
    process.env.GOOGLE_CLIENT_SECRET!,
  ));
}
async function session(reply: any, subject: string) {
  const raw = token();
  await admin(async (q) => {
    const [u] = await q(
      "INSERT INTO accounts(id,subject) VALUES($1,$2) ON CONFLICT(subject) DO UPDATE SET subject=EXCLUDED.subject RETURNING id",
      [randomUUID(), subject],
    );
    await q("INSERT INTO sessions VALUES($1,$2,now()+interval '7 days')", [
      digest(raw),
      u.id,
    ]);
  });
  reply.setCookie("pw_session", raw, { ...cookie, maxAge: 604800 });
  return { ok: true };
}
export function registerAuth(app: FastifyInstance) {
  app.decorateRequest("account", null);
  app.addHook("onRequest", async (r: any, reply) => {
    reply
      .header("Referrer-Policy", "strict-origin-when-cross-origin")
      .header("X-Content-Type-Options", "nosniff")
      .header("X-Frame-Options", "DENY")
      .header(
        "Permissions-Policy",
        "geolocation=(self), camera=(), microphone=()",
      );
    reply.header(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    if (origin.startsWith("https:"))
      reply.header("Strict-Transport-Security", "max-age=31536000");
    if (!r.url.startsWith("/static/"))
      reply.header("Cache-Control", "private, no-store");
    if (
      !["GET", "HEAD", "OPTIONS"].includes(r.method) &&
      r.headers.origin !== origin
    )
      fail(403, "요청 출처를 확인할 수 없습니다. 페이지를 새로 여세요.");
    if (r.url.startsWith("/api/") && r.cookies.pw_session)
      r.account = await admin(
        async (q) =>
          (
            await q(
              "SELECT a.id,a.nickname,a.timezone,a.reminder_days,a.selected_pet,(a.subject LIKE 'trial:%') AS trial FROM accounts a JOIN sessions s ON s.owner_id=a.id WHERE s.token=$1 AND s.expires>now() AND ($2 OR a.subject NOT LIKE 'trial:%')",
              [digest(r.cookies.pw_session), localTrial],
            )
          )[0] || null,
      );
  });
  app.get("/api/me", async (r: any) => ({
    account: r.account,
    googleReady,
    uploadMiB,
    localTrial,
  }));
  app.post("/api/trial", async (r, reply) => {
    if (!localTrial || !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(r.ip))
      fail(404, "로컬 체험은 이 기기에서만 사용할 수 있습니다.");
    return session(reply, "trial:" + randomUUID());
  });
  app.get("/auth/google", async (r, reply) => {
    if (!googleReady) return reply.redirect("/login?error=setup");
    try {
      const c = await google(),
        key = token(),
        v = oidc.randomPKCECodeVerifier(),
        state = oidc.randomState(),
        nonce = oidc.randomNonce();
      const url = oidc.buildAuthorizationUrl(c, {
        redirect_uri: origin + "/auth/callback",
        scope: "openid profile",
        response_type: "code",
        state,
        nonce,
        code_challenge_method: "S256",
        code_challenge: await oidc.calculatePKCECodeChallenge(v),
      });
      await admin((q) =>
        q(
          "INSERT INTO oauth_flows VALUES($1,$2,$3,$4,now()+interval '10 minutes')",
          [digest(key), v, nonce, state],
        ),
      );
      reply.setCookie("pw_flow", key, { ...cookie, maxAge: 600 });
      return reply.redirect(url.href);
    } catch {
      return reply.redirect("/login?error=provider");
    }
  });
  app.get("/auth/callback", async (r, reply) => {
    const flow = (
      await admin((q) =>
        q(
          "DELETE FROM oauth_flows WHERE token=$1 AND expires>now() RETURNING *",
          [digest(r.cookies.pw_flow || "")],
        ),
      )
    )[0];
    reply.clearCookie("pw_flow", cookie);
    if (!flow || !googleReady) return reply.redirect("/login?error=expired");
    try {
      const c = await google();
      oidc.enableNonRepudiationChecks(c);
      const result = await oidc.authorizationCodeGrant(
        c,
        new URL(r.url, origin),
        {
          pkceCodeVerifier: flow.verifier,
          expectedState: flow.state,
          expectedNonce: flow.nonce,
          idTokenExpected: true,
        },
      );
      const sub = result.claims()?.sub;
      if (!sub) throw Error();
      await session(reply, "google:" + sub);
      return reply.redirect("/app");
    } catch {
      return reply.redirect("/login?error=cancelled");
    }
  });
  app.post("/api/logout", async (r, reply) => {
    await admin((q) =>
      q("DELETE FROM sessions WHERE token=$1", [
        digest(r.cookies.pw_session || ""),
      ]),
    );
    reply.clearCookie("pw_session", cookie);
    return { ok: true };
  });
  app.delete("/api/account", async (r: any, reply) => {
    if (!r.account) fail(401, "로그인이 필요합니다.");
    if (r.body?.confirm !== "계정 삭제") fail(400, "확인 문구를 입력하세요.");
    await admin((q) => q("DELETE FROM accounts WHERE id=$1", [r.account.id]));
    reply.clearCookie("pw_session", cookie);
    return { ok: true };
  });
}
export async function prune() {
  await admin(async (q) => {
    await q("DELETE FROM sessions WHERE expires<now()");
    await q("DELETE FROM oauth_flows WHERE expires<now()");
    await q(
      "DELETE FROM accounts WHERE subject LIKE 'trial:%' AND NOT EXISTS(SELECT 1 FROM sessions WHERE owner_id=accounts.id)",
    );
  });
}
