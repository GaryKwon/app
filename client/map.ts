import L from "leaflet";
import { api, $, h, btn, input, icon, toast, empty } from "./ui.ts";
export function explore(
  host: HTMLElement,
  save: (place: any) => Promise<any>,
  favorites: any[],
  remove: (id: string) => Promise<void>,
) {
  const labels = {
    vet: "동물병원",
    emergency: "응급·24시간",
    cafe: "동반 카페",
    petcafe: "반려동물 카페",
    park: "애견 놀이터",
    groom: "미용실",
    shop: "용품점",
    boarding: "호텔·보딩",
  };
  host.innerHTML =
    '<section class="place-start"><h2>어디에서 찾을까요?</h2><p class="hint">현재 위치를 사용하거나 도시·지역명을 직접 입력하세요.</p><div class="place-origins">' +
    btn("내 주변 검색", "geo", "primary", "map-pin") +
    '<form class="searchform">' +
    input(
      "city",
      "도시·지역명",
      "",
      "search",
      'required maxlength="100" placeholder="예: 서울 마포구"',
    ) +
    '<button>지역 찾기</button></form></div><div class="choices"></div>' +
    '<details class="place-privacy"><summary>위치 정보가 전달되는 곳</summary><p>시설 검색 시 대략적인 위치를 Overpass 서버에, 지역 검색 시 입력한 지역명을 Nominatim에 보냅니다. 지도 타일 서버에는 지도 영역과 IP 주소가 전달됩니다.</p></details></section>' +
    '<div class="toolbar"><label>시설 <select id="category">' +
    Object.entries(labels)
      .map(([k, v]) => '<option value="' + k + '">' + v + "</option>")
      .join("") +
    '</select></label><label>반경 <select id="radius">' +
    [1, 3, 5, 10]
      .map((i) => '<option value="' + i + '" ' + (i === 3 ? "selected" : "") + ">" + i + " km</option>")
      .join("") +
    "</select></label>" +
    btn("지도 중심 검색", "search") +
    btn("검색 취소", "abort") +
    '</div><p id="mapstatus" role="status"></p><div id="map" aria-label="주변 시설 지도">' +
    btn("지도 열기", "openmap", "", "map") +
    '</div><div id="results"></div><h3>즐겨찾기</h3><div id="saved"></div><p class="hint">시설 정보가 누락될 수 있습니다. 동반 조건과 응급 진료 가능 여부는 방문 전 직접 확인하세요.</p>';
  let map: L.Map | undefined,
    layer: L.LayerGroup | undefined,
    controller: AbortController | undefined,
    live = true,
    places: any[] = [],
    cities: any[] = [],
    operation = 0;
  const status = (v: string) => {
    if (live) $("#mapstatus", host).textContent = v;
  };
  const init = () => {
    if (map) return map;
    const el = $("#map", host);
    el.replaceChildren();
    map = L.map(el, { scrollWheelZoom: false }).setView([37.555, 126.925], 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
    return map;
  };
  const saved = () => {
    $("#saved", host).innerHTML =
      favorites
        .map(
          (r) =>
            '<div class="entry">' +
            h(r.title) +
            " " +
            btn("삭제", "remove:" + r.id) +
            "</div>",
        )
        .join("") || empty("저장한 장소가 없습니다.");
  };
  saved();
  const clear = () => {
    controller?.abort();
    operation++;
    places = [];
    layer?.clearLayers();
    $("#results", host).replaceChildren();
  };
  async function search() {
    clear();
    const { lat, lng } = init().getCenter();
    const ctrl = (controller = new AbortController());
    status("주변 시설을 검색하고 있습니다…");
    try {
      const result = await api(
        "/places",
        "POST",
        {
          lat,
          lon: lng,
          category: $<HTMLSelectElement>("#category", host).value,
          radius: $<HTMLSelectElement>("#radius", host).value,
        },
        ctrl.signal,
      );
      if (!live || ctrl.signal.aborted) return;
      places = result.places;
      status(
        places.length +
          "곳 · OpenStreetMap · " +
          new Date(result.checked).toLocaleString("ko-KR"),
      );
      $("#results", host).innerHTML =
        places
          .map(
            (p, i) =>
              '<article class="place-result" id="place-' +
              i +
              '"><h3><span class="pin-number" aria-label="지도 번호 ' + (i + 1) + '">' + (i + 1) + '</span>' +
              h(p.name) +
              "</h3><p>직선 " +
              Number(p.km).toFixed(2) +
              " km · " +
              h(p.address || "주소 미확인") +
              "</p><p>" +
              h(p.phone || "전화 미확인") +
              " · " +
              h(p.hours || "영업시간 미확인") +
              " · 동반 조건 " +
              h(p.dog || "확인 필요") +
              '</p><div class="toolbar">' +
              btn("지도에서 보기", "center:" + i) +
              btn("즐겨찾기", "save:" + i) +
              ' <a href="https://www.openstreetmap.org/' +
              h(p.id) +
              '" target="_blank" rel="noopener">OSM 상세</a>' +
              (p.web
                ? ' <a href="' +
                  h(p.web) +
                  '" target="_blank" rel="noopener">웹사이트</a>'
                : "") +
              "</div></article>",
          )
          .join("") ||
        empty(
          "이 지역에서 확인된 시설이 없습니다. 반경이나 중심을 변경하세요.",
        );
      places.forEach((p, i) => {
        const point = L.marker([p.lat, p.lon], {
          title: p.name,
          icon: L.divIcon({
            className: "place-pin",
            html: String(i + 1),
            iconSize: [25, 25],
          }),
        }).addTo(layer!);
        point.on("click", () =>
          document
            .getElementById("place-" + i)
            ?.scrollIntoView({ block: "center" }),
        );
      });
    } catch (e: any) {
      if (!ctrl.signal.aborted) status(e.message);
    }
  }
  host.onclick = async (e) => {
    const a = (e.target as Element).closest<HTMLElement>("[data-act]")?.dataset
      .act;
    if (!a) return;
    e.stopPropagation();
    try {
      if (a === "openmap") {
        init();
        status("지도를 옮긴 뒤 지도 중심 검색을 선택하세요.");
      }
      if (a === "abort") {
        clear();
        $(".choices", host).replaceChildren();
        status("검색을 취소했습니다.");
      }
      if (a === "geo") {
        clear();
        const seq = operation;
        if (!navigator.geolocation)
          return status(
            "위치 기능을 지원하지 않습니다. 지역명으로 검색하세요.",
          );
        status("위치 권한을 확인하고 있습니다…");
        navigator.geolocation.getCurrentPosition(
          (p) => {
            if (!live || seq !== operation) return;
            if (p.coords.accuracy > 5000)
              return status(
                "위치 정확도가 낮습니다. 지역명이나 지도 중심으로 검색하세요.",
              );
            init().setView([p.coords.latitude, p.coords.longitude], 14);
            void search();
          },
          (err) => {
            if (live && seq === operation)
              status(
                (
                  {
                    1: "위치 권한이 거부되었습니다.",
                    2: "현재 위치를 확인할 수 없습니다.",
                    3: "위치 요청 시간이 초과되었습니다.",
                  } as any
                )[err.code] + " 지역명 또는 지도 중심 검색을 이용하세요.",
              );
          },
          { timeout: 8000, maximumAge: 60000 },
        );
      }
      if (a === "search") await search();
      if (a.startsWith("city:")) {
        const c = cities[+a.split(":")[1]];
        init().setView([c.lat, c.lon], 14);
        await search();
      }
      if (a.startsWith("center:")) {
        const p = places[+a.split(":")[1]];
        init().setView([p.lat, p.lon], 16);
        $("#map", host).scrollIntoView({ block: "center" });
      }
      if (a.startsWith("save:")) {
        const p = places[+a.split(":")[1]];
        const added = await save(p);
        if (live && added) {
          favorites = [added, ...favorites.filter((f) => f.id !== added.id)];
          saved();
          toast("장소를 저장했습니다.");
        }
      }
      if (a.startsWith("remove:")) {
        const id = a.split(":")[1];
        await remove(id);
        if (!live) return;
        favorites = favorites.filter((f) => f.id !== id);
        saved();
      }
    } catch (err: any) {
      toast(err.message);
    }
  };
  $("form", host).onsubmit = async (e) => {
    e.preventDefault();
    clear();
    const ctrl = (controller = new AbortController());
    $(".choices", host).replaceChildren();
    status("지역을 찾고 있습니다…");
    try {
      cities = await api(
        "/geocode",
        "POST",
        { query: $<HTMLInputElement>("[name=city]", host).value },
        ctrl.signal,
      );
      if (!live || ctrl.signal.aborted) return;
      $(".choices", host).innerHTML = cities
        .map((c, i) => btn(c.name, "city:" + i))
        .join("");
      status(
        cities.length ? "지역을 선택하세요." : "일치하는 지역이 없습니다.",
      );
    } catch (err: any) {
      if (!ctrl.signal.aborted) status(err.message);
    }
  };
  return () => {
    live = false;
    controller?.abort();
    map?.remove();
    host.onclick = null;
  };
}
