// Appends an auto-generated post list (title + preview) to content/index.md.
// Usage: node build-index.mjs <content-dir>
import fs from "node:fs";
import path from "node:path";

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


// 글 순서 기준 날짜: frontmatter의 date → post-dates.json에 영구 기록된 최초 공개 시각 → 지금(새로 공개)
// 한 번 공개되어 기록되면 내용을 수정해도 순서가 바뀌지 않음. 영어 글은 한글 원본 날짜를 그대로 따름.
const repoDir = path.dirname(path.resolve(root));
const datesPath = path.join(repoDir, "post-dates.json");
let savedDates = {};
try {
  if (fs.existsSync(datesPath)) savedDates = JSON.parse(fs.readFileSync(datesPath, "utf8"));
} catch {}
let datesDirty = false;
const publishNowMs = Date.now();
let newPublishSeq = 0;

function postDate(fm, canonicalKey) {
  const v = fmValue(fm, "date");
  if (v) {
    const d = new Date(v);
    if (!isNaN(d)) return d;
  }
  if (savedDates[canonicalKey]) {
    const d = new Date(savedDates[canonicalKey]);
    if (!isNaN(d)) return d;
  }
  const d = new Date(publishNowMs + newPublishSeq++ * 1000);
  savedDates[canonicalKey] = d.toISOString();
  datesDirty = true;
  return d;
}

const indexPath = path.join(root, "index.md");
const whoIndexPath = path.join(root, "Who", "index.md");
const workIndexPath = path.join(root, "Work", "index.md");
const writingIndexPath = path.join(root, "Writing", "index.md");

const enIndexPath = path.join(root, "en", "index.md");
const enWhoIndexPath = path.join(root, "en", "Who", "index.md");
const enWorkIndexPath = path.join(root, "en", "Work", "index.md");
const enWritingIndexPath = path.join(root, "en", "Writing", "index.md");

const GENERATED = new Set([
  "index",
  "who/index",
  "work/index",
  "writing/index",
  "en/index",
  "en/who/index",
  "en/work/index",
  "en/writing/index",
]);

function isGeneratedPage(relLower) {
  return GENERATED.has(relLower) || /^(?:en\/)?(?:who|work|writing)\/[^/]+\/index$/i.test(relLower);
}

function isEnRel(rel) {
  return /^en\//i.test(rel);
}

function stripEn(rel) {
  return rel.replace(/^en\//i, "");
}

function isWhoRel(rel) {
  return /^who\//i.test(rel);
}

function isWorkRel(rel) {
  return /^work\//i.test(rel);
}

function isWritingRel(rel) {
  return /^writing\//i.test(rel);
}

// 각 섹션의 <Section>.md (Who.md, Work.md, Writing.md) 개괄 설명 및 홈 한 줄 소식(Now.md) 추출 후 복사본 제거
function extractSectionIntro(secDir, secName) {
  const introPath = path.join(secDir, `${secName}.md`);
  if (!fs.existsSync(introPath)) return "";
  const { body } = splitFrontmatter(fs.readFileSync(introPath, "utf8"));
  fs.unlinkSync(introPath); // content/ 복사본만 제거 (볼트 원본은 그대로 유지)
  return body.trim();
}

const koHomeNotice = extractSectionIntro(root, "Now");
const enHomeNotice = extractSectionIntro(path.join(root, "en"), "Now");
const koWhoContent = extractSectionIntro(path.join(root, "Who"), "Who");
const koWorkContent = extractSectionIntro(path.join(root, "Work"), "Work");
const koWritingContent = extractSectionIntro(path.join(root, "Writing"), "Writing");
const enWhoContent = extractSectionIntro(path.join(root, "en", "Who"), "Who");
const enWorkContent = extractSectionIntro(path.join(root, "en", "Work"), "Work");
const enWritingContent = extractSectionIntro(path.join(root, "en", "Writing"), "Writing");

// 섹션 내 프로젝트 하위 폴더(<Section>/<Sub>/<Sub>.md) 스캔 및 선택적 소개 추출
const subFolderIntros = new Map(); // "<ko|en>/<Section>/<Sub>" (lower) -> body
const subFolderMap = new Map(); // "<Section>/<Sub>" (lower) -> { section, subName, koPosts, enPosts }

function getOrCreateSubFolder(section, subName) {
  const k = `${section}/${subName}`.toLowerCase();
  if (!subFolderMap.has(k)) {
    subFolderMap.set(k, { section, subName, koPosts: [], enPosts: [] });
  }
  return subFolderMap.get(k);
}

for (const lang of ["ko", "en"]) {
  for (const sec of ["Who", "Work", "Writing"]) {
    const secDir = lang === "en" ? path.join(root, "en", sec) : path.join(root, sec);
    if (!fs.existsSync(secDir)) continue;
    for (const e of fs.readdirSync(secDir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".")) continue;
      getOrCreateSubFolder(sec, e.name);
      const body = extractSectionIntro(path.join(secDir, e.name), e.name);
      if (body) subFolderIntros.set(`${lang}/${sec}/${e.name}`.toLowerCase(), body);
    }
  }
}

