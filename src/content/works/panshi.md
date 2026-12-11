---
title: 多 agent 開發流程與自架開發平台
slug: panshi
kind: past
order: 101
status: in-progress
period: 2025/11 起
company: 磐石傳賞
role: 後端、開發平台與 AI agent 流程
summary: 以 Claude Code 帶多 agent，公司因此替整個程式團隊買了 Claude 席位；一人建起自架開發平台。
tags:
  - Go
  - Protobuf
  - 狀態同步
  - Claude Code
  - 多 agent 並行
  - Kubernetes
  - PostgreSQL
  - 壓測
  - Grafana
  - Prometheus
  - k3s
  - ArgoCD
  - GitLab
  - OpenBao
  - Loki
  - Tempo
  - NATS
  - 變異測試
jobFit: [1, 2, 3, 5]
metrics:
  - label: ECS 狀態差量同步省下的傳輸量
    value: 3–8 倍
    note: 不隨屬性數放大
  - label: 7 個 repo 的 agent 指引
    value: 12.6k → 5.2k tokens
  - label: 實際在跑的端到端測試（共 47 支）
    value: 4 → 35 支
    note: 留下的 35 支修到通過，並用變異測試確認
  - label: TiDB 遷 PostgreSQL 前的 sysbench 壓測：吞吐
    value: 約 7–8 倍
  - label: NATS 跨節點競態修好後連跑無失敗
    value: 60 次
    note: 原本約 12% 隨機失敗
---

現職。

## 遊戲後端

- Protobuf 契約經過 8 輪 review。
- ECS 狀態差量同步：傳輸量小 3–8 倍，且不隨屬性數放大。

## AI 開發流程

- 以 Claude Code 帶多 agent。
- 7 個 repo 的 agent 指引，從 12.6k 壓到 5.2k tokens。
- 47 支端到端測試原本只有 4 支在跑。留下的 35 支修到通過，並用變異測試確認。
- 公司因此替整個程式團隊買了 Claude 席位。

## 自架開發平台（一人建起）

- 自架 GitLab。
- k3s + ArgoCD GitOps。
- 預覽環境。
- OpenBao。
- Grafana、Prometheus、Loki、Tempo。

## 效能與穩定

- TiDB 遷到 PostgreSQL 之前，先用 sysbench 壓測：吞吐約 7–8 倍。
- NATS 跨節點競態：從約 12% 隨機失敗，修到連跑 60 次無失敗。
