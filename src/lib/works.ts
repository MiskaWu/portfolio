// 作品查詢與顯示規則。階段 0 凍結：所有元件都經過這裡取作品、判斷數字要不要顯示。
import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'works'>;
export type Metric = Work['data']['metrics'][number];

/** brief 第 1 節的職缺要求，jobFit 填的是這裡的編號。 */
export const JOB_REQUIREMENTS: Record<number, string> = {
  1: '高併發遊戲架構設計、前後端效能分析與調校',
  2: 'Server 開發並導入 AI（自動化測試、邏輯優化、內容生成）',
  3: '技術選型，多語言間相容與轉型',
  4: '從零到上線後優化的全生命週期',
  5: 'Python/Golang Server、WebSocket/HTTP/Protobuf/狀態同步、協助 H5 前端效能',
  6: 'MongoDB、SQL Server',
};

export const STATUS_LABEL: Record<Work['data']['status'], string> = {
  live: '已上線',
  'in-progress': '開發中',
  archived: '已結束',
};

/** 空字串與 TBD（不分大小寫）都算「還沒有數字」：畫面上整格不顯示，也不顯示「TBD」字樣。 */
export function isShownValue(value: string | number | null | undefined): boolean {
  if (value == null) return false;
  const v = String(value).trim();
  return v !== '' && v.toUpperCase() !== 'TBD';
}

/** 只留下有值的數字。任何顯示 metrics 或首頁數字格的地方都要先經過這個函式。 */
export function visibleMetrics<T extends { value?: string | number | null }>(items: readonly T[]): T[] {
  return items.filter((m) => isShownValue(m.value));
}

/**
 * 把「≈50ms」「13.2h」「50 / 139」拆成大字的數字與小字的單位（設計稿的數字格樣式）。
 * 只在後半段是純單位（ms、h、%、 台）或單一分母（/ 88）時拆；「4/44 → 1/44」「1–2 台」「12.6k → 5.2k」
 * 這種對照或範圍值整串用大字，免得只剩第一個數字是大字。
 */
export function splitStatValue(value: string): { main: string; unit: string } {
  const m = value.match(/^([^\d]*[\d.,]+)(.*)$/);
  if (!m) return { main: value, unit: '' };
  const [, main, unit] = m;
  const isPlainUnit = !/\d/.test(unit);
  const isDenominator = /^\s*\/\s*[\d.,]+\s*\D{0,4}$/.test(unit);
  return isPlainUnit || isDenominator ? { main, unit } : { main: value, unit: '' };
}

export function workUrl(work: Work | string): string {
  return `/works/${typeof work === 'string' ? work : work.id}/`;
}

const byOrder = (a: Work, b: Work) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title);

/** 全部作品，依 order 由小到大。 */
export async function getWorks(): Promise<Work[]> {
  return (await getCollection('works')).sort(byOrder);
}

/** 首頁「主打作品」：近期作品且 featured。 */
export async function getFeaturedWorks(): Promise<Work[]> {
  return (await getWorks()).filter((w) => w.data.kind === 'current' && w.data.featured);
}

/** 首頁「其他作品」：近期作品，不是主打，也不是 AI 區的例證（aiShowcase 已經在 AI 區放了短片，不再出一張小卡）。 */
export async function getOtherWorks(): Promise<Work[]> {
  return (await getWorks()).filter((w) => w.data.kind === 'current' && !w.data.featured && !w.data.aiShowcase);
}

/** 首頁「經歷」時間軸：舊作，依 order（請讓新的排前面）。 */
export async function getCareerWorks(): Promise<Work[]> {
  return (await getWorks()).filter((w) => w.data.kind === 'past');
}

/** 「AI 開發方式」區要嵌入的作品；超過一個時建置失敗，避免默默挑錯。 */
export async function getAiShowcase(): Promise<Work | undefined> {
  const found = (await getWorks()).filter((w) => w.data.aiShowcase);
  if (found.length > 1) {
    throw new Error(`aiShowcase 只能有一個作品，現在有：${found.map((w) => w.id).join('、')}`);
  }
  return found[0];
}
