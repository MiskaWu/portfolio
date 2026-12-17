---
title: realtime-arcade
slug: realtime-arcade
kind: current
featured: true
order: 1
status: in-progress
period: 進行中
role: 設計與驗收；實作交給多個並行的 AI agent
summary: 即時多人 H5 遊戲平台：捕魚機式射擊、百家樂、老虎機三種玩法（老虎機有五款），共用同一套伺服器權威架構與驗收流程；全部只用遊戲內積分，不儲值、不兌換、不碰現金。
badges:
  - 博弈技術展示
  - 純積分，不儲值、不兌換
# 首頁大卡會列出這幾點：照鈊象職缺的順序（架構、同步、高併發、效能、營運），細節在作品頁。
highlights:
  - Go 伺服器權威，一房一個 goroutine、20 Hz 確定性模擬；結果由伺服器決定，client 只演出
  - Protobuf over WebSocket，只送原因不送位置，頻寬與場上物件數無關；每秒狀態雜湊對帳，不符以快照修復
  - 高併發：每 tick 只編碼一次全房共用；有界 channel，慢連線踢掉以快照重連，背壓與記憶體都有上界
  - 壓測抓到 Go ticker 丟 tick：每 tick 只花 0.2 ms，延遲 p99 卻到 158–728 ms；改成單一時間軸，三支測試釘住
  - 開局承諾種子可自行驗牌；只增不改的複式積分帳本，GM 後台雙人核准
tags:
  - Go
  - WebSocket
  - Protobuf
  - 伺服器權威
  - 確定性模擬
  - 狀態雜湊對帳
  - 積分帳本
  - PostgreSQL
  - TypeScript
  - PixiJS
  - Python
  - 多 agent 並行
jobFit: [1, 2, 3, 5]
diagram: realtime-arcade
# 數字都來自 realtime-arcade repo 的結果檔與資料夾（docs/results/、docs/lessons/、docs/decisions/），上限／下限的說明要跟著數字走。
metrics:
  - label: 規格第一次提交到可玩版本：搶記憶體
    value: 13.2 小時
    note: 百家樂 34.9、老虎機 36.6 小時；是時間差，不是工時
  - label: PR 被 CI 或審查擋下（合併 182 個）
    value: 80 / 241
    note: 上限：CI 紅 68 個（27 個當時 main 本身也紅）、審查不通過 15 個
  # PR、審查輪、教訓與裁決的數字都照 realtime-arcade README 的數字表（brief 5.1「照 README」），
  # 同一次現查：台北 2026-12-16 01:34（README PR #286）。之後還會增加，要更新就先更新 README 的表，這裡跟著改。
  - label: 教訓紀錄，盡量補成自動檢查
    value: 115 筆
    note: 截至 2026/12/16，README 數字表
  - label: 裁決紀錄：選項、理由、怎麼復原
    value: 45 筆
    note: 截至 2026/12/16，README 數字表
  # 效能：壓測完成後填入，只放雲端實機的數字。值是 TBD 時畫面不顯示。
  - label: 單機同時連線數
    value: TBD
  - label: 單機同時房間數
    value: TBD
  - label: 每 tick 伺服器處理時間
    value: TBD
links:
  demo: https://arcade.miskawu.com
  repo: https://github.com/MiskaWu/realtime-arcade
