# 元件介面（階段 0 凍結）

每個元件的檔名、props 與區塊 id 是契約，實作時不可改名、不可改 props。需要改介面或共用檔，寫在自己的交付報告裡，由整合者處理。

## 共用檔（凍結，平行開發期間誰都不改）

| 檔案 | 用途 |
|---|---|
| `src/content.config.ts` | 作品 schema（brief 第 4 節，另加 `badges`、`highlights`、`diagram`、`aiShowcase`）與個人資料 schema |
| `src/data/profile.yaml` | 姓名、Hero 文案、首頁數字格（`heroStats`、`aiStats`）、技能清單 |
| `src/lib/works.ts` | 取作品（`getWorks`、`getFeaturedWorks`、`getOtherWorks`、`getCareerWorks`、`getAiShowcase`）、`visibleMetrics`、`isShownValue`、`splitStatValue`、`workUrl`、`JOB_REQUIREMENTS`、`STATUS_LABEL` |
| `src/lib/profile.ts` | `getProfile()`；`resume` 檔案不存在時是 `undefined` |
| `src/lib/assets.ts` | `existingAsset(href)`：站內檔案存在才回傳路徑，缺檔回 `undefined` |
| `src/layouts/Base.astro` | html 外框、字型、meta、頁首、頁尾；props `{ title?, description?, lang? }` |
| `src/components/site/*` | 頁首（姓名＋導覽）、頁尾（＝聯絡區：Email、GitHub、履歷） |
| `src/styles/tokens.css`、`global.css` | 設計 token |
| `src/pages/index.astro`、`src/pages/404.astro` | 首頁區塊順序、404 |
| `package.json`、`pnpm-lock.yaml`、`astro.config.mjs` | 只有 Session E 可以加開發用套件；其他人需要套件寫在報告裡 |

## 規則（所有元件都要遵守）

1. **數字一律經過 `visibleMetrics()`**（`heroStats`、`aiStats` 也是）。值為空或 `TBD` 時整格不畫，畫面上不得出現「TBD」。
2. **站內檔案一律經過 `existingAsset()`**（封面、短片、履歷）。缺檔時改畫佔位框或不畫連結，不留壞連結。
3. **只用 token**：顏色 `bg`、`surface`、`raised`、`line`、`line-strong`、`fg`、`soft`、`muted`、`faint`、`accent`、`accent-hover`、`accent-tint`；字級 `text-label`(13)、`text-small`(14)、`text-body`(15)、`text-lead`(19)、`text-card`(22)、`text-section`(28)、`text-feature`(30)、`text-stat`(32)、`text-hero`；圓角 `rounded-btn`(8)、`rounded-panel`(12)、`rounded-card`(16)。Tailwind 預設色票已清空。`faint` 對比不足，只能用在佔位框。
4. **字型**：內文 `font-sans`（Noto Sans TC）；數字與英文作品名 `font-display`（Space Grotesk）。
5. **預設零 JS**。只有 `VideoClip` 可以帶一小段內嵌 script（省流量判斷）。
6. **無障礙**：每個 section 有標題或 `aria-label`；圖片有 alt；連結文字說得出去哪裡；不靠顏色傳達唯一資訊。目標 Lighthouse 手機版 Accessibility ≥ 95、Performance ≥ 90。
7. **390px 與 412px 寬不破版**：不出現橫向捲軸，長英文字（網址、套件名）要能換行。
8. **頁面上的每個數字都要在 brief 第 5 節找得到出處**。元件裡不得寫死數字；數字只能來自作品檔或 `profile.yaml`。

## 版面（設計稿 `portfolio-design.html` 的要點）

- 頁面寬 1120px（`max-w-page`），左右 24px；區塊上下約 48px，Hero 上 72、下 56。
- Hero：職稱（強調色 15px）→ 大標（`headline` 一行一個）→ 副標（`lead`，19px、muted、最寬 640px）→ 三個按鈕（主按鈕強調色底「試玩 realtime-arcade」連 `profile.demo`；次按鈕框線「GitHub」「履歷 PDF」，履歷不存在就不畫）→ 數字格（`heroStats`，四格以 1px 線分隔、外框圓角 12，數字用 `splitStatValue` 拆大字與小字單位）。1366×768 不捲動要看得到大標與三個按鈕。
- 主打作品：大卡左圖右文（圖區 min-height 340，手機改上下）；右側依序是膠囊（`badges`，第一個強調色）、作品名（30px display）、`summary`、`highlights` 條列、可見的 metrics、連結（試玩 →、原始碼 →）。
- 其他作品：卡片格線 `minmax(300px, 1fr)`，間距 20；卡片有 `cover` 就上方放 16:9 封面。
- 經歷：每列「年份（display、muted、120px）｜公司 · 作品（220px）｜一行成果」，列間 1px 分隔線。
- 設計稿沒有的區塊（AI 開發方式、技能）照同一套卡片、間距、字級做，不加新顏色。

## 元件

### 首頁區塊 `src/components/home/`（Session B）

