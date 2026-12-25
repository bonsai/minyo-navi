/* plugin-trail.js — 駐車場・trail・書き出し（SPEC §5）
   換骨奪胎ポイント: 書き出し形式追加可（JSONL/GPX/要約コピー）。
   発火イベント: trail:point は geo から受信して panel 更新。 */
"use strict";

var TrailPlugin = {
  name: "trail",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus;
    var reflectState = { stars: 0, questions: {} };

    function parkMark(){
      if (!state.pos){ window.FieldLog.log("park_denied", { reason: "no_gps" }, true); alert("GPS未取得です"); return; }
      state.park = { lat: state.pos.lat, lng: state.pos.lng, ts: new Date().toISOString() };
      window.FieldLog.log("park_mark", { lat: state.park.lat, lng: state.park.lng }, true);
      updateTrailPanel();
    }
    this.parkMark = parkMark;

    function trailToggle(){
      state.trailOn = !state.trailOn;
      var btn = document.getElementById("trailBtn");
      btn.classList.toggle("on", state.trailOn);
      btn.textContent = state.trailOn ? "👣 trail 記録中（タップで停止）" : "👣 trail 記録";
      window.FieldLog.log("trail_toggle", { on: state.trailOn }, true);
      document.getElementById("trailPanel").style.display = "block";
    }
    this.trailToggle = trailToggle;

    function updateTrailPanel(){
      var panel = document.getElementById("trailPanel");
      if (!state.park && state.trail.length === 0){ panel.style.display = "none"; return; }
      panel.style.display = "block";
      var pk = document.getElementById("parkInfo");
      pk.textContent = state.park ? (state.park.lat.toFixed(5) + "," + state.park.lng.toFixed(5)) : "未記録";
      var ti = document.getElementById("trailInfo");
      var distM = 0;
      for (var i = 1; i < state.trail.length; i++){
        distM += Navi.geo.haversineKm(state.trail[i-1].lat, state.trail[i-1].lng, state.trail[i].lat, state.trail[i].lng) * 1000;
      }
      ti.textContent = state.trail.length + " pt / " + Math.round(distM) + " m";
      var pd = document.getElementById("parkDist");
      if (state.park && state.pos){
        pd.textContent = Navi.geo.fmtDist(Navi.geo.haversineKm(state.park.lat, state.park.lng, state.pos.lat, state.pos.lng));
      } else { pd.textContent = "–"; }
    }
    this.updateTrailPanel = updateTrailPanel;

    function exportJSONL(){
      var rows = window.FieldLog.rows();
      var reflect = {
        type: "reflect", ts: new Date().toISOString(),
        stars: reflectState.stars, questions: reflectState.questions,
        text: document.getElementById("reflectText").value,
        park: state.park, trail_points: state.trail.length,
        trail: state.trail.slice(-500)
      };
      var all = rows.concat([reflect]);
      var body = all.map(function(r){ return JSON.stringify(r); }).join("\n") + "\n";
      var blob = new Blob([body], { type: "application/x-ndjson;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "navi-log_" + new Date().toISOString().replace(/[:.]/g, "-") + ".jsonl";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
      window.FieldLog.log("export_jsonl", { count: all.length }, true);
    }
    this.exportJSONL = exportJSONL;

    function copySummary(){
      var rows = window.FieldLog.rows();
      var lines = [
        "# navi field log summary",
        "exported_at: " + new Date().toISOString(),
        "session_id: " + window.FieldLog.sessionId,
        "count: " + rows.length,
        "park: " + (state.park ? state.park.lat + "," + state.park.lng : "-"),
        "trail_points: " + state.trail.length,
        "stars: " + reflectState.stars,
        "reflect: " + (document.getElementById("reflectText").value || "-"),
        "url: location.href"
      ];
      var text = lines.join("\n");
      try { navigator.clipboard.writeText(text); alert("要約をコピーしました"); }
      catch(_) { prompt("コピーしてください", text); }
      window.FieldLog.log("copy_summary", { count: rows.length }, true);
    }
    this.copySummary = copySummary;

    // 感想UI
    document.getElementById("starRow").addEventListener("click", function(e){
      var t = e.target.closest(".star"); if (!t) return;
      reflectState.stars = parseInt(t.getAttribute("data-v"), 10);
      document.querySelectorAll("#starRow .star").forEach(function(s){
        s.classList.toggle("on", parseInt(s.getAttribute("data-v"), 10) <= reflectState.stars);
      });
      window.FieldLog.log("reflect_star", { stars: reflectState.stars }, true);
    });
    document.getElementById("ynRow").addEventListener("click", function(e){
      var t = e.target.closest(".yn"); if (!t) return;
      var k = t.getAttribute("data-k");
      reflectState.questions[k] = reflectState.questions[k] === "yes" ? "no" : "yes";
      t.classList.toggle("on", reflectState.questions[k] === "yes");
      t.textContent = k.toUpperCase() + (reflectState.questions[k] === "yes" ? " ✓" : "");
      window.FieldLog.log("reflect_yn", { q: k, v: reflectState.questions[k] }, true);
    });

    // ボタン配線
    document.getElementById("parkBtn").addEventListener("click", parkMark);
    document.getElementById("trailBtn").addEventListener("click", trailToggle);
    document.getElementById("exportBtn").addEventListener("click", exportJSONL);
    document.getElementById("copyBtn").addEventListener("click", copySummary);

    bus.on("trail:point", updateTrailPanel);
  }
};
Navi.use(TrailPlugin);