cover: /media/realtime-arcade-cover.jpg
coverAlt: realtime-arcade 正式站的大廳：上方是搶記憶體的主視覺，下方一排七格：搶記憶體、百家樂與五款老虎機（霓虹果園、礦坑、晶洞、冰川、蜂巢）。
detailLabel: 架構、同步與壓測
# 這些 AI 流程數字首屏與 AI 區已經有，大卡上不再列，留位置給上面的重點。
cardMetrics: 0
heroNote: 全部都是試營運：已開放，正式營運前可能調整，還有門檻在補。
# 七個主張（C1–C7）。status：complete＝證據齊，partial＝部分；講的是證據完整度，不是上線狀態。
claims:
  - id: C1
    title: 做得出博弈玩法的產品，不只一款
    evidence: 三種玩法都在正式站以試營運上線：搶記憶體（四人同房、捕魚機式即時射擊）、百家樂（共用牌桌）、老虎機。老虎機共用一個引擎、每款一份款式資料，五款都在正式站：霓虹果園、霓虹礦坑，以及 v1.1.0 起上線的霓虹晶洞（鎖定重轉）、霓虹冰川（連消掉落）、霓虹蜂巢（跨局收集條）。
    links:
      - label: 搶記憶體
        href: https://arcade.miskawu.com/memory-rush/
      - label: 百家樂
        href: https://arcade.miskawu.com/baccarat/
      - label: 老虎機五款（大廳）
        href: https://arcade.miskawu.com/
    status: complete
    missing: 每款還有 3～5 項門檻在補，所以標試營運。
  - id: C2
    title: 狀態同步做得對，玩家可自己驗
    evidence: 打完一局搶記憶體，按「我要驗牌」，瀏覽器用公開種子自己重算每一筆；百家樂與老虎機也有驗算面板，從紀錄打開一局就能重算，老虎機還能自己填玩家種子。只結算一次有測試：搶記憶體在重複、亂序、重送下，百家樂在兩個分頁與斷線重送下；百家樂另有四種網路條件與各個斷線時機的瀏覽器測試。百家樂與老虎機第二到第五款的數學複核通過；演練時 bot 與伺服器逐筆對帳。
    links:
      - label: 去驗牌
        href: https://arcade.miskawu.com/memory-rush/
      - label: 百家樂數學複核
        href: https://github.com/MiskaWu/realtime-arcade/tree/main/games/baccarat/docs/math-review
      - label: 老虎機數學複核
        href: https://github.com/MiskaWu/realtime-arcade/tree/main/games/slots/docs/math-review
    status: partial
    missing: 搶記憶體的數學複核、第一款老虎機「霓虹果園」的重新複核、這兩種玩法的弱網路測試；老虎機重新整理後記得還沒結算的局，狀態層有測試，瀏覽器測試待建。
  - id: C3
    title: 新遊戲做得快，而且可以量產
    evidence: 規格到可玩：搶記憶體 13.2、百家樂 34.9、老虎機 36.6 小時。老虎機第二款共用引擎，只多一個判獎機制和一份款式資料；開新遊戲有腳手架。
    links:
      - label: 時數出處
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/docs/results/spec-hours.json
      - label: 腳手架
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/scripts/new-game.sh
    status: complete
    missing: 「多做一款要多少成本」整理成一頁。
  - id: C4
    title: 營運與風控後台
    evidence: 營運後台：三款並排看押注、派彩、RTP 與容許範圍。GM 後台：四種角色 × 九個動作的權限表、雙人核准、雜湊串起的稽核；後台呼叫遊戲走專案自己的內部連線，用自己的 CA 驗身分。正式站的兩個後台是示範版：營運後台照決策只放演練 bot 產生的示範數字、不接真實統計；GM 是示範身分入口，點一位示範人物就能自己走完「提出申請、換人核准」，帳只記在後台自己的帳本。預備環境的 GM 有正式帳號登入、查玩家、雙人核准的積分調整與稽核，調整直接記進百家樂與老虎機的帳；營運後台接上三款的真實統計。
    links:
      - label: 營運後台（示範資料）
        href: https://arcade.miskawu.com/backoffice/
      - label: GM 後台（示範身分）
        href: https://arcade.miskawu.com/gm/
      - label: GM 權限表
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/platform/gm/README.md
    status: partial
    missing: 真實統計、GM 的正式帳號與接上遊戲的帳只在預備環境，正式站照決策只放示範；搶記憶體沒有跨局積分，GM 對它只查局紀錄，目前只有 API、還沒有畫面；上線後優化。
  - id: C5
    title: 上線與發布流程
    evidence: 主線每次更新自動部署預備環境並跑冒煙測試；正式站每次發布都要我在 GitHub 按「核准部署」，2026/12/11 的 v1.0.0 起每一版都走這條（第一次缺三個秘密參數失敗，補上後重跑）。部署走短效身分（OIDC），沒有長期金鑰。三款都有每個來源的連線上限與登入限流；部署單元的秘密參數改成允許清單。
    links:
      - label: 上架流程
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/.github/workflows/release.yml
      - label: 各版更新紀錄
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/CHANGELOG.md
    status: partial
    missing: EKS 只有 Helm 套件，叢集實測先擱置；打版本標籤那一步一直被 repo 規則擋下，版本先對到當時的 commit。
  - id: C6
    title: 誠實、會取捨
    evidence: 驗收條件先訂、每項一檔；每個取捨寫成裁決紀錄；每份教訓盡量補成自動檢查；沒過門檻的遊戲在畫面上直接標「試營運」。
    links:
      - label: 驗收條件
        href: https://github.com/MiskaWu/realtime-arcade/tree/main/docs/acceptance
      - label: 裁決紀錄
        href: https://github.com/MiskaWu/realtime-arcade/tree/main/docs/decisions
      - label: 教訓
        href: https://github.com/MiskaWu/realtime-arcade/tree/main/docs/lessons
    status: complete
  - id: C7
    title: 能把做法帶進團隊
    evidence: 全 repo 一份憲法加每款規章；機器擋的品質門檻；合併由獨立審查代理與 CI 把關，上架由我試玩核准。審查每張 PR 一份、一輪，必須修只限不能玩、積分或機率會錯、資安三類，其他意見只當建議。
    links:
      - label: 憲法
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/CONSTITUTION.md
      - label: AI 開發流程
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/docs/ai-workflow.md
      - label: 審查規則
        href: https://github.com/MiskaWu/realtime-arcade/blob/main/docs/decisions/2026-12-11-Z-01.md
    status: partial
    missing: 觀點文已有草稿，還要我改寫。
