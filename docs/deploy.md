# 部署與檢查

部署交給 Cloudflare Workers Builds：push 到 `main` 就建置並部署。GitHub Actions 只做檢查，不部署、不放任何金鑰。

| 做什麼 | 誰做 | 擋不擋上線 |
|---|---|---|
| 建置（`astro check` 型別與作品 schema、`astro build`） | Workers Builds | 擋：建置失敗就不部署 |
| 部署到 Worker `portfolio` | Workers Builds | — |
| 畫面上不出現 TBD、realtime-arcade 有聲明、站內連結、新增作品驗收 | GitHub Actions `build` | 不擋，紅了要修 |
| 外部連結 | GitHub Actions `external-links` | 不擋 |
| Lighthouse 手機版分數 | GitHub Actions `lighthouse` | 不擋 |

## 1. Workers Builds 的設定值

位置：Cloudflare 後台 **Workers & Pages** → `portfolio` → **Settings** → **Build**。已經接好，下表是應有的值，對不上再改。

| 欄位 | 值 |
|---|---|
| Git repository | `MiskaWu/portfolio` |
| Git branch（Branch control 的正式分支） | `main` |
| Build command | `pnpm run build` |
| Deploy command | `pnpm exec wrangler deploy` |
| Preview command | `pnpm exec wrangler preview`（勾了 **Enable Preview Builds** 才會在其他分支跑） |
| Root directory | 留空（repo 根目錄） |
| Build variables and secrets | 不需要；要開 Web Analytics 才加 `PUBLIC_CF_BEACON_TOKEN`（見第 2 節） |

- Worker 名稱要和 `wrangler.jsonc` 的 `name`（`portfolio`）一樣，部署才會落在同一個 Worker。
- pnpm 版本：Workers Builds 用 Corepack 讀 `package.json` 的 `packageManager`（`pnpm@12.18.0`）。
- Node 版本：Workers Builds 自己只看 `NODE_VERSION` 變數或 `.node-version`／`.nvmrc`，預設 Node 24。我們的 `package.json` 用 `devEngines.runtime` 宣告 Node 26.15.0，`pnpm install` 會把它下載進 `node_modules`，之後 `pnpm run`／`pnpm exec` 都用這一版。建置紀錄如果顯示 Node 版本不對而失敗，在 Build variables 加 `NODE_VERSION` = `26.15.0`。
- 建置紀錄：**Deployments** 分頁 → **View build history**。

## 2. 開關 Web Analytics

網站的頁面外框（`src/layouts/Base.astro`）在建置時有 `PUBLIC_CF_BEACON_TOKEN` 才放統計 script，沒有就不放。

開啟：

1. Cloudflare 後台左側選 **Web Analytics**。
2. 選 **Add a site**。
3. 在 **Set up hostname** 填網站的網域（網域還沒定就先填 `portfolio.<你的子網域>.workers.dev`）。
4. 選 **Done**。
5. 在 **Manage site** 找到 JS snippet，複製 `data-cf-beacon` 裡 `"token"` 後面那串值（只要那串，不要整段 snippet）。
6. 回到 **Workers & Pages** → `portfolio` → **Settings** → **Build** → **Build variables and secrets**。
7. 新增變數：名稱 `PUBLIC_CF_BEACON_TOKEN`，值貼上第 5 步的 token，選 **Save**。不用設成 secret，這串本來就會出現在網頁原始碼裡。
8. 重新部署：在 **Deployments** → **View build history** 重跑最近一次建置；找不到重跑的按鈕就推一顆 commit 到 `main`。變數只對下一次建置生效。
9. 確認：打開網站、檢視原始碼，搜得到 `cloudflareinsights` 就是開了；幾分鐘後 Web Analytics 會有數字。

關閉：刪掉第 7 步的變數，再做一次第 8 步。

如果網域本身在 Cloudflare 上，加站時網域會出現在下拉選單，**Manage site** 可能預設開了自動注入。我們已經自己放 script，選 **Enable with JS Snippet installation**，避免同一次瀏覽被算兩次。

## 3. 接自訂網域

網域定了以後：

