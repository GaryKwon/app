import { randomUUID } from "node:crypto";
export class Problem extends Error {
  statusCode: number;
  constructor(code: number, msg: string) {
    super(msg);
    this.statusCode = code;
  }
}
export function fail(code: number, msg: string): never {
  throw new Problem(code, msg);
}
export function str(x: unknown, max = 150, required = false) {
  if (x == null) x = "";
  if (typeof x !== "string" || x.trim().length > max || (required && !x.trim()))
    fail(400, "입력한 내용과 길이를 확인해 주세요.");
  return x.trim();
}
export function uuid(x: any) {
  if (
    typeof x !== "string" ||
    !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x)
  )
    fail(400, "잘못된 식별자입니다.");
  return x;
}
export function choice(x: any, list: readonly string[]) {
  if (!list.includes(x)) fail(400, "선택 항목을 확인하세요.");
  return x as string;
}
export function date(x: any) {
  if (
    typeof x !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(x) ||
    !Number.isFinite(Date.parse(x)) ||
    new Date(x).toISOString().slice(0, 10) !== x
  )
    fail(400, "올바른 날짜를 입력하세요.");
  return x;
}
export function localDay(tz = "Asia/Seoul", now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function num(x: any, min: number, max: number) {
  if (
    (typeof x !== "number" && (typeof x !== "string" || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim()))) ||
    !Number.isFinite(Number(x)) ||
    +x < min ||
    +x > max
  )
    fail(400, "숫자 범위를 확인하세요.");
  return Number(x);
}
export const species = ["강아지", "고양이", "토끼", "햄스터", "새", "기타"];
export const skins = ["blue", "sage", "rose", "lavender", "cream"];
export const kinds = [
  "diary",
  "photo",
  "weight",
  "visit",
  "medicine",
  "dose",
  "allergy",
  "walk",
  "event",
  "vaccine",
  "favorite",
];
export function profile(b: any) {
  const p = b.profile || {};
  const data: Record<string, any> = {};
  for (const k of [
    "breed",
    "sex",
    "neutered",
    "status",
    "bio",
    "mood",
    "birthPrecision",
  ])
    data[k] = str(p[k], k === "bio" ? 800 : 100);
  for (const k of ["birthday", "adopted"]) if (p[k]) data[k] = date(p[k]);
  return {
    name: str(b.name, 50, true),
    species: choice(b.species, species),
    profile: data,
  };
}
export function record(b: any, tz: string) {
  const kind = choice(b.kind, kinds),
    title = str(b.title, 150, true),
    day = date(b.day),
    d = b.details || {},
    details: Record<string, any> = {};
  if (kind === "vaccine" && day > localDay(tz))
    fail(400, "완료한 접종은 미래 날짜로 기록할 수 없습니다.");
  const fields: Record<string, string[]> = {
    diary: ["memo", "tags", "visibility", "draft"],
    photo: ["memo", "visibility"],
    vaccine: [
      "memo",
      "clinic",
      "vet",
      "product",
      "manufacturer",
      "lot",
      "method",
      "series",
      "category",
      "currency",
    ],
    weight: ["memo", "unit"],
    visit: [
      "memo",
      "clinic",
      "vet",
      "reason",
      "treatment",
      "prescription",
      "currency",
    ],
    medicine: ["memo", "dose", "method", "unit"],
    dose: ["memo", "dose"],
    allergy: ["memo"],
    walk: ["memo", "place", "startTime"],
    event: ["memo", "category"],
    favorite: ["providerId", "memo"],
  };
  for (const f of fields[kind])
    details[f] = str(d[f], f === "memo" ? 6000 : 180);
  if (["diary", "photo"].includes(kind))
    details.visibility = choice(d.visibility || "private", [
      "private",
      "public",
      "friends",
    ]);
  if (kind === "weight") {
    details.unit = choice(d.unit || "kg", ["kg", "lb"]);
    details.value = num(d.value, 0.001, 10000);
    details.kg = +(
      details.value * (details.unit === "lb" ? 0.45359237 : 1)
    ).toFixed(4);
  }
  if (kind === "walk") {
    details.minutes = num(d.minutes, 0, 1440);
    details.km = num(d.km, 0, 1000);
  }
  if (
    kind === "favorite" &&
    !/^(node|way|relation)\/\d+$/.test(details.providerId)
  )
    fail(400, "장소 ID를 확인하세요.");
  if (
    ["vaccine", "visit"].includes(kind) &&
    d.cost !== undefined &&
    d.cost !== ""
  )
    details.cost = num(d.cost, 0, 1e10).toFixed(2);
  if (kind === "medicine" && d.end) {
    details.end = date(d.end);
    if (details.end < day) fail(400, "종료일을 확인하세요.");
  }
  if (kind === "visit" && d.followup) details.followup = date(d.followup);
  return {
    id: b.id ? uuid(b.id) : randomUUID(),
    kind,
    title,
    day,
    details,
    album: b.album_id ? uuid(b.album_id) : null,
  };
}
export function validateRoom(b: any) {
  if (!Array.isArray(b.items) || b.items.length > 30)
    fail(400, "가구는 30개까지 배치할 수 있습니다.");
  return b.items.map((it: any) => {
    if (!it || typeof it !== "object") fail(400, "잘못된 가구입니다.");
    for (const key of ["item", "x", "y"])
      if (!Number.isInteger(it[key])) fail(400, "잘못된 가구 좌표입니다.");
    return {
      item: num(it.item, 0, 11),
      x: num(it.x, 0, 8),
      y: num(it.y, 0, 8),
      flip: it.flip === true,
    };
  });
}
export function dateDiff(a: string, b: string) {
  return Math.round((Date.parse(date(a)) - Date.parse(date(b))) / 86400000);
}
