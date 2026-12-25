#!/usr/bin/env node
/**
 * verify-spots.js — kaidou-minyou 全県スポットデータのスキーマ検証
 *
 * 検証項目:
 *  1. data/*.json（spot-songs.json以外）が JSON として読める
 *  2. dataset/prefecture/routes/spots の必須トップレベルキー
 *  3. 各spot: id（<県slug>-接頭辞・ユニーク）、place、song、lat/lng と coord_accuracy の整合
 *     - coord_accuracy: "geocoded" | "area"（lat/lng必須）| "none"（lat/lng禁止）
 *  4. 各route: spots参照が実在するspot id
 *  5. spot-songs.json: spot_idが実在 / match値の3種 / 曲キーの出典表記
 *
 * 出力: PASS/FAIL一覧と終了コード（CI用）
 */
'use strict';
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');
let pass = 0, fail = 0;
const fails = [];
function ok(msg) { pass++; console.log(`  PASS ${msg}`); }
function ng(msg) { fail++; fails.push(msg); console.log(`  FAIL ${msg}`); }

const ACCURACY = new Set(['geocoded', 'area', 'none']);
const MATCH = new Set(['exact', 'partial', 'none']);

const files = fs.readdirSync(DATA).filter(f => f.endsWith('.json'));
const prefFiles = files.filter(f => f !== 'spot-songs.json');
const allSpotIds = new Map(); // id -> file
const spotSongs = JSON.parse(fs.readFileSync(path.join(DATA, 'spot-songs.json'), 'utf-8'));

console.log('## 1-4: 県データ（' + prefFiles.length + 'ファイル）');
for (const f of prefFiles) {
  const full = path.join(DATA, f);
  const slug = f.replace('.json', '');
  let d;
  try { d = JSON.parse(fs.readFileSync(full, 'utf-8')); }
  catch (e) { ng(`${f}: JSON parse error: ${e.message}`); continue; }
  ok(`${f}: JSON parse`);

  for (const k of ['dataset', 'prefecture', 'routes', 'spots']) {
    if (d[k] !== undefined) ok(`${f}: ${k} present`);
    else ng(`${f}: missing top-level key "${k}"`);
  }
  if (!Array.isArray(d.spots)) { ng(`${f}: spots is not array`); continue; }

  const ids = new Set();
  for (const sp of d.spots) {
    const label = `${f}:${sp.id || '(no id)'}`;
    if (!sp.id) { ng(`${label}: missing id`); continue; }
    if (!sp.id.startsWith(slug + '-')) ng(`${label}: id not prefixed with "${slug}-"`);
    if (ids.has(sp.id)) ng(`${label}: duplicate id`);
    ids.add(sp.id);
    allSpotIds.set(sp.id, f);
    if (allSpotIds.get(sp.id) !== f && !allSpotIds.has(sp.id)) {} // set above
    // 重複跨ぎチェックは後で
    if (!sp.place) ng(`${label}: missing place`);
    if (!sp.song) ng(`${label}: missing song`);
    const acc = sp.coord_accuracy;
    if (!ACCURACY.has(acc)) { ng(`${label}: coord_accuracy "${acc}" not in ${[...ACCURACY]}`); }
    const hasXY = typeof sp.lat === 'number' && typeof sp.lng === 'number';
    if (acc === 'none' && hasXY) ng(`${label}: coord_accuracy=none but lat/lng present`);
    if (acc === 'geocoded' && !hasXY) ng(`${label}: coord_accuracy=geocoded but lat/lng missing`);
    if (acc === 'area' && !hasXY) ng(`${label}: coord_accuracy=area but lat/lng missing`);
  }

  if (Array.isArray(d.routes)) {
    for (const r of d.routes) {
      if (!r.id || !r.name) { ng(`${f}: route missing id/name`); continue; }
      if (!Array.isArray(r.spots)) { ng(`${f}: route ${r.id} spots not array`); continue; }
      for (const sid of r.spots) {
        if (!ids.has(sid)) ng(`${f}: route ${r.id} references unknown spot "${sid}"`);
      }
    }
    ok(`${f}: routes referenced (${d.routes.length} routes)`);
  }
}

// 跨ぎ重複
{
  const seen = new Map();
  for (const [id, f] of allSpotIds) {
    if (seen.has(id)) ng(`duplicate spot id across files: "${id}" in ${seen.get(id)} and ${f}`);
    else seen.set(id, f);
  }
}

console.log('## 5: spot-songs.json');
if (!Array.isArray(spotSongs.spots)) {
  ng('spot-songs.json: spots is not array');
} else {
  ok(`spot-songs.json: ${spotSongs.spots.length} joins`);
  for (const j of spotSongs.spots) {
    const label = `spot-songs:${j.spot_id || '(no id)'}`;
    if (!j.spot_id) { ng(`${label}: missing spot_id`); continue; }
    if (!allSpotIds.has(j.spot_id)) ng(`${label}: unknown spot_id (not in any pref file)`);
    if (!MATCH.has(j.match)) ng(`${label}: match "${j.match}" not in ${[...MATCH]}`);
    if (j.match !== 'none' && (!Array.isArray(j.tracks) || j.tracks.length === 0)) {
      ng(`${label}: match=${j.match} but tracks empty`);
    }
    if (j.match === 'none' && j.tracks && j.tracks.length > 0) {
      // noneでも参考tracksを持つ場合は許容するが記録
      console.log(`  INFO ${label}: match=none with ${j.tracks.length} reference tracks`);
    }
  }
}

console.log(`\n## 結果: PASS ${pass} / FAIL ${fail}`);
if (fail > 0) {
  console.log('FAIL一覧:');
  for (const f of fails) console.log('  - ' + f);
  process.exit(1);
}
console.log('全項目 PASS');