1. 確認網域在同一個 Cloudflare 帳號裡，而且是 active 的 zone。
2. 到這個網域的 **DNS**，看要用的主機名稱（例如 `miskawu.com` 或 `portfolio.miskawu.com`）有沒有 CNAME 記錄；有的話先刪掉，Custom Domain 不能建在已有 CNAME 的名稱上。`arcade-next.miskawu.com` 是 realtime-arcade 在用的，不要動。
3. **Workers & Pages** → `portfolio` → **Settings** → **Domains & Routes** → **Add** → **Custom Domain**。
4. 輸入主機名稱，選 **Add Custom Domain**。DNS 記錄和憑證由 Cloudflare 自動建立。
5. 打開 `https://<網域>/`，確認看得到網站。
6. 通知整合者改 `astro.config.mjs`：加上 `site: 'https://<網域>'`（canonical 與 og:url 才有絕對網址），推上 `main` 重新部署。
7. 網域生效後，第 2 節的 Web Analytics 站點要改成新網域：再做一次第 2 節，換成新網域的 token。

另一種做法是把網域寫進 `wrangler.jsonc`（`"routes": [{ "pattern": "<網域>", "custom_domain": true }]`），部署時由 Wrangler 建立。要改走這條，由整合者改設定檔，和第 6 步放同一顆 commit。

## 4. 檢查怎麼跑

GitHub Actions（`.github/workflows/ci.yml`）在 push 到 `main` 與每個 pull request 執行，也可以在 Actions 頁手動執行（`workflow_dispatch`）。本機一樣的指令：

| 指令 | 做什麼 |
|---|---|
| `pnpm run build` | 型別與作品 schema 檢查，輸出到 `dist/` |
| `pnpm run check:dist` | `dist` 的可見文字不能有「TBD」；有 realtime-arcade 詳細頁時要同時有「純積分」「非真錢」 |
| `pnpm run check:links --internal-only` | 站內連結對得到檔案、`#錨點` 存在 |
| `pnpm run check:links` | 再加外部連結（HEAD 不通改 GET，逾時 15 秒、重試 2 次、同時 4 個，2xx／3xx 算通過） |
| `pnpm run test:add-work` | 暫放一個作品檔，確認首頁與詳細頁自動出現、刪掉後消失（會建置兩次） |
| `pnpm run lhci` | Lighthouse 手機版，每頁 3 次取中位數：Performance ≥ 0.9、Accessibility ≥ 0.95 |

- 前四個要先 `pnpm run build`。
- `pnpm run lhci` 在 macOS 要指定 Chrome：`CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" pnpm run lhci`。
- Lighthouse 報告只存在本機的 `.lighthouseci/` 與 GitHub Actions 那次執行的 artifact（`lighthouse-report`，保留 14 天），不上傳到公開空間。

## 5. 決策紀錄（2026-12-11）

**部署用 Workers Builds，不用 GitHub Actions。** 依全域規則「部署到 Cloudflare：選哪條路」逐條對照，沒有命中改用 GitHub Actions 的條件：

1. Git 在 github.com。
2. 建置只要 Node 與 pnpm，都在 Workers Builds 的建置環境裡（pnpm 走 Corepack；Node 26 由 pnpm 依 `devEngines` 下載）。
3. 建置在本機約 3 秒，遠低於 10 分鐘。
4. 部署前不需要過瀏覽器測試：檢查刻意不擋部署（見下一段）。
5. 一個人維護。
6. 同帳號的其他專案同時建置時會排隊；作品集不趕這幾分鐘。

好處是 Cloudflare 的權杖不用放進 GitHub，repo 公開也沒有金鑰外洩的面。

**GitHub Actions 只做檢查、不擋部署。**

- 外部連結會因為對方網站暫時掛掉、限流或擋機器人而失敗，跟這次改動無關；拿它擋上線，等於讓別人的網站決定我們能不能更新。
- 作品檔的 schema 錯誤已經在 Workers Builds 的建置裡擋下：`pnpm run build` 先跑 `astro check`，失敗就不會部署。
- Lighthouse 分數在共用的 CI 機器上會上下跳，當趨勢看，不當關卡。

可以再收緊的地方：「TBD」與站內連結的檢查是決定性的（同樣的輸入永遠同樣的結果），想讓它們也擋上線，把第 1 節的 Build command 改成 `pnpm run build && pnpm run check:dist && pnpm run check:links --internal-only`。目前沒有這樣做，等負責人決定。
