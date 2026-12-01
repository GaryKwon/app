export type Data = Record<string, any>;
export const h = (v: any = "") =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export const icon = (name: string) =>
  '<svg class="ic" aria-hidden="true"><use href="/static/build/icons.svg#' +
  name +
  '"></use></svg>';
export const btn = (label: string, action: string, klass = "", ico = "") =>
  '<button type="button" class="' +
  klass +
  '" data-act="' +
  h(action) +
  '">' +
  (ico ? icon(ico) : "") +
  h(label) +
  "</button>";
export const link = (label: string, url: string, klass = "", ico = "") =>
  '<a class="' +
  klass +
  '" href="' +
  h(url) +
  '">' +
  (ico ? icon(ico) : "") +
  h(label) +
  "</a>";
export const tag = (v: string) => '<span class="tag">' + h(v) + "</span>";
export const empty = (text: string) => '<p class="empty">' + h(text) + "</p>";
export const input = (
  name: string,
  label: string,
  v: any = "",
  type = "text",
  attrs = "",
) =>
  "<label>" +
  h(label) +
  '<input name="' +
  name +
  '" type="' +
  type +
  '" value="' +
  h(v) +
  '" ' +
  attrs +
  "></label>";
export const area = (name: string, label: string, v: any = "", max = 6000) =>
  '<label class="wide">' +
  h(label) +
  '<textarea name="' +
  name +
  '" maxlength="' +
  max +
  '" rows="3">' +
  h(v) +
  "</textarea></label>";
export const select = (
  name: string,
  label: string,
  opts: (string | string[])[],
  v: any,
) =>
  "<label>" +
  h(label) +
  '<select name="' +
  name +
  '">' +
  opts
    .map((o) => {
      const [i, t] = typeof o === "string" ? [o, o] : o;
      return (
        '<option value="' +
        h(i) +
        '" ' +
        (i === v ? "selected" : "") +
        ">" +
        h(t) +
        "</option>"
      );
    })
    .join("") +
  "</select></label>";
export const $ = <T extends HTMLElement = HTMLElement>(
  s: string,
  el: ParentNode = document,
) => el.querySelector<T>(s)!;
export async function api(
  path: string,
  method = "GET",
  body?: any,
  signal?: AbortSignal,
) {
  const res = await fetch("/api" + path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.message || "요청을 처리하지 못했습니다.");
  return data;
}
export function toast(text: string) {
  const el = $("#toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(timer);
  timer = window.setTimeout(() => el.classList.remove("show"), 3500);
}
let timer = 0,
  modalAbort: AbortController | undefined;
export function closeModal() {
  modalAbort?.abort();
  const d = $<HTMLDialogElement>("#dialog");
  if (d.open) d.close();
}
export function modal(
  title: string,
  body: string,
  submit?: (
    data: Data,
    form: HTMLFormElement,
    signal: AbortSignal,
  ) => Promise<void>,
  submitLabel = "저장",
) {
  closeModal();
  const opener =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const ctrl = (modalAbort = new AbortController());
  const d = $<HTMLDialogElement>("#dialog");
  d.innerHTML =
    '<form><div class="modal-head"><h2>' +
    h(title) +
    '</h2><button type="button" aria-label="닫기" data-close>' +
    icon("x") +
    '</button></div><div class="form-grid">' +
    body +
    '</div><p class="form-error" role="alert"></p>' +
    (submit
      ? '<div class="actions"><button type="button" data-close>취소</button><button class="primary" type="submit">' +
        h(submitLabel) +
        "</button></div>"
      : "") +
    "</form>";
  d.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", closeModal),
  );
  d.oncancel = () => ctrl.abort();
  d.onclose = () => {
    if (!d.open && opener?.isConnected) opener.focus({ preventScroll: true });
  };
  d.showModal();
  d.querySelector("form")!.onsubmit = async (e) => {
    e.preventDefault();
    if (!submit) return;
    const f = e.currentTarget as HTMLFormElement,
      save = $<HTMLButtonElement>("button[type=submit]", f);
    if (save.disabled) return;
    save.disabled = true;
    try {
      await submit(Object.fromEntries(new FormData(f)), f, ctrl.signal);
      if (d.open && !ctrl.signal.aborted) d.close();
    } catch (err: any) {
      $(".form-error", f).textContent = err.message;
    } finally {
      save.disabled = false;
    }
  };
}
export const today = (tz = "Asia/Seoul") =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const days = (a: string, b: string) =>
  Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
