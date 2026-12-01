import { resolve } from "node:path";
import pg from "pg";
import { readFile, mkdir } from "node:fs/promises";

export type Row = Record<string, any>;
export type Query = (sql: string, params?: any[]) => Promise<Row[]>;
const migrations = await Promise.all(
  [
    "001_petworld.sql",
    "002_room_and_indexes.sql",
    "003_schedule_history.sql",
    "004_map_throttle.sql",
  ].map((file) =>
    readFile(
      resolve("supabase/migrations", file),
      "utf8",
    ),
  ),
);
const dbUrl = process.env.DATABASE_URL;
const dir = process.env.DATA_DIR || ".data";
if (process.env.VERCEL && !dbUrl)
  throw Error("Set DATABASE_URL to a dedicated persistent PostgreSQL database on Vercel.");
if (!dbUrl && dir !== "memory://") await mkdir(dir, { recursive: true });
const embedded = dbUrl
  ? null
  : new (await import("@electric-sql/pglite")).PGlite(dir === "memory://" ? undefined : dir);
const pool = dbUrl ? new pg.Pool({ connectionString: dbUrl, max: process.env.VERCEL ? 2 : 8, connectionTimeoutMillis: 8000, idleTimeoutMillis: 15000 }) : null;
pool?.on("error", () => console.warn("PostgreSQL closed an idle connection."));
export async function transaction<T>(
  owner: string | null,
  fn: (query: Query) => Promise<T>,
): Promise<T> {
  async function run(q: Query) {
    await q("SET LOCAL search_path TO pw,pg_catalog");
    if (owner !== null) {
      await q("SET LOCAL ROLE petworld_member");
      await q("SELECT set_config('pw.viewer',$1,true)", [owner]);
    }
    return fn(q);
  }
  if (embedded)
    return embedded.transaction(async (tx) =>
      run(async (s, p = []) => (await tx.query<Row>(s, p)).rows),
    );
  const c = await pool!.connect();
  try {
    await c.query("BEGIN");
    const val = await run(async (s, p = []) => (await c.query(s, p)).rows);
    await c.query("COMMIT");
    return val;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function migrate() {
  const encoding = await admin((q) => q("SHOW server_encoding"));
  if (encoding[0].server_encoding !== "UTF8")
    throw Error(
      "PetWorld requires a UTF8 database. Create an empty UTF8 database before migration.",
    );
  const sql =
    "CREATE TABLE IF NOT EXISTS public.petworld_migrations(version int PRIMARY KEY);";
  await transaction(null, async (q) => {
    await q("SELECT pg_advisory_xact_lock(21411, 7239)");
    await q(sql);
    await q("LOCK TABLE public.petworld_migrations IN EXCLUSIVE MODE");
    for (const [index, schema] of migrations.entries()) {
      const version = index + 1;
      if (
        (
          await q("SELECT 1 FROM public.petworld_migrations WHERE version=$1", [
            version,
          ])
        ).length
      )
        continue;
      // Execute individual SQL statements including full dollar-quoted function bodies.
      const statements =
        schema.match(
          /(?:\$\$[\s\S]*?\$\$|'(?:''|[^'])*'|[^;$']|\$(?!\$))+;/g,
        ) || [];
      for (const s of statements) await q(s);
      await q("INSERT INTO public.petworld_migrations VALUES($1)", [version]);
    }
  });
}
export const admin = <T>(fn: (q: Query) => Promise<T>) => transaction(null, fn);
export async function closeDb() {
  await embedded?.close();
  await pool?.end();
}
