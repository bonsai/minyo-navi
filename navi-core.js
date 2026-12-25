/* navi-core.js — 民謡ナビ コア（SPEC v1.0）
   DOMを持たない・setIntervalを持たない・プラグインレジストリとイベントバスのみ */
"use strict";

var Navi = (function(){
  var listeners = {};   // ev -> [fn]
  var plugins = new Map();
  var started = false;

  var state = {
    pos: null, isDemo: false, rangeKm: 32, selected: -1, computed: [],
    park: null, trail: [], trailOn: false, watchId: null,
    dialogOn: false, dialogTier: null, ttsOn: true, inRangeId: null
  };

  var config = {
    apiBase: "https://okubo-field-walk-20261224.vonsai-apps.workers.dev",
    token: null,          // 秘密付きURL #t= から注入（localStorageに残さない）
    spots: []             // navi-data.js が代入する
  };

  function busEmit(ev, payload){
    (listeners[ev] || []).forEach(function(fn){
      try { fn(payload); } catch(e){ console.error("[navi] handler error", ev, e); }
    });
  }
  function busOn(ev, fn){ (listeners[ev] = listeners[ev] || []).push(fn); return fn; }
  function busOff(ev, fn){
    var arr = listeners[ev] || []; var i = arr.indexOf(fn);
    if (i >= 0) arr.splice(i, 1);
  }

  function el(id){ return document.getElementById(id); }
  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }

  // 距離・方角ユーティリティ（SPEC §4: プラグインは core 経由で使う）
  function toRad(d){ return d * Math.PI / 180; }
  function haversineKm(lat1, lng1, lat2, lng2){
    var R = 6371, dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
    var a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2) * Math.sin(dLng/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function bearingDeg(lat1, lng1, lat2, lng2){
    var y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
    var x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function fmtDist(km){
    if (km < 1) return Math.round(km * 1000) + " m";
    if (km < 10) return km.toFixed(1) + " km";
    return Math.round(km) + " km";
  }

  function use(plugin, opts){
    if (!plugin || !plugin.name) throw new Error("[navi] plugin.name required");
    if (plugins.has(plugin.name)) throw new Error("[navi] plugin already registered: " + plugin.name);
    plugin.opts = opts || {};
    plugins.set(plugin.name, plugin);
    return Navi;
  }

  function remove(name){  // 換骨奪胎：動的除去
    var p = plugins.get(name);
    if (p && typeof p.destroy === "function"){
      try { p.destroy(ctx()); } catch(e){ console.error("[navi] destroy error", name, e); }
    }
    plugins.delete(name);
  }

  function ctx(){
    return {
      state: state, config: config,
      bus: { emit: busEmit, on: busOn, off: busOff },
      el: el, esc: esc,
      geo: { haversineKm: haversineKm, bearingDeg: bearingDeg, fmtDist: fmtDist }
    };
  }

  function start(){
    if (started) return;
    var c = ctx();
    plugins.forEach(function(p){
      if (typeof p.install === "function"){
        try { p.install(c); } catch(e){ console.error("[navi] install error", p.name, e); }
      }
    });
    started = true;
    busEmit("navi:ready", { plugins: Array.from(plugins.keys()) });
    plugins.forEach(function(p){
      if (typeof p.init === "function"){
        try { p.init(c); } catch(e){ console.error("[navi] init error", p.name, e); }
      }
    });
  }

  var Navi = {
    state: state, config: config,
    bus: { emit: busEmit, on: busOn, off: busOff },
    plugins: plugins,
    use: use, remove: remove, start: start,
    el: el, esc: esc, geo: ctx().geo,
    _ctx: ctx
  };
  return Navi;
})();
