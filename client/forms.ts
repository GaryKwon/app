import {
  input,
  select,
  area,
  modal,
  h,
  readUpload,
  fileLimitMiB,
  today,
  kindLabels,
  api,
  type Data,
} from "./ui.ts";
const file = () =>
  '<label class="wide">사진 또는 증빙 (JPEG · PNG · WebP, 최대 '+fileLimitMiB+'MB)<input name="upload" type="file" accept="image/jpeg,image/png,image/webp"></label>';
const privacy = [
  ["private", "나만 보기"],
  ["friends", "친구 공개"],
  ["public", "전체 공개"],
];
export async function petForm(
  p: Data | null,
  done: (id: string) => Promise<void>,
) {
  const id = p?.id || crypto.randomUUID();
  const profile = p?.profile || {};
  modal(
    p ? "프로필 편집" : "반려동물 등록",
    input("name", "이름", p?.name || "", "text", 'required maxlength="50"') +
      select(
        "species",
        "종류",
        ["강아지", "고양이", "토끼", "햄스터", "새", "기타"],
        p?.species,
      ) +
      input("breed", "품종", profile.breed) +
      select("sex", "성별", ["미상", "여아", "남아"], profile.sex) +
      select(
        "neutered",
        "중성화",
        ["미상", "완료", "미실시"],
        profile.neutered,
      ) +
      select(
        "birthPrecision",
        "생일 구분",
        ["미상", "정확", "추정"],
        profile.birthPrecision,
      ) +
      input("birthday", "생일", profile.birthday, "date") +
      input("adopted", "함께한 첫날", profile.adopted, "date") +
      input("mood", "오늘의 기분", profile.mood) +
      input("status", "상태 메시지", profile.status) +
      area("bio", "소개", profile.bio, 800) +
      file() +
      (p
        ? select("visibility", "미니홈피 공개 범위", privacy, p.visibility) +
          select(
            "archived",
            "보관 상태",
            [
              ["no", "활동 중"],
              ["yes", "보관함"],
            ],
            p.archived ? "yes" : "no",
          )
        : ""),
    async (f, form, signal) => {
      const { name, species, upload, visibility, archived, ...profile } = f;
      const body: any = {
        id,
        name,
        species,
        profile,
        visibility,
        archived: archived === "yes",
      };
      if (upload?.size) body.file = await readUpload(upload);
      const res = await api(
        "/pets" + (p ? "/" + p.id : ""),
        p ? "PUT" : "POST",
        body,
        signal,
      );
      await done(p?.id || res.id);
    },
  );
}
export function recordForm(
  kind: string,
  item: Data | null,
  ctx: Data,
  schedule?: Data,
) {
  const v = item || {},
    d = v.details || {},
    zone = ctx.zone,
    options = ctx.data.albums.map((a: any) => [a.id, a.name]);
  const numeric = (k: string, label: string, min = 0, req = false) =>
    input(
      k,
      label,
      d[k] ?? "",
      "number",
      'min="' + min + '" step="any" ' + (req ? "required" : ""),
    );
  let fields =
    input(
      "title",
      kind === "vaccine" ? "백신명" : "제목",
      v.title || schedule?.title || "",
      "text",
      'required maxlength="150"',
    ) +
    input(
      "day",
      kind === "vaccine" ? "실제 접종일" : "기록 날짜",
      v.day || today(zone),
      "date",
      "required " + (kind === "vaccine" ? 'max="' + today(zone) + '"' : ""),
    );
  if (kind === "vaccine")
    fields +=
      [
        "clinic",
        "vet",
        "series",
        "category",
        "manufacturer",
        "product",
        "lot",
        "method",
      ]
        .map((k, i) =>
          input(
            k,
            [
              "병원명",
              "담당 수의사",
              "접종 차수",
              "백신 분류",
              "제조사",
              "제품명",
              "로트 번호",
              "접종 방법",
            ][i],
            d[k],
          ),
        )
        .join("") +
      input(
        "nextDue",
        "수의사 지정 다음 예정일",
        ctx.data.schedules.find(
          (s: any) => s.source_id === v.id && s.state === "planned",
        )?.due || "",
        "date",
      ) +
      '<p class="hint wide">다음 날짜는 수의사가 안내한 경우에만 입력하세요. 기존 날짜를 지우면 연결된 예정 일정이 취소됩니다.</p>';
  if (kind === "visit")
    fields +=
      ["clinic", "vet", "reason", "treatment", "prescription"]
        .map((k, i) =>
          input(
            k,
            ["병원명", "담당 수의사", "방문 사유", "진료·처치", "처방약"][i],
            d[k],
          ),
        )
        .join("") + input("followup", "다음 방문일", d.followup, "date");
  if (["visit", "vaccine"].includes(kind))
    fields +=
      numeric("cost", "비용") +
      select("currency", "통화", ["KRW", "USD", "EUR", "JPY"], d.currency);
  if (kind === "weight")
    fields +=
      numeric("value", "측정 체중", 0.001, true) +
      select("unit", "단위", ["kg", "lb"], d.unit);
  if (kind === "medicine" || kind === "dose")
    fields +=
      input("dose", "수의사 안내 용량", d.dose) +
      (kind === "medicine"
        ? input("unit", "용량 단위", d.unit) +
          input("method", "투여 방법", d.method) +
          input("end", "종료일", d.end, "date")
        : "");
  if (kind === "walk")
    fields +=
      numeric("minutes", "산책 시간 (분)", 0, true) +
      numeric("km", "거리 (km)", 0, true) +
      input("place", "장소명", d.place) +
      input("startTime", "시작 시각", d.startTime, "time");
  if (kind === "event")
    fields += select(
      "category",
      "분류",
      ["개인 일정", "병원", "미용", "기념일"],
      d.category,
    );
  if (kind === "diary")
    fields +=
      input("tags", "태그", d.tags) +
      select(
        "draft",
        "작성 상태",
        [
          ["no", "발행"],
          ["yes", "임시저장"],
        ],
        d.draft,
      );
  if (kind === "photo")
    fields += select(
      "album_id",
      "앨범",
      [["", "기본 사진첩"], ...options],
      v.album_id,
    );
  if (["diary", "photo"].includes(kind))
    fields += select("visibility", "공개 범위", privacy, d.visibility);
  fields += area("memo", kind === "diary" ? "오늘의 이야기" : "메모", d.memo);
  if (["photo", "diary", "vaccine", "visit", "walk"].includes(kind))
    fields +=
      file() +
      (v.media_id
        ? '<label><input name="removeFile" type="checkbox"> 기존 첨부 삭제</label>'
        : "");
  const id = v.id || crypto.randomUUID();
  modal(
    kindLabels[kind] + " " + (item ? "수정" : "추가"),
    fields,
    async (f, form, signal) => {
      const { title, day, nextDue, upload, album_id, removeFile, ...details } =
        f;
      const b: any = {
        id,
        kind,
        title,
        day,
        details,
        album_id,
        nextDue,
        cancelNext: !!v.id && !nextDue,
        completeSchedule: schedule?.id,
        removeFile: !!removeFile,
      };
      if (upload?.size) b.file = await readUpload(upload);
      await api(
        ctx.base + "/records" + (item ? "/" + id : ""),
        item ? "PUT" : "POST",
        b,
        signal,
      );
      await ctx.reload();
    },
  );
}
export function scheduleForm(item: Data | null, ctx: Data) {
  const id = item?.id || crypto.randomUUID();
  modal(
    item ? "접종 일정 수정" : "접종 일정 추가",
    input(
      "title",
      "백신명 또는 예약명",
      item?.title,
      "text",
      'required maxlength="150"',
    ) +
      input(
        "due",
        "수의사가 지정한 날짜",
        item?.due || today(ctx.zone),
        "date",
        "required",
      ),
    async (f) => {
      await api(
        ctx.base + "/schedules" + (item ? "/" + id : ""),
        item ? "PUT" : "POST",
        { ...f, id },
      );
      await ctx.reload();
    },
  );
}