export const shortDay = (s: string) => s?.slice(5).replace("-", ".") || "";
import { isoPos } from "./grid.ts";
export const furniture = [
  "화분",
  "밥그릇",
  "공",
  "쿠션",
  "조명",
  "곰 인형",
  "바구니",
  "책",
  "꽃병",
  "스툴",
  "시계",
  "선물",
];
export function room(p: Data, edit = false) {
  const items = [
    ...(p.room || []).map((it: any, i: number) => ({ ...it, i })),
  ].sort((a, b) => a.x + a.y - b.x - b.y);
  return (
    '<div class="scene skin-' +
    h(p.skin) +
    '" role="group" aria-label="아이소메트릭 미니룸"><span class="scene-label">' +
    icon("sun") +
    " " +
    (({ garden: "유리 온실", study: "작은 서재" } as Data)[p.template] ||
      "햇살 거실") +
    '</span><div class="stage"><img class="backdrop" src="/static/art/' +
    (({ garden: "room-garden", study: "room-study" } as Data)[p.template] ||
      "room") +
    '.png" alt="미니룸 배경"><span class="room-pet" role="img" aria-label="' +
    h(p.species) +
    '">' +
    (["강아지", "고양이"].includes(p.species)
      ? '<img src="/static/art/' +
        (p.species === "고양이" ? "cat" : "pet") +
        '.png" alt="">'
      : icon("paw-print")) +
    "</span>" +
    items
      .map((it) => {
        const pos = isoPos(it.x, it.y);
        return (
          "<" +
          (edit
            ? 'button type="button" data-item="' + it.i + '"'
            : 'span role="img"') +
          ' class="furniture" aria-label="' +
          furniture[it.item] +
          '" style="left:' +
          pos.left +
          "%;top:" +
          pos.top +
          "%;background-position:" +
          ((it.item % 4) * 100) / 3 +
          "% " +
          Math.floor(it.item / 4) * 50 +
          "%;transform:translate(-50%,-85%) scaleX(" +
          (it.flip ? -1 : 1) +
          ')"></' +
          (edit ? "button" : "span") +
          ">"
        );
      })
      .join("") +
    "</div></div>"
  );
}
export const names: Record<string, string> = {
  home: "미니홈피",
  diary: "다이어리",
  albums: "사진첩",
  health: "건강수첩",
  vaccine: "예방접종",
  calendar: "캘린더",
  places: "주변 탐색",
  room: "미니룸",
  friends: "친구펫",
  walk: "산책 기록",
  settings: "설정",
};
export const icons: Record<string, string> = {
  home: "house",
  diary: "book-open",
  albums: "images",
  health: "heart-pulse",
  vaccine: "syringe",
  calendar: "calendar-days",
  places: "map-pin",
  room: "armchair",
  friends: "users",
  walk: "footprints",
  settings: "settings",
};
export const kindLabels: Record<string, string> = {
  diary: "다이어리",
  photo: "사진",
  weight: "체중",
  visit: "진료",
  medicine: "약·예방약",
  dose: "투여",
  allergy: "특이사항",
  walk: "산책",
  event: "일정",
  vaccine: "접종 이력",
  favorite: "즐겨찾기",
};
export const emptyBundle = () => ({
  pet: {},
  records: [],
  schedules: [],
  albums: [],
  portrait: null,
});
export function demoBundle(): Data {
  const now = today(),
    shift = (n: number) =>
      new Date(Date.parse(now) + 86400000 * n).toISOString().slice(0, 10);
  const pet = {
    name: "보리",
    species: "강아지",
    profile: {
      breed: "웰시코기",
      sex: "여아",
      birthday: "2021-04-12",
      adopted: "2021-06-05",
      mood: "행복",
      status: "오늘도 산책 갈 준비 완료!",
      bio: "햇살과 산책을 좋아하는 보리의\n소소한 하루를 모아요.",
    },
    skin: "blue",
    room: [],
    room_version: 0,
  };
  const records: Data[] = [
    "잔디 위에서 한 컷",
    "바람을 가르며",
    "바다를 만난 날",
  ].map((title, i) => ({
    id: "photo" + i,
    kind: "photo",
    title,
    day: shift(-i * 2),
    src: "/static/art/photo-" + (i + 1) + ".jpg",
    details: {},
  }));
  records.push(
    ...[
      "오후 햇살 속 동네 산책",
      "새 장난감이 생긴 날",
      "보리와 바닷가 나들이",
    ].map((title, i) => ({
      id: "diary" + i,
      kind: "diary",
      title,
      day: shift(-i - 1),
      details: {
        memo: [
          "풀밭에 한참 앉아 바람 냄새를 맡았다. 보리가 먼저 일어날 때까지 함께 쉬었다.",
          "작은 공을 물고 집 안을 몇 바퀴나 뛰었다.",
          "처음 보는 파도에 잠깐 멈췄다가 모래 위에 발자국을 남겼다.",
        ][i],
      },
    })),
  );
  records.push(
    {
      id: "v1",
      kind: "vaccine",
      title: "예방접종 방문 기록",
      day: shift(-10),
      details: { clinic: "예시 동물병원" },
    },
    {
      id: "w1",
      kind: "weight",
      title: "아침 체중",
      day: shift(-3),
      details: { kg: 9.2, value: 9.2, unit: "kg" },
    },
  );
  return {
    pet,
    records,
    schedules: [
      {
        id: "s1",
        title: "보리 예방접종 예약",
        due: shift(7),
        state: "planned",
      },
    ],
    albums: [],
    portrait: null,
  };
}
export const photoUrl = (r: any, thumb = false) =>
  r.src ||
  (r.media_id ? "/api/media/" + r.media_id + (thumb ? "?size=thumb" : "") : "");
export let fileLimitMiB = 10;
export function setFileLimitMiB(n: number) { fileLimitMiB = n === 3 ? 3 : 10; }
export async function readUpload(f: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
    throw Error("JPEG, PNG, WebP 정지 사진을 선택하세요.");
  if (f.size > fileLimitMiB * 1024 * 1024) throw Error(fileLimitMiB + "MB 이하의 사진을 선택하세요.");
  const data = await new Promise<string>((ok, no) => {
    const reader = new FileReader();
    reader.onload = () => ok(String(reader.result).split(",")[1]);
    reader.onerror = no;
    reader.readAsDataURL(f);
  });
  return { data, name: f.name, type: f.type };
}
