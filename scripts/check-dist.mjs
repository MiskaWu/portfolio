// 建置結果的內容檢查（brief 第 8 節第 3、8 條）：
//   (a) 任何一頁的可見文字出現「TBD」就失敗（還沒有的數字要整格隱藏，不能把 TBD 印出來）。
//   (b) 有 realtime-arcade 詳細頁時，頁面要同時寫著「純積分」與「非真錢」。
// 「可見文字」＝頁面文字（不含 script、style），加上會被讀出或顯示的屬性（alt、title、aria-label、placeholder）
// 與分享卡會顯示的 meta（description、og:*、twitter:*）。
// 用法：node scripts/check-dist.mjs；有失敗結束碼 1，dist 不存在是 2。
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { DIST, listHtmlFiles, scanHtml } from './lib/html.mjs';

const TBD = /\bTBD\b/i;
const SHOWN_ATTRS = ['alt', 'title', 'aria-label', 'placeholder'];
const DISCLAIMER_PAGE = 'works/realtime-arcade/index.html';
const DISCLAIMER_PHRASES = ['純積分', '非真錢'];

if (!existsSync(DIST)) {
  console.error(`找不到 ${DIST}，先跑 pnpm run build。`);
  process.exit(2);
}
const pages = await listHtmlFiles();
if (pages.length === 0) {
  console.error(`${DIST} 裡沒有 HTML，先跑 pnpm run build。`);
  process.exit(2);
}

const failures = [];

for (const rel of pages) {
  const { tags, texts } = scanHtml(await readFile(path.join(DIST, rel), 'utf8'));

  const shown = texts.map((t) => ({ where: '文字', value: t }));
  for (const { name, attrs } of tags) {
    for (const a of SHOWN_ATTRS) {
      if (attrs[a] != null) shown.push({ where: `<${name} ${a}>`, value: attrs[a] });
    }
    const metaKey = (attrs.name ?? attrs.property ?? '').toLowerCase();
    if (name === 'meta' && attrs.content != null && /^(description|og:|twitter:)/.test(metaKey)) {
      shown.push({ where: `<meta ${metaKey}>`, value: attrs.content });
    }
  }
  for (const { where, value } of shown) {
    if (TBD.test(value)) failures.push(`${rel}：${where} 出現 TBD：「${snippet(value)}」`);
  }

  if (rel === DISCLAIMER_PAGE) {
    // 中文不靠空白斷詞，比對前把空白拿掉，避免原始碼換行把詞拆開。
    const body = texts.join('').replace(/\s+/g, '');
    const missing = DISCLAIMER_PHRASES.filter((p) => !body.includes(p));
    if (missing.length) failures.push(`${rel}：缺少聲明文字 ${missing.map((p) => `「${p}」`).join('、')}`);
  }
}

const hasDisclaimerPage = pages.includes(DISCLAIMER_PAGE);
console.log(`掃了 ${pages.length} 頁；realtime-arcade 詳細頁${hasDisclaimerPage ? '有，已檢查聲明' : '不存在，聲明檢查略過'}`);
for (const f of failures) console.log(`  ✗ ${f}`);
console.log(failures.length === 0 ? 'dist 內容檢查全部通過' : `dist 內容檢查失敗：${failures.length} 個`);
process.exit(failures.length === 0 ? 0 : 1);

function snippet(s) {
  const t = s.replace(/\s+/g, ' ').trim();
  const at = t.search(TBD);
  const start = Math.max(0, at - 30);
  return `${start > 0 ? '…' : ''}${t.slice(start, at + 33)}${at + 33 < t.length ? '…' : ''}`;
}
