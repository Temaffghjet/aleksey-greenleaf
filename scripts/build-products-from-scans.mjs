/**
 * Собирает товары из web_scans/(id)/report.json и локальной папки images.
 * Запуск из каталога catalog-site: node scripts/build-products-from-scans.mjs
 *
 * Правило для агентов и данных:
 * — Источник правды по строке прайса: `report.catalog_items[]`, `report.catalog_price_rows`
 *   или `catalog.tsv` с колонками `розница` и `партнер` (опционально `title` для названий и фото).
 * — Картинка считается подтверждённой только при `image_match === "ok"` (без учёта регистра).
 * — При `missing` / `ambiguous`, пустом `image_url` или если файла с таким именем нет в images/
 *   при отсутствии доверенного URL — автоматическую эвристику не использовать: массив images пустой.
 * — Если ни в JSON, ни в TSV нет колонки `image_match` (старые выгрузки), включается прежний
 *   глобальный подбор по имени файла (как запасной путь).
 */
import { readdir, readFile, writeFile, access } from "fs/promises";
import { basename, join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..", "..", "web_scans");
const OUT = join(__dirname, "..", "data", "products.generated.json");
const CATALOG = join(__dirname, "..", "data", "catalog.json");

/** Страница партнёра / без товарных блоков / устаревшая выгрузка (заменена на 84a327216027) */
const SKIP_DIRS = new Set([
  "f84c589a3a12",
  "840777442033",
  "ddde4e7cf62a",
  /** старые выгрузки той же страницы «эко для дома», заменены на ee5c0485142a */
  "b4204c08023b",
  "cc7bb8a3f290",
]);

/**
 * Папка скана → id категории витрины (catalog.json categories).
 * Старые id — для архивных выгрузок; новые — из актуального web_scans.
 */
/** id категории = slug блока витрины (см. catalog.json categories) */
const SCAN_TO_CATEGORY = {
  /** Уход за кожей лица */
  "0988321c78af": "face",
  "1ff90c189ae4": "face",
  "0410335b00a5": "face",
  /** Декоративная косметика */
  "6cdf2b5c4930": "makeup",
  /** Уход за кожей тела */
  "50b347820d8c": "body",
  "0afd8f5c764f": "body",
  "8865bbae0169": "body",
  /** Уход для волос */
  "b29c5b1d234d": "hair",
  "a718512ff640": "hair",
  /** Гигиена полости рта */
  "3e8a364a86e1": "oral",
  /** Личная гигиена */
  "90726a79154d": "personal",
  /** Товары для детей */
  "ab93bd1ba5f4": "kids",
  /** Здоровье */
  "3df9683077e5": "health",
  "944d82ed7389": "health",
  "2de4060a7d4e": "health",
  /** Эко — средства для стирки */
  "ddde4e7cf62a": "eco_laundry",
  "224b9fd03d3b": "eco_laundry",
  "84a327216027": "eco_laundry",
  /** Эко — средства для дома */
  "b4204c08023b": "eco_home",
  "cc7bb8a3f290": "eco_home",
  "ee5c0485142a": "eco_home",
};

function parseMetaPrices(description) {
  if (!description) return { retail: 0, partner: 0, pv: 0 };
  const r = description.match(/ЦЕНА\s+РОЗНИЦА:\s*(\d+)/i);
  const p = description.match(/ЦЕНА\s+ПАРТНЕР[А]?:\s*(\d+)/i);
  const pvM = description.match(/([\d.,]+)\s*pv/i);
  return {
    retail: r ? parseInt(r[1], 10) : 0,
    partner: p ? parseInt(p[1], 10) : 0,
    pv: pvM ? parseFloat(pvM[1].replace(",", ".")) : 0,
  };
}

/** Строка из catalog_items / catalog_price_rows (новый формат выгрузки) */
function parseCatalogPriceRow(row) {
  if (!row || typeof row !== "object") return { retail: 0, partner: 0, pv: 0 };
  const retRaw = row.розница;
  const retail = parseInt(String(retRaw ?? "").replace(/\D/g, ""), 10) || 0;
  const partStr = String(row.партнер ?? "");
  const partnerM = partStr.match(/(\d+)/);
  const partner = partnerM ? parseInt(partnerM[1], 10) : 0;
  const pvM = partStr.match(/([\d.,]+)\s*pv/i);
  const pv = pvM ? parseFloat(pvM[1].replace(",", ".")) : 0;
  return { retail, partner, pv };
}

/**
 * Прайс-строки в том же порядке, что блоки ОБЪЕМ (обрезаем хвост, если строк больше).
 */
function alignPriceTable(report, blockCount) {
  const rows = report.catalog_price_rows;
  const items = report.catalog_items;
  let src = null;
  if (Array.isArray(rows) && rows.length > 0) src = rows;
  else if (Array.isArray(items) && items.length > 0) src = items;
  if (!src) return null;
  return src.slice(0, blockCount);
}

/** Строки прайса из catalog.tsv (колонки розница / партнер), в порядке блоков ОБЪЕМ. */
function alignPriceTableFromTsvRows(tsvRows, blockCount) {
  if (!tsvRows?.length) return null;
  const hasRetail = tsvRows.some(
    (r) =>
      r &&
      Object.prototype.hasOwnProperty.call(r, "розница") &&
      String(r.розница ?? "").replace(/\D/g, "").length > 0,
  );
  if (!hasRetail) return null;
  return tsvRows.slice(0, blockCount).map((r) => ({
    розница: r.розница,
    партнер: r.партнер ?? "",
  }));
}

/** Заголовки из TSV (колонка title), если заданы для всех строк. */
function alignCatalogTitlesFromTsvRows(tsvRows, blockCount) {
  if (!tsvRows?.length) return null;
  const slice = tsvRows.slice(0, blockCount);
  if (!slice.length || !slice.every((r) => r && String(r.title ?? "").trim())) return null;
  return slice.map((r) => String(r.title).trim());
}

/** Заголовки из прайса (для названия и подбора фото) */
function alignCatalogTitles(report, blockCount) {
  const items = report.catalog_items;
  if (!Array.isArray(items) || items.length === 0) return null;
  return items.slice(0, blockCount).map((row) => String(row?.title ?? "").trim());
}

function normalizeImageUrl(u) {
  if (!u || typeof u !== "string") return "";
  const s = u.trim();
  if (!s) return "";
  return s.replace(/^http:\/\//i, "https://");
}

function basenameFromImageUrl(u) {
  try {
    return decodeURIComponent(basename(String(u).split("?")[0]));
  } catch {
    return basename(String(u).split("?")[0]);
  }
}

function isImageMatchOk(match) {
  return String(match ?? "")
    .trim()
    .toLowerCase() === "ok";
}

/**
 * Полный разбор catalog.tsv: заголовок = ключи объектов.
 */
function parseCatalogTsvRows(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.length > 0);
  if (lines.length < 2) return null;
  const header = lines[0].split("\t").map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split("\t");
    const row = {};
    for (let j = 0; j < header.length; j++) {
      row[header[j]] = (cols[j] ?? "").trim();
    }
    rows.push(row);
  }
  return rows;
}

