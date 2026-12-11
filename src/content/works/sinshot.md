---
title: SinShot 網頁小遊戲站
slug: sinshot
kind: current
featured: true
order: 2
status: live
period: 持續營運
role: 一人開發：企劃、前後端、上線與營運
summary: 一個人用 AI 從企劃、前後端做到上線，一個多月推出四款瀏覽器小遊戲，用行銷與營運實驗找產品的價值和方向。
highlights:
  - 伺服器與遊戲核心用 Rust 編成 WebAssembly，瀏覽器和伺服器共用同一套防作弊規則
  - AWS，用 OpenTofu 與 GitHub Actions 管理（OIDC，不放長期金鑰）；新版本通過健康檢查才接流量
  - 自製漏斗與留存統計
  - 歐印FX 有押注與 25 倍槓桿，是最接近博弈機制的既有作品；純積分，不能儲值、不能兌換
tags:
  - Rust
  - WebAssembly
  - AWS
  - OpenTofu
  - GitHub Actions
  - 漏斗與留存統計
jobFit: [2, 3, 4]
metrics:
  - label: 歐印FX 開過局的裝置
    value: 1,664 個
    note: 其中 248 個在不同天回來玩過；2026/12/11 讀數，含自己的裝置
  - label: 某款新手教學上完的人
    value: 38%
    note: 因此從七課縮成三課
  - label: 新手教學長度
    value: 115 → 68 秒
    note: 七課縮成三課
links:
  site: https://sinshot.com/zh-hant/
cover: /media/sinshot-cover.jpg
coverAlt: SinShot 網站首頁：站名、介紹與最新作品香鬆2G 的主視覺。
---

一個人用 AI 從企劃、前後端做到上線，一個多月推出四款瀏覽器小遊戲，用行銷與營運實驗找產品的價值和方向。

## 技術

- 伺服器與遊戲核心用 Rust 編成 WebAssembly。瀏覽器和伺服器共用同一套防作弊規則。
- 跑在 AWS，用 OpenTofu 與 GitHub Actions 管理。GitHub Actions 走 OIDC，不放長期金鑰。
- 新版本通過健康檢查才接流量。
- 漏斗與留存統計是自己做的。

## 用數據改產品

- 歐印FX 有 1,664 個裝置開過局，248 個在不同天回來玩過（2026/12/11 讀數，含自己的裝置）。
- 某款的新手教學只有 38% 的人上完。教學從七課縮成三課，時間從 115 秒降到 68 秒。

## 歐印FX：最接近博弈機制的作品

歐印FX 有押注與 25 倍槓桿，是目前作品裡最接近博弈機制的一款。押注用的是遊戲內的虛擬資金，純積分：不能儲值，也不能兌換現金。
