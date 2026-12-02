import {
  h,
  btn,
  link,
  icon,
  tag,
  closeModal,
  input,
  area,
  select,
  $,
  modal,
  api,
  toast,
  room,
  empty,
  today,
  days,
  shortDay,
  names,
  icons,
  furniture,
  kindLabels,
  demoBundle,
  photoUrl,
  setFileLimitMiB,
  type Data,
} from "./ui.ts";
import { petForm, recordForm, scheduleForm } from "./forms.ts";
import { gridPoint, isoPos } from "./grid.ts";
let undoStates: Data[] = [],
  redoStates: Data[] = [];
const roomState = () => ({
  items: structuredClone(editItems),
  skin,
  template,
  chosen,
});
function checkpoint() {
  undoStates.push(roomState());
  if (undoStates.length > 35) undoStates.shift();
  redoStates = [];
}
function restoreRoom(state: Data) {
  editItems = state.items;
  skin = state.skin;
  template = state.template;
  chosen = state.chosen;
  editor();
}
let me: Data = {},
  pets: Data[] = [],
  data: Data = demoBundle(),
  pet: Data = data.pet,
  view = "home",
  demo = true,
  base = "",
  zone = "Asia/Seoul",
  cleanup: () => void = () => {};
let page = 0,
  filter = "",
  since = "",
  until = "",
  group = "",
  chosen = 0,
  editItems: any[] = [],
  skin = "blue",
  template = "classic",
  calendarMonth = "",
  calendarDay = "",
  publicData: Data | null = null,
  publicSlug = "",
  epoch = 0;
const size = 10,
  main = $("#main"),
  auth = () => !!me.account;
