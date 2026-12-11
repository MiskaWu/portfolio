# 新增或更新作品

一個作品就是 `src/content/works/` 裡的一個 Markdown 檔。新增、改檔、刪檔，首頁與詳細頁會自動跟著變，不用改程式。

## 三個步驟

### 1. 複製範本

在 `src/content/works/` 新增 `<slug>.md`，把下面的範本整段貼進去。

- 檔名＝`slug`＝網址：`foo-bar.md` 會產生 `/works/foo-bar/`。
- slug 只能用小寫英數與連字號，frontmatter 的 `slug` 要和檔名一樣。
- 要更新既有作品，直接改那個檔；要下架，刪掉那個檔。

### 2. 填欄位

照「欄位說明」填 frontmatter（`---` 之間），正文寫在 `---` 下面，會出現在詳細頁。

### 3. 預覽與建置

```bash
pnpm run dev     # 本機預覽：http://localhost:4321/ 與 http://localhost:4321/works/<slug>/
pnpm run build   # 型別與 schema 檢查，再輸出到 dist/；結束碼要是 0
```

欄位填錯（少了必填、slug 格式不對、連結不是網址、舊作沒填 `company`），`pnpm run build` 會停下來，錯誤訊息會指出哪個檔、哪個欄位。

## 範本

```markdown
---
title: 作品名
slug: foo-bar                # 跟檔名一樣
kind: current                # current＝近期作品；past＝經歷時間軸
featured: false              # true 放首頁「主打作品」大卡
order: 6                     # 小的排前面
status: in-progress          # live／in-progress／archived
period: 2026/12 起           # 期間，寫給人看的文字
company: 公司名              # kind: past 必填；current 可省略
role: 我的角色
summary: 一句話，卡片和時間軸用。
tags: [Go, WebSocket]        # 技術標籤；寫法要和技能清單一字不差才會連到技能區
jobFit: [1, 5]               # 對應職缺要求的編號（見下表）
metrics:                     # 重點數字；value 是 TBD 或空白時不顯示
  - label: 說明這個數字是什麼
    value: 13.2 小時
    note: 附註，例如「數字是上限」（可省略）
  - label: 還沒量到的數字
    value: TBD
links:                       # 全部可省略；沒有就不要填，不放佔位網址
  demo: https://…            # 試玩
  repo: https://github.com/… # 原始碼
  video: https://www.youtube.com/watch?v=…   # 或站內 /media/xxx.mp4
  site: https://…            # 作品網站
cover: /media/foo-bar-cover.jpg       # 封面圖（可省略）
coverAlt: 封面圖在畫什麼，一句話       # 有 cover 就要寫
clip: /media/foo-bar-clip.mp4         # 首頁自動播放的短片（可省略）
badges: [博弈技術展示]       # 卡片上的膠囊，第一個用強調色（可省略）
highlights:                  # 主打卡片的條列重點，3–5 條（可省略）
  - 第一條重點
diagram: realtime-arcade     # 詳細頁的架構圖代號（可省略）
aiShowcase: false            # true＝嵌進首頁「AI 開發方式」區；全站最多一個；這個作品不會再出現在「其他作品」
---

正文寫在這裡。用 `##` 分段、條列、連結都可以。
```

## 欄位說明

| 欄位 | 必填 | 說明 |
|---|---|---|
| `title` | 是 | 作品名。含 `: `（冒號加空格）時整串用單引號包起來，例如 `'Deck Heroes: Legacy'`。 |
| `slug` | 是 | 網址，和檔名一樣。 |
| `kind` | 是 | `current` 出現在「主打作品」或「其他作品」；`past` 出現在「經歷」時間軸。 |
| `featured` | 否 | 預設 `false`。`true` 且 `kind: current` 才放進「主打作品」。 |
| `order` | 是 | 排序，小的在前。近期作品用 1、2、3…；經歷用 101 起、由新到舊（新的數字小）。 |
| `status` | 是 | `live`（已上線）、`in-progress`（開發中）、`archived`（已結束）。 |
| `period` | 是 | 期間，例如 `2023/2–2024/4`、`2025/11 起`。 |
| `company` | 舊作必填 | `kind: past` 沒填會建置失敗。 |
| `role` | 是 | 我的角色，例如「工程師主管（帶 2–3 人）」。 |
| `summary` | 是 | 一句話。卡片、時間軸、詳細頁開頭與 meta description 都用它。 |
| `tags` | 否 | 技術標籤。寫法和 `src/data/profile.yaml` 的 `skills` 一字不差（大小寫、空格都算），技能區才會顯示那項技能；技能連到用到它的第一個作品（`order` 小的優先）。清單外的標籤也可以加，只是不會進技能區。 |
| `jobFit` | 否 | 對應職缺要求的編號，畫面上顯示成文字。 |
| `metrics` | 否 | 重點數字，見下一節。 |
| `links` | 否 | `demo`、`repo`、`video`、`site`，要是 `http(s)://` 網址或 `/` 開頭的站內路徑。只能用這四個名稱。 |
| `cover` | 否 | 封面圖，站內路徑。 |
| `coverAlt` | 有 cover 就填 | 封面的替代文字，說出圖上是什麼。 |
| `clip` | 否 | 首頁自動播放的短片（靜音、循環），站內路徑。 |
| `badges` | 否 | 卡片膠囊，第一個用強調色。 |
| `highlights` | 否 | 主打卡片上的條列，3–5 條。 |
| `diagram` | 否 | 架構圖代號，要在 `src/components/work/diagrams/index.ts` 註冊過，否則建置失敗。 |
| `aiShowcase` | 否 | 嵌進首頁「AI 開發方式」區的作品，正文就是那一區的文案。全站超過一個會建置失敗。 |
| `heroNote` | 否 | 詳細頁按鈕下方的一行說明，例如「三款都是試營運：…」。 |
| `detailLabel` | 否 | 主打大卡上作品頁按鈕的字，寫點進去看得到什麼，例如「架構、同步與壓測」。沒填用「技術細節」。 |
| `cardMetrics` | 否 | 主打大卡上最多放幾個數字（最多 3）。`0` 不放，數字已在首頁別處出現時用。 |
| `claims` | 否 | 詳細頁的主張卡，見下面「用證據說話的區塊」。 |
| `breakIt` | 否 | 詳細頁的「試著弄斷它」步驟。 |
| `limitations` | 否 | 詳細頁頁尾的已知限制，一條一句。 |
| `notice` | 否 | 詳細頁頁尾的強調框（`title`、`text`），例如「純積分、非真錢」聲明。 |

