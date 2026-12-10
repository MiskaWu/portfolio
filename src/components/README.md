# 元件與共用規則

新增作品只要加一個 Markdown 檔（見根目錄 `HOW_TO_ADD_WORK.md`），不用動這裡。要改版面或加區塊時讀這份。

## 共用檔

| 檔案 | 用途 |
|---|---|
| `src/content.config.ts` | 作品 schema（brief 第 4 節，另加 `badges`、`highlights`、`diagram`、`aiShowcase`）與個人資料 schema |
| `src/data/profile.yaml` | 姓名、Hero 文案、首頁數字格（`heroStats`、`aiStats`）、技能清單 |
| `src/lib/works.ts` | 取作品（`getWorks`、`getFeaturedWorks`、`getOtherWorks`、`getCareerWorks`、`getAiShowcase`）、`visibleMetrics`、`isShownValue`、`splitStatValue`、`workUrl`、`JOB_REQUIREMENTS`、`STATUS_LABEL` |
| `src/lib/profile.ts` | `getProfile()`；`resume` 檔案不存在時是 `undefined` |
| `src/lib/assets.ts` | `existingAsset(href)`：站內檔案存在才回傳路徑，缺檔回 `undefined` |
| `src/layouts/Base.astro` | html 外框、字型、meta、頁首、頁尾；props `{ title?, description?, lang? }` |
| `src/styles/tokens.css`、`global.css` | 設計 token（取自設計稿 `portfolio-design.html`） |
| `src/pages/index.astro` | 首頁區塊順序：首屏 → 主打 → AI 開發方式 → 其他作品 → 技能 → 經歷 → 聯絡（頁尾）；和 brief 第 3 節不同，是負責人 2026-12-11 拍板的 |

## 規則

1. **數字一律經過 `visibleMetrics()`**。值為空或 `TBD` 時整格不畫，畫面上不得出現「TBD」（`pnpm run build` 會檢查）。
2. **數字只有兩種畫法**：數字格用 `shared/StatGrid`，卡片上的一行用 `shared/MetricLine`。不要另做第三套；兩者都一定畫出 `note`（「數字是上限／下限」這類但書）。
3. **站內檔案一律經過 `existingAsset()`**（封面、短片、履歷）。缺檔時改畫佔位框或不畫連結，不留壞連結。
4. **只用 token**：顏色 `bg`、`surface`、`raised`、`line`、`line-strong`、`fg`、`soft`、`muted`、`faint`、`accent`、`accent-hover`、`accent-tint`；字級 `text-label`(13)、`text-small`(14)、`text-body`(15)、`text-lead`(19)、`text-card`(22)、`text-section`(28)、`text-feature`(30)、`text-stat`(32)、`text-hero`；圓角 `rounded-btn`(8)、`rounded-panel`(12)、`rounded-card`(16)。Tailwind 預設色票已清空。`faint` 對比不足，只能用在佔位框。
5. **字型**：內文 `font-sans` 是系統字（不下載中文網頁字型）；數字與英文作品名 `font-display`（Space Grotesk，`display=optional`，畫完不會換字型）。原因見 `Base.astro`。
6. **預設零 JS**。只有 `VideoClip` 帶一小段內嵌 script（省流量、減少動態時不自動播放，以及暫停鈕）。
7. **單獨擺放的連結加 `tap`**（`global.css`）：點擊範圍至少 44px 高。技能區的技能連結是 32px 高的小膠囊。對外連結的順序與字只在 `src/lib/work-links.ts` 定，首頁卡片與詳細頁頁首共用。
8. **無障礙**：每個 section 有標題或 `aria-label`；圖片有 alt；連結文字說得出去哪裡；不靠顏色傳達唯一資訊。目標 Lighthouse 手機版 Accessibility ≥ 95、Performance ≥ 90。
9. **390px 與 412px 寬不破版**：不出現橫向捲軸，長英文字（網址、套件名）要能換行。
10. **頁面上的每個數字都要在 brief 第 5 節找得到出處**。元件裡不寫死數字；數字只來自作品檔或 `profile.yaml`。

## 元件

