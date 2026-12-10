// 作品與個人資料的 schema（brief 第 4 節）。階段 0 凍結：要改請在 PR 描述提出，由整合者處理。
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