function extractImageRowsFromParsed(rows) {
  if (!rows?.length) return null;
  const sample = rows[0];
  if (!Object.prototype.hasOwnProperty.call(sample, "image_match")) return null;
  if (!Object.prototype.hasOwnProperty.call(sample, "image_url")) return null;
  return rows.map((row) => ({
    image_match: String(row.image_match ?? "").trim(),
    image_url: String(row.image_url ?? "").trim(),
  }));
}

/**
 * Строки image_match + image_url по индексу блока; null = данных нет — использовать эвристику.
 */
async function loadCatalogImageRows(scanDir, report, blockCount) {
  const items = report.catalog_items;
  if (Array.isArray(items) && items.length > 0) {
    const hasImageMatchCol = items.some(
      (r) => r != null && Object.prototype.hasOwnProperty.call(r, "image_match"),
    );
    if (hasImageMatchCol) {
      return items.slice(0, blockCount).map((row) => ({
        image_match:
          row?.image_match != null ? String(row.image_match).trim() : "",
        image_url: String(row?.image_url ?? "").trim(),
      }));
    }
  }
  const tsvPath = join(scanDir, "catalog.tsv");
  if (await pathExists(tsvPath)) {
    const parsed = parseCatalogTsvRows(await readFile(tsvPath, "utf-8"));
    const imgRows = extractImageRowsFromParsed(parsed);
    if (imgRows?.length) return imgRows.slice(0, blockCount);
  }
  return null;
}

