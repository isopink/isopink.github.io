// Auto-translate new or updated Korean notes in the vault's site folder into en/ using OpenAI API.
// Usage: node translate.mjs <vault-site-dir>
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = process.argv[2];
if (!siteDir || !fs.existsSync(siteDir)) {
  console.error("usage: node translate.mjs <vault-site-dir>");
  process.exit(1);
}

// Load .env from repo root if present (without overriding existing env vars)
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const k = line.slice(0, eq).trim();
    let v = line.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (k && !process.env[k]) process.env[k] = v;
  }
}

const API_KEY = process.env.OPENAI_API_KEY || "";
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1";
const CACHE_PATH = path.join(__dirname, ".translate-cache.json");
const SKIP_DIRS = new Set([".obsidian", "en", "Image", "images", "private", "templates", "node_modules"]);
const SKIP_FILES = new Set(["index", "who/index", "work/index", "writing/index"]);

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) out.push(...walk(path.join(dir, e.name)));
    } else if (e.isFile() && e.name.toLowerCase().endsWith(".md")) {
      out.push(path.join(dir, e.name));
    }
  }
  return out;
}

function splitFrontmatter(text) {
  const m = text.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!m) return { fm: "", body: text };
  return { fm: m[1], body: text.slice(m[0].length) };
}

function fmValue(fm, key) {
  const m = fm.match(new RegExp("^" + key + "[ \\t]*:[ \\t]*(.*)$", "mi"));
  if (!m) return "";
  let v = m[1].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  return v.trim();
}

function sha(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex").slice(0, 16);
}

function loadCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) return JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
  } catch {}
  return {};
}

function saveCache(cache) {
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2) + "\n", "utf8");
}

async function translateNote(title, body) {
  const systemPrompt = [
    "Translate the given Korean personal blog post into natural, warm, friendly, everyday conversational English.",
    "Guidelines:",
    "- Write like a thoughtful friend sharing a casual blog post, NOT stiff or formal translationese.",
    "- Keep the original tone, rhythm, humor, and line breaks.",
    "- Translate Korean cultural terms and idioms (e.g. 천을귀인 = Benefactor / Mentor) into natural, consistent English rather than inconsistent romanization.",
    "- Preserve ALL Markdown syntax verbatim: headings, **bold**, *italic*, `---` dividers, links, YouTube embeds `![](...)`, Obsidian image embeds `![[...]]`, and code blocks. Do NOT add extra formatting (like **bold**) that was not in the original.",
    "- Do NOT add extra commentary, intros, or explanations.",
    '- Return JSON with exact keys: {"title": "<translated title>", "body": "<translated markdown body>"}',
  ].join("\n");

  const userPrompt = `Korean title: ${title}\n\nKorean body:\n${body}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI API HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const raw = data?.choices?.[0]?.message?.content || "";
  const parsed = JSON.parse(raw);
  if (typeof parsed.title !== "string" || typeof parsed.body !== "string") {
    throw new Error("Unexpected JSON shape from OpenAI API");
  }
  return { title: parsed.title.trim(), body: parsed.body.trim() };
}

async function translateTitleOnly(title) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'Translate the given Korean personal blog post title into a natural, concise English title. Return JSON: {"title": "<translated title>"}',
        },
        { role: "user", content: title },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI API HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }
  const data = await res.json();
  const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
  if (typeof parsed.title !== "string") throw new Error("Unexpected JSON shape from OpenAI API");
  return { title: parsed.title.trim(), body: "TBD" };
}

const cache = loadCache();
let cacheDirty = false;
const activeKeys = new Set();
const todo = [];

for (const file of walk(siteDir)) {
  const rel = path.relative(siteDir, file).split(path.sep).join("/").replace(/\.md$/i, "");
  const key = rel.toLowerCase();
  if (SKIP_FILES.has(key)) continue;

  const raw = fs.readFileSync(file, "utf8");
  const { fm, body } = splitFrontmatter(raw);
  if (/^draft[ \t]*:[ \t]*true\b/mi.test(fm)) continue;
  if (!body.trim() && key.startsWith("who/")) continue; // 빈 Who만 건너뜀

  activeKeys.add(key);
  const hash = sha(MODEL + "\n" + raw);
  const enPath = path.join(siteDir, "en", rel + ".md");

  // 이미 en/ 파일이 있고 캐시에 아직 없는 경우: 기존 수동/사전 번역본을 존중하고 현재 해시로 기록
  if (!cache[key] && fs.existsSync(enPath)) {
    cache[key] = hash;
    cacheDirty = true;
    continue;
  }

  if (cache[key] === hash && fs.existsSync(enPath)) continue;

  const title = fmValue(fm, "title") || path.basename(rel);
  const date = fmValue(fm, "date");
  todo.push({ key, rel, title, date, body, hash, enPath });
}

// 삭제되거나 이름이 바뀐 한글 글의 예전 en/ 번역본 정리
const enRoot = path.join(siteDir, "en");
if (fs.existsSync(enRoot)) {
  const walkEn = (dir) => {
    const out = [];
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) out.push(...walkEn(path.join(dir, e.name)));
      else if (e.isFile() && e.name.toLowerCase().endsWith(".md")) out.push(path.join(dir, e.name));
    }
    return out;
  };
  for (const enFile of walkEn(enRoot)) {
    const sub = path.relative(enRoot, enFile).split(path.sep).join("/").replace(/\.md$/i, "").toLowerCase();
    if (SKIP_FILES.has(sub)) continue;
    if (!activeKeys.has(sub)) {
      fs.unlinkSync(enFile);
      delete cache[sub];
      cacheDirty = true;
      console.log(`[translate] Removed stale en/${sub}.md`);
    }
  }
}

if (todo.length === 0) {
  if (cacheDirty) saveCache(cache);
  console.log("[translate] Everything up to date.");
  process.exit(0);
}

if (!API_KEY) {
  if (cacheDirty) saveCache(cache);
  console.log(`[translate] OPENAI_API_KEY not set — skipping ${todo.length} file(s).`);
  process.exit(0);
}

let translatedCount = 0;
for (const item of todo) {
  try {
    console.log(`[translate] ${item.rel} ...`);
    const result = item.body.trim()
      ? await translateNote(item.title, item.body)
      : await translateTitleOnly(item.title);
    const finalTitle = item.key.startsWith("who/") ? "Who" : result.title;
    const fmLines = [`title: ${JSON.stringify(finalTitle)}`];
    if (item.date) fmLines.push(`date: ${JSON.stringify(item.date)}`);
    const out = `---\n${fmLines.join("\n")}\n---\n\n${result.body}\n`;
    fs.mkdirSync(path.dirname(item.enPath), { recursive: true });
    fs.writeFileSync(item.enPath, out, "utf8");
    cache[item.key] = item.hash;
    cacheDirty = true;
    translatedCount++;
  } catch (err) {
    console.error(`[translate] Failed for ${item.rel}: ${err.message}`);
  }
}

if (cacheDirty) saveCache(cache);
console.log(`[translate] Translated ${translatedCount}/${todo.length} file(s).`);
