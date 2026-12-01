import { build } from "esbuild";
import { access, cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
if (process.env.VERCEL_ENV === "production") {
  const required = ["APP_ORIGIN", "DATABASE_URL", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"];
  const missing = required.filter(name => !process.env[name]?.trim());
  if (missing.length) throw Error("Missing Production configuration: " + missing.join(", "));
  if (!process.env.APP_ORIGIN.startsWith("https://")) throw Error("APP_ORIGIN must use HTTPS.");
}
await import("./build.mjs");

const vercel = resolve(".vercel");
await mkdir(vercel, { recursive: true });
const output = await mkdtemp(join(vercel, "petworld-build-"));
const fn = join(output, "functions", "petworld.func");
const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2));
try {
  await mkdir(join(fn, "static"), { recursive: true });
  await cp("static", join(output, "static", "static"), { recursive: true });
  await cp("static/index.html", join(fn, "static/index.html"));
  await cp("supabase/migrations", join(fn, "supabase/migrations"), { recursive: true });
  await build({ entryPoints: ["src/server.ts"], outfile: join(fn, "server.mjs"),
    platform: "node", format: "esm", packages: "external", bundle: true, target: "node24" });
  await cp("scripts/vercel-entry.mjs", join(fn, "index.mjs"));
  const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
  const unused = new Set(["node_modules/leaflet", "node_modules/@electric-sql/pglite", "node_modules/lucide-static"]);
  for (const [path, meta] of Object.entries(lock.packages)) {
    if (!path || meta.dev || unused.has(path) || path.lastIndexOf("node_modules/") > 0) continue;
    try { await access(path); } catch (error) { if (meta.optional && error.code === "ENOENT") continue; throw error; }
    const dest = join(fn, path);
    await mkdir(dirname(dest), { recursive: true });
    await cp(path, dest, { recursive: true, dereference: true });
  }
  await save(join(fn, ".vc-config.json"), {
    runtime: "nodejs24.x", handler: "index.mjs", launcherType: "Nodejs", supportsResponseStreaming: true
  });
  await save(join(output, "config.json"), {
    version: 3, routes: [
      { handle: "filesystem" },
      { src: "/(.*)", dest: "/petworld" }
    ]
  });
  // The CLI reserves this directory for generated Build Output API artifacts.
  const destination = join(vercel, "output");
  await rm(destination, { recursive: true, force: true });
  await rename(output, destination);
  console.log("Vercel function and static assets built.");
} catch (error) {
  await rm(output, { recursive: true, force: true });
  throw error;
}
