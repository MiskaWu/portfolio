// 作品的對外連結：首頁卡片與詳細頁頁首共用這一份，順序與字都在這裡定。
// 站內檔案（/media/…）經過 existingAsset，缺檔就不列，不留壞連結。
import { existingAsset } from './assets';
import type { Work } from './works';

export interface OutLink {
  href: string;
  /** 看得到的字，例如「試玩」；卡片會在後面補上看不到的作品名與箭頭。 */
  text: string;
  /** 連到別的網站：畫 ↗、加 rel="noopener"。 */
  external: boolean;
}

/** 網址的主機名稱（sinshot.com）；站內路徑或解析不了時回 undefined。 */
export function hostOf(href: string): string | undefined {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** 依「試玩、原始碼、網站、影片」的順序列出有填、而且連得到的連結；第一個是這個作品的主要動作。 */
export function outLinks(work: Work, siteText: (href: string) => string = () => '網站'): OutLink[] {
  const { demo, repo, site, video } = work.data.links;
  const candidates: { href: string | undefined; text: (href: string) => string }[] = [
    { href: existingAsset(demo), text: () => '試玩' },
    { href: existingAsset(repo), text: () => '原始碼' },
    { href: existingAsset(site), text: siteText },
    { href: existingAsset(video), text: () => '影片' },
  ];
  return candidates.flatMap((c) => (c.href ? [{ href: c.href, text: c.text(c.href), external: isExternal(c.href) }] : []));
}