breakIt:
  intro: 給想深挖的工程師。都在正式站，不用登入。
  steps:
    - title: 搶記憶體
      text: 打一局，局終按「我要驗牌」，看瀏覽器用公開種子重算的結果是否全部吻合。
      href: https://arcade.miskawu.com/memory-rush/
    - title: 百家樂
      text: 同一桌多開幾個分頁下注，看牌面與結算是否一致；發牌途中重新整理，看那一局有沒有消失；從「紀錄」打開一局的驗算面板，看重算的牌與派彩是否吻合。
      href: https://arcade.miskawu.com/baccarat/
    - title: 老虎機
      text: 從大廳挑五款之一，轉幾局後重新整理，看餘額對不對得上；連點轉動，看同一局有沒有結算兩次；晶洞、冰川、蜂巢的追加流程播到一半時重新整理；從紀錄頁打開一局的驗算面板，看重算的盤面與贏分是否吻合。
      href: https://arcade.miskawu.com/
    - title: 找證據
      text: 被擋下的 PR 與審查結論逐筆列在結果檔。
      href: https://github.com/MiskaWu/realtime-arcade/blob/main/docs/results/gate-stats.json
limitations:
  - 斷線重連只重試約 5 秒，重新整理會丟座位。
  - 百家樂與老虎機的帳放在伺服器記憶體，伺服器重啟就清空：正式站每次發布新版本、預備環境每次部署、主機重開都會；只有搶記憶體用 PostgreSQL。
  - AI 代理用我的 GitHub 身分：審查與上架核准是流程規則，不是技術隔離。
notice:
  title: 純積分、非真錢
  text: 所有遊戲只用遊戲內積分：不儲值、不兌換、不碰現金。這是博弈技術展示，不是博弈商品。
---

## 架構

- **Go 模組化單體**：每房一個 goroutine 擁有全部房間狀態，無鎖。
- **伺服器權威**：20 Hz 確定性模擬。結果由伺服器決定，client 只演出。
- **Protobuf over WebSocket**：一份 schema 產出 Go、TypeScript、Python；`buf breaking` 讓向後相容由機器檢查。
- **積分帳本**：複式、只增不改、冪等。
- **GM 後台**：四種角色 × 九個動作的權限表、雙人核准、雜湊串起的稽核紀錄。
- **營運後台**：只經 opsmetrics（統計端點的共同介面）取資料，三款並排看押注、派彩、RTP 與容許範圍。
- **資料庫**：PostgreSQL 18（pgx + sqlc）。**前端**：TypeScript + Vite + PixiJS v8。**bot**：Go 與 Python。

## 同步與防作弊

- **只送原因，不送位置**：目標只送 `Spawned{path_id, spawn_tick}`、子彈只送 `BulletFired{angle, fire_tick}`，位置是雙方都會算的純函式。頻寬與場上物件數無關。
- **延遲渲染時間軸**：畫面落後估計的伺服器時間 2–6 tick（自適應），命中特效與子彈消失對得準。
- **只預測自己的子彈**：開火立即出膛，以「時間扭曲」在 400 ms 內收斂到權威時間軸；被拒就回滾。
- **每秒狀態雜湊對帳**：FNV-1a 64，Go 與 TypeScript 共用測試向量；不符就用快照修復並計數。
- **協定裡沒有「我打中了」**：冷卻、押注、角度、序號全在伺服器以伺服器 tick 驗證；未揭露的結果不存在於任何下行資料。
- **種子承諾**：開局下發 sha256(seed)，局終公開 seed，玩家在瀏覽器自行驗牌。但書：承諾只證明局中沒換種子，不證明種子沒被事先挑過。

