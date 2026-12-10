// 檢查腳本共用：列出 dist 裡的 HTML、把 HTML 拆成「標籤＋屬性」與「文字」。
// 不加套件：Astro 產出的 HTML 規整，檢查只需要屬性與文字，用不到完整的 DOM。
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** repo 根目錄（scripts/lib 的上兩層），不管從哪裡執行都一樣。 */
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const DIST = path.join(ROOT, 'dist');

/** dist 底下所有 .html，回傳相對路徑（用 / 分隔），依字母排序。 */
export async function listHtmlFiles(dir = DIST) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .sort();
}

/** dist 裡的檔案對應到的網址路徑：index.html → /、works/x/index.html → /works/x/、404.html → /404.html。 */
export function pageUrlPath(relFile) {
  if (relFile === 'index.html') return '/';
  if (relFile.endsWith('/index.html')) return `/${relFile.slice(0, -'index.html'.length)}`;
  return `/${relFile}`;
}

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** 解開 HTML 字元參照（&amp;、&#39;、&#x27;…）。只認常見的幾個具名參照，其他原樣保留。 */
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, body) => {
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : whole;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? whole;
  });
}

/** 內容不是 HTML 的元素：整段跳過，不算文字也不找標籤。 */
const RAW_TEXT = new Set(['script', 'style']);
/** 內容是純文字（不含標籤）的元素。 */
const RCDATA = new Set(['textarea', 'title']);

/**
 * 掃一頁 HTML。
 * - tags：每個開始標籤 `{ name, attrs }`，name 小寫，attrs 的鍵小寫、值已解開字元參照。
 * - texts：可見文字片段（已解開字元參照），不含 script、style、template 的內容與註解。
 */
export function scanHtml(html) {
  const tags = [];
  const texts = [];
  let templateDepth = 0;
  let i = 0;
  const n = html.length;

  const pushText = (raw) => {
    if (templateDepth > 0) return;
    const t = decodeEntities(raw);
    if (t.trim()) texts.push(t);
  };

  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      pushText(html.slice(i));
      break;
    }
    if (lt > i) pushText(html.slice(i, lt));

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt);
      i = end === -1 ? n : end + 1;
      continue;
    }
    if (html[lt + 1] === '/') {
      const end = html.indexOf('>', lt);
      const name = html.slice(lt + 2, end === -1 ? n : end).trim().toLowerCase();
      if (name === 'template' && templateDepth > 0) templateDepth--;
      i = end === -1 ? n : end + 1;
      continue;
    }
    if (!/[a-z]/i.test(html[lt + 1] ?? '')) {
      // 不是標籤的「<」（例如沒跳脫的比較符號），當成文字。
      pushText('<');
      i = lt + 1;
      continue;
    }

    const { name, attrs, end } = readStartTag(html, lt + 1);
    tags.push({ name, attrs });
    i = end;
    if (name === 'template') templateDepth++;

    if (RAW_TEXT.has(name) || RCDATA.has(name)) {
      const closeRe = new RegExp(`</${name}[\\s>]`, 'gi');
      closeRe.lastIndex = i;
      const close = closeRe.exec(html)?.index ?? -1;
      const contentEnd = close === -1 ? n : close;
      if (RCDATA.has(name)) pushText(html.slice(i, contentEnd));
      const gt = close === -1 ? -1 : html.indexOf('>', close);
      i = gt === -1 ? n : gt + 1;
    }
  }
  return { tags, texts };
}

/** 從標籤名稱的第一個字元開始讀到「>」，回傳名稱、屬性與下一個位置。 */
function readStartTag(html, start) {
  const n = html.length;
  let i = start;
  while (i < n && !/[\s/>]/.test(html[i])) i++;
  const name = html.slice(start, i).toLowerCase();
  const attrs = {};

  while (i < n) {
    while (i < n && /[\s/]/.test(html[i])) i++;
    if (i >= n) break;
    if (html[i] === '>') {
      i++;
      break;
    }
    const nameStart = i;
    while (i < n && !/[\s/>=]/.test(html[i])) i++;
    const attrName = html.slice(nameStart, i).toLowerCase();
    while (i < n && /\s/.test(html[i])) i++;
    let value = '';
    if (html[i] === '=') {
      i++;
      while (i < n && /\s/.test(html[i])) i++;
      const q = html[i];
      if (q === '"' || q === "'") {
        const close = html.indexOf(q, i + 1);
        value = html.slice(i + 1, close === -1 ? n : close);
        i = close === -1 ? n : close + 1;
      } else {
        const valueStart = i;
        while (i < n && !/[\s>]/.test(html[i])) i++;
        value = html.slice(valueStart, i);
      }
    }
    if (attrName && !(attrName in attrs)) attrs[attrName] = decodeEntities(value);
  }
  return { name, attrs, end: i };
}

/** 一頁裡可以當錨點的名字：所有 id，加上 <a name>。 */
export function anchorNames(tags) {
  const names = new Set();
  for (const { name, attrs } of tags) {
    if (attrs.id) names.add(attrs.id);
    if (name === 'a' && attrs.name) names.add(attrs.name);
  }
  return names;
}
