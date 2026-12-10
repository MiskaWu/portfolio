---
title: realtime-arcade
slug: realtime-arcade
kind: current
featured: true
order: 1
status: in-progress
period: 進行中
role: 設計與驗收；實作交給多個並行的 AI agent
summary: 即時多人 H5 遊戲平台，用同一套憲法、驗證流程與腳手架量產多款遊戲；全部只用遊戲內積分，不儲值、不兌換、不碰現金。
badges:
  - 博弈技術展示
  - 純積分，不儲值、不兌換
highlights:
  - Go 伺服器權威，20 Hz 確定性模擬；結果由伺服器決定，client 只演出
  - Protobuf over WebSocket，每秒狀態雜湊對帳，不符以快照修復
  - 開局承諾種子、局終公開，可自行驗牌（只證明局中沒換種子）
  - 複式只增不改的積分帳本，GM 後台雙人核准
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
metrics:
  # AI 流程數字：照 repo 的 README，上限／下限的說明要跟著數字走。
  - label: 規格到第一個可玩版本：搶記憶體
    value: 13.2 小時
    note: 百家樂 34.9 小時、老虎機 36.6 小時
  - label: PR 被 CI 或審查擋下（合併 63 個）
    value: 36 / 88
    note: 上限：CI 失敗含環境造成的，審查是人工貼的結論
  - label: 審查不通過的輪數
    value: 25 / 44
    note: 下限：審查結論是人工貼的
  - label: 教訓紀錄
    value: 65 筆
  # 效能：壓測完成後填入，只放雲端實機的數字。值是 TBD 時畫面不顯示。
  - label: 單機同時連線數
    value: TBD
  - label: 單機同時房間數
    value: TBD
  - label: 每 tick 伺服器處理時間
    value: TBD
links:
  demo: https://arcade-next.miskawu.com
  repo: https://github.com/MiskaWu/realtime-arcade
cover: /media/realtime-arcade-cover.jpg
coverAlt: realtime-arcade 預備環境的大廳：上方是搶記憶體的主視覺，下方列出搶記憶體、百家樂、霓虹果園（老虎機）三款。
---

> **純積分、非真錢。** 全部只用遊戲內積分，不儲值、不兌換、不碰現金。這是博弈技術展示，不是博弈商品。

三款遊戲用同一套憲法、驗證流程與腳手架做出來，都在預備環境，可以直接試玩。

## 搶記憶體：捕魚機式即時射擊

[試玩搶記憶體（預備環境）](https://arcade-next.miskawu.com/memory-rush/)

- 規格到第一個可玩版本：13.2 小時。
- 射擊的結果由伺服器決定，client 只演出。

## 百家樂

[試玩百家樂（預備環境）](https://arcade-next.miskawu.com/baccarat/)

- 規格到第一個可玩版本：34.9 小時。

## 老虎機

[試玩老虎機（預備環境）](https://arcade-next.miskawu.com/slots/)

- 規格到第一個可玩版本：36.6 小時。

## 架構

- **Go 模組化單體**：每房一個 goroutine。
- **伺服器權威**：20 Hz 確定性模擬。結果由伺服器決定，client 只演出。
- **Protobuf over WebSocket**：用 buf 檢查向後相容。
- **只送「原因」，不送「位置」。**
- **每秒狀態雜湊對帳**：不符就用快照修復。
- **種子承諾**：開局下發 sha256(seed)，局終公開 seed，玩家可以自行驗牌。但書：承諾只證明局中沒換種子，不證明種子沒被事先挑過。
- **積分帳本**：複式、只增不改、冪等。
- **GM 後台**：雙人核准，雜湊稽核。
- **bot**：Go bot 與 Python bot。
- **資料庫**：PostgreSQL 18（pgx + sqlc）。
- **前端**：TypeScript + Vite + PixiJS v8。

## AI 開發流程

我負責設計，實作交給多個並行的 agent；驗收靠自動化測試、靜態檢查和事先寫好的規則。以下數字取自 repo 的 README：

- 規格到第一個可玩版本：搶記憶體 13.2 小時、百家樂 34.9 小時、老虎機 36.6 小時。
- 88 個 PR，合併 63 個。
- 36 個 PR 被 CI 或審查擋下。這個數字是上限：CI 失敗含環境造成的，審查是人工貼的結論。
- 44 輪審查，25 輪不通過。這個數字是下限：審查結論是人工貼的。
- 65 筆教訓紀錄。

## 效能

壓測進行中，數字只來自雲端實機。壓測完成前，這頁不放效能數字。
