// File adapter for the WebHost image editor. The on-disk format is defined
// by ImagePresetStore.cs. Never send a desktop command from this page.
const { catalog, profiles } = JSON.parse(byId("editor-assets").textContent);
byId("editor-assets").remove();
const utf8 = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const layerExtensions = new Map([["image/png", "png"], ["image/jpeg", "jpg"], ["image/webp", "webp"]]);
const maxManifest = 1024 * 1024;
const rasterLength = IMAGE_CANVAS_WIDTH * IMAGE_CANVAS_HEIGHT * 4;

function checkPreset(condition) {
  if (!condition) throw new Error(i18n("error.operation.failed") + " (.mcpreset)");
}

function layerPath(layer, index) {
  checkPreset(layerExtensions.has(layer.mimeType));
  return "layers/" + index + "." + layerExtensions.get(layer.mimeType);
}

function renameFields(value, rename) {
  if (Array.isArray(value)) return value.map(item => renameFields(item, rename));
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) =>
    [rename(key), renameFields(item, rename)]));
}

function downloadFile(blob, name) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

async function saveOfflinePreset() {
  const design = buildImageDesign();
  const entries = [];
  const descriptors = [];
  async function add(name, encoded) {
    const bytes = Uint8Array.fromBase64(encoded);
    const label = utf8.encode(name);
    // BinaryWriter uses a single length byte for these short ASCII paths.
    const size = new DataView(new ArrayBuffer(8));
    size.setBigUint64(0, BigInt(bytes.byteLength), true);
    descriptors.push(Uint8Array.of(label.length), label, size, await crypto.subtle.digest("SHA-256", bytes));
    entries.push(bytes);
  }
  if (design.enabled) {
    checkPreset(design.layers.length <= 1023);
    design.revision = Math.max(design.revision, 1);
    await add("canvas.rgba", design.canvasRgbaBase64);
    design.canvasRgbaBase64 = "";
    for (const [index, layer] of design.layers.entries()) {
      await add(layerPath(layer, index), layer.dataBase64);
      layer.dataBase64 = "";
    }
  } else {
    design.revision = 0;
  }
  const image = renameFields(design, key => key.replace(/[A-Z]/g, c => "_" + c.toLowerCase()));
  const manifest = utf8.encode(JSON.stringify({ schema_version: 2, image }));
  checkPreset(manifest.length <= maxManifest);
  const header = new DataView(new ArrayBuffer(12));
  header.setUint32(0, 2, true);
  header.setUint32(4, manifest.length, true);
  header.setUint32(8, entries.length, true);
  downloadFile(new Blob(["MCIPRST1", header, manifest, ...descriptors, ...entries]), design.bodyType + ".mcpreset");
  toast(i18n("toast.image.preset.saved"));
}

async function readOfflinePreset(file) {
  checkPreset(file.size >= 20 && file.size <= IMAGE_TOTAL_SOURCE_MAXIMUM_BYTES + rasterLength + maxManifest + 128 * 1024);
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  let offset = 0;
  function read(n) {
    checkPreset(offset + n <= buffer.byteLength);
    const bytes = new Uint8Array(buffer, offset, n);
    offset += n;
    return bytes;
  }
  checkPreset(decoder.decode(read(8)) === "MCIPRST1");
  const version = view.getUint32(8, true);
  const length = view.getUint32(12, true);
  const count = view.getUint32(16, true);
  checkPreset((version === 1 || version === 2) && length <= maxManifest && count <= 1024);
  offset = 20;
  const manifest = JSON.parse(decoder.decode(read(length)));
  checkPreset(manifest.schema_version === version && manifest.image);
  const design = renameFields(manifest.image, key => key.replace(/_([a-z])/g, (_, c) => c.toUpperCase()));
  checkPreset(Object.hasOwn(IMAGE_GUIDE_PROFILE_FILES, design.bodyType ?? "round"));
  checkPreset(Array.isArray(design.layers) && (design.enabled
    ? design.layers.length > 0 && count === design.layers.length + 1
    : count === 0 && !design.layers.length));
  const table = new Map();
  for (let i = 0; i < count; ++i) {
    const name = decoder.decode(read(read(1)[0]));
    const size = Number(view.getBigUint64(offset, true));
    offset += 8;
    checkPreset(!table.has(name) && size > 0 && size <= IMAGE_SOURCE_MAXIMUM_BYTES);
    table.set(name, { size, hash: read(32) });
  }
  let sourceBytes = 0;
  for (const [name, entry] of table) {
    const bytes = read(entry.size);
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    checkPreset(digest.every((b, i) => b === entry.hash[i]));
    if (name !== "canvas.rgba") sourceBytes += bytes.length;
    entry.bytes = bytes;
  }
  checkPreset(offset === file.size && sourceBytes <= IMAGE_TOTAL_SOURCE_MAXIMUM_BYTES);
  if (design.enabled) checkPreset(table.get("canvas.rgba")?.size === rasterLength);
  for (const [index, layer] of design.layers.entries()) {
    const source = table.get(layerPath(layer, index));
    checkPreset(source && typeof layer.fileName === "string" && layer.fileName.length <= 260);
    layer.dataBase64 = bytesToBase64(source.bytes);
    layer.wrapAtlasSeam = Boolean(layer.wrapAtlasSeam || design.wrapFaces);
    layer.mirrorFrontBack = Boolean(layer.mirrorFrontBack || design.mirrorFrontBack);
  }
  return design;
}

function startOfflineEditor() {
  const selector = byId("editor-language");
  const preferred = navigator.language;
  const system = /^zh/i.test(preferred)
    ? (/TW|HK|MO|Hant/i.test(preferred) ? "zh-Hant" : "zh-Hans")
    : preferred.split("-")[0];
  for (const code of Object.keys(catalog)) {
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    selector.add(new Option(name, code));
  }
  selector.value = [preferred, system, "en"].find(code => Object.hasOwn(catalog, code));
  liveSnapshot = draftSnapshot = { language: selector.value, translations: catalog };
  editing = true;
  activeSettingsTab = "image";
  for (const [body, path] of Object.entries(IMAGE_GUIDE_PROFILE_FILES)) {
    if (path) imageGuideProfileLoads.set(body, Promise.resolve(profiles[path]));
  }
  selector.addEventListener("change", () => {
    liveSnapshot.language = selector.value;
    applyI18n();
    renderImageEditor();
  });
  const input = byId("preset-input");
  input.addEventListener("change", async () => {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    try {
      const design = await readOfflinePreset(file);
      await hydrateImageEditor(design, null, true);
      toast(i18n("toast.image.preset.loaded"));
    } catch (error) {
      showError(error.message);
    }
  });
  byId("export-png").addEventListener("click", () => {
    drawImageComposition();
    const name = imageEditor.bodyType + ".png";
    imageEditor.composition.toBlob(blob => {
      if (blob) downloadFile(blob, name);
      else showError("PNG");
    }, "image/png");
  });
  applyI18n();
  initializeImageEditor(async () => input.click(), saveOfflinePreset);
  initializeRangeScales();
}

startOfflineEditor();
