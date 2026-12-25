# 民謡・民踊ナビ（minyo-navi）

対話ナビで現地へ歩く。**minyo-radar の field-walk（navi.html）から派生した独立repo**・一般参加者の入口。
対象は**民謡と民踊の両方**（歌と踊り・盆踊り・祭りを含む）。

## 位置づけ（疎結合エコシステム）

```
open-minyo（傘）
 ├─ minyo-radar   ... レーダー（発見の入口・spot JSONを読むだけ）
 ├─ minyo-navi    ... 民謡・民踊ナビ（本repo・歩く体験の本体・Worker接続）
 ├─ kaidou-minyou ... スポット・座標の正本【DATABASE】（音声ナビUIは2026-12-25に本repoへ統合）
 ├─ minyo-map / neo-minyo-map ... ミンヨウマップ（地平・公開地図）
 ├─ minyo-sugoroku ... スゴロク（LAND内蔵・独立）
 └─ ミンヨウクエスト（企画層） ... 和歌山県の7曲の民謡・民踊を集める（正本: minyou-projects/docs/udc2026/minyou-quest-7songs-20261225.md）
```

| 画面 | repo | データ依存 | Worker |
|---|---|---|---|
| レーダー | minyo-radar `app.html` | spot JSON（読むだけ） | 使わない（オフライン成立） |
| **民謡・民踊ナビ** | **minyo-navi（本repo）** | spot JSON（正本: kaidou-minyou `data/*.json`）+ Worker | **使う**（`/notes` `/sessions` `/spots`・認証必須） |
| ミンヨウクエスト（別物） | minyo-radar `quest7.html`（field-walk Worker 配信） | `quest7.json`（全国7曲・大窪対話）/ `quest7-wakayama.json`（和歌山50件） | 静的配信のみ（API 依存なし） |
| スカウター | minyo-radar `scouter.html` | spot JSON（音源はリンクのみ） | 使わない |
| マップ | minyo-map系 | GSI/OSMタイル（外部） | 使わない |

## ミンヨウクエスト（別体験・URLのみの疎結合）

ミンヨウナビとは**別物**。和歌山版と全国版のクエスト体験は field-walk Worker 配信の別ページ:

- 和歌山版（既定・7曲・ヴァーチャルツアー・置き手紙・sim-gps）: `https://minyo-quest-wakayama.vonsai-apps.workers.dev/quest7`
- 全国版（デモ）: 同上 `?data=quest7`

ナビ本体には取り込まない（リンクのみ）。出典確認は**ジャパンサーチ**（国立国会図書館）API を
画面内検索として採用（NDLラボ チュートリアル https://lab.ndl.go.jp/data_set/tutorial/app_tutorial/ 準拠）。
音源は配信しない（G2権利対応）。

## 疎結合のルール

1. **spot JSON が唯一の正本**（**bonsai/kaidou-minyou `data/<県>.json`**・2026-12-25 統合）。全画面は読むだけ・座標は正本側でのみ修正。`navi-data.js` はそのスナップショット（`Navi.config.spots` 最小契約 + `Navi.config.routes` 街道ルート）
2. **Worker は民謡・民踊ナビだけが使う**。他画面のオフライン成立を壊さない
3. **スゴロクはLANDに閉じ込める**（minyo-radar `dist-sugoroku/`）。外に出すときはLANDごと
4. repo間の連携は URL/リンクとデータ契約（spot JSON・trailme points v0.1）のみ。import・iframeで他repoのコードを取り込まない

## kaidou-minyou 統合（2026-12-25）

音声ナビ「迷っていいとも！」（kaidou-minyou `voice-navi.html`・GPS接近を音とピングで案内）の責務は
本repoの **plugin-dialog（対話ナビ・TTS）+ plugin-geo（spot:near 500m/200m/到着）** に統合済み。
kaidou-minyou は【概念クラスDATABASE】として `data/<県>.json`（スポット・街道ルートの正本）のみを維持し、
UI を持たない。座標修正・スポット追加は正本側で行い、`navi-data.js` を更新する。

## 認証

記録（note投稿・セッション保存）には**トークン付き専用URL**が必要（Worker `UPLOAD_TOKEN`）。
secret は Git に入れない。#70-73 のセキュリティ修正（GET認証化・HTMLエスケープ・投稿者座標保存廃止）は本repoにも適用済みの実装を移植。

## 起動

GitHub Pages またはローカルで `index.html` を開く。`?view=dev|test|ux` で3ワークスペース（既定 ux）。
