import Fastify from "fastify";
import cookies from "@fastify/cookie";
import { readFile } from "node:fs/promises";
import limit from "@fastify/rate-limit";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { migrate, closeDb } from "./db.ts";
import { registerAuth, prune, origin } from "./auth.ts";
import { registerStore } from "./store.ts";
import { registerSocial } from "./social.ts";
import { registerPlaces } from "./places.ts";
export async function makeApp(provider: typeof fetch = fetch) {
  await migrate();
  await prune();
  const app = Fastify({
    logger: false,
    bodyLimit: 64 * 1024,
    requestTimeout: 25000,
  });
  app.addHook("preValidation", async (r: any) => {
    if (
      ["POST", "PUT"].includes(r.method) &&
      r.url.startsWith("/api/") &&
      (r.body == null || typeof r.body !== "object" || Array.isArray(r.body))
    )
      throw Object.assign(Error("올바른 입력이 필요합니다."), {
        statusCode: 400,
      });
  });
  app.setErrorHandler((err: any, r, reply) => {
    let status = err.statusCode || 500;
    if (["23503", "23505", "23514", "22P02"].includes(err.code)) status = 409;
    reply
      .code(status)
      .send({
        message:
          err.statusCode && status < 500
            ? err.message
            : status === 409
              ? "다른 기록과 충돌합니다. 새로고침 후 확인하세요."
              : status === 503
                ? "외부 제공자에 연결할 수 없습니다. 다시 시도하세요."
                : "요청을 처리하지 못했습니다.",
      });
  });
  await app.register(cookies);
  await app.register(limit, {
    max: 600,
    timeWindow: 60000,
    allowList: (r) => !/^\/(api|auth)\//.test(r.url),
  });
  registerAuth(app);
  registerStore(app);
  registerSocial(app);
  registerPlaces(app, provider);
  // Vercel serves the static directory directly from its CDN.
  if (!process.env.VERCEL) {
    const { default: files } = await import("@fastify/static");
    await app.register(files, {
      root: resolve("static"),
      prefix: "/static/",
      index: false,
    });
  }
  const shell = await readFile(resolve("static/index.html"), "utf8");
  app.get("/healthz", async () => ({ ok: true }));
  app.get("/robots.txt", async (r, reply) =>
    reply
      .type("text/plain")
      .send("User-agent: *\nDisallow: /app\nDisallow: /api/\nDisallow: /p/\n"),
  );
  app.get("/*", async (r, reply) => {
    if (
      !/^\/(?:$|app(?:\/[^?#]+)?|login|demo(?:\/[^?#]+)?|privacy|terms|p\/p-[\da-f-]+)(?:\?|$)/.test(
        r.url,
      )
    )
      return reply.code(404).send({ message: "페이지를 찾을 수 없습니다." });
    return reply.type("text/html; charset=utf-8").send(shell);
  });
  const cleanup = setInterval(() => void prune().catch(() => {}), 3600000);
  cleanup.unref();
  app.addHook("onClose", () => {
    clearInterval(cleanup);
  });
  return app;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = await makeApp();
  const addr = await app.listen({
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT || 4173),
  });
  console.log("PetWorld " + addr + " (origin " + origin + ")");
  const stop = async () => {
    await app.close();
    await closeDb();
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