const url = (v: string) => (demo ? "/demo/" + v : "/app/" + pet.id + "/" + v);
const nav = (v: string) => link(names[v], url(v), "", icons[v]);
const goto = (path: string, focusPage = false) => {
  history.pushState(null, "", path);
  void boot().then(() => {
    if (!focusPage || location.pathname + location.search !== path) return;
    const heading = main.querySelector<HTMLElement>("h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  });
};
const media = (r: Data) => photoUrl(r, true);
const dateText = (d: string) => d?.replaceAll("-", ".") || "";
const mark = (title: string, extra = "") =>
  '<div class="sectionhead"><h2>' + h(title) + "</h2>" + extra + "</div>";
const more = (v: string) => link("전체 보기", url(v), "more", "chevron-right");
const rows = (k: string) => data.records.filter((r: any) => r.kind === k);
const ctx = () => ({ data, zone, base, reload });
function header() {
  const active = auth(),
    b = me.account;
  $("#header").innerHTML =
    '<div class="topbar"><a class="brand" href="/"><span class="logo">' +
    icon("paw-print") +
    '</span>PetWorld<span class="brand-dot">.</span></a><span class="brand-divider"></span><span class="brand-sub">반려동물 미니홈피</span><div class="top-actions">' +
    (demo
      ? '<span class="demo-flag"><i></i> 데모 미니홈피</span>'
      : b?.trial
        ? '<span class="demo-flag"><i></i> 로컬 체험</span>'
        : "") +
    (active
      ? '<a class="top-btn" href="/app">' +
        icon("paw-print") +
        "<span>" +
        h(b.nickname || "내 계정") +
        "</span></a>"
      : link("로그인", "/login", "top-btn", "log-in")) +
    "</div></div>";
}
function protect(fn: () => void) {
  if (!demo && auth()) {
    fn();
    return;
  }
  modal(
    "내 미니홈피에서 시작하기",
    '<p class="wide">지금 보고 있는 보리의 기록은 가상 예시입니다. 내 계정에서 반려동물을 등록하면 직접 기록하고 꾸밀 수 있어요.</p>' +
      link(auth() ? "내 미니홈피 열기" : "로그인", auth() ? "/app" : "/login", "primary"),
  );
}
function panel() {
  const p = pet.profile || {},
    cover = demo
      ? "/static/art/photo-1.jpg"
      : data.portrait
        ? "/api/media/" + data.portrait + "?size=thumb"
        : pet.species === "고양이"
          ? "/static/art/cat.png"
          : pet.species === "강아지"
            ? "/static/art/portrait.png"
            : "";
  return (
    '<aside class="profile"><div class="profile-kicker"><span>프로필</span>' +
    icon("heart") +
    '</div><div class="print"><div class="tape"></div>' +
    (cover
      ? '<img src="' + h(cover) + '" alt="' + h(pet.name) + ' 프로필">'
      : '<div class="portrait-fallback" aria-label="기본 프로필" role="img">' +
        icon("paw-print") +
        "</div>") +
    '</div><div class="profile-name"><h2>' +
    h(pet.name) +
    "</h2>" +
    icon("paw-print") +
    '</div><div class="profile-tags">' +
    [p.breed || pet.species, p.sex]
      .filter(Boolean)
      .map((x) => tag(x))
      .join(" ") +
    '</div><p class="bio">' +
    h(p.bio || p.status || "아직 작성한 소개가 없습니다.") +
    '</p><div class="mood">' +
    icon("sun") +
    " <b>TODAY</b> " +
    h(p.mood || "기분 미등록") +
    '</div><dl class="facts"><div><dt>생일</dt><dd>' +
    h(dateText(p.birthday) || "미상") +
    "</dd></div><div><dt>함께한 날</dt><dd>" +
    (p.adopted
      ? Math.max(0, days(today(zone), p.adopted) + 1).toLocaleString("ko-KR") +
        "일"
      : "미등록") +
    '</dd></div></dl><div class="profile-bottom">' +
    btn("프로필 편집", "editpet", "plain", "pencil") +
    (demo ? "<small>가상 프로필</small>" : "") +
    "</div>" +
    (!demo
      ? '<label class="switcher">반려동물 전환<select id="switch">' +
        pets
          .map(
            (p) =>
              '<option value="' +
              p.id +
              '" ' +
              (p.id === pet.id ? "selected" : "") +
              ">" +
              h(p.name) +
              (p.archived ? " (보관)" : "") +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        btn("펫 추가", "addpet", "plain", "plus")
      : "") +
    "</aside>"
  );
}
function pagePrivacy() {
  if (demo) return "보리의 예시 기록";
  if (view === "health" || view === "vaccine")
    return icon("lock-keyhole") + " 보호자만 보는 건강 기록";
  const visibility = ({ private: "나만 보기", public: "전체 공개", friends: "친구 공개" } as Data)[pet.visibility];
  return icon(pet.visibility === "public" ? "earth" : "lock-keyhole") + " 미니홈피 · " + h(visibility);
}
function shell() {
  const n = [
    "home",
    "diary",
    "albums",
    "health",
    "vaccine",
    "calendar",
    "places",
    "room",
    "walk",
    "friends",
    "settings",
  ];
  const tabs = n
    .map(
      (v) =>
        '<a href="' +
        url(v) +
        '" ' +
        (v === view ? 'aria-current="page"' : "") +
        ">" +
        icon(icons[v]) +
        h(names[v]) +
        "</a>",
    )
    .join("");
  main.innerHTML =
    '<div class="desk"><div class="deskline"><span>' +
    icon("book-open") +
    " " +
    h(pet.name) +
    "의 기록장</span><span>" +
    h(
      new Intl.DateTimeFormat("ko-KR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: zone,
      })
        .format(new Date())
        .toUpperCase(),
    ) +
    '</span></div><div class="book skin-' +
    h(pet.skin) +
    '"><button type="button" class="index-toggle" aria-controls="book-index" aria-expanded="false">' +
    '<span>' + icon(icons[view]) + h(names[view]) + '</span><span>전체 메뉴 ' + icon("chevron-down") + '</span></button>' +
    '<nav class="tabs" id="book-index" aria-label="미니홈피 메뉴">' +
    tabs +
    '</nav><div class="pages">' +
    panel() +
    '<div class="spine" aria-hidden="true"><i></i><i></i><i></i><i></i></div><section class="paper"><div class="page-heading"><div><div class="folio">' +
    pagePrivacy() +
    "</div><h1>" +
    h(view === "home" ? pet.name + "의 미니홈피" : names[view]) +
    (view === "home"
      ? '<span class="tiny-flower" aria-hidden="true">✿</span>'
      : "") +
    "</h1></div>" +
    (view === "home" ? btn("알림", "alerts", "iconbutton", "bell") : "") +
    '</div><div id="content"></div></section></div></div></div>';
  const toggle = $<HTMLButtonElement>(".index-toggle");
  toggle.onclick = () => toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
  toggle.parentElement!.onkeydown = (event) => {
    if (event.key === "Escape" && toggle.offsetWidth && toggle.getAttribute("aria-expanded") === "true") {
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  };
  const s = $<HTMLSelectElement>("#switch");
  if (s) s.onchange = () => void pickPet(s.value).catch(err=>toast(err.message));
}
function photoCard(r: Data) {
  return (
    '<button class="photo-card" data-act="detail:' +
    h(r.id) +
    '"><img src="' +
    h(media(r)) +
    '" loading="lazy" alt="' +
    h(r.title) +
    '"><strong>' +
    h(r.title) +
    "</strong><small>" +
    h(dateText(r.day)) +
    "</small></button>"
  );
}
function appointmentNote(next?: Data) {
  if (!next) return '<a class="appointment" href="' + url("vaccine") + '">' +
    icon("calendar-days") + '<span>첫 접종 일정 등록하기</span>' + icon("chevron-right") + '</a>';
  const [, month, day] = next.due.split("-");
  return '<a class="appointment" href="' + url("vaccine") + '"><time class="tearoff" datetime="' + h(next.due) +
    '"><span>' + Number(month) + '월</span><b>' + Number(day) + '</b></time><span class="appointment-text"><strong>' +
    h(next.title) + '</strong><small>' + h(dateText(next.due)) + ' · ' + dueText(next) + '</small></span></a>';
}
function home() {
  const next = data.schedules.find((s: Data) => s.state === "planned"),
    diary = rows("diary").slice(0, 3),
    photos = rows("photo").slice(0, 3);
  return (
    '<div class="home-spread"><section class="home-room">' +
    mark("나의 미니룸", link("꾸미기", url("room"), "edit-chip", "palette")) +
    room(pet) +
    (pet.profile.status
      ? '<div class="room-caption">' +
        icon("paw-print") +
        " " +
        h(pet.profile.status) +
        "</div>"
      : "") +
    '</section><section class="care-note"><h2>' + icon("calendar-days") + ' 접종 메모</h2>' +
    appointmentNote(next) +
    '<div class="note-actions">' + btn("일기 쓰기", "new:diary", "", "notebook-pen") +
    link("주변 시설 찾기", url("places"), "", "map-pin") + "</div></section></div>" +
    '<div class="home-bottom"><section>' +
    mark("최근 사진", more("albums")) +
    '<div class="photos mini">' +
    photos.map(photoCard).join("") +
    "</div>" +
    (!photos.length ? empty("첫 사진을 남겨 보세요.") : "") +
    "</section><section>" +
    mark("최근 다이어리", more("diary")) +
    (diary
      .map(
        (r: any) =>
          '<button class="diary-line" data-act="detail:' +
          r.id +
          '"><span>' +
          h(r.title) +
          "</span><small>" +
          shortDay(r.day) +
          "</small></button>",
      )
      .join("") || empty("아직 작성한 일기가 없습니다.")) +
    "</section></div>"
  );
}
function dueText(s: Data) {
  if (s.state === "cancelled") return "취소";
  if (s.state === "done") return "완료";
  const diff = days(s.due, today(zone));
  return diff === 0
    ? "오늘"
    : diff > 0
      ? "D−" + diff
      : "기한 초과 " + -diff + "일";
}
function entry(r: Data) {
  return (
    '<article class="entry"><div><small>' +
    h(dateText(r.day)) +
    " · " +
    h(kindLabels[r.kind]) +
    '</small><h3><button class="textbutton" data-act="detail:' +
    r.id +
    '">' +
    h(r.title) +
    "</button></h3><p>" +
    h(
      r.kind === "weight"
        ? r.details.kg + " kg"
        : r.kind === "walk"
          ? r.details.minutes + "분 · " + r.details.km + " km"
          : r.details.memo || r.details.clinic || "",
    ) +
    "</p></div>" +
    btn("열기", "detail:" + r.id, "plain", "chevron-right") +
    "</article>"
  );
}
function sched(s: Data) {
  return (
    '<article class="entry"><div><small>' +
    dateText(s.due) +
    " · 접종 일정</small><h3>" +
    h(s.title) +
    "</h3>" +
    tag(dueText(s)) +
    "</div>" +
    (s.state === "planned"
      ? '<div class="toolbar">' +
        btn("완료", "complete:" + s.id) +
        btn("수정", "schedule:" + s.id) +
        btn("취소", "cancel:" + s.id) +
        "</div>"
      : "") +
    "</article>"
  );
}
function filterBar(opts: string[][] = []) {
  return (
    '<details class="filterbox" ' +
    (filter || since || until || group ? "open" : "") +
    "><summary>" +
    icon("search") +
    ' 기록 검색·필터</summary><form id="filters" class="filters">' +
    input("q", "검색", filter, "search", 'placeholder="제목 또는 메모"') +
    input("from", "시작일", since, "date") +
    input("to", "종료일", until, "date") +
    (opts.length
      ? select("group", "분류", [["", "전체"], ...opts], group)
      : "") +
    "<button>적용</button></form></details>"
  );
}
const hits = (r: Data, d: string) =>
  (r.title + " " + (r.details?.memo || ""))
    .toLowerCase()
    .includes(filter.toLowerCase()) &&
  (!since || d >= since) &&
  (!until || d <= until);
function paginate(list: any[], render: (v: any) => string, cls = "") {
  const max = Math.max(1, Math.ceil(list.length / size));
  page = Math.min(page, max - 1);
  return (
    '<div class="' +
    cls +
    '">' +
    (list
      .slice(page * size, page * size + size)
      .map(render)
      .join("") || empty("해당하는 기록이 없습니다.")) +
    "</div>" +
    (max > 1
      ? '<div class="toolbar">' +
        btn("이전", "prev") +
        String(page + 1) +
        " / " +
        max +
        btn("다음", "next") +
        "</div>"
      : "")
  );
}
function weightSummary(weights: Data[]) {
  if (!weights.length) return "";
  const latest = weights[0];
  const peak = Math.max(...weights.map((r) => r.details.kg));
  const measurements = weights.map((r) =>
    '<tr><th scope="row">' + h(dateText(r.day)) + '</th><td><meter aria-hidden="true" min="0" max="' +
    peak + '" value="' + r.details.kg + '"></meter>' + h(String(r.details.kg)) + ' kg</td></tr>'
  ).join("");
  return '<section class="weight-summary" aria-label="최근 체중"><div><h2>최근 체중</h2><strong>' +
    h(String(latest.details.kg)) + ' <small>kg</small></strong><time datetime="' + h(latest.day) +
    '">' + h(dateText(latest.day)) + '</time></div>' +
    (weights.length > 1 ? '<details><summary>최근 측정값 ' + weights.length + '건 보기</summary>' +
      '<table><thead><tr><th scope="col">측정일</th><th scope="col">체중</th></tr></thead><tbody>' +
      measurements + '</tbody></table></details>' : '') + '</section>';
}
function renderView() {
  const c = $("#content");
  if (!c) return;
  if (view === "home") c.innerHTML = home();
  if (view === "diary" || view === "walk") {
    const kind = view;
    let list = rows(kind);
    c.innerHTML =
      '<div class="toolbar">' +
      btn(
        kind === "diary" ? "일기 쓰기" : "산책 기록 추가",
        "new:" + kind,
        "primary",
        "plus",
      ) +
      (kind === "diary" ? btn("성장 타임라인", "timeline") : "") +
      "</div>" +
      (kind === "walk"
        ? '<p class="notice">최근 7일 ' +
          list
            .filter(
              (r: Data) =>
                days(today(zone), r.day) >= 0 && days(today(zone), r.day) < 7,
            )
            .reduce((s: number, r: Data) => s + r.details.minutes, 0) +
          "분 · 최근 30일 " +
          list
            .filter(
              (r: Data) =>
                days(today(zone), r.day) >= 0 && days(today(zone), r.day) < 30,
            )
            .reduce((s: number, r: Data) => s + r.details.km, 0)
            .toFixed(1) +
          " km</p>"
        : "") +
      filterBar() +
      paginate(
        list.filter((r: Data) => hits(r, r.day)),
        entry,
      );
  }
  if (view === "albums") {
    const albums = data.albums.map((a: Data) => [a.id, a.name]);
    c.innerHTML =
      '<div class="toolbar">' +
      btn("사진 올리기", "new:photo", "primary", "camera") +
      btn("앨범 만들기", "album:new") +
      (group
        ? btn("앨범 수정", "album:" + group) +
          btn("앨범 삭제", "delalbum:" + group)
        : "") +
      "</div>" +
      filterBar(albums) +
      paginate(
        rows("photo").filter(
          (r: Data) => hits(r, r.day) && (!group || r.album_id === group),
        ),
        photoCard,
        "photos gallery",
      );
  }
  if (view === "health") {
    const choices = ["weight", "visit", "medicine", "dose", "allergy"];
    const weights = rows("weight").slice(0, 12);
    c.innerHTML =
      '<div class="toolbar">' +
      select(
        "healthKind",
        "기록 종류",
        choices.map((k) => [k, kindLabels[k]]),
        "weight",
      ) +
      btn("기록 추가", "newhealth", "primary", "plus") +
      nav("vaccine") +
      "</div>" +
      weightSummary(weights) +
      filterBar(choices.map((k) => [k, kindLabels[k]])) +
      paginate(
        data.records.filter(
          (r: Data) =>
            choices.includes(r.kind) &&
            (!group || r.kind === group) &&
            hits(r, r.day),
        ),
        entry,
      );
  }
  if (view === "vaccine") {
    const planned = data.schedules.filter((s: Data) => s.state === "planned"),
      now = today(zone);
    const list = [
      ...data.schedules.map((s: Data) => ({ ...s, day: s.due })),
      ...rows("vaccine"),
    ]
      .filter(
        (r) =>
          hits(r, r.day) &&
          (!group ||
            group === (r.due ? r.state : "record") ||
            (r.state === "planned" &&
              ((group === "today" && r.day === now) ||
                (group === "overdue" && r.day < now) ||
                (group === "future" && r.day > now)))),
      )
      .sort((a, b) => b.day.localeCompare(a.day));
    c.innerHTML =
      '<div class="notice"><span class="notice-icon">' +
      icon("syringe") +
      "</span><span><small>확인할 접종 일정</small>" +
      (planned.length
        ? "<strong>" + h(planned[0].title) + "</strong><small>" + h(dateText(planned[0].due)) + " · " + dueText(planned[0]) + "</small>"
        : "<strong>등록된 접종 일정이 없습니다.</strong>") +
      '</span></div><div class="stats" role="group" aria-label="접종 일정 필터">' +
      [
        ["future", "예정", planned.filter((s: Data) => s.due > now).length],
        ["today", "오늘", planned.filter((s: Data) => s.due === now).length],
        ["overdue", "기한 초과", planned.filter((s: Data) => s.due < now).length],
      ]
        .map(([key, label, count]) => '<button type="button" data-act="duefilter:' + key +
          '" aria-pressed="' + (group === key) + '">' + label + ' <b>' + count + '</b></button>')
        .join("") +
      '</div><div class="toolbar">' +
      btn("기록 추가", "new:vaccine", "primary", "plus") +
      btn("일정 추가", "schedule:new", "", "calendar-days") +
      btn("CSV", "csv") +
      btn("인쇄", "print") +
      "</div>" +
      filterBar([
        ["record", "완료 이력"],
        ["planned", "미완료 전체"],
        ["future", "다가오는 일정"],
        ["today", "오늘"],
        ["overdue", "기한 초과"],
        ["done", "완료 일정"],
        ["cancelled", "취소 일정"],
      ]) +
      paginate(list, (r) => (r.due ? sched(r) : entry(r)));
  }
  if (view === "calendar") {
    calendarMonth ||= today(zone).slice(0, 7);
    const all = [
      ...data.schedules
        .filter((s: Data) => s.state !== "cancelled")
        .map((s: Data) => ({ title: s.title, day: s.due, kind: "접종" })),
      ...data.records
        .filter((r: Data) => ["event", "medicine", "vaccine"].includes(r.kind))
        .map((r: Data) => ({ ...r, kind: kindLabels[r.kind] })),
      ...rows("visit")
        .filter((r: Data) => r.details.followup)
        .map((r: Data) => ({
          title: r.title,
          day: r.details.followup,
          kind: "재진",
        })),
      ...["birthday", "adopted"]
        .filter((k) => pet.profile[k])
        .map((k) => ({
          title: k === "birthday" ? "생일" : "입양 기념일",
          day: calendarMonth.slice(0, 4) + pet.profile[k].slice(4),
          kind: "기념일",
        })),
    ]
      .filter((v) => v.day.startsWith(calendarMonth))
      .sort((a, b) => a.day.localeCompare(b.day));
    const start = new Date(calendarMonth + "-01T12:00:00Z"),
      end = new Date(
        Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
      ).getUTCDate();
    c.innerHTML =
      '<div class="toolbar">' +
      input("month", "월 선택", calendarMonth, "month") +
      btn("일정 추가", "new:event", "primary", "plus") +
      btn("월 전체", "day:") +
      '</div><div class="calendar">' +
      ["일", "월", "화", "수", "목", "금", "토"]
        .map((s) => "<b>" + s + "</b>")
        .join("") +
      "<i></i>".repeat(start.getUTCDay()) +
      Array.from({ length: end }, (_, i) => {
        const d = calendarMonth + "-" + String(i + 1).padStart(2, "0");
        return (
          '<button data-act="day:' +
          d +
          '" class="' +
          (all.some((r) => r.day === d) ? "has-event " : "") +
          (d === calendarDay ? "picked" : "") +
          '">' +
          (i + 1) +
          "</button>"
        );
      }).join("") +
      "</div>" +
      (all
        .filter((r) => !calendarDay || r.day === calendarDay)
        .map(
          (r) =>
            '<div class="entry">' +
            (r.id
              ? btn(r.title, "detail:" + r.id, "plain")
              : "<span>" + h(r.title) + "</span>") +
            "<small>" +
            h(r.day) +
            " · " +
            h(r.kind) +
            "</small></div>",
        )
        .join("") || empty("선택한 기간에 일정이 없습니다."));
    $<HTMLInputElement>("[name=month]", c).onchange = (e) => {
      calendarMonth = (e.target as HTMLInputElement).value;
      calendarDay = "";
      renderView();
    };
  }
  if (view === "room") editor();
  if (view === "places") {
    c.innerHTML = "<p>지도를 준비하고 있습니다…</p>";
    const seq = epoch;
    import("./map.ts")
      .then(({ explore }) => {
        if (seq !== epoch) return;
        cleanup = explore(
          c,
          async (p) => {
            if (demo) {
              protect(() => {});
              return;
            }
            const added = await api(base + "/records", "POST", {
              kind: "favorite",
              title: p.name,
              day: today(zone),
              details: { providerId: p.id },
            });
            return { id: added.id, title: p.name };
          },
          rows("favorite"),
          async (id) => {
            await api(base + "/records/" + id, "DELETE");
          },
        );
      })
      .catch(() => {
        if (seq === epoch)
          c.innerHTML = empty("지도를 불러오지 못했습니다. 새로고침해 주세요.");
      });
  }
  if (view === "settings") {
    const settingRow = (label: string, value: string, actions: string) =>
      '<div class="setting-row"><span>' +
      h(label) +
      "<small>" +
      h(value) +
      '</small></span><div class="toolbar">' +
      actions +
      "</div></div>";
    c.innerHTML =
      '<section class="prefs"><h2>반려동물</h2>' +
      settingRow(
        pet.name,
        pet.species,
        btn("프로필 편집", "editpet") + btn("펫 추가", "addpet"),
      ) +
      settingRow(
        "미니홈피 공개 범위",
        (
          {
            private: "나만 보기",
            public: "전체 공개",
            friends: "친구 공개",
          } as Data
        )[pet.visibility] || "데모 프로필",
        btn("공개 미리보기", "public"),
      ) +
      "</section>" +
      '<section class="prefs"><h2>보호자 계정</h2>' +
      settingRow(
        "알림과 시간대",
        "접종 일정 " + (me.account?.reminder_days ?? 7) + "일 전부터 · " + zone,
        btn("변경", "account"),
      ) +
      settingRow(
        "기록 백업",
        "사진과 증빙을 포함한 JSON 파일",
        btn("내려받기", "export", "", "download"),
      ) +
      (!demo
        ? settingRow(
            "접속 계정",
            me.account?.nickname || "",
            btn("로그아웃", "logout"),
          )
        : "") +
      '</section><details class="filterbox"><summary>삭제 관리</summary><div class="toolbar">' +
      btn("반려동물 삭제", "delpet", "danger") +
      btn("계정과 모든 기록 삭제", "delaccount", "danger") +
      "</div></details>";
  }
  if (view === "friends") void friends().catch((err) => toast(err.message));
  const f = $<HTMLFormElement>("#filters");
  if (f)
    f.onsubmit = (e) => {
      e.preventDefault();
      const d = new FormData(f);
      filter = String(d.get("q") || "");
      since = String(d.get("from") || "");
      until = String(d.get("to") || "");
      group = String(d.get("group") || "");
      page = 0;
      renderView();
    };
}
function editor() {
  const c = $("#content");
  const it = editItems[chosen];
  c.innerHTML =
    room({ ...pet, skin, template, room: editItems }, true) +
    '<div class="toolbar">' +
    select(
      "template",
      "기본 방",
      [
        ["classic", "햇살 거실"],
        ["garden", "유리 온실"],
        ["study", "작은 서재"],
      ],
      template,
    ) +
    select(
      "skin",
      "표지 색",
      [
        ["blue", "클래식 블루"],
        ["sage", "세이지"],
        ["rose", "로즈"],
        ["lavender", "라벤더"],
        ["cream", "크림"],
      ],
      skin,
    ) +
    select(
      "item",
      "가구",
      furniture.map((v, i) => [String(i), v]),
      "",
    ) +
    btn("가구 추가", "fadd") +
    "</div>" +
    (it
      ? '<div class="toolbar">' +
        select(
          "selected",
          "선택한 가구",
          editItems.map((v, i) => [
            String(i),
            String(i + 1) + ". " + furniture[v.item],
          ]),
          String(chosen),
        ) +
        ["x", "y"]
          .map((k) =>
            select(
              k,
              k.toUpperCase() + " 좌표",
              Array.from({ length: 9 }, (_, i) => String(i)),
              String(it[k]),
            ),
          )
          .join("") +
        btn("뒤집기", "flip") +
        btn("제거", "fdel") +
        "</div>"
      : "") +
    '<div class="toolbar">' +
    btn("배치 저장", "fsave", "primary") +
    (undoStates.length ? btn("실행 취소", "undo") : "") +
    (redoStates.length ? btn("다시 실행", "redo") : "") +
    btn("변경 취소", "fundo") +
    btn("모두 비우기", "fclear") +
    '</div><p class="hint">가구를 끌어 놓거나 선택한 뒤 X·Y 좌표로 배치하세요. 좌표가 같으면 나중에 놓은 가구가 앞에 표시됩니다.</p>';
  c.querySelectorAll<HTMLSelectElement>("select").forEach(
    (s) =>
      (s.onchange = () => {
        if (s.name === "item") return;
        if (s.name !== "selected") checkpoint();
        if (s.name === "template") template = s.value;
        else if (s.name === "skin") skin = s.value;
        else if (s.name === "selected") chosen = +s.value;
        else it[s.name] = +s.value;
        editor();
      }),
  );
  c.querySelectorAll<HTMLElement>("[data-item]").forEach((el) => {
    const idx = Number(el.dataset.item);
    el.setAttribute("aria-pressed", String(idx === chosen));
    el.onclick = () => {
      chosen = idx;
      editor();
    };
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      const stage = $(".stage", c).getBoundingClientRect(),
        start = isoPos(editItems[idx].x, editItems[idx].y),
        x = e.clientX,
        y = e.clientY;
      let target = { x: editItems[idx].x, y: editItems[idx].y };
      el.setPointerCapture(e.pointerId);
      el.onpointermove = (ev) => {
        target = gridPoint(
          start.left + ((ev.clientX - x) * 100) / stage.width,
          start.top + ((ev.clientY - y) * 100) / stage.height,
        );
        const pos = isoPos(target.x, target.y);
        el.style.left = pos.left + "%";
        el.style.top = pos.top + "%";
      };
      el.onpointerup = () => {
        if (target.x !== editItems[idx].x || target.y !== editItems[idx].y) {
          checkpoint();
          Object.assign(editItems[idx], target);
        }
        chosen = idx;
        editor();
      };
      el.onpointercancel = () => editor();
    };
  });
}
async function friends() {
  const c = $("#content"),
    seq = epoch;
  const list = demo ? [] : await api("/friends");
  if (seq !== epoch) return;
  c.innerHTML =
    '<form id="discover" class="searchform">' +
    input(
      "query",
      "공개 펫 이름 또는 홈 주소 ID",
      "",
      "search",
      'required maxlength="60"',
    ) +
    '<button>찾기</button></form><div id="found"></div>' +
    mark("내 친구와 요청") +
    (list
      .map(
        (r: Data) =>
          '<div class="entry"><div><strong>' +
          h(r.nickname) +
          "</strong><p>" +
          (r.accepted ? "친구" : r.outgoing ? "보낸 요청" : "받은 요청") +
          "</p>" +
          (r.slug ? link("미니홈피", "/p/" + r.slug) : "") +
          "</div><div>" +
          (!r.accepted && !r.outgoing
            ? btn("수락", "friendAccept:" + r.id)
            : "") +
          btn("관계 해제", "friendUnlink:" + r.id) +
          "</div></div>",
      )
      .join("") || empty("아직 연결된 친구가 없습니다."));
  $("#discover").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const f = e.currentTarget as HTMLFormElement;
      const found = await api("/discover", "POST", {
        query: new FormData(f).get("query"),
      });
      if (seq === epoch)
        $("#found").innerHTML =
          found
            .map((p: Data) =>
              link(p.name + " · " + p.species, "/p/" + p.slug, "entry"),
            )
            .join("") || empty("공개 검색에 일치하는 펫이 없습니다.");
    } catch (err: any) {
      toast(err.message);
    }
  };
}

function login() {
  const err = new URLSearchParams(location.search).get("error");
  main.innerHTML =
    '<div class="welcome"><div class="welcome-art">' +
    room(demoBundle().pet) +
    "</div><section><h1>나의 미니홈피 열기</h1><p>내 반려동물의 일상과 건강 기록을 한 권에 담아 보세요.</p>" +
    (!me.googleReady
      ? '<p class="hint">이 서버는 Google 계정 연결 전입니다. 운영자가 OAuth 클라이언트를 설정해야 합니다.</p>'
      : "") +
    (err
      ? '<p role="alert">로그인 연결을 완료하지 못했습니다. 설정을 확인하거나 다시 시도하세요.</p>'
      : "") +
    (me.googleReady
      ? link("Google로 로그인", "/auth/google", "primary")
      : '<button class="primary" disabled>Google 로그인 · 설정 필요</button>') +
    (me.localTrial ? btn("로컬 체험 계정으로 시작", "trial") : "") +
    link("보리의 데모 미니홈피", "/demo/home", "plain") +
    '<p class="hint">' + (me.localTrial ? "로컬 체험은 이 브라우저 전용이며 로그아웃 후 다시 연결할 수 없습니다. " : "") +
    link("개인정보 안내", "/privacy") +
    "</p></section></div>";
}
function onboarding() {
  main.innerHTML =
    '<div class="welcome"><div class="welcome-art">' +
    room(demoBundle().pet) +
    "</div><section><h1>" +
    (!me.account.nickname ? "보호자 프로필 만들기" : "첫 반려동물 등록") +
    "</h1>" +
    (!me.account.nickname
      ? '<form id="setup">' +
        input(
          "nickname",
          "보호자 닉네임",
          "",
          "text",
          'required maxlength="50"',
        ) +
        input(
          "timezone",
          "시간대",
          Intl.DateTimeFormat().resolvedOptions().timeZone,
        ) +
        '<button class="primary">다음</button></form>'
      : btn("반려동물 등록", "addpet", "primary", "paw-print")) +
    link("미니홈피 둘러보기", "/demo/home", "plain") +
    "</section></div>";
  const f = $<HTMLFormElement>("#setup");
  if (f)
    f.onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/settings", "PUT", {
          ...Object.fromEntries(new FormData(f)),
          reminder_days: 7,
        });
        await boot();
      } catch (err: any) {
        toast(err.message);
      }
    };
}
async function publicPage(slug: string) {
  const seq = epoch;
  publicSlug = slug;
  const pp = await api(
    "/public/" +
      encodeURIComponent(slug) +
      (location.search === "?preview=public" ? "?preview=public" : ""),
  );
  if (seq !== epoch) return;
  publicData = pp;
  const p = pp.pet;
  main.innerHTML =
    '<div class="public-book skin-' +
    h(p.skin) +
    '">' +
    (pp.preview
      ? '<p class="mood">전체 공개 미리보기 · 현재 ' +
        h(
          (
            {
              private: "나만 보기",
              friends: "친구 공개",
              public: "전체 공개",
            } as Data
          )[pp.visibility],
        ) +
        "</p>"
      : "") +
    "<h1>" +
    h(p.name) +
    "의 미니홈피</h1><p>" +
    h(p.status) +
    "</p>" +
    room(p) +
    '<div class="stats">TODAY ' +
    pp.stats.today +
    " · TOTAL " +
    pp.stats.total +
    '</div><div class="toolbar">' +
    (pp.self
      ? link("내 미니홈피", "/app")
      : auth()
        ? btn(
            (
              {
                none: "친구 요청",
                sent: "요청 취소",
                received: "요청 수락",
                friends: "친구 해제",
              } as Data
            )[pp.relation],
            "social:" +
              (
                {
                  none: "request",
                  sent: "unlink",
                  received: "accept",
                  friends: "unlink",
                } as Data
              )[pp.relation],
          ) + btn("차단", "social:block")
        : link("로그인", "/login")) +
    btn("링크 복사", "copy") +
    "</div><h2>공개 기록</h2>" +
    (pp.records
      .map(
        (r: Data) =>
          '<article class="entry"><div><small>' +
          h(r.day) +
          "</small><h3>" +
          h(r.title) +
          "</h3><p>" +
          h(r.memo) +
          "</p>" +
          (r.media_id
            ? '<img loading="lazy" class="public-photo" alt="' +
              h(r.title) +
              '" src="/api/public/' +
              h(slug) +
              "/image/" +
              r.media_id +
              '">'
            : "") +
          "</div></article>",
      )
      .join("") || empty("공개한 기록이 없습니다.")) +
    "<h2>방명록</h2>" +
    (auth() ? btn("글 남기기", "guest:new") : "") +
    pp.entries
      .map(
        (e: Data) =>
          '<div class="entry"><div><strong>' +
          h(e.nickname) +
          "</strong><p>" +
          h(e.body) +
          "</p></div><div>" +
          (e.mine ? btn("수정", "guest:" + e.id) : "") +
          (e.mine || pp.self ? btn("삭제", "guestRemove:" + e.id) : "") +
          (pp.self && !e.mine ? btn("작성자 차단", "guestBlock:" + e.id) : "") +
          (auth() ? btn("신고", "guestReport:" + e.id) : "") +
          "</div></div>",
      )
      .join("") +
    "</div>";
  if (
    auth() &&
    !pp.self &&
    !sessionStorage.getItem(
      "visit-" + me.account.id + "-" + slug + "-" + today(zone),
    )
  ) {
    await api("/public/" + slug + "/action", "POST", { action: "visit" });
    sessionStorage.setItem(
      "visit-" + me.account.id + "-" + slug + "-" + today(zone),
      "1",
    );
    const refreshed = await api("/public/" + slug);
    if (seq === epoch) {
      const stats = $(".public-book .stats");
      stats.textContent =
        "TODAY " + refreshed.stats.today + " · TOTAL " + refreshed.stats.total;
    }
  }
}
function legal(privacy: boolean) {
  main.innerHTML =
    '<article class="public-book"><h1>' +
    (privacy ? "개인정보 안내" : "이용 안내") +
    "</h1>" +
    (privacy
      ? "<p>Google 기본 프로필 권한을 요청하며, Google에서 받은 정보 중 계정 식별자, 직접 입력한 닉네임과 펫 기록을 서버에 저장합니다. Google 비밀번호, 이메일, 연락처는 수집하지 않습니다.</p><p>위치는 내 주변 검색을 누를 때만 요청합니다. 대략적인 좌표를 설정된 Overpass 서버(기본 VK Maps)에, 지역 검색어를 Nominatim에 전송합니다. 지도 열기는 OpenStreetMap 타일 서버에 IP와 열람 영역을 전달합니다. 검색 결과는 2분간 재사용하며 만료한 메모리 항목은 10초 간격으로 정리합니다.</p><p>기록과 사진은 기본 비공개입니다. 펫과 게시물을 각각 공개한 경우에만 공유됩니다. 건강·접종 서류는 소유자만 볼 수 있습니다. 설정에서 데이터를 내보내거나 계정을 삭제할 수 있습니다. 이미 다운로드한 사본은 회수할 수 없습니다.</p>"
      : "<p>이 수첩에는 보호자가 입력한 날짜와 내용만 표시됩니다. 접종 날짜와 투약 지시는 담당 수의사에게 확인하세요.</p><p>시설 정보는 OpenStreetMap 기여자가 편집합니다. 정보가 누락되거나 변경될 수 있어 방문 전 전화 확인이 필요합니다. 방명록 신고 시 해당 글이 숨겨집니다.</p>") +
    link("미니홈피로", "/") +
    "</article>";
}
let navigation:AbortController|undefined;
window.addEventListener('pagehide',()=>{epoch++;navigation?.abort();cleanup();});
async function boot() {
  navigation?.abort();const controller=navigation=new AbortController();
  const seq = ++epoch;
  cleanup();
  cleanup = () => {};
  closeModal();
  page = 0;
  group = filter = since = until = calendarDay = "";
  publicData = null;
  try {
    const who = await api("/me","GET",undefined,controller.signal);
    if (seq !== epoch) return;
    me = who;
    setFileLimitMiB(who.uploadMiB);
    zone = me.account?.timezone || "Asia/Seoul";
    const seg = location.pathname.split("/").filter(Boolean);
    demo =
      !["app", "p", "login"].includes(seg[0]) && !(seg.length === 0 && auth());
    header();
    if (seg[0] === "login") {
      if (auth()) return goto("/app");
      return login();
    }
    if (["privacy", "terms"].includes(seg[0]))
      return legal(seg[0] === "privacy");
    if (seg[0] === "p") return await publicPage(seg[1]);
    if (!demo) {
      if (!auth()) return goto("/login");
      const list = await api("/pets","GET",undefined,controller.signal);
      if (seq !== epoch) return;
      pets = list;
      if (!me.account.nickname || !pets.length) return onboarding();
      const id =
        seg[1] ||
        pets.find((p) => p.id === me.account.selected_pet)?.id ||
        pets.find((p) => !p.archived)?.id ||
        pets[0].id;
      base = "/pets/" + id;
      const b = await api(base,"GET",undefined,controller.signal);
      if (seq !== epoch) return;
      data = b;
      view = seg[2] || "home";
    } else {
      data = demoBundle();
      view = seg[1] || "home";
    }
    if (!names[view]) throw Error("페이지를 찾을 수 없습니다.");
    pet = data.pet;
    editItems = structuredClone(pet.room || []);
    undoStates = [];
    redoStates = [];
    chosen = 0;
    skin = pet.skin;
    template = pet.template || "classic";
    document.title =
      (view === "home" ? pet.name + "의 미니홈피" : names[view]) + " · 펫월드";
    shell();
    renderView();
  } catch (err: any) {
    if (seq !== epoch) return;
    main.innerHTML =
      '<div class="public-book"><h1>페이지를 열 수 없습니다</h1><p>' +
      h(err.message) +
      "</p>" +
      btn("다시 시도", "retry") +
      link("홈으로", "/") +
      "</div>";
  }
}
async function reload() {
  await boot();
  toast("저장했습니다.");
}
async function pickPet(id: string) {
  await api("/settings", "PUT", { ...me.account, selected_pet: id });
  goto("/app/" + id + "/home");
}
function confirmAction(title: string, text: string, fn: () => Promise<void>) {
  modal(
    title,
    '<p class="wide">' + h(text) + "</p>",
    async () => {
      await fn();
    },
    "확인",
  );
}
function detail(id: string) {
  const r = data.records.find((r: Data) => r.id === id);
  if (!r) return;
  const d = r.details,
    labels: Data = {
      tags: "태그",
      clinic: "병원",
      vet: "수의사",
      series: "차수",
      product: "제품",
      manufacturer: "제조사",
      lot: "로트",
      method: "방법",
      cost: "비용",
      currency: "통화",
      dose: "용량",
      end: "종료일",
      reason: "방문 사유",
      treatment: "처치",
      prescription: "처방약",
      followup: "다음 방문",
      kg: "체중 (kg)",
      minutes: "시간 (분)",
      km: "거리 (km)",
      category: "분류",
      place: "장소",
    };
  modal(
    r.title,
    '<div class="wide"><p class="eyebrow">' +
      h(dateText(r.day)) +
      " · " +
      h(kindLabels[r.kind]) +
      "</p>" +
      (photoUrl(r)
        ? '<img class="detail-img" src="' +
          h(photoUrl(r)) +
          '" alt="' +
          h(r.title) +
          '"><a href="' +
          h(photoUrl(r)) +
          '" download="petworld-photo.webp">사진 내려받기</a>'
        : "") +
      '<p class="fullmemo">' +
      h(d.memo || "") +
      "</p>" +
      Object.entries(labels)
        .filter(([k]) => d[k] !== undefined && d[k] !== "")
        .map(([k, l]) => "<p>" + l + " · " + h(d[k]) + "</p>")
        .join("") +
      (r.kind === "vaccine"
        ? "<p>다음 예정일 · " +
          h(
            data.schedules.find(
              (s: Data) => s.source_id === id && s.state === "planned",
            )?.due || "미정",
          ) +
          "</p>"
        : "") +
      '<div class="toolbar">' +
      btn("수정", "edit:" + id) +
      btn("삭제", "delete:" + id, "danger") +
      "</div></div>",
  );
}
function download(name: string, body: string, type: string) {
  const obj = URL.createObjectURL(new Blob([body], { type })),
    el = document.createElement("a");
  el.href = obj;
  el.download = name;
  el.click();
  setTimeout(() => URL.revokeObjectURL(obj), 1000);
}