async function readCatalogTsvRows(scanDir) {
  const tsvPath = join(scanDir, "catalog.tsv");
  if (!(await pathExists(tsvPath))) return null;
  return parseCatalogTsvRows(await readFile(tsvPath, "utf-8"));
}

/**
 * При image_match=ok — канонический URL с прайс-сайта (в деплое нет папки public/web_scans).
 */
function resolveProductImageFromCatalogRow(row) {
  if (!row || !isImageMatchOk(row.image_match)) return null;
  const url = normalizeImageUrl(row.image_url);
  return url || null;
}

/** Совпадение по имени файла в report.images → HTTPS (для эвристики, когда выбран локальный файл). */
function findRemoteUrlForBasename(report, basename) {
  if (!basename || !Array.isArray(report?.images)) return null;
  const target = basename.toLowerCase();
  for (const u of report.images) {
    const name = basenameFromImageUrl(u);
    if (name.toLowerCase() === target) return normalizeImageUrl(u);
  }
  return null;
}

/**
 * Порядок картинок как на странице: из report.images, без дублей http/https,
 * только файлы, реально лежащие в images/.
 */
function orderedLocalImagesFromReport(report, localSet) {
  const seen = new Set();
  const out = [];
  for (const u of report.images || []) {
    let name;
    try {
      name = decodeURIComponent(basename(String(u).split("?")[0]));
    } catch {
      name = basename(String(u).split("?")[0]);
    }
    if (seen.has(name)) continue;
    seen.add(name);
    if (!localSet.has(name)) continue;
    if (/favicon/i.test(name)) continue;
    if (/Скриншот/i.test(name)) continue;
    if (/scaled\.jpg$/i.test(name) && /УХОД|ДЕТ|СТИРК|УБОРК|ГИГИЕНА|ДЕКОР|ЛИЧН/i.test(name))
      continue;
    out.push(name);
  }
  return out;
}

const STOP_WORDS = new Set([
  "для",
  "при",
  "со",
  "без",
  "это",
  "все",
  "или",
  "как",
]);

/** Слишком общие для категории «снятие макияжа» — дают ложные совпадения с салфетками и т.п. */
const LOW_SIGNAL_WORDS = new Set([
  "макияжа",
  "макияж",
  "снятия",
  "снятие",
]);

/**
 * Ключевые типы продукта из заголовка прайса (для сопоставления с именем файла).
 */
function productTypeHints(title) {
  const t = title.toLowerCase();
  const h = new Set();
  if (/трехфаз|трёхфаз|2фаз|двухфаз|две\s*фазы/i.test(t)) h.add("phase");
  if (/жидкост/i.test(t)) h.add("zhidk");
  if (/пенк/i.test(t)) h.add("penka");
  if (/мусс/i.test(t)) h.add("muss");
  if (/молочк/i.test(t)) h.add("molochko");
  /** «Средство для глубокого очищения… с аминокислотами» — на сайте это молочко/эмульсия, не гидро-масло */
  if (
    /аминокислот/i.test(t) &&
    /очищ|глубок|средств|кожи/i.test(t) &&
    !/пенк|мусс|гель|тоник|сыворотк|мицелляр/i.test(t)
  ) {
    h.add("molochko");
  }
  if (/мицелляр/i.test(t)) h.add("micellar");
  if (/гель/i.test(t)) h.add("gel");
  if (/тоник|тонер/i.test(t)) h.add("tonik");
  if (/сыворотк/i.test(t)) h.add("syvorotka");
  if (/ласьон|лосьон/i.test(t)) h.add("lotion");
  if (/крем/i.test(t) && !/кремн/i.test(t)) h.add("krem");
  if (/салфет|влажн/i.test(t)) h.add("salvet");
  if (/аминокислот/i.test(t)) h.add("amino");
  if (/масл/i.test(t) && /снят|макияж|очищ|двухфаз|растительн/i.test(t))
    h.add("maslo");
  if (/отбелива/i.test(t)) h.add("whiten");
  if (/порошок|пудр/i.test(t)) h.add("powder");
  if (/скраб|пилинг/i.test(t)) h.add("scrub");
  if (/маск/i.test(t)) h.add("mask");
  if (/спрей/i.test(t)) h.add("spray");
  if (/эссенц/i.test(t)) h.add("essence");
  return h;
}