const koWhoPosts = [];
const koWorkPosts = [];
const koWritingPosts = [];
const enWhoPosts = [];
const enWorkPosts = [];
const enWritingPosts = [];
const koRelMap = new Map(); // lower -> actual rel
const enRelMap = new Map(); // lower (without en/) -> actual rel (with en/)

// 한국어 파일을 영어(en/)보다 먼저 순회하고, 같은 언어 내에서는 수정 시각(mtime) 오름차순으로 순회해
// 한 번에 여러 글을 공개해도 수정한 순서대로 최신 시각이 기록되게 함
const allFiles = walk(root).sort((a, b) => {
  const relA = path.relative(root, a).split(path.sep).join("/");
  const relB = path.relative(root, b).split(path.sep).join("/");
  const enA = isEnRel(relA) ? 1 : 0;
  const enB = isEnRel(relB) ? 1 : 0;
  if (enA !== enB) return enA - enB;
  const mtimeDiff = fs.statSync(a).mtimeMs - fs.statSync(b).mtimeMs;
  return mtimeDiff || relA.localeCompare(relB);
});

for (const file of allFiles) {
  const rel = path.relative(root, file).split(path.sep).join("/").replace(/\.md$/i, "");
  const relLower = rel.toLowerCase();
  if (isGeneratedPage(relLower)) continue;
  const en = isEnRel(rel);
  const sub = en ? stripEn(rel) : rel;
  if (!isWhoRel(sub) && !isWorkRel(sub) && !isWritingRel(sub)) continue;

  const { fm, body } = splitFrontmatter(fs.readFileSync(file, "utf8"));
  const title = (fmValue(fm, "title") || path.basename(rel)).replace(/\|/g, "/");
  const desc = plain(fmValue(fm, "description"));
  const cover = fmValue(fm, "cover");
  const preview = desc ? (desc.length > PREVIEW_MAX ? desc.slice(0, PREVIEW_MAX).trimEnd() + "…" : desc) : previewFrom(body);
  const entry = { rel, title, desc, cover, preview, body, date: postDate(fm, sub.toLowerCase()) };
  const segs = sub.split("/");
  const section = isWhoRel(sub) ? "Who" : isWorkRel(sub) ? "Work" : "Writing";
  if (en) enRelMap.set(sub.toLowerCase(), rel);
  else koRelMap.set(relLower, rel);

  if (segs.length >= 3) {
    const sf = getOrCreateSubFolder(section, segs[1]);
    if (en) sf.enPosts.push(entry);
    else sf.koPosts.push(entry);
  } else if (en) {
    if (section === "Who") enWhoPosts.push(entry);
    else if (section === "Work") enWorkPosts.push(entry);
    else enWritingPosts.push(entry);
  } else {
    if (section === "Who") koWhoPosts.push(entry);
    else if (section === "Work") koWorkPosts.push(entry);
    else koWritingPosts.push(entry);
  }
}

function toHref(rel) {
  if (rel === "index") return "/";
  const isIdx = /\/index$/i.test(rel);
  const clean = isIdx ? rel.replace(/\/index$/i, "") : rel;
  const slug = clean
    .split("/")
    .map((seg) => encodeURI(seg.trim().replace(/\s+/g, "-")))
    .join("/");
  return "/" + slug + (isIdx ? "/" : "");
}