| 位置 | 元件 | props | 說明 |
|---|---|---|---|
| `site/` | `SiteHeader`、`SiteFooter` | 無 | 頁首（姓名＋導覽，「聯絡」跳到頁尾）；頁尾就是聯絡區：GitHub、履歷，右下角是寫上信箱的寫信按鈕（整頁收尾的主要動作）。 |
| `shared/` | `StatGrid` | `{ stats: Stat[] \| Metric[]; label: string }` | 數字格（1px 分隔線、外框圓角 12）。Hero、AI 區、作品詳細頁共用。`splitStatValue` 拆大字與小字單位；有 `work` 時整格連到作品、格底寫「看作品：名稱 →」，slug 打錯時建置失敗。 |
| `shared/` | `MetricLine` | `{ metric: Metric; large?: boolean }` | 卡片上的一個數字：大字的值、說明、附註。呼叫端先經過 `visibleMetrics`。 |
| `home/` | `Hero` | `{ profile }` | 職稱、大標、副標、三個按鈕（履歷沒檔就不畫）、`heroStats`。1366×768 不捲動看得到大標與按鈕。 |
| `home/` | `FeaturedWorks`、`FeatureCard` | `{ works }`、`{ work }` | `<section id="works">`「主打作品」。大卡左圖右文：有 `clip` 放 `VideoClip`，否則 `Cover`（fill，上緣對齊裁切，整張連到第一個連結）；連結列緊接在摘要後，第一個是實心按鈕。 |
| `home/` | `OtherWorks`、`WorkCard` | `{ works }`、`{ work }` | AI 區下方的卡片格線，自己有標題；不列 `aiShowcase` 的作品（AI 區已有它的短片）；有 `cover` 就放 16:9 封面；只在 `in-progress` 時標「開發中」。 |
| `home/` | `CareerTimeline` | `{ works }` | `<section id="career">`「經歷」，首頁最後一區。期間、公司 · 作品、成果、角色、影片連結；不顯示狀態。 |
| `home/` | `Skills` | `{ skills; works }` | `<section id="skills">`。技能只在至少一個作品的 `tags` 含同一字串時顯示；每組一行，每個技能連到用到它的第一個作品（依 `order`）。 |
| `ai/` | `AiWorkflow` | `{ profile; showcase? }` | `<section id="ai">`「AI 開發方式」，排在主打正下方。工作方式 → `aiShowcase` 作品的短片與正文 → `aiStats`（不放首屏已有的數字）。 |
| `media/` | `VideoClip` | `{ src; poster?; label; class? }` | `muted loop playsinline autoplay preload="metadata"`；省流量或減少動態時只顯示 poster；有暫停鈕。 |
| `media/` | `Cover` | `{ src?; alt; placeholder; aspect?: 'video' \| 'fill'; class? }` | 有圖畫圖（lazy），沒圖畫佔位框。 |
| `work/` | `WorkHeader` | `{ work }` | 作品名、膠囊、摘要、期間／公司／角色／狀態（舊作不顯示狀態）、tags、對應職缺、連結；有主張卡或「試著弄斷它」時多頁內入口按鈕，`heroNote` 放按鈕下。 |
| `work/` | `WorkMedia` | `{ work }` | 詳細頁頁首下方：有 `clip` 放短片，否則封面完整顯示在固定高度的框裡；都沒有就不畫。 |
| `work/` | `Prose` | slot | 正文排版。正文標題從 `##` 開始（頁面的 h1 是作品名）。 |
| `work/` | `ClaimCards` | `{ claims }` | 主張卡（`id="claims"`）：主張、證據與連結、證據齊／部分、還缺什麼。沒有 claims 就不畫。 |
| `work/` | `BreakIt` | `{ breakIt }` | 「試著弄斷它」步驟（`id="break"`）。 |
| `work/` | `Limitations` | `{ limitations; notice? }` | 頁尾的已知限制與強調框，兩者都沒有就不畫。 |
| `work/diagrams/` | `index.ts`、`ArcadeArchitecture` | — | 架構圖註冊表；作品 frontmatter 的 `diagram` 對到這裡，代號不存在時建置失敗。 |

作品詳細頁是 `src/pages/works/[slug].astro`：`WorkHeader` → `WorkMedia` → `StatGrid`（metrics）→ `ClaimCards` → `BreakIt` → `Limitations` → 架構圖 → 正文 → 回首頁；除了頁首與正文，都是作品檔有填才畫。

## 作品檔約定

- 檔名＝`slug`＝網址：`src/content/works/<slug>.md`。
- `profile.yaml` 的數字用 `work:` 指到作品 slug（`realtime-arcade`、`dongwu-lianmeng`、`moju`、`panshi`），改 slug 要一起改。
- 經歷時間軸（`kind: past`）用 `order` 由新到舊排（101、102…）。
- `tags` 要和 `profile.yaml` 技能清單的寫法一字不差，技能區才配得到。