## 高併發設計

- 連線讀、寫各一個 goroutine，和房間之間以有界 channel 溝通。
- 每 tick 只編碼一次 `Frame`，全房共用同一份位元組。
- 慢用戶端不丟幀：佇列滿就踢掉，讓它以快照重連。背壓與記憶體都有上界。
- 落庫走非同步有界佇列，資料庫慢不會拖慢 tick。
- `sim.Step` 穩態零配置，以 `testing.AllocsPerRun` 鎖在測試裡。

## 技術選型

| 選擇 | 理由 | 放棄的選項 |
|---|---|---|
| Go 模組化單體 | 一房一個 goroutine 的 actor 模型對應遊戲房間；模組邊界用 lint 強制，日後要拆服務有清楚切線 | 微服務（短期只會增加維運面積） |
| Protobuf + buf | 一份 schema 三種語言；向後相容可被機器檢查 | JSON（大且無 schema）、FlatBuffers（工具鏈重） |
| 伺服器權威 + 確定性模擬 | 防作弊、可重播、可驗牌、可做黃金回歸，共用同一個前提 | 用戶端判定命中（可被改） |
| 計數器式 SHA-256 PRF | 每一筆抽樣都能單獨驗算，且無法由公開行情反推 | 串流式 PRNG（不可逐筆驗、可反推） |
| PostgreSQL + pgx + sqlc | SQL 寫在 `.sql`、產生型別安全的 Go；查詢可直接 `EXPLAIN` | ORM（查詢不可見，難調校） |
| PixiJS v8 | 合批與圖集是捕魚機類畫面的效能關鍵 | Phaser（附帶不需要的物理與場景系統） |

## 效能

容量數字只採用租用的雲端機器量測，結果檔記下機型與 commit；量完之前這頁不放容量數字。要量的是：單機同時房間數（條件是 tick p99 < 10 ms）、單機 WebSocket 連線數、tick 抖動 p99、每房記憶體、落庫延遲 p99、中階手機 150 個物件維持 60 FPS。每用戶端下行頻寬的設計估計約 4.2 KB/s，還沒實測。

### 壓測抓到的瓶頸：漏掉的 tick 不會補回

- **症狀**：本機階梯壓測（bot 與伺服器同機），每個 tick 只花 0.2 ms，tick 延遲 p99 卻是 158–728 ms。
- **根因**：房間每收到一次 ticker 才跑一個 tick。Go 的 ticker 在接收端忙時會丟格，「跑了幾個 tick」和「過了多少時間」各算各的，房間卡過一次，之後每個 tick 都晚同樣的量。
- **修正**：房間只留一條時間軸（t0 + n × 50 ms），下一次喚醒由它算出、用單次計時器；落後時依牆上時間補跑，一次最多 10 個。第一版修完，獨立審查又抓到排程與喚醒各有起點，再改一次。
- **釘住**：三支測試，其中一支要求開局晚 30 ms 後的 20 個 tick 延遲都是 0。
- 這是同機的診斷數字，不是容量數字。

已量過的線上效能數字在[動物聯萌](/works/dongwu-lianmeng/)。

## 驗證金字塔

| 層 | 內容 | 擋合併 |
|---|---|---|
| L0 | 格式、lint、型別、依賴邊界、buf lint/breaking、漏洞掃描 | 是 |
| L1 | 模擬核心的單元與性質測試：守恆、非負、RTP 窮舉、跨語言雜湊向量、fuzz | 是 |
| L2 | 黃金重播：固定種子加輸入，逐檢查點雜湊一致 | 是 |
| L3 | 真實 WebSocket、bot 對局、惡意輸入、慢用戶端、`-race`、goroutine 洩漏 | 是 |
| L4 | Playwright：四個瀏覽器同房比對 stateHash，去同步為 0 | 是 |
| L5 | 壓測與 profile：N 房 bot 對打，產出帶環境的結果檔 | 每夜或手動 |
| L6 | 部署後冒煙 | 部署後 |