function filenameTypeHints(filename) {
  const f = filename.toLowerCase();
  const h = new Set();
  if (/2фаз|трехфаз|трёхфаз|фаз|фазы/i.test(f)) h.add("phase");
  if (/жидк/i.test(f)) h.add("zhidk");
  if (/пенк/i.test(f)) h.add("penka");
  if (/мусс/i.test(f)) h.add("muss");
  if (/молочк/i.test(f)) h.add("molochko");
  if (/мицелляр/i.test(f)) h.add("micellar");
  if (/гель/i.test(f)) h.add("gel");
  if (/тоник|тонер/i.test(f)) h.add("tonik");
  if (/сыворотк/i.test(f)) h.add("syvorotka");
  if (/лосьон|ласьон/i.test(f)) h.add("lotion");
  if (/крем/i.test(f)) h.add("krem");
  if (/салфет|влажн/i.test(f)) h.add("salvet");
  if (/аминокислот/i.test(f)) h.add("amino");
  if (/масл|oil|олив/i.test(f)) h.add("maslo");
  if (/отбелива/i.test(f)) h.add("whiten");
  if (/порошок|powder/i.test(f)) h.add("powder");
  if (/скраб|пилинг/i.test(f)) h.add("scrub");
  if (/маск/i.test(f)) h.add("mask");
  if (/спрей/i.test(f)) h.add("spray");
  if (/эссенц/i.test(f)) h.add("essence");
  return h;
}

/** Конфликт: в заголовке пенка, в файле — только салфетки и т.д. */
function typeConflictPenalty(titleHints, fnHints) {
  let p = 0;
  if (titleHints.has("penka") && fnHints.has("salvet") && !fnHints.has("penka"))
    p += 220;
  if (titleHints.has("salvet") && fnHints.has("penka") && !fnHints.has("salvet"))
    p += 220;
  if (
    titleHints.has("zhidk") &&
    fnHints.has("salvet") &&
    !fnHints.has("zhidk") &&
    !fnHints.has("phase")
  )
    p += 180;
  if (
    titleHints.has("phase") &&
    fnHints.has("salvet") &&
    !fnHints.has("phase") &&
    !fnHints.has("zhidk")
  )
    p += 180;
  if (titleHints.has("muss") && fnHints.has("salvet") && !fnHints.has("muss"))
    p += 160;
  if (titleHints.has("molochko") && fnHints.has("salvet") && !fnHints.has("molochko"))
    p += 160;
  if (titleHints.has("molochko") && fnHints.has("maslo") && !fnHints.has("molochko"))
    p += 120;
  if (titleHints.has("micellar") && fnHints.has("salvet") && !fnHints.has("micellar"))
    p += 160;
  return p;
}

function wordStemHit(word, fn) {
  if (fn.includes(word)) return true;
  if (word.length < 5) return false;
  const stem = word.slice(0, Math.min(6, word.length - 1));
  return stem.length >= 4 && fn.includes(stem);
}

