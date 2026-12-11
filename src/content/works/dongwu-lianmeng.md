---
title: 動物聯萌
slug: dongwu-lianmeng
kind: past
order: 103
status: archived
period: 2023/2–2024/4
company: 彩津科技
role: 工程師主管（帶 2–3 人）
summary: P95 從 200–300ms 壓到約 50ms，機器從約 3–4 台減到約 1–2 台；玩家在台、美、東南亞。
tags:
  - 鏈路追蹤
  - 快取
  - Blue-Green
  - 非同步驗算
  - 壓測
jobFit: [1, 3, 4]
metrics:
  - label: P95 延遲
    value: 約 50ms
    note: 原本 200–300ms，目標 P95 < 100ms
  - label: 機器
    value: 約 3–4 → 1–2 台
links:
  video: https://www.youtube.com/watch?v=ZXQhpWeenaA
---

## 效能

- 目標是 P95 < 100ms。
- 用 Azure Application Insights 鏈路追蹤找出瓶頸，再加快取。P95 分兩段下降：200–300ms 先到 80–90ms，再壓到約 50ms。
- 服務無狀態，狀態放在資料庫與快取。平常的機器從約 3–4 台減到約 1–2 台，尖峰最多擴到 5–10 台。

## 跨地區

- 玩家在台、美、東南亞。
- 前後端共用一份 C# 邏輯：前端即時試算讓玩家馬上能操作，後端同時非同步驗算，抵銷 100–200ms 的跨地區延遲。

## 技術選型

- 文件型資料庫由我主導選型，比較 Cosmos DB 與 MongoDB，先用壓測量出吞吐上限再決定。當時選了 Cosmos DB；事後的教訓是資料綁在單一雲上的遷出成本，選型時要一起算。

## 更新

- Blue-Green 不停服更新，有異常就切回舊版再查原因。