| 元件 | props | 說明 |
|---|---|---|
| `Hero` | `{ profile: Profile }` | 不含頁首（頁首在 Base）。 |
| `FeaturedWorks` | `{ works: Work[] }` | `<section id="works">`，標題「主打作品」，每個作品一張 `FeatureCard`。 |
| `FeatureCard` | `{ work: Work }` | 有 `clip` 放 `VideoClip`，否則 `Cover`；作品名連到 `workUrl(work)`。 |
| `OtherWorks` | `{ works: Work[] }` | 緊接在主打作品下方的卡片格線，不另起大標題（`aria-label="其他作品"`）。 |
| `WorkCard` | `{ work: Work }` | 名稱、`summary`、前兩個 tags 與一個可見數字、往外連結；整張可點到詳細頁。 |
| `CareerTimeline` | `{ works: Work[] }` | `<section id="career">`，標題「經歷」；每列有期間、公司、作品名、角色、`summary`、影片連結（`links.video`）。 |
| `Skills` | `{ skills: SkillGroup[]; works: Work[] }` | `<section id="skills">`。技能只在至少一個作品的 `tags` 含同一字串時顯示，並連到那些作品；整組都沒配到就不畫那組。不畫百分比條。 |
| `StatGrid` | `{ stats: Stat[]; label: string }` | 設計稿的數字格（1px 分隔線、外框圓角 12、`minmax(200px, 1fr)`）。經過 `visibleMetrics`；數字用 `splitStatValue` 拆大字（display 32px）與小字單位；有 `work` 時整格連到 `workUrl(work)`；`note` 用小字附在說明後。Hero 與 AiWorkflow 共用，D 不另做一套。 |

### 作品詳細頁 `src/pages/works/`、`src/components/work/`（Session C）

| 元件 | props | 說明 |
|---|---|---|
| `[slug].astro` | `{ work: Work }` | 由 `getStaticPaths` 對每個作品產生一頁。順序：`WorkHeader` → `MetricList` → 架構圖（若有）→ 正文 → 回首頁。 |
| `WorkHeader` | `{ work: Work }` | 作品名、膠囊、`summary`、期間／公司／角色／狀態（`STATUS_LABEL`）、tags、對應職缺（`JOB_REQUIREMENTS[jobFit]`）、連結。 |
| `MetricList` | `{ metrics: Metric[]; variant?: 'grid' \| 'compact' }` | 經過 `visibleMetrics`；全部隱藏時整個元件不畫。首頁卡片也會用 `compact`。 |
| `diagrams/index.ts` | `diagrams: Record<string, Component>` | 註冊表；作品 frontmatter `diagram: realtime-arcade` 對到這裡。代號不存在時建置失敗。 |
| `diagrams/ArcadeArchitecture.astro` | 無 | client／server／帳本／DB 分層，標明「結果由伺服器決定，client 只演出」，SVG 手畫、文字可選取、用 token 色。 |

正文（Markdown）的排版樣式也由 C 負責，寫在 `src/components/work/` 裡（例如 `Prose.astro` 包住 `<Content />`）。

### 媒體與 AI 區 `src/components/media/`、`src/components/ai/`、`public/media/`（Session D）

| 元件 | props | 說明 |
|---|---|---|
| `VideoClip` | `{ src: string; poster?: string; label: string; class?: string }` | `<video muted loop playsinline autoplay preload="metadata" poster>`；省流量（`navigator.connection.saveData`）或 `prefers-reduced-motion` 時只顯示 poster。src 不存在就只顯示 poster 或佔位。 |
| `Cover` | `{ src?: string; alt: string; placeholder: string; aspect?: 'video' \| 'fill'; class?: string }` | 有圖畫圖（`loading="lazy"`、寬高屬性避免版面跳動），沒圖畫設計稿的佔位框（raised 底、faint 字）。 |
| `AiWorkflow` | `{ profile: Profile; showcase?: Work }` | `<section id="ai">`，標題「AI 開發方式」。工作方式文案（brief 第 6 節）、`profile.aiStats` 用 `../home/StatGrid.astro` 畫、`showcase` 的短片與正文（`render(showcase)`，正文是 brief 5.5 的文案）。 |

## 作品檔約定（Session A）

- 檔名＝`slug`＝網址：`src/content/works/<slug>.md`。
- `profile.yaml` 已經用到這些 slug，請照用：`realtime-arcade`、`dongwu-lianmeng`（動物聯萌）、`moju`（摩鉅科技）、`panshi`（磐石傳賞，現職）。其餘：`sinshot`、`footnote`、`jury`、`hd2d-scene`。
- 經歷時間軸（`kind: past`）用 `order` 由新到舊排（例如 101、102…）。
- `tags` 要和 `profile.yaml` 技能清單的寫法一字不差，技能區才配得到。
- realtime-arcade：`diagram: realtime-arcade`；hd2d-scene：`aiShowcase: true`、`clip: /media/hd2d-highlight-15s.mp4`、`cover: /media/hd2d-poster.jpg`。

## 平行開發時怎麼預覽

自己的分支上只有範例作品。要看真實內容，可以在本機暫放測試用作品檔（檔名用 `zz-preview-*.md`，內容照 brief 第 5 節），**提交前刪掉**；`git status` 只能看到自己負責的路徑有變動。
