// 站內檔案存在才給連結：缺檔時回傳 undefined，元件就不畫連結或改畫佔位，不會出現壞連結。
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const warned = new Set<string>();

/**
 * 外部網址原樣回傳；站內路徑（/ 開頭）只在 public/ 裡真的有這個檔時才回傳。
 * 缺檔會在建置記錄印一行警告，方便發現路徑打錯。
 */
export function existingAsset(href: string | undefined): string | undefined {
  if (!href) return undefined;
  if (!href.startsWith('/')) return href;
  const path = join(process.cwd(), 'public', decodeURI(href.split(/[?#]/)[0]));
  if (existsSync(path)) return href;
  if (!warned.has(href)) {
    warned.add(href);
    console.warn(`[assets] public${href} 不存在，先不顯示`);
  }
  return undefined;
}