async function action(act: string) {
  const [a, id] = act.split(":");
  const rec = data.records.find((r: Data) => r.id === id),
    s = data.schedules.find((s: Data) => s.id === id);
  if (a === "retry") return boot();
  if (a === "duefilter" && view === "vaccine") {
    group = group === id ? "" : id;
    page = 0;
    renderView();
    document.querySelector<HTMLButtonElement>('[data-act="duefilter:' + id + '"]')?.focus({ preventScroll: true });
    return;
  }
  if (a === "trial") {
    await api("/trial", "POST", {});
    goto("/app");
    return;
  }
  if (a === "addpet" && auth() && location.pathname.startsWith("/app"))
    return petForm(null, pickPet);
  if (a === "copy") {
    await navigator.clipboard.writeText(location.origin + location.pathname);
    toast("주소를 복사했습니다.");
    return;
  }
  if (publicData) {
    const path = "/public/" + publicSlug + "/action";
    const run = async (body: Data) => {
      await api(path, "POST", body);
      if (body.action === "block") goto("/app");
      else await boot();
    };
    if (a === "social")
      return confirmAction("친구 관계 변경", "선택한 변경을 적용할까요?", () =>
        run({ action: id }),
      );
    if (a === "guest") {
      const prior = publicData.entries.find((e: Data) => e.id === id);
      return modal(
        "방명록",
        area("text", "내용", prior?.body || "", 500),
        async (f) =>
          run({ action: prior ? "edit" : "message", id, text: f.text }),
      );
    }
    if (a === "guestBlock")
      return confirmAction(
        "작성자 차단",
        "이 계정과의 친구 관계를 해제하고 서로의 글을 숨깁니다.",
        () => run({ action: "blockAuthor", id }),
      );
    if (a === "guestRemove" || a === "guestReport")
      return confirmAction("방명록 변경", "글이 방명록에서 숨겨집니다.", () =>
        run({ action: a === "guestRemove" ? "remove" : "report", id }),
      );
    return;
  }
  if (a === "detail") return detail(id);
  if (a === "alerts") {
    const recs = data.schedules.filter(
      (v: Data) =>
        v.state === "planned" &&
        days(v.due, today(zone)) <= (me.account?.reminder_days ?? 7),
    );
    return modal(
      "내 일정 알림",
      '<div class="wide">' +
        (recs
          .map(
            (v: Data) =>
              "<p>" +
              h(v.title) +
              " · " +
              h(v.due) +
              " · " +
              dueText(v) +
              "</p>",
          )
          .join("") || empty("알림 기간 안에 등록된 접종 일정이 없습니다.")) +
        nav("calendar") +
        "</div>",
    );
  }
  if (a === "prev" || a === "next") {
    page = Math.max(0, page + (a === "prev" ? -1 : 1));
    return renderView();
  }
  if (a === "day") {
    calendarDay = id;
    return renderView();
  }
  if (a === "timeline")
    return modal(
      "성장 타임라인",
      '<div class="wide">' +
        [
          ...data.records.filter((r: Data) =>
            ["diary", "photo", "weight"].includes(r.kind),
          ),
          ...["birthday", "adopted"]
            .filter((k) => pet.profile[k])
            .map((k) => ({
              day: pet.profile[k],
              title: k === "birthday" ? "태어난 날" : "함께한 첫날",
            })),
        ]
          .sort((a, b) => b.day.localeCompare(a.day))
          .map((r) => "<p>" + h(r.day) + " · " + h(r.title) + "</p>")
          .join("") +
        "</div>",
    );
  if (a === "print" || a === "csv") {
    const csv = (v: string) =>
      '"' + (/^[=+@\-\t\r]/.test(v) ? "'" : "") + v.replaceAll('"', '""') + '"';
    const lines: string[][] = [
      ["구분", "이름", "날짜", "병원·상태"],
      ...rows("vaccine")
        .filter((r: Data) => (!group || group === "record") && hits(r, r.day))
        .map((r: Data) => [
          "보호자 기록",
          r.title,
          r.day,
          r.details.clinic || "",
        ]),
      ...data.schedules
        .filter(
          (s: Data) =>
            (!group ||
              group === s.state ||
              (s.state === "planned" &&
                ((group === "today" && s.due === today(zone)) ||
                  (group === "overdue" && s.due < today(zone)) ||
                  (group === "future" && s.due > today(zone))))) &&
            hits(s, s.due),
        )
        .map((s: Data) => ["일정", s.title, s.due, dueText(s)]),
    ];
    if (a === "print") {
      document.getElementById("printbook")?.remove();
      const book = document.createElement("article");
      book.id = "printbook";
      book.innerHTML =
        "<h1>" +
        h(pet.name) +
        "의 예방접종 수첩</h1><p>보호자가 입력한 기록 · " +
        h(today(zone)) +
        "</p><table>" +
        lines
          .map(
            (row, i) =>
              "<tr>" +
              row
                .map((cell) =>
                  i ? "<td>" + h(cell) + "</td>" : "<th>" + h(cell) + "</th>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</table>";
      document.body.append(book);
      window.addEventListener("afterprint", () => book.remove(), {
        once: true,
      });
      window.print();
      return;
    }
    download(
      "petworld-vaccines.csv",
      "\ufeff" + lines.map((r) => r.map(csv).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
    return;
  }
  if (a === "undo" && undoStates.length) {
    redoStates.push(roomState());
    return restoreRoom(undoStates.pop()!);
  }
  if (a === "redo" && redoStates.length) {
    undoStates.push(roomState());
    return restoreRoom(redoStates.pop()!);
  }
  if (a === "fadd") {
    if (editItems.length >= 30) return toast("30개까지 배치할 수 있습니다.");
    checkpoint();
    editItems.push({
      item: +$<HTMLSelectElement>("[name=item]").value,
      x: 4,
      y: 4,
      flip: false,
    });
    chosen = editItems.length - 1;
    return editor();
  }
  if (a === "fdel") {
    checkpoint();
    editItems.splice(chosen, 1);
    chosen = 0;
    return editor();
  }
  if (a === "flip") {
    checkpoint();
    editItems[chosen].flip = !editItems[chosen].flip;
    return editor();
  }
  if (a === "fundo") {
    editItems = structuredClone(pet.room || []);
    skin = pet.skin;
    template = pet.template || "classic";
    chosen = 0;
    return editor();
  }
  if (a === "fclear")
    return confirmAction(
      "미니룸 비우기",
      "편집 중인 가구를 모두 치울까요? 배치 저장 후 반영됩니다.",
      async () => {
        checkpoint();
        editItems = [];
        chosen = 0;
        editor();
      },
    );
  if (demo) return protect(() => {});
  if (a === "fsave") {
    await api(base + "/room", "PUT", {
      items: editItems,
      skin,
      template,
      version: pet.room_version,
    });
    return reload();
  }
  if (a === "editpet") return petForm(pet, pickPet);
  if (a === "newhealth")
    return recordForm(
      $<HTMLSelectElement>("[name=healthKind]").value,
      null,
      ctx(),
    );
  if (a === "new" || a === "edit")
    return recordForm(
      a === "new" ? id : rec.kind,
      a === "new" ? null : rec,
      ctx(),
    );
  if (a === "delete")
    return confirmAction(
      "기록 삭제",
      "첨부 사진도 삭제됩니다. 연결된 다음 일정은 취소되고, 완료 처리했던 원래 일정은 다시 예정 상태가 됩니다.",
      async () => {
        await api(base + "/records/" + id, "DELETE");
        await reload();
      },
    );
  if (a === "complete") return recordForm("vaccine", null, ctx(), s);
  if (a === "schedule") return scheduleForm(s || null, ctx());
  if (a === "cancel")
    return confirmAction(
      "접종 일정 취소",
      "일정은 취소 이력으로 보관되고 알림에서 제외됩니다.",
      async () => {
        await api(base + "/schedules/" + id, "PUT", {
          ...s,
          state: "cancelled",
        });
        await reload();
      },
    );
  if (a === "album") {
    const old = data.albums.find((v: Data) => v.id === id);
    return modal(
      old ? "앨범 이름 수정" : "새 앨범",
      input("name", "앨범 이름", old?.name, "text", 'required maxlength="100"'),
      async (f) => {
        await api(
          base + "/albums" + (old ? "/" + id : ""),
          old ? "PUT" : "POST",
          f,
        );
        await reload();
      },
    );
  }
  if (a === "delalbum")
    return confirmAction(
      "앨범 삭제",
      "이 앨범에 담긴 모든 사진이 함께 삭제됩니다.",
      async () => {
        await api(base + "/albums/" + id, "DELETE");
        await reload();
      },
    );
  if (a === "account")
    return modal(
      "계정 및 알림",
      input(
        "nickname",
        "보호자 닉네임",
        me.account.nickname,
        "text",
        "required",
      ) +
        input("timezone", "IANA 시간대", zone, "text", "required") +
        input(
          "reminder_days",
          "일정 며칠 전부터 알림",
          me.account.reminder_days,
          "number",
          'min="0" max="365" required',
        ),
      async (f) => {
        await api("/settings", "PUT", { ...me.account, ...f });
        await reload();
      },
    );
  if (a === "export") {
    const archive = await api("/export?media=separate");
    for (const item of archive.images) {
      const result = await fetch("/api/media/" + encodeURIComponent(item.id), { cache: "no-store" });
      if (!result.ok) throw Error("사진을 내려받지 못했습니다. 다시 시도하세요.");
      const blob = await result.blob();
      item.webp = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = () => reject(Error("사진을 읽지 못했습니다."));
        reader.readAsDataURL(blob);
      });
    }
    download(
      "petworld.json",
      JSON.stringify(archive, null, 2),
      "application/json",
    );
    return;
  }
  if (a === "public") {
    goto("/p/" + pet.slug + "?preview=public");
    return;
  }
  if (a === "delpet")
    return confirmAction(
      "반려동물 삭제",
      pet.name +
        "의 사진, 건강 기록, 일정과 방명록을 모두 삭제합니다. 복구할 수 없습니다.",
      async () => {
        await api(base, "DELETE", { confirm: pet.id });
        goto("/app");
      },
    );
  if (a === "logout")
    return confirmAction(
      "로그아웃",
      me.account.trial
        ? "로컬 체험 계정은 로그아웃하면 다시 연결할 수 없습니다."
        : "현재 기기에서 로그아웃할까요?",
      async () => {
        await api("/logout", "POST", {});
        goto("/");
      },
    );
  if (a === "delaccount")
    return modal(
      "계정 영구 삭제",
      '<p class="wide">모든 반려동물, 기록과 파일을 삭제합니다. 확인하려면 계정 삭제를 입력하세요.</p>' +
        input("confirm", "확인 문구", "", "text", "required"),
      async (f) => {
        await api("/account", "DELETE", f);
        goto("/");
      },
      "영구 삭제",
    );
  if (a === "friendAccept" || a === "friendUnlink") {
    await api("/friends/manage", "POST", {
      id,
      action: a === "friendAccept" ? "accept" : "unlink",
    });
    await reload();
  }
}
document.addEventListener("click", (e) => {
  const el = e.target as Element;
  const a = el.closest<HTMLAnchorElement>("a[href]");
  if (
    a &&
    a.origin === location.origin &&
    !a.hasAttribute("download") &&
    !a.target &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    /^\/(?:app|demo|login|p\/|privacy|terms|$)/.test(a.pathname)
  ) {
    e.preventDefault();
    goto(a.pathname + a.search, true);
    return;
  }
  const b = el.closest<HTMLElement>("[data-act]");
  if (b) {
    b.focus({ preventScroll: true });
    void action(b.dataset.act!).catch((e) => toast(e.message));
  }
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    main.replaceChildren();
    $("#header").replaceChildren();
    void boot();
  }
});
window.addEventListener("popstate", () => void boot());
window.addEventListener("offline", () =>
  toast("인터넷 연결이 끊겼습니다. 저장 전 연결을 확인하세요."),
);
void boot();
