import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Reuse the WebHost editor without the desktop host, game, or a local server.
const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const web = file => read("src/csharp/MecchaCamouflage.WebHost/web/" + file);
const index = web("index.html");
function section(start, end) {
  const from = index.indexOf(start);
  const to = index.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error("Missing WebHost markup for " + start);
  return index.slice(from, to);
}

const catalog = JSON.parse(read("src/csharp/MecchaCamouflage.Core/Localization/Strings.json"));
const profiles = {};
for (const name of ["paintman", "paintman_cube", "paintman_hukuyoka", "mecho", "Octopus_fix", "porigon"]) {
  const file = "mesh-profiles/" + name + ".image-profile-v2.json";
  profiles[file] = JSON.parse(read("resources/" + file));
}
const data = JSON.stringify({ catalog, profiles }).replaceAll("<", "\\u003c");
const html = read("scripts/image-editor/shell.html")
  .replace("<!-- styles -->", () => "<style>" + web("styles.css").replace(/@font-face\s*\{[^}]*\}/g, "") + "</style>")
  .replace("<!-- controls -->", () => section('<input id="image-file-input"', "</section>"))
  .replace("<!-- crop -->", () => section('<div id="crop-editor-dialog"', '<script src="app.js">'))
  .replace("<!-- assets -->", () => '<script type="application/json" id="editor-assets">' + data + "</script>")
  .replace("<!-- scripts -->", () => "<script>" + web("app.js") + "\n" + read("scripts/image-editor/offline.js") + "</script>");
const output = new URL(".build/package/image-editor.html", root);
mkdirSync(new URL("./", output), { recursive: true });
writeFileSync(output, html);
console.log(fileURLToPath(output));