## 用證據說話的區塊（選填）

給想讓讀者自己驗證的作品用，realtime-arcade 是範例。有填才畫，沒填的作品頁不變。

```yaml
heroNote: 三款都是試營運：已開放，正式營運前可能調整。
claims:                      # 依序畫成主張卡；頁首多一顆「看 N 個主張的證據」
  - id: C1
    title: 主張一句
    evidence: 30 秒內點得到、驗得到的證據，一兩句。
    links:                   # 證據連結，可省略
      - label: 去試
        href: https://…
    status: complete         # complete＝證據齊；partial＝部分（講證據完整度，不是上線狀態）
    missing: 還缺什麼，一句（可省略）
breakIt:                     # 頁首多一顆「試著弄斷它」
  intro: 給想深挖的工程師。
  steps:
    - title: 搶記憶體
      text: 怎麼測、看什麼。
      href: https://…        # 可省略
limitations:
  - 已知限制一句。
notice:
  title: 純積分、非真錢
  text: 所有遊戲只用遊戲內積分：不儲值、不兌換、不碰現金。
```

- 主張卡裡的數字和 `metrics` 一樣要有出處；寫「截至哪天」的數字，過一陣子要回來更新。
- 還沒做完的可以寫，標 `partial`，並在 `missing` 寫清楚缺什麼。

