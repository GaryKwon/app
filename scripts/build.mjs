import { build } from "esbuild";
import { mkdir, cp, readFile, writeFile } from "node:fs/promises";
await mkdir("static/build", { recursive: true });
await build({
  entryPoints: ["client/app.ts", "client/map.ts"],
  bundle: true,
  splitting: true,
  format: "esm",
  outdir: "static/build",
  minify: true,
  target: "es2022",
});
await cp("node_modules/leaflet/dist/leaflet.css", "static/build/leaflet.css");
await cp("node_modules/leaflet/dist/images", "static/build/images", {
  recursive: true,
});
const icons =
  "paw-print house book-open images heart-pulse syringe map-pin armchair calendar-days users settings bell plus pencil chevron-down chevron-right arrow-up-right lock-keyhole earth dog flower-2 sun cloud-sun camera footprints heart notebook-pen sparkle search share-2 palette log-in menu map x folder download check trash-2 chevron-left clock-3".split(
    " ",
  );
const symbols = await Promise.all(
  icons.map(async (id) => {
    const svg = await readFile(
      "node_modules/lucide-static/icons/" + id + ".svg",
      "utf8",
    );
    return (
      '<symbol id="' +
      id +
      '" viewBox="0 0 24 24">' +
      svg.slice(
        svg.indexOf(">", svg.indexOf("<svg")) + 1,
        svg.lastIndexOf("</svg>"),
      ) +
      "</symbol>"
    );
  }),
);
await writeFile(
  "static/build/icons.svg",
  '<svg xmlns="http://www.w3.org/2000/svg">' + symbols.join("") + "</svg>",
);