function scoreTitleToFilename(title, filename) {
  if (!title || !filename) return 0;
  const fn = filename.toLowerCase();
  const titleHints = productTypeHints(title);
  const fnHints = filenameTypeHints(filename);
  let score = 0;

  if (titleHints.size && fnHints.size) {
    for (const k of titleHints) {
      if (fnHints.has(k)) score += 45;
    }
    score -= typeConflictPenalty(titleHints, fnHints);
  }

  const words = title
    .toLowerCase()
    .replace(/[«»"""'']/g, " ")
    .split(/[\s/\\—\-_,.]+/)
    .filter(
      (w) =>
        w.length >= 3 &&
        !STOP_WORDS.has(w) &&
        !LOW_SIGNAL_WORDS.has(w),
    );
  for (const w of words) {
    if (fn.includes(w)) score += 4;
    else if (wordStemHit(w, fn)) score += 3;
  }

  if (/^photo_/i.test(filename)) score -= 8;

  return score;
}

/**
 * Кандидаты: локальные файлы (порядок как в report.images) + уникальные URL с сайта,
 * если файла нет в папке (чтобы название/цена не «уезжали» от фото).
 */
function buildImageCandidates(report, localSet) {
  const locals = orderedLocalImagesFromReport(report, localSet);
  const seen = new Set(locals.map((x) => x.toLowerCase()));
  const remotes = [];
  for (const u of report.images || []) {
    let name;
    try {
      name = decodeURIComponent(basename(String(u).split("?")[0]));
    } catch {
      name = basename(String(u).split("?")[0]);
    }
    if (seen.has(name.toLowerCase())) continue;
    const url = String(u).replace(/^http:\/\//i, "https://");
    if (!url.includes("wp-content/uploads")) continue;
    if (/favicon/i.test(name)) continue;
    if (/Скриншот/i.test(name)) continue;
    if (
      /scaled\.jpg$/i.test(name) &&
      /УХОД|ОЧИЩЕНИЕ2|ДЕТ|СТИРК|УБОРК|ГИГИЕНА|ДЕКОР|ЛИЧН/i.test(name)
    )
      continue;
    seen.add(name.toLowerCase());
    remotes.push({ kind: "remote", basename: name, url });
  }
  const localsMapped = locals.map((basename) => ({
    kind: "local",
    basename,
    url: null,
  }));
  return [...localsMapped, ...remotes];
}

/**
 * Глобальное сопоставление: на каждом шаге выбирается лучшая пара (товар, картинка)
 * по всему списку, чтобы одна «чужая» картинка не забиралась первым товаром.
 */
function assignImagesGlobally(productTitles, candidates) {
  const n = productTitles.length;
  if (n === 0 || candidates.length === 0) return [];
  const used = new Set();
  const result = Array(n).fill(null);
  let filled = 0;
  while (filled < n) {
    let bestI = -1;
    let bestC = null;
    let bestScore = -Infinity;
    for (let i = 0; i < n; i++) {
      if (result[i]) continue;
      const title = productTitles[i];
      if (!title) continue;
      for (const c of candidates) {
        const key = `${c.kind}:${c.basename}`;
        if (used.has(key)) continue;
        const s = scoreTitleToFilename(title, c.basename);
        if (s > bestScore) {
          bestScore = s;
          bestI = i;
          bestC = c;
        }
      }
    }
    if (bestI < 0 || !bestC) break;
    result[bestI] = bestC;
    used.add(`${bestC.kind}:${bestC.basename}`);
    filled++;
  }
  let ci = 0;
  for (let i = 0; i < n; i++) {
    if (result[i]) continue;
    while (ci < candidates.length) {
      const c = candidates[ci++];
      const key = `${c.kind}:${c.basename}`;
      if (used.has(key)) continue;
      result[i] = c;
      used.add(key);
      break;
    }
  }
  return result;
}

function splitBlocks(descriptionText) {
  if (!descriptionText) return [];
  const parts = descriptionText.split(/\n(?=ОБЪЕМ\s)/);
  return parts
    .map((p) => p.trim())
    .filter((p) => /^ОБЪЕМ\s+/i.test(p));
}

function parseBlock(block) {
  const lines = block.split("\n");
  const volLine = lines[0] || "";
  const volume = volLine.replace(/^ОБЪЕМ\s+/i, "").trim();
  const brand = (lines[1] || "").trim();
  const body = lines.slice(2).join("\n").trim();
  return { volume, brand, body };
}

function splitComposition(body) {
  const low = body.toLowerCase();
  const splitKeys = [
    "основные ингредиенты",
    "активные ингредиенты",
    "состав",
    "способ применения",
    "применение:",
    "инструкция по применению",
    "способ применения:",
  ];
  let comp = "";
  let how = "";
  let desc = body;
  const idxComp = splitKeys
    .map((k) => low.indexOf(k))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b)[0];
  if (idxComp !== undefined) {
    desc = body.slice(0, idxComp).trim();
    const rest = body.slice(idxComp).trim();
    const howMatch = rest.match(
      /(?:способ применения|Применение:|инструкция по применению)[:\s]*/i,
    );
    if (howMatch) {
      const sp = rest.indexOf(howMatch[0]);
      const compPart = rest.slice(0, sp).replace(/^[\s:]+/, "").trim();
      comp = compPart.slice(0, 2000);
      how = rest.slice(sp).replace(/^[^\n]+\n?/, "").trim().slice(0, 2000);
    } else {
      comp = rest.slice(0, 2000);
    }
  }
  if (!desc) desc = body.slice(0, 500);
  return { desc, composition: comp || body.slice(0, 800), howToUse: how };
}

function slugifyPart(s) {
  return String(s)
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function deriveName(brand, volume, body) {
  const first = body.split("\n").find((l) => {
    const t = l.trim();
    return t.length > 12 && !t.startsWith("➤") && !t.startsWith("●");
  });
  if (first && first.length < 140) return `${brand} — ${first.trim()}`;
  const short = body.slice(0, 90).replace(/\n/g, " ").trim();
  if (short.length > 15) return `${brand} — ${short}…`;
  return `${brand} ${volume}`.trim();
}

function filterImageFiles(files) {
  return files.filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f)).filter((f) => {
    if (/favicon/i.test(f)) return false;
    if (/Скриншот/i.test(f)) return false;
    if (/scaled\.jpg$/i.test(f) && /УХОД|ДЕТ|СТИРК|УБОРК|ГИГИЕНА|ДЕКОР|ЛИЧН/i.test(f))
      return false;
    return true;
  });
}

async function pathExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const dirs = (await readdir(ROOT, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((d) => !SKIP_DIRS.has(d));

  const products = [];
  let sortOrder = 0;

  for (const scanId of dirs.sort()) {
    const categoryId = SCAN_TO_CATEGORY[scanId];
    if (!categoryId) {
      console.warn(`Пропуск ${scanId}: нет записи в SCAN_TO_CATEGORY`);
      continue;
    }

    const reportPath = join(ROOT, scanId, "report.json");
    const imagesDir = join(ROOT, scanId, "images");
    if (!(await pathExists(reportPath))) continue;

    const report = JSON.parse(await readFile(reportPath, "utf-8"));
    const raw = report.description_text || "";
    const blocks = splitBlocks(raw);
    const metaPrices = parseMetaPrices(report.meta?.description);
    const scanDir = join(ROOT, scanId);
    const tsvRows = await readCatalogTsvRows(scanDir);
    let priceTable = alignPriceTable(report, blocks.length);
    if (!priceTable) {
      const fromTsv = alignPriceTableFromTsvRows(tsvRows, blocks.length);
      if (fromTsv) priceTable = fromTsv;
    }
    let catalogTitles = alignCatalogTitles(report, blocks.length);
    if (!catalogTitles) {
      const fromTsv = alignCatalogTitlesFromTsvRows(tsvRows, blocks.length);
      if (fromTsv) catalogTitles = fromTsv;
    }
    const catalogImageRows = await loadCatalogImageRows(
      scanDir,
      report,
      blocks.length,
    );
    const useStrictCatalogImages = catalogImageRows != null;

    let localFileSet = new Set();
    if (await pathExists(imagesDir)) {
      const all = await readdir(imagesDir);
      localFileSet = new Set(filterImageFiles(all));
    }

    let assignedByBlock = Array(blocks.length).fill(null);
    if (useStrictCatalogImages) {
      for (let bi = 0; bi < blocks.length; bi++) {
        const row = catalogImageRows[bi];
        const url = row ? resolveProductImageFromCatalogRow(row) : null;
        assignedByBlock[bi] = url
          ? { kind: url.startsWith("/") ? "local" : "remote", url, basename: null }
          : null;
      }
    } else {
      const candidates = buildImageCandidates(report, localFileSet);
      const titlesForMatch = blocks.map((block, idx) => {
        const { volume, brand, body } = parseBlock(block);
        if (!brand || !body) return null;
        const catalogTitle = catalogTitles?.[idx] || null;
        const name = catalogTitle
          ? `${brand} — ${catalogTitle}`
          : deriveName(brand, volume, body);
        return catalogTitle || name;
      });
      const validIdx = titlesForMatch
        .map((t, i) => (t ? i : -1))
        .filter((i) => i >= 0);
      const subTitles = validIdx.map((i) => titlesForMatch[i]);
      const subAssigned = assignImagesGlobally(subTitles, candidates);
      assignedByBlock = Array(blocks.length).fill(null);
      validIdx.forEach((bi, j) => {
        assignedByBlock[bi] = subAssigned[j] ?? null;
      });
    }

    blocks.forEach((block, idx) => {
      const { volume, brand, body } = parseBlock(block);
      if (!brand || !body) return;

      const { desc, composition, howToUse } = splitComposition(body);
      const catalogTitle = catalogTitles?.[idx] || null;
      const name = catalogTitle
        ? `${brand} — ${catalogTitle}`
        : deriveName(brand, volume, body);
      const shortDescription =
        desc.slice(0, 220).replace(/\s+/g, " ").trim() + (desc.length > 220 ? "…" : "");

      let retail = 0,
        partner = 0,
        pv = 0;
      if (priceTable && idx < priceTable.length) {
        const pr = parseCatalogPriceRow(priceTable[idx]);
        retail = pr.retail;
        partner = pr.partner;
        pv = pr.pv;
      } else if (idx === 0) {
        retail = metaPrices.retail;
        partner = metaPrices.partner;
        pv = metaPrices.pv;
      }

      const images = [];
      const pick = assignedByBlock[idx];
      if (pick?.kind === "local") {
        if (pick.url) images.push(pick.url);
        else if (pick.basename) {
          const remote = findRemoteUrlForBasename(report, pick.basename);
          images.push(
            remote ??
              `/web_scans/${scanId}/images/${encodeURIComponent(pick.basename)}`,
          );
        }
      } else if (pick?.kind === "remote" && pick.url) {
        images.push(pick.url);
      }

      const slugBase = catalogTitle || name;
      const slug = `${slugifyPart(scanId)}-${String(idx).padStart(3, "0")}-${slugifyPart(slugBase).slice(0, 40) || "item"}`;

      sortOrder += 1;
      products.push({
        id: `gen-${scanId}-${idx}`,
        slug,
        name,
        sku: skuFrom(scanId, idx),
        brand,
        shortDescription: shortDescription || name,
        fullDescription: body,
        composition: composition || "—",
        howToUse: howToUse || "—",
        volume,
        retailPrice: retail,
        partnerPrice: partner,
        pv,
        categoryId,
        tags: [],
        images,
        videoUrl: null,
        active: true,
        sortOrder,
      });
    });
  }

  const catalog = JSON.parse(await readFile(CATALOG, "utf-8"));
  catalog.products = products;
  await writeFile(CATALOG, JSON.stringify(catalog, null, 2), "utf-8");
  await writeFile(
    OUT,
    JSON.stringify({ count: products.length, generatedAt: new Date().toISOString() }, null, 2),
    "utf-8",
  );

  console.log(`Готово: ${products.length} товаров записано в data/catalog.json`);
}

function skuFrom(scanId, idx) {
  return `GL-${scanId.slice(0, 6)}-${String(idx).padStart(3, "0")}`;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