`jobFit` 的編號（定義在 `src/lib/works.ts`）：

| 編號 | 職缺要求 |
|---|---|
| 1 | 高併發遊戲架構設計、前後端效能分析與調校 |
| 2 | Server 開發並導入 AI（自動化測試、邏輯優化、內容生成） |
| 3 | 技術選型，多語言間相容與轉型 |
| 4 | 從零到上線後優化的全生命週期 |
| 5 | Python/Golang Server、WebSocket/HTTP/Protobuf/狀態同步、協助 H5 前端效能 |
| 6 | MongoDB、SQL Server（實務經驗少，目前沒有作品標這一項，不要硬標） |

## 數字（metrics）

- `value` 是 `TBD`（大小寫都算）或空白時，那一格整個不顯示，畫面上也不會出現「TBD」字樣。量到之前先寫 `TBD` 佔位。
- 一個作品的 metrics 全部是 `TBD` 時，整個數字區都不畫。
- 每個數字都要有出處（履歷或作品 repo 的 README）。沒有出處的數字不要寫；有但書的（例如「數字是上限」）寫進 `note`，正文也要寫。
- 卡片放不下全部數字，最重要的放第一個。

## 影片與封面

1. 檔案放進 `public/media/`，檔名用小寫英數與連字號，例如 `public/media/foo-bar-clip.mp4`。
2. frontmatter 寫成站內路徑：`clip: /media/foo-bar-clip.mp4`、`cover: /media/foo-bar-cover.jpg`。
3. 短片要靜音、幾秒到十幾秒、壓到幾 MB；Cloudflare 單一檔案上限 25 MiB，超過會部署失敗。橫式 16:9 最順。
4. 有短片時記得也放一張封面（影片第一格的截圖），省流量或減少動態的裝置只顯示封面。
5. 主打作品（`featured: true`）沒有短片時，封面用 800 寬的直式手機截圖（目前兩張都是 800×920）。手機與平板只顯示上面 800×630 那一段，重點（標題、主要按鈕）要放在這段裡。封面整張會連到作品的第一個連結（通常是試玩），圖裡有按鈕也點得到東西。
6. 詳細頁頁首下方會放同一支短片或同一張封面；兩者都沒有就不放。

路徑打錯或檔案還沒放進去時，建置不會失敗：畫面改顯示佔位框，建置記錄會印一行 `[assets] public/… 不存在，先不顯示`。看到這行就去檢查路徑。

## 常見的更新

### 作品上線

把 `status` 改成 `live`，補上 `links.demo` 或 `links.site`，有新數字就補 `metrics`。

### realtime-arcade 壓測完成

打開 `src/content/works/realtime-arcade.md`：

1. 把 `metrics` 裡效能那幾格的 `value` 從 `TBD` 改成實測數字，`note` 寫壓測條件（只放雲端實機的數字）。用不到的格子刪掉，要加的照同樣格式加。
2. 正文最後「效能」那段目前寫著「壓測進行中」，改成壓測的條件與結果。
3. 主張卡裡證據有變的（例如 C5 的 EKS 實測做完了），改那張卡的 `evidence`、`status`、`missing`。

首頁卡片與詳細頁會自動顯示新數字。realtime-arcade 的 AI 流程數字（PR、審查輪、教訓、裁決）一律照它 README 的數字表，寫著「截至哪天」；要更新先更新 README 的表，再改這裡。教訓筆數在 `metrics` 與 `src/data/profile.yaml` 的 `aiStats` 各有一處，兩處一起改。

### 新增一段經歷

`kind: past`，填 `company`。時間軸由新到舊：比現在最新那筆還新，就用比它小的 `order`（例如現在最新是 101，就用 100）。有影片填 `links.video`。

### 補連結

footnote 與據理 Jury 的連結還沒給。拿到後在檔案的 `links` 加上 `repo` 或 `site`，不需要改其他地方。
