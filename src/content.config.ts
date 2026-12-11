// 作品與個人資料的 schema（brief 第 4 節，另加照設計稿呈現與詳細頁證據區塊的選填欄位）。欄位說明給人看的版本在 HOW_TO_ADD_WORK.md。
// brief 寫的是 src/content/config.ts，那是 Astro 4 的舊位置；Astro 7 的官方位置是 src/content.config.ts。
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 站內路徑（/media/x.mp4）或 http(s) 網址。 */
const href = z
  .string()
  .refine((v) => v.startsWith('/') || /^https?:\/\//.test(v), '要是站內路徑（/ 開頭）或 http(s) 網址');

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug 只能用小寫英數與連字號');

/**
 * 重點數字。value 可以寫數字或字串；空值、空字串、TBD 一律視為「還沒有」，畫面上不顯示
 * （判斷寫在 src/lib/works.ts 的 isShownValue，所有元件都要經過它）。
 */
const metric = z.object({
  label: z.string().min(1),
  value: z
    .union([z.string(), z.number(), z.null()])
    .optional()
    .transform((v) => (v == null ? '' : String(v).trim())),
  note: z.string().optional(),
});

/** 一個連結：按鈕或文字連結的字與網址。 */
const link = z.object({ label: z.string().min(1), href });

/**
 * 作品的一個主張（詳細頁的主張卡）：主張一句、30 秒內點得到的證據、證據齊不齊、還缺什麼。
 * status 講的是證據完整度，不是上線狀態：complete＝證據齊，partial＝部分。
 */
const claim = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  evidence: z.string().min(1),
  links: z.array(link).default([]),
  status: z.enum(['complete', 'partial']),
  missing: z.string().optional(),
});

const works = defineCollection({
  // 檔名就是網址；frontmatter 的 slug 會被當成 id，兩者請保持一致。
  loader: glob({ base: './src/content/works', pattern: '**/*.md' }),
  schema: z
    .object({
      title: z.string().min(1),
      slug,
      kind: z.enum(['current', 'past']),
      featured: z.boolean().default(false),
      order: z.number(),
      status: z.enum(['live', 'in-progress', 'archived']),
      period: z.string().min(1),
      company: z.string().optional(),
      role: z.string().min(1),
      summary: z.string().min(1),
      tags: z.array(z.string()).default([]),
      /** 對應職缺要求的編號 1–6（brief 第 1 節），顯示文字在 src/lib/works.ts 的 JOB_REQUIREMENTS。 */
      jobFit: z.array(z.number().int().min(1).max(6)).default([]),
      metrics: z.array(metric).default([]),
      links: z
        .object({
          demo: href.optional(),
          repo: href.optional(),
          video: href.optional(),
          site: href.optional(),
        })
        .strict()
        .default({}),
      /** 封面圖，站內路徑（/media/…）。檔案不存在時畫面改顯示佔位框。 */
      cover: href.optional(),
      coverAlt: z.string().optional(),
      /** 首頁自動播放的短片（靜音、loop、playsinline），站內路徑。 */
      clip: href.optional(),

      // ↓ brief 第 4 節之外、為了照設計稿呈現而加的欄位，全部可省略。
      /** 卡片上的標記膠囊，第一個用強調色，例如「博弈技術展示」。 */
      badges: z.array(z.string()).default([]),
      /** 主打卡片上的條列重點，3–5 條。 */
      highlights: z.array(z.string()).default([]),
      /** 詳細頁要畫的架構圖代號，對應 src/components/work/diagrams/index.ts 的註冊表。 */
      diagram: z.string().optional(),
      /** 首頁「AI 開發方式」區要嵌入的作品（影片用 clip、文案用正文）。全站最多一個。 */
      aiShowcase: z.boolean().default(false),

      // ↓ 詳細頁用證據說話的區塊（realtime-arcade 的 C1–C7），全部可省略；沒填就不畫。
      /** 頁首按鈕下方的一行說明，例如試營運的意思。 */
      heroNote: z.string().optional(),
      /** 主打大卡上「作品頁」按鈕的字，說出點進去看得到什麼；沒填用「技術細節」。 */
      detailLabel: z.string().optional(),
      /** 主打大卡上最多放幾個數字；0＝不放（數字已在首頁別處出現時用）。沒填用卡片預設。 */
      cardMetrics: z.number().int().min(0).optional(),
      /** 主張卡，依序畫；頁首會多一顆「看 N 個主張的證據」。 */
      claims: z.array(claim).default([]),
      /** 給工程審查者的「試著弄斷它」步驟；頁首會多一顆「試著弄斷它」。 */
      breakIt: z
        .object({
          intro: z.string().optional(),
          steps: z.array(z.object({ title: z.string().min(1), text: z.string().min(1), href: href.optional() })).min(1),
        })
        .optional(),
      /** 已知限制，一條一句。 */
      limitations: z.array(z.string().min(1)).default([]),
      /** 頁尾的強調框，例如「純積分、非真錢」聲明。 */
      notice: z.object({ title: z.string().min(1), text: z.string().min(1) }).optional(),
    })
    .superRefine((w, ctx) => {
      if (w.kind === 'past' && !w.company) {
        ctx.addIssue({ code: 'custom', path: ['company'], message: '舊作（kind: past）要填 company' });
      }
    }),
});

/** 首頁的數字格：value 大字、label 說明、note 附註（例如「數字是上限」）、work 連到哪個作品。 */
const stat = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
  note: z.string().optional(),
  work: slug.optional(),
});

const profile = defineCollection({
  loader: file('src/data/profile.yaml'),
  schema: z.object({
    name: z.string(),
    nameEn: z.string(),
    title: z.string(),
    /** Hero 大標，一個元素一行。 */
    headline: z.array(z.string()).min(1),
    lead: z.string(),
    /** meta description，用 brief 第 1 節的定位句。 */
    description: z.string(),
    email: z.email(),
    github: z.url(),
    /** 站內路徑；public/ 裡沒有這個檔時，所有履歷連結自動隱藏。 */
    resume: href,
    demo: z.url(),
    location: z.string(),
    heroStats: z.array(stat),
    aiStats: z.array(stat),
    /** 技能只在「至少一個作品的 tags 含這個字」時顯示，並連到那些作品。 */
    skills: z.array(z.object({ group: z.string(), items: z.array(z.string()).min(1) })),
  }),
});

export const collections = { works, profile };
