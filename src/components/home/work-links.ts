// 首頁卡片的對外連結（主打大卡與其他作品小卡共用）。站內檔案經過 existingAsset，缺檔就不列，不留壞連結。
import { existingAsset } from '../../lib/assets';
import type { Work } from '../../lib/works';

export interface OutLink {
  href: string;
  /** 看得到的字，例如「試玩」；卡片會在後面補上看不到的作品名與箭頭。 */
  text: string;
}

/** 網址的主機名稱（sinshot.com）；站內路徑或解析不了時回 undefined。 */
export function hostOf(href: string): string | undefined {
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

/** 依「試玩、原始碼、網站、影片」的順序列出有填、而且連得到的連結。 */
export function outLinks(work: Work, siteText: (href: string) => string = () => '網站'): OutLink[] {
  const { demo, repo, site, video } = work.data.links;
  const candidates: { href: string | undefined; text: (href: string) => string }[] = [
    { href: existingAsset(demo), text: () => '試玩' },
    { href: existingAsset(repo), text: () => '原始碼' },
    { href: existingAsset(site), text: siteText },
    { href: existingAsset(video), text: () => '影片' },
  ];
  return candidates.flatMap((c) => (c.href ? [{ href: c.href, text: c.text(c.href) }] : []));
}
