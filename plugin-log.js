/* plugin-log.js — FieldLog（localStorage ロガー）
   SPEC §5: 保存先差し替え可。Worker送信を足すならここ。 */
"use strict";

var FieldLogPlugin = {
  name: "log",
  install: function(ctx){
    var LOG_KEY = "minyo-navi-log-v1";
    var F = {
      sessionId: (crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + "-" + Math.random().toString(16).slice(2),
      startedAt: new Date().toISOString(),
      _load: function(){ try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); } catch(_) { return []; } },
      _save: function(rows){ try { localStorage.setItem(LOG_KEY, JSON.stringify(rows.slice(-20000))); } catch(e){} },
      rows: function(){ return this._load(); },
      log: function(type, data, force){
        var now = new Date();
        var row = Object.assign({ ts: now.toISOString(), t_ms: now.getTime(), type: type,
          sessionId: this.sessionId, dataset: "navi", url: location.href }, data || {});
        var rows = this._load(); rows.push(row); this._save(rows); this._refresh();
        ctx.bus.emit("log:event", { type: type, data: data || {} });
        return row;
      },
      geo: function(p){
        return this.log("geo", { lat: p.lat, lng: p.lng, acc: p.acc || "", speed: p.speed || "",
          heading: p.heading || "", pos_source: p.source || "gps",
          nearest: Navi.nearestInfo(p), inRange: Navi.inRangeInfo(p) });
      },
      _refresh: function(){
        var rows = this._load();
        var elc = document.getElementById("logCount"); if (elc) elc.textContent = rows.length;
        var last = rows[rows.length - 1];
        var le = document.getElementById("logLast");
        if (le && last) le.textContent = last.type + " " + (last.ts || "").slice(11, 19);
        var badge = document.getElementById("logBadge");
        if (badge) { badge.textContent = "記録中"; badge.classList.remove("badge-gps-off"); }
      }
    };
    window.FieldLog = F;          // 既存UI互換（プラグイン間はbusを使う）
    Navi.log = F;
  },
  init: function(ctx){
    window.FieldLog.log("session_start", { screen: { w: screen.width, h: screen.height } }, true);
    window.FieldLog._refresh();
  }
};
Navi.use(FieldLogPlugin);
