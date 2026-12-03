// Appends an auto-generated post list (title + preview) to content/index.md.
// Usage: node build-index.mjs <content-dir>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.argv[2];
if (!root || !fs.existsSync(root)) {
  console.error("usage: node build-index.mjs <content-dir>");
  process.exit(1);
}

const START = "<!-- posts:start -->";
const END = "<!-- posts:end -->";
const PREVIEW_MAX = 120;
const SKIP_DIRS = new Set([".obsidian", "private", "templates", "node_modules"]);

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

function plain(s) {
  return s
    .replace(/!\[\[[^\]]*\]\]/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2")
    .replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/`+/g, "")
    .replace(/(\*\*|__|~~|==)/g, "")
    .replace(/[*_]/g, (c, i, str) => (c === "_" && /\w/.test(str[i - 1] || "") && /\w/.test(str[i + 1] || "") ? "_" : ""))
    .replace(/[\\<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function previewSource(body) {
  return body
    .replace(/<p class="(?:back-link|reading-time)">.*?<\/p>/g, "")
    .replace(/!\[\[[^\]]*\]\]/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2")
    .replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~=|-]/g, "");
}

function previewFrom(body) {
  let t = body
    .replace(/<p class="(?:back-link|reading-time)">.*?<\/p>/g, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/~~~[\s\S]*?~~~/g, "")
    .replace(/%%[\s\S]*?%%/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const parts = [];
  let len = 0;
  for (let line of t.split(/\r?\n/)) {
    line = line.trim();
    if (!line) continue;
    if (/^#{1,6}\s/.test(line)) continue; // headings
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) continue; // rules
    if (line.startsWith("|")) continue; // tables
    line = line
      .replace(/^>\s*\[![^\]]*\][+-]?\s*/, "") // callout marker
      .replace(/^(>\s*)+/, "")
      .replace(/^([-*+]|\d+[.)])\s+(\[[ xX]\]\s+)?/, "");
    const p = plain(line);
    if (!p) continue;
    parts.push(p);
    len += p.length + 1;
    if (len >= PREVIEW_MAX + 20) break;
  }
  let s = parts.join(" ");
  if (s.length > PREVIEW_MAX) s = s.slice(0, PREVIEW_MAX).trimEnd() + "…";
  return s;
}

function ymd(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}


// 글 순서 기준 날짜: frontmatter의 date → 처음 게시(git에 처음 추가)된 시각 → 지금(새 글)
// 수정해도 순서가 바뀌지 않음
const repoDir = path.dirname(path.resolve(root));
function firstPublished(file) {
  try {
    const rel = path.relative(repoDir, file).split(path.sep).join("/");
    const out = execFileSync("git", ["log", "--follow", "--diff-filter=A", "--format=%aI", "--", rel], {
      cwd: repoDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return new Date(out.split(/\r?\n/).pop());
  } catch {}
  return new Date();
}
function postDate(fm, file) {
  const v = fmValue(fm, "date");
  if (v) {
    const d = new Date(v);
    if (!isNaN(d)) return d;
  }
  return firstPublished(file);
}

const indexPath = path.join(root, "index.md");
const workDir = path.join(root, "Work");
const workIndexPath = path.join(workDir, "index.md");
const writingIndexPath = path.join(root, "writing.md");

function isGeneratedPage(relLower) {
  return relLower === "index" || relLower === "writing" || relLower === "work/index";
}

function isWorkRel(rel) {
  return /^work\//i.test(rel);
}

const workPosts = [];
const writingPosts = [];

for (const file of walk(root)) {
  const rel = path.relative(root, file).split(path.sep).join("/").replace(/\.md$/i, "");
  const relLower = rel.toLowerCase();
  if (isGeneratedPage(relLower)) continue;
  const { fm, body } = splitFrontmatter(fs.readFileSync(file, "utf8"));
  if (/^draft[ \t]*:[ \t]*true\b/mi.test(fm)) continue;
  const title = (fmValue(fm, "title") || path.basename(rel)).replace(/\|/g, "/");
  const desc = plain(fmValue(fm, "description"));
  const preview = desc ? (desc.length > PREVIEW_MAX ? desc.slice(0, PREVIEW_MAX).trimEnd() + "…" : desc) : previewFrom(body);
  const entry = { rel, title, preview, date: postDate(fm, file) };
  if (isWorkRel(rel)) workPosts.push(entry);
  else writingPosts.push(entry);
}

// 각 글(사이트용 복사본)에: 맨 끝 "← Work" 또는 "← Writing" 링크 추가
for (const file of walk(root)) {
  const rel = path.relative(root, file).split(path.sep).join("/").replace(/\.md$/i, "");
  if (isGeneratedPage(rel.toLowerCase())) continue;
  let t = fs.readFileSync(file, "utf8");
  if (t.includes('class="back-link"')) continue; // 이미 처리됨
  const { body } = splitFrontmatter(t);
  const head = t.slice(0, t.length - body.length);
  const back = isWorkRel(rel)
    ? '<p class="back-link"><a href="/Work/">← Work</a></p>'
    : '<p class="back-link"><a href="/writing">← Writing</a></p>';
  t = head + body.replace(/^\s+/, "").replace(/\s*$/, "") + "\n\n" + back + "\n";
  fs.writeFileSync(file, t, "utf8");
}

const byDateDesc = (a, b) => b.date - a.date || a.title.localeCompare(b.title, "ko");
workPosts.sort(byDateDesc);
writingPosts.sort(byDateDesc);

function renderPostList(list, emptyText) {
  const lines = [START, "", '<div class="post-list">', ""];
  if (list.length === 0) lines.push(`<p class="empty-list">${emptyText}</p>`, "");
  for (const p of list) {
    lines.push(`- [[${p.rel}|${p.title}]]`, "");
    if (p.preview) lines.push(`  ${p.preview}`, "");
  }
  lines.push("</div>", "", '<p class="back-link"><a href="/">← 홈</a></p>', "", END, "");
  return lines.join("\n");
}

function upsertSection(filePath, title, description, block) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  let doc = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const { fm, body } = splitFrontmatter(doc);
  let fmLines = fm ? fm.split(/\r?\n/) : [];
  if (!fmValue(fm, "title")) fmLines = fmLines.filter((l) => !/^title\s*:/i.test(l)).concat(`title: ${JSON.stringify(title)}`);
  if (!fmValue(fm, "description")) fmLines = fmLines.filter((l) => !/^description\s*:/i.test(l)).concat(`description: ${JSON.stringify(description)}`);
  doc = "---\n" + fmLines.join("\n") + "\n---\n" + body;
  const a = doc.indexOf(START);
  const b = doc.indexOf(END);
  if (a !== -1 && b > a) doc = doc.slice(0, a).replace(/\s+$/, "") + "\n\n" + doc.slice(b + END.length).replace(/^\s+/, "");
  doc = doc.replace(/\s+$/, "") + "\n\n" + block;
  fs.writeFileSync(filePath, doc, "utf8");
}

// 사이트 제목 읽기
const cfgPath = path.join(path.dirname(path.resolve(root)), "quartz.config.yaml");
const cfgTitle = fs.existsSync(cfgPath)
  ? ((fs.readFileSync(cfgPath, "utf8").match(/^\s*pageTitle:\s*(.*)$/m) || [])[1] || "").trim().replace(/^["']|["']$/g, "")
  : "W를 찾아서";

// 1. 홈(index.md): Work / Writing 병렬 선택 화면
const homeNavBlock = [
  START,
  "",
  '<nav class="home-nav" aria-label="섹션 선택">',
  '  <a class="home-card" href="/Work/">',
  '    <span class="home-card-title"><span class="w-accent">W</span>ork</span>',
  '    <span class="home-card-meta"><span>만든 것들</span><span class="home-card-arrow">→</span></span>',
  "  </a>",
  '  <a class="home-card" href="/writing">',
  '    <span class="home-card-title"><span class="w-accent">W</span>riting</span>',
  '    <span class="home-card-meta"><span>쓴 글들</span><span class="home-card-arrow">→</span></span>',
  "  </a>",
  "</nav>",
  "",
  END,
  "",
].join("\n");

upsertSection(indexPath, cfgTitle || "W를 찾아서", cfgTitle || "W를 찾아서", homeNavBlock);

// 2. Work 목록 페이지 (content/Work/index.md -> /Work)
upsertSection(workIndexPath, "Work", `Work — ${cfgTitle}`, renderPostList(workPosts, "아직 올라온 작업이 없습니다."));

// 3. Writing 목록 페이지 (content/writing.md -> /writing)
upsertSection(writingIndexPath, "Writing", `Writing — ${cfgTitle}`, renderPostList(writingPosts, "아직 올라온 글이 없습니다."));

// Site name (top-left) follows index.md's title: sync it into quartz.config.yaml
const siteTitle = fmValue(splitFrontmatter(fs.readFileSync(indexPath, "utf8")).fm, "title");
if (siteTitle && fs.existsSync(cfgPath)) {
  const cfg = fs.readFileSync(cfgPath, "utf8");
  const next = cfg.replace(/^(\s*pageTitle:).*$/m, (_, k) => `${k} ${JSON.stringify(siteTitle)}`);
  if (next !== cfg) {
    fs.writeFileSync(cfgPath, next, "utf8");
    console.log(`pageTitle -> ${siteTitle}`);
  }
}
console.log(`index.md -> Work (${workPosts.length}), Writing (${writingPosts.length})`);
