# 民謡・民踊ナビ（minyo-navi）

対話ナビで現地へ歩く。**minyo-radar の field-walk（navi.html）から派生した独立repo**・一般参加者の入口。
対象は**民謡と民踊の両方**（歌と踊り・盆踊り・祭りを含む）。

## 位置づけ（疎結合エコシステム）

```
open-minyo（傘）
 ├─ minyo-radar   ... レーダー（発見の入口・spot JSONを読むだけ）
 ├─ minyo-navi    ... 民謡・民踊ナビ（本repo・歩く体験の本体・Worker接続）
 ├─ kaidou-minyou ... スカウター（音のみ・視線不要・奈良）
 ├─ minyo-map / neo-minyo-map ... ミンヨウマップ（地平・公開地図）
 ├─ minyo-sugoroku ... スゴロク（LAND内蔵・独立）
 └─ ミンヨウクエスト（企画層） ... 全国の7つの民謡・民踊を集める（正本: minyou-projects/docs/udc2026/minyou-quest-7songs-20261225.md）
```

| 画面 | repo | データ依存 | Worker |
|---|---|---|---|
| レーダー | minyo-radar `app.html` | spot JSON（読むだけ） | 使わない（オフライン成立） |
| **民謡・民踊ナビ** | **minyo-navi（本repo）** | spot JSON + Worker | **使う**（`/notes` `/sessions` `/spots`・認証必須） |
| スカウター | minyo-radar `scouter.html` | spot JSON（音源はリンクのみ） | 使わない |
| マップ | minyo-map系 | GSI/OSMタイル（外部） | 使わない |

## 疎結合のルール

1. **spot JSON が唯一の正本**（minyo-db 由来）。全画面は読むだけ・座標は正本側でのみ修正
2. **Worker は民謡・民踊ナビだけが使う**。他画面のオフライン成立を壊さない
3. **スゴロクはLANDに閉じ込める**（minyo-radar `dist-sugoroku/`）。外に出すときはLANDごと
4. repo間の連携は URL/リンクとデータ契約（spot JSON・trailme points v0.1）のみ。import・iframeで他repoのコードを取り込まない

## 認証

記録（note投稿・セッション保存）には**トークン付き専用URL**が必要（Worker `UPLOAD_TOKEN`）。
secret は Git に入れない。#70-73 のセキュリティ修正（GET認証化・HTMLエスケープ・投稿者座標保存廃止）は本repoにも適用済みの実装を移植。

## 起動

GitHub Pages またはローカルで `index.html` を開く。`?view=dev|test|ux` で3ワークスペース（既定 ux）。
