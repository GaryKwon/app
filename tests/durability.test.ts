import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, realpath } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { once } from "node:events";
test("on-disk application survives an independent Node process and cookie session restart", async () => {
  const parent = resolve(".test-data");
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(resolve(parent, "restart-"));
  const port = Number(process.env.QA_RESTART_PORT || 4193),
    url = "http://127.0.0.1:" + port;
  async function start() {
    const proc = spawn(process.execPath, ["src/server.ts"], {
      env: {
        ...process.env,
        APP_ORIGIN: url,
        PORT: String(port),
        DATA_DIR: dir,
        DATABASE_URL: "",
        NODE_ENV: "test",
      },
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    await new Promise<void>((ok, no) => {
      const t = setTimeout(() => {
        proc.kill();
        no(Error("readiness timeout"));
      }, 20000);
      proc.once("exit", (code) => {
        clearTimeout(t);
        no(Error("server exited " + code));
      });
      proc.stdout.on("data", (b) => {
        if (b.toString().includes("PetWorld http")) {
          clearTimeout(t);
          ok();
        }
      });
    });
    return proc;
  }
  let proc = await start(),
    cookie = "";
  const stop = async () => {
    if (proc.exitCode === null && proc.signalCode === null) {
      const finished = once(proc, "exit");
      proc.kill();
      await finished;
    }
  };
  const call = async (method: string, path: string, body?: any) => {
    const r = await fetch(url + "/api" + path, {
      method,
      headers: {
        Origin: url,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    assert(r.ok, r.status + " " + path);
    return r;
  };
  try {
    cookie = (await call("POST", "/trial", {})).headers
      .get("set-cookie")!
      .split(";")[0];
    const pet = await (
      await call("POST", "/pets", { name: "QA persistence", species: "강아지" })
    ).json();
    await call("POST", "/pets/" + pet.id + "/records", {
      kind: "diary",
      title: "Before restart",
      day: "2024-01-01",
    });
    await stop();
    proc = await start();
    const data = await (await call("GET", "/pets/" + pet.id)).json();
    assert.equal(data.records[0].title, "Before restart");
  } finally {
    await stop();
    if (dirname(await realpath(dir)) === (await realpath(parent)))
      await rm(dir, { recursive: true, force: true });
  }
});
