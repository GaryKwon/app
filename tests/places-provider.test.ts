import assert from "node:assert/strict";
import test from "node:test";
import Fastify from "fastify";
import { normalize, registerPlaces } from "../src/places.ts";

test("nearby facility cards keep bounded display fields and valid coordinates", () => {
  const place = { type: "node", id: 1, lat: 37.55, lon: 126.92 };
  const cards = normalize({ elements: [
    null, { ...place, id: 4, lat: true },
    { ...place, tags: { name: "A".repeat(320), phone: ["unknown"], website: "invalid", "contact:website": "https://example.org" } },
    { ...place, id: 2, lon: 181 },
  ] }, 37.55, 126.92);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].name.length, 300);
  assert.equal(cards[0].phone, null);
  assert.equal(cards[0].web, "https://example.org/");
  assert.equal(cards[0].km, 0);
});

test("geocoding returns only usable region options and caps their count", async (t) => {
  const app = Fastify();
  t.after(() => app.close());
  const region = { display_name: "Seoul", lat: "37.55", lon: "126.92" };
  registerPlaces(app, async () => Response.json([
    null, { ...region, lat: [] }, { ...region, lon: true }, { ...region, display_name: {} },
    ...Array.from({ length: 8 }, () => region),
  ]));
  const r = await app.inject({ method: "POST", url: "/api/geocode", payload: { query: "Seoul" } });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(r.json(), Array.from({ length: 5 }, () => ({ name: "Seoul", lat: 37.55, lon: 126.92 })));
});

test("map provider contracts reject redirects and treat a missing collection as unavailable", async (t) => {
  const app = Fastify();
  t.after(() => app.close());
  registerPlaces(app, async (_url, opts) => {
    assert.equal(opts?.redirect, "error");
    return Response.json(null);
  });
  const r = await app.inject({ method: "POST", url: "/api/places", payload: { lat: 37.55, lon: 126.92, category: "vet", radius: 1 } });
  assert.equal(r.statusCode, 503);
});
