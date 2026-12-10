---
title: footnote 文件問答機器人
slug: footnote
kind: current
featured: false
order: 3
status: live
period: 現職
role: 設計與開發
summary: Go 寫的文件問答機器人。只根據找到的段落回答並附出處，同事在 Discord 上使用。
tags:
  - Go
  - RAG
  - Claude
  - 自架 embedding
  - 重排序模型
  - Discord
jobFit: [2, 4, 5]
metrics:
  - label: 評估集
    value: 87 題
  - label: 英文叫法誤拒
    value: 4/44 → 1/44
  - label: 誤答
    value: 1/43
    note: 維持不變
  - label: 陷阱題
    value: 5 題全擋
  - label: 每次改寫
    value: 約 1.1 秒
# 開源版的 repo 連結還沒給：拿到後在這裡加 links.repo。
---

現職的專案，另有開源版。

## 怎麼運作

- 服務用 Go 寫。
- embedding 與重排序模型自架。
- Claude 只根據找到的段落回答，並附上出處。
- 沒過門檻就回「沒有資料」，並把這題記成知識缺口。
- 同事在 Discord 上使用。

## 評估

87 題評估集：

- 英文叫法的誤拒：4/44 → 1/44。
- 誤答：維持 1/43。
- 5 題陷阱題全部擋下。
- 每次改寫約 1.1 秒。
