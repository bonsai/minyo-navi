# 民謡ナビ SPEC — プラグインアーキテクチャ v1.0（2026-12-25）

## 1. 目的

navi.html（40.8KB・単一ファイル）を、**換骨奪胎できるプラグイン群**に再構成する。
コンポーネント（GPS・レーダー・対話ナビ・note・書き出し…）を差し替え・追加・削除しても
コアを触らない。minyo-radar の scouter / field-walk nav も同じコアで動く。

## 2. レイヤー構成

```mermaid
flowchart TD
    CORE["navi-core.js<br/>状態・イベントバス・レジストリ<br/>（DOMを持たない）"]
    DATA["navi-data.js<br/>SPOTSデータ契約<br/>（spot JSON 正本 ← kaidou-minyou data/）"]
    P1["plugin-geo.js<br/>GPS/watch/疑似trail"]
    P2["plugin-radar.js<br/>レーダー描画・blip"]
    P3["plugin-dialog.js<br/>対話ナビ・音声"]
    P4["plugin-notes.js<br/>Worker /notes 接続"]
    P5["plugin-trail.js<br/>駐車場・trail・GPX/JSONL"]
    P6["plugin-log.js<br/>FieldLog（localStorage）"]
    UI["index.html<br/>マウント点（data-navi 属性）のみ"]
    CORE --> P1 & P2 & P3 & P4 & P5 & P6
    DATA --> P2 & P3
    CORE --> UI
```

- **core は DOM を持たない**。UI は各プラグインが `data-navi` マウント点に描画する。
- **プラグイン間の直接参照は禁止**。すべて `bus.emit/on` と `core.state` を経由する。

## 3. コア契約（navi-core.js）

```js
// グローバルは Navi のみ
const Navi = {
  state: {},            // 共有状態（単一ソース）
  bus: { emit(ev, payload), on(ev, fn), off(ev, fn) },
  plugins: new Map(),   // name -> plugin instance
  use(plugin, opts) { /* 登録 + install(context) 呼び出し */ },
  start() { /* 依存順に init → 全員 ready で 'navi:ready' emit */ }
};
// context = { state, bus, log, api, el(id), esc, geo }
```

### ライフサイクル

| 段階 | コールバック | 契約 |
|---|---|---|
| 登録 | `Navi.use(plugin, opts)` | `plugin.name` 必須・重複は例外 |
| 初期化 | `install(ctx)` | DOM生成・リスナー登録。まだGPSは触らない |
| 開始 | `init(ctx)` | `navi:ready` 後に実行。GPS開始など副作用はここ |
| 破棄 | `destroy(ctx)` | watch停止・timer消去・DOM削除（換骨奪胎の要） |

### 標準イベント（bus）

| イベント | payload | 発火元 |
|---|---|---|
| `navi:ready` | – | core |
| `pos:update` | `{lat,lng,acc,src:'gps'\|'sim'}` | geo |
| `spot:select` | `{idx, spot}` | radar / UI |
| `spot:near` | `{spot, distM, tier}` | geo（500m/200m/到着） |
| `dialog:say` | `{text, tier}` | dialog |
| `notes:changed` | `{spotId, count}` | notes |
| `trail:point` | `{lat,lng,ts}` | geo |
| `log:event` | `{type, data}` | 任意 |

## 4. データ契約（plugin 間で共有する形）

### SPOTS（navi-data.js / spot JSON 正本由来）

正本は **bonsai/kaidou-minyou `data/<県>.json`**（2026-12-25 統合・5県36スポット + クエスト7曲のうち正本未収録5曲）。
`navi-data.js` はそのスナップショット。座標修正は正本側でのみ行う。

```js
// 最小契約。プラグインはこのキー以外を仮定しない
{ song, place, muni, pref, lat, lng, acc:'area'|'geocoded', cat }
// 追加キー（radar が contract に従い参照）: id, quest(0|1), reading, kaidou, radius, note
// Navi.config.routes: 街道ルート（正本 routes・spot id 参照）
```

### Worker API（plugin-notes.js が唯一保持）

| エンドポイント | method | 認証 |
|---|---|---|
| `/notes?spotId=&limit=` | GET | Bearer `UPLOAD_TOKEN` |
| `/notes` | POST | 同上（body: `{spotId, text, name}`・GPS座標は送らない） |
| `/sessions` | GET | 同上 |

API ベース URL は `Navi.config.apiBase` で注入（本番: `https://minyo-quest-wakayama.vonsai-apps.workers.dev`）。トークンは**秘密付きURLのハッシュ**（`#t=`）から取得し localStorage に残さない。

## 5. 既存機能 → プラグイン割付（現行 navi.html から）

| 現行の関数群 | 移行先プラグイン | 換骨奪胎ポイント |
|---|---|---|
| `requestLocation/startWatch/usePosition` | plugin-geo | GPS→手入力→モック位置に差し替え可 |
| `render`（blip描画・近傍3件フォーカス） | plugin-radar | レンダラ差し替え（Canvas/SVG/WebGL）可 |
| `dialogTick/dialogStart/YOKAI/tierOf/speak` | plugin-dialog | 音声エンジン差し替え可 |
| `parkMark/trailToggle/updateTrailPanel/exportJSONL/copySummary` | plugin-trail | 書き出し形式追加可 |
| `FieldLog` | plugin-log | 保存先差し替え可（Worker送信追加もここ） |
| `loadNotes`（Worker接続・新設） | plugin-notes | 接続しない構成（オフライン版）も可 |

## 6. レーダーの軽さを保つ規約

- `setInterval` は**プラグインごと最大1本**・コアは0本。既定の tick は 500ms 以上。
- 描画は `pos:update`・`spot:select` の**イベント駆動のみ**。ポーリング描画禁止。
- 全SPOTS再計算は `pos:update` 時のみ。描画は近傍3件フォーカス・他は減衰（現行#52踏襲）。

## 7. 移行手順

1. `navi-core.js`（イベントバス・レジストリ・context）を新設
2. 現行 index.html の JS を機能単位で切り出し、上表どおりプラグイン化（関数の中身はそのまま）
3. index.html は `<script src="navi-core.js">` + `Navi.use(...)` の**マウント点だけ**に縮退
4. plugin-notes を新規実装（§4 の Worker API・本日デプロイ済み Worker に対して認証付きで実測）
5. 換骨奪胎の確認テスト：plugin-radar を外してリストのみ／plugin-dialog を差し替えて無音・の2ケース

## 8. kaidou-minyou 統合（2026-12-25）

音声ナビ「迷っていいとも！」の責務を plugin-dialog + plugin-geo に統合。
`voice-navi.html` の正本データ（data/*.json）は kaidou-minyou が【概念クラスDATABASE】として維持し、
本repoは契約キーで参照する（import・iframe でコードを取り込まない）。

## 9. 検証状態（2026-12-25 時点）

- PR #69 **MERGED**（9fac668）・Worker 再デプロイ済み → `https://minyo-quest-wakayama.vonsai-apps.workers.dev`（旧 `okubo-field-walk-20261224`）
- 本番 `/notes` `/sessions` 無認証 GET → **403**（認証効いていることを実測）
- 本SPECは設計。§7 の実装は次スプリント。現行 index.html は壊さず維持