function langToggleBlock(targetSlug, label) {
  return `<div class="lang-toggle"><a href="${toHref(targetSlug)}">${label}</a></div>`;
}

// 같은 시리즈("<제목> 1", "<제목> 2" ...) 자동 연결 맵: 이전 편(글 위) / 다음 편(글 아래)
const seriesLinkMap = new Map(); // relLower -> { prev, next }
function registerSeries(posts) {
  const groups = new Map();
  for (const p of posts) {
    const m = p.rel.match(/^(.+?)\s+(\d+)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const num = Number(m[2]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ ...p, num });
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => a.num - b.num);
    for (let i = 0; i < list.length; i++) {
      seriesLinkMap.set(list[i].rel.toLowerCase(), {
        prev: i > 0 ? list[i - 1] : null,
        next: i + 1 < list.length ? list[i + 1] : null,
      });
    }
  }
}
registerSeries(koWhoPosts);
registerSeries(koWorkPosts);
registerSeries(koWritingPosts);
registerSeries(enWhoPosts);
registerSeries(enWorkPosts);
registerSeries(enWritingPosts);
for (const sf of subFolderMap.values()) {
  registerSeries(sf.koPosts);
  registerSeries(sf.enPosts);
}

function escHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 다크 모드 전용 쌍 파일(*-dark.png 등)이 있으면 라이트/다크 자동 전환 래퍼로 확장
const imgRootDir = path.join(root, "Image");
const imgFilesLower = new Map();
if (fs.existsSync(imgRootDir)) {
  for (const e of fs.readdirSync(imgRootDir, { withFileTypes: true })) {
    if (e.isFile()) imgFilesLower.set(e.name.toLowerCase(), e.name);
  }
}

