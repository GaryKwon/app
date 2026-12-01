import { num, choice, fail, str } from "./domain.ts";
import type { FastifyInstance } from "fastify";
import { admin } from "./db.ts";
const filters: Record<string, string[]> = {
  vet: ['["amenity"="veterinary"]'],
  emergency: [
    '["amenity"="veterinary"]["opening_hours"="24/7"]',
    '["amenity"="veterinary"]["emergency"="yes"]',
  ],
  cafe: ['["amenity"="cafe"]["dog"~"^(yes|leashed|outside)$"]'],
  petcafe: [
    '["amenity"="cafe"]["cuisine"="pet"]',
    '["amenity"="cafe"]["theme"="dog"]',
  ],
  park: ['["leisure"="dog_park"]'],
  shop: ['["shop"="pet"]'],
  groom: ['["shop"="pet_grooming"]'],
  boarding: ['["amenity"="animal_boarding"]'],
};
export function distance(a: number, b: number, c: number, d: number) {
  const rad = Math.PI / 180,
    h =
      Math.sin(((c - a) * rad) / 2) ** 2 +
      Math.cos(a * rad) *
        Math.cos(c * rad) *
        Math.sin(((d - b) * rad) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}
function providerText(value: unknown, limit = 300): string | null {
  return typeof value === "string" ? value.trim().slice(0, limit) || null : null;
}
function website(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
function coordinate(value: unknown, limit: number): number | undefined {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= limit ? n : undefined;
}
export function normalize(raw: any, lat: number, lon: number) {
  const map = new Map();
  if (!Array.isArray(raw?.elements)) return [];
  for (const e of raw.elements.slice(0, 100)) {
    if (!e || typeof e !== "object") continue;
    const a = coordinate(e.lat ?? e.center?.lat, 90),
      b = coordinate(e.lon ?? e.center?.lon, 180);
    if (
      a === undefined || b === undefined ||
      !["node", "way", "relation"].includes(e.type) ||
      !Number.isSafeInteger(e.id) || e.id < 1
    )
      continue;
    const t = e.tags || {},
      id = e.type + "/" + e.id;
    map.set(id, {
      id,
      name: providerText(t["name:ko"]) || providerText(t.name) || "이름 미등록 시설",
      lat: a,
      lon: b,
      km: distance(lat, lon, a, b),
      phone: providerText(t["contact:phone"], 100) || providerText(t.phone, 100),
      web: website(t.website) || website(t["contact:website"]),
      address:
        providerText(t["addr:full"], 500) ||
        [t["addr:city"], t["addr:street"], t["addr:housenumber"]]
          .map((value) => providerText(value, 150))
          .filter(Boolean)
          .join(" "),
      hours: providerText(t.opening_hours, 500),
      dog: providerText(t.dog, 100),
    });
  }
  return [...map.values()].sort((a, b) => a.km - b.km).slice(0, 50);
}
export function registerPlaces(
  app: FastifyInstance,
  fetcher: typeof fetch = fetch,
) {
  const cache = new Map<string, { at: number; data: any }>(),
    inflight = new Map<string, Promise<any>>();
  const last = new Map<string, number>();
  const sweep = setInterval(() => {
    for (const [k, v] of cache)
      if (Date.now() - v.at >= 120000) cache.delete(k);
  }, 10000);
  sweep.unref();
  app.addHook("onClose", () => {
    clearInterval(sweep);
    cache.clear();
  });
  async function cached(key: string, fn: () => Promise<any>) {
    for (const [k, v] of cache)
      if (Date.now() - v.at >= 120000) cache.delete(k);
    const found = cache.get(key);
    if (found && Date.now() - found.at < 120_000) return found.data;
    const provider = key.startsWith("city/") ? "geocode" : "places";
    if (inflight.has(key)) return inflight.get(key);
    if (Date.now() - (last.get(provider) || 0) < 1100 || inflight.size >= 2)
      fail(429, "잠시 후 다시 검색해 주세요.");
    last.set(provider, Date.now());
    const job = (async () => {
      if (process.env.VERCEL) {
        // A shared slot keeps horizontally scaled functions within provider limits.
        const admitted = await admin(q => q(
          "INSERT INTO map_provider_requests(provider,last_request) VALUES($1,clock_timestamp()) ON CONFLICT (provider) DO UPDATE SET last_request=clock_timestamp() WHERE map_provider_requests.last_request < clock_timestamp() - interval '1.1 seconds' RETURNING provider",
          [provider],
        ));
        if (!admitted.length) fail(429, "잠시 후 다시 검색해 주세요.");
      }
      return fn();
    })()
      .then((data) => {
        if (cache.size >= 40) cache.delete(cache.keys().next().value!);
        cache.set(key, { at: Date.now(), data });
        return data;
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, job);
    return job;
  }
  async function remote(url: string, opts: any = {}) {
    try {
      const res = await fetcher(url, {
        ...opts,
        redirect: "error",
        signal: AbortSignal.timeout(14000),
        headers: {
          Accept: "application/json",
          "User-Agent":
            process.env.MAP_USER_AGENT ||
            "PetWorld-Local/1.0 (personal pet journal)",
          ...opts.headers,
        },
      });
      if (!res.ok) {
        await res.body?.cancel();
        fail(
          res.status === 429 ? 429 : 503,
          "지도 제공자가 응답하지 않습니다. 잠시 후 다시 검색하세요.",
        );
      }
      const reader = res.body?.getReader();
      if (!reader) fail(503, "지도 응답을 읽지 못했습니다.");
      const chunks: Uint8Array[] = [];
      let size = 0;
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > 2 * 1024 * 1024) {
            await reader.cancel();
            fail(503, "지도 응답이 너무 큽니다.");
          }
          chunks.push(value);
        }
        return JSON.parse(Buffer.concat(chunks, size).toString("utf8"));
      } finally { reader.releaseLock(); }
    } catch (e: any) {
      if (e.statusCode) throw e;
      fail(503, "지도 제공자에 연결하지 못했습니다. 잠시 후 다시 검색하세요.");
    }
  }
  app.post("/api/places", async (r: any) => {
    const b = r.body,
      lat = +num(b.lat, -90, 90).toFixed(3),
      lon = +num(b.lon, -180, 180).toFixed(3),
      category = choice(b.category, Object.keys(filters)),
      radius = Number(choice(String(b.radius), ["1", "3", "5", "10"]));
    return cached([lat, lon, category, radius].join("/"), async () => {
      const query =
        "[out:json][timeout:10];(" +
        filters[category]
          .map(
            (f) =>
              "nwr" +
              f +
              "(around:" +
              radius * 1000 +
              "," +
              lat +
              "," +
              lon +
              ");",
          )
          .join("") +
        ");out center 100;";
      const url = new URL(
        process.env.OVERPASS_URL ||
          "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
      );
      url.searchParams.set("data", query);
      const data = await remote(url.href);
      if (!data || data.remark || !Array.isArray(data.elements))
        fail(503, "장소 검색이 완료되지 않았습니다.");
      return {
        places: normalize(data, lat, lon),
        source: "OpenStreetMap",
        checked: new Date().toISOString(),
      };
    });
  });
  app.post("/api/geocode", async (r: any) => {
    const term = str(r.body.query, 100, true);
    return cached("city/" + term, async () => {
      const url = new URL(
        process.env.GEOCODE_URL || "https://nominatim.openstreetmap.org/search",
      );
      url.search = new URLSearchParams({
        q: term,
        format: "jsonv2",
        limit: "5",
        "accept-language": "ko,en",
      }).toString();
      const data = await remote(url.href);
      if (!Array.isArray(data)) fail(503, "지역 검색이 완료되지 않았습니다.");
      const locations = [];
      for (const item of data) {
        const name = providerText(item?.display_name, 500);
        const lat = coordinate(item?.lat, 90);
        const lon = coordinate(item?.lon, 180);
        if (name && lat !== undefined && lon !== undefined) locations.push({ name, lat, lon });
        if (locations.length === 5) break;
      }
      return locations;
    });
  });
}
