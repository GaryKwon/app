import { makeApp } from "./server.mjs";
import { finished } from "node:stream/promises";

let ready;
async function initialize() {
  const app = await makeApp();
  try {
    await app.ready();
    return app;
  } catch (error) {
    await app.close();
    throw error;
  }
}

export default async function handler(request, response) {
  ready ??= initialize().catch((error) => {
    ready = undefined;
    throw error;
  });
  const app = await ready;
  const sent = finished(response, { readable: false, cleanup: true });
  app.server.emit("request", request, response);
  await sent;
}