function expandThemeFigures(mdBody) {
  return mdBody.replace(/!\[\[([^\]|#]+?)([|#][^\]]*)?\]\]/g, (full, target, suffix = "") => {
    const trimmed = target.trim();
    const ext = path.extname(trimmed);
    if (!/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(ext)) return full;
    const base = path.basename(trimmed, ext);
    if (/-dark$/i.test(base)) return full;
    const darkActual = imgFilesLower.get(`${base}-dark${ext}`.toLowerCase());
    if (!darkActual) return full;
    const dirPart = trimmed.includes("/") ? trimmed.slice(0, trimmed.lastIndexOf("/") + 1) : "";
    const darkTarget = dirPart + darkActual;
    return [
      '<div class="theme-figure">',
      '<div class="theme-figure-light">',
      "",
      `![[${trimmed}${suffix}]]`,
      "",
      "</div>",
      '<div class="theme-figure-dark">',
      "",
      `![[${darkTarget}${suffix}]]`,
      "",
      "</div>",
      "</div>",
    ].join("\n");
  });
}

function buildBayesLab(en) {
  const title = en ? "Interactive Log-Odds Update" : "존재 확률 로그 오즈 실험";
  const lLabel = en ? "log-odds l<sub>t</sub>" : "로그 오즈 l<sub>t</sub>";
  const pLabel = en ? "probability p<sub>t</sub>" : "존재 확률 p<sub>t</sub>";
  const nLabel = en ? "updates" : "갱신 횟수";
  const obsBtn = en ? "Observe +2.08" : "관측 +2.08";
  const missBtn = en ? "Missed −1.50" : "시야 안 미관측 −1.50";
  const resetBtn = en ? "Reset" : "초기화";
  const update = (delta) =>
    `var r=this.closest('.bayes-lab'),l=parseFloat(r.dataset.l)+(${delta}),n=parseInt(r.dataset.n,10)+1,p=1/(1+Math.exp(-l)),h=(r.dataset.hist+' → '+p.toFixed(2)).split(' → ').slice(-6).join(' → ');r.dataset.l=l.toFixed(4);r.dataset.n=n;r.dataset.hist=h;r.querySelector('[data-out=l]').textContent=(l>=0?'+':'')+l.toFixed(2);r.querySelector('[data-out=p]').textContent=p.toFixed(3);r.querySelector('[data-out=n]').textContent=n;r.querySelector('.bayes-lab-fill').style.width=(p*100).toFixed(1)+'%';r.querySelector('[data-out=h]').textContent=h;`;
  const reset = `var r=this.closest('.bayes-lab');r.dataset.l='0';r.dataset.n='0';r.dataset.hist='0.50';r.querySelector('[data-out=l]').textContent='0.00';r.querySelector('[data-out=p]').textContent='0.500';r.querySelector('[data-out=n]').textContent='0';r.querySelector('.bayes-lab-fill').style.width='50%';r.querySelector('[data-out=h]').textContent='0.50';`;
  return [
    '<div class="bayes-lab" data-l="0" data-n="0" data-hist="0.50">',
    `<div class="bayes-lab-head"><span class="bayes-lab-title">${title}</span></div>`,
    `<div class="bayes-lab-readout"><div class="bayes-lab-stat"><span>${lLabel}</span><strong data-out="l">0.00</strong></div><div class="bayes-lab-stat"><span>${pLabel}</span><strong data-out="p">0.500</strong></div><div class="bayes-lab-stat"><span>${nLabel}</span><strong data-out="n">0</strong></div></div>`,
    '<div class="bayes-lab-bar" aria-hidden="true"><div class="bayes-lab-fill" style="width:50%"></div></div>',
    `<div class="bayes-lab-actions"><button type="button" onclick="${update(2.08)}">${obsBtn}</button><button type="button" onclick="${update(-1.5)}">${missBtn}</button><button type="button" class="is-reset" onclick="${reset}">${resetBtn}</button></div>`,
    '<div class="bayes-lab-trail" data-out="h">0.50</div>',
    "</div>",
  ].join("");
}

function formatWorkDate(d) {
  if (!d || isNaN(d.getTime())) return "";
  return `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function renderWorkShowcase(list, emptyText, backHref, backLabel, toggleTarget, toggleLabel, introBlock = "", noticeBlock = "", en = false) {
  const lines = [START, "", langToggleBlock(toggleTarget, toggleLabel), ""];
  if (noticeBlock) lines.push(noticeBlock, "");
  if (introBlock) lines.push(introBlock, "");
  lines.push('<div class="work-showcase">', "");
  if (list.length === 0 && !introBlock) lines.push(`<p class="empty-list">${emptyText}</p>`, "");
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const num = String(i + 1).padStart(2, "0");
    const ym = formatWorkDate(p.date);
    const coverHtml = p.cover
      ? [
          '<div class="work-card-media">',
          "",
          expandThemeFigures(`![[${p.cover}|${escHtml(p.title)} ${en ? "cover" : "대표 이미지"}]]`),
          "",
          "</div>",
          "",
        ].join("\n")
      : "";
    lines.push(
      '<div class="work-card">',
      "",
      coverHtml + `<div class="work-card-title"><a href="${toHref(p.rel)}">${escHtml(p.title)}</a><span class="work-card-arrow" aria-hidden="true">→</span></div>`,
      p.desc ? `<p class="work-card-desc">${escHtml(p.desc)}</p>` : "",
      "",
      "</div>",
      "",
    );
  }
  lines.push("</div>", "", `<p class="back-link"><a href="${backHref}">${backLabel}</a></p>`, "", END, "");
  return lines.join("\n");
}

function buildHomeNoticeBlock(content) {
  if (!content) return "";
  return `<div class="home-notice"><div class="notice-text">\n\n${content}\n\n</div></div>`;
}

const koNoticeBlock = buildHomeNoticeBlock(koHomeNotice);
const enNoticeBlock = buildHomeNoticeBlock(enHomeNotice);

// 각 글(사이트용 복사본)에: 언어 전환 버튼 + 상단 NEWS 배너 + 시리즈 이전/다음 편 링크 + 맨 끝 돌아가기 링크 추가
for (const file of allFiles) {
  const rel = path.relative(root, file).split(path.sep).join("/").replace(/\.md$/i, "");
  if (isGeneratedPage(rel.toLowerCase())) continue;
  const en = isEnRel(rel);
  const sub = en ? stripEn(rel) : rel;
  if (!isWhoRel(sub) && !isWorkRel(sub) && !isWritingRel(sub)) continue;
  let t = fs.readFileSync(file, "utf8");
  if (t.includes('class="back-link"')) continue;
  const { fm, body } = splitFrontmatter(t);
  const head = t.slice(0, t.length - body.length);
  const segs = sub.split("/");
  const section = isWhoRel(sub) ? "Who" : isWorkRel(sub) ? "Work" : "Writing";
  const subFolder = segs.length >= 3 ? segs[1] : null;
  const parentSlug = subFolder ? `${section}/${subFolder}/index` : `${section}/index`;
  const parentHref = toHref(en ? `en/${parentSlug}` : parentSlug);
  const parentLabel = subFolder || section;
  const toggle = en
    ? langToggleBlock(koRelMap.get(sub.toLowerCase()) || parentSlug, "KR")
    : langToggleBlock(enRelMap.get(sub.toLowerCase()) || `en/${parentSlug}`, "EN");
  const back = `<p class="back-link"><a href="${parentHref}">${escHtml(parentLabel)}</a></p>`;
  const series = seriesLinkMap.get(rel.toLowerCase());
  const prevLink = series?.prev
    ? `<p class="series-nav series-prev"><a href="${toHref(series.prev.rel)}">${en ? "Previous" : "이전 편"}</a></p>`
    : "";
  const nextAnchor = series?.next
    ? `<a class="series-next" href="${toHref(series.next.rel)}">${en ? "Next" : "다음 편"}</a>`
    : "";
  const bottomNav = nextAnchor
    ? `<div class="back-link back-link-row"><a href="${parentHref}">${escHtml(parentLabel)}</a>${nextAnchor}</div>`
    : back;
  const rawTrimmed = body.replace(/^\s+/, "").replace(/\s*$/, "") || "TBD";
  const isWorkPost = section === "Work";
  const withWidgets = isWorkPost
    ? rawTrimmed.replace(/(!\[\[ad-fig-kalman-v2[^\]]*\]\])/, (m) => `${m}\n\n${buildBayesLab(en)}`)
    : rawTrimmed;
  const cleanBody = expandThemeFigures(withWidgets);
  const workDesc = isWorkPost ? plain(fmValue(fm, "description")) : "";
  const workLead = workDesc ? `<p class="work-lead">${escHtml(workDesc)}</p>\n\n` : "";
  const workBody = isWorkPost ? `<div class="work-post">\n\n${workLead}${cleanBody}\n\n</div>` : cleanBody;
  const wrappedBody = en ? `<div class="en-body" lang="en">\n\n${workBody}\n\n</div>` : workBody;
  const notice = en ? enNoticeBlock : koNoticeBlock;
  const parts = [toggle];
  if (isWorkPost) parts.push('<div class="work-progress" aria-hidden="true"></div>');
  if (notice) parts.push(notice);
  if (prevLink) parts.push(prevLink);
  parts.push(wrappedBody);
  parts.push(bottomNav);
  t = head + parts.join("\n\n") + "\n";
  fs.writeFileSync(file, t, "utf8");
}

const byDateDesc = (a, b) => b.date - a.date || a.title.localeCompare(b.title, "ko");

function renderPostList(list, emptyText, backHref, backLabel, toggleTarget, toggleLabel, introBlock = "", noticeBlock = "") {
  const lines = [START, "", langToggleBlock(toggleTarget, toggleLabel), ""];
  if (noticeBlock) lines.push(noticeBlock, "");
  if (introBlock) lines.push(introBlock, "");
  lines.push('<div class="post-list">', "");
  if (list.length === 0 && !introBlock) lines.push(`<p class="empty-list">${emptyText}</p>`, "");
  for (const p of list) {
    if (p.isFolder) {
      lines.push(`- <a href="${toHref(p.rel)}">${escHtml(p.title)}</a>`, "");
    } else {
      lines.push(`- [[${p.rel}|${p.title}]]`, "");
    }
  }
  lines.push("</div>", "", `<p class="back-link"><a href="${backHref}">${backLabel}</a></p>`, "", END, "");
  return lines.join("\n");
}

function upsertSection(filePath, title, description, block, customBody = "") {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  let doc = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const { fm, body } = splitFrontmatter(doc);
  let fmLines = fm ? fm.split(/\r?\n/) : [];
  if (!fmValue(fm, "title")) fmLines = fmLines.filter((l) => !/^title\s*:/i.test(l)).concat(`title: ${JSON.stringify(title)}`);
  if (!fmValue(fm, "description")) fmLines = fmLines.filter((l) => !/^description\s*:/i.test(l)).concat(`description: ${JSON.stringify(description)}`);
  const finalBody = customBody ? customBody : body;
  doc = "---\n" + fmLines.join("\n") + "\n---\n" + finalBody;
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
  : "W";
const siteName = cfgTitle || "W";

function buildSectionToggle(content, _label, en) {
  if (!content) return "";
  const inner = en ? `<div class="en-body" lang="en">\n\n${content}\n\n</div>` : content;
  return `<div class="section-intro">\n\n${inner}\n\n</div>`;
}

// ── 프로젝트 하위 폴더 페이지 생성 (<Section>/<Sub>/index.md) ──
function sortSubFolderPosts(list) {
  const numbered = list.every((p) => /\s+\d+$/.test(p.rel));
  if (numbered) {
    list.sort((a, b) => {
      const na = Number((a.rel.match(/\s+(\d+)$/) || [])[1] || 0);
      const nb = Number((b.rel.match(/\s+(\d+)$/) || [])[1] || 0);
      return na - nb || a.title.localeCompare(b.title, "ko");
    });
  } else {
    list.sort(byDateDesc);
  }
}

function pushToSection(section, en, entry) {
  if (en) {
    if (section === "Who") enWhoPosts.push(entry);
    else if (section === "Work") enWorkPosts.push(entry);
    else enWritingPosts.push(entry);
  } else {
    if (section === "Who") koWhoPosts.push(entry);
    else if (section === "Work") koWorkPosts.push(entry);
    else koWritingPosts.push(entry);
  }
}

for (const sf of subFolderMap.values()) {
  const { section, subName, koPosts, enPosts } = sf;
  sortSubFolderPosts(koPosts);
  sortSubFolderPosts(enPosts);
  const latestKo = koPosts.reduce((m, p) => (p.date > m ? p.date : m), new Date(0));
  const latestEn = enPosts.reduce((m, p) => (p.date > m ? p.date : m), latestKo);

  const koSubIndex = path.join(root, section, subName, "index.md");
  const koSubIntro = buildSectionToggle(subFolderIntros.get(`ko/${section}/${subName}`.toLowerCase()) || "", "소개", false);
  upsertSection(
    koSubIndex,
    subName,
    siteName,
    renderPostList(
      koPosts,
      "TBD",
      `/${section}/`,
      section,
      `en/${section}/${subName}/index`,
      "EN",
      koSubIntro,
      koNoticeBlock,
    ),
  );
  pushToSection(section, false, { rel: `${section}/${subName}/index`, title: subName, isFolder: true, date: latestKo });

  const enSubIndex = path.join(root, "en", section, subName, "index.md");
  const enSubIntro = buildSectionToggle(subFolderIntros.get(`en/${section}/${subName}`.toLowerCase()) || "", "About", true);
  upsertSection(
    enSubIndex,
    subName,
    siteName,
    renderPostList(
      enPosts,
      "TBD",
      `/en/${section}/`,
      section,
      `${section}/${subName}/index`,
      "KR",
      enSubIntro,
      enNoticeBlock,
    ),
  );
  pushToSection(section, true, { rel: `en/${section}/${subName}/index`, title: subName, isFolder: true, date: latestEn });
}

const WORK_ORDER = [
  "Where Is My Cup",
  "Autonomous Drive",
  "Autonomous Flight",
  "Zero-Shot Arm",
  "Zero Shot Arm",
  "Manipulation",
  "Sim2Real",
  "Physical Ontology",
  "A2A Protocol",
  "Echo",
  "Sigma Engine",
].map((s) => s.toLowerCase());

function byWorkOrder(a, b) {
  const ia = WORK_ORDER.indexOf(a.title.toLowerCase());
  const ib = WORK_ORDER.indexOf(b.title.toLowerCase());
  if (ia !== -1 || ib !== -1) {
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }
  return byDateDesc(a, b);
}

koWhoPosts.sort(byDateDesc);
koWorkPosts.sort(byWorkOrder);
koWritingPosts.sort(byDateDesc);
enWhoPosts.sort(byDateDesc);
enWorkPosts.sort(byWorkOrder);
enWritingPosts.sort(byDateDesc);

// ── 한국어 페이지 ─────────────────────────────────
const koHomeNav = [
  START,
  "",
  langToggleBlock("en/index", "EN"),
  "",
  '<nav class="home-nav" aria-label="섹션 선택">',
  '  <a href="/Who/"><span class="w-accent">W</span>ho</a>',
  '  <a href="/Work/"><span class="w-accent">W</span>ork</a>',
  '  <a href="/Writing/"><span class="w-accent">W</span>riting</a>',
  "</nav>",
  ...(koNoticeBlock ? ["", koNoticeBlock] : []),
  "",
  END,
  "",
].join("\n");

const koWhoBio = buildSectionToggle(koWhoContent, "소개", false);
const koWorkIntro = buildSectionToggle(koWorkContent, "소개", false);
const koWritingIntro = buildSectionToggle(koWritingContent, "소개", false);
upsertSection(indexPath, siteName, siteName, koHomeNav);
upsertSection(whoIndexPath, "Who", siteName, renderPostList(koWhoPosts, "아직 올라온 글이 없습니다.", "/", "Home", "en/Who/index", "EN", koWhoBio, koNoticeBlock));
upsertSection(workIndexPath, "Work", siteName, renderWorkShowcase(koWorkPosts, "아직 올라온 작업이 없습니다.", "/", "Home", "en/Work/index", "EN", koWorkIntro, koNoticeBlock, false));
upsertSection(writingIndexPath, "Writing", siteName, renderPostList(koWritingPosts, "아직 올라온 글이 없습니다.", "/", "Home", "en/Writing/index", "EN", koWritingIntro, koNoticeBlock));

// ── 영어 페이지 (/en) ─────────────────────────────
const enHomeNav = [
  START,
  "",
  langToggleBlock("index", "KR"),
  "",
  '<nav class="home-nav" aria-label="Section navigation">',
  '  <a href="/en/Who/"><span class="w-accent">W</span>ho</a>',
  '  <a href="/en/Work/"><span class="w-accent">W</span>ork</a>',
  '  <a href="/en/Writing/"><span class="w-accent">W</span>riting</a>',
  "</nav>",
  ...(enNoticeBlock ? ["", enNoticeBlock] : []),
  "",
  END,
  "",
].join("\n");

const enWhoBio = buildSectionToggle(enWhoContent, "About", true);
const enWorkIntro = buildSectionToggle(enWorkContent, "About", true);
const enWritingIntro = buildSectionToggle(enWritingContent, "About", true);
upsertSection(enIndexPath, siteName, siteName, enHomeNav);
upsertSection(enWhoIndexPath, "Who", siteName, renderPostList(enWhoPosts, "No posts yet.", "/en/", "Home", "Who/index", "KR", enWhoBio, enNoticeBlock));
upsertSection(enWorkIndexPath, "Work", siteName, renderWorkShowcase(enWorkPosts, "No works yet.", "/en/", "Home", "Work/index", "KR", enWorkIntro, enNoticeBlock, true));
upsertSection(enWritingIndexPath, "Writing", siteName, renderPostList(enWritingPosts, "No writings yet.", "/en/", "Home", "Writing/index", "KR", enWritingIntro, enNoticeBlock));

if (datesDirty) {
  fs.writeFileSync(datesPath, JSON.stringify(savedDates, null, 2) + "\n", "utf8");
}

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
console.log(`KR: Who (${koWhoPosts.length}), Work (${koWorkPosts.length}), Writing (${koWritingPosts.length}) | EN: Who (${enWhoPosts.length}), Work (${enWorkPosts.length}), Writing (${enWritingPosts.length})`);
