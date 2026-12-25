/* plugin-geo.js — GPS・watch・疑似trail（SPEC §5）
   換骨奪胎ポイント: GPS→手入力→モック位置に差し替え可。
   発火イベント: pos:update / trail:point / spot:near（tier変化時） */
"use strict";

var GeoPlugin = {
  name: "geo",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus, log = function(t,d,f){ return window.FieldLog.log(t,d,f); };
    var sim = { on:false, timer:null, idx:0, pts:[], speedMps:1.4 };
    var lastTier = null;
    this.sim = sim;

    function tierOf(distM){
      if (distM <= 500) return "in";
      if (distM <= 3000) return "near";
      if (distM <= 12000) return "mid";
      return "far";
    }

    function usePosition(lat, lng, isDemo){
      if (isDemo){ log("gps_denied", { reason: "demo_fallback_blocked" }, true); return; }
      state.pos = { lat: lat, lng: lng };
      state.isDemo = false;
      setStatus();
      window.FieldLog.geo({ lat: lat, lng: lng, source: sim.on ? "sim" : "gps" });
      if (state.trailOn){
        state.trail.push({ lat: lat, lng: lng, ts: new Date().toISOString() });
        if (state.trail.length > 2000) state.trail.shift();
        bus.emit("trail:point", { lat: lat, lng: lng, ts: state.trail[state.trail.length-1].ts });
      }
      bus.emit("pos:update", { lat: lat, lng: lng, src: sim.on ? "sim" : "gps" });
      // spot:near（tier変化時のみ）
      var spots = Navi.config.spots;
      if (spots.length){
        var best = null;
        for (var i = 0; i < spots.length; i++){
          var d = Navi.geo.haversineKm(lat, lng, spots[i].lat, spots[i].lng);
          if (!best || d < best.d) best = { i: i, d: d };
        }
        var distM = Math.round(best.d * 1000);
        var tier = tierOf(distM);
        if (tier !== lastTier){
          lastTier = tier;
          bus.emit("spot:near", { spot: spots[best.i], distM: distM, tier: tier });
        }
      }
    }
    this.usePosition = usePosition;

    function setStatus(msgHtml){
      var el = document.getElementById("statusText");
      if (el) el.innerHTML = msgHtml || ("<strong>" + (sim.on ? "疑似シミュレーション中（実GPSではない）" : "GPS追従中") + "</strong>");
    }
    this.setStatus = setStatus;

    function requestLocation(){
      if (sim.on) simStop();
      var btn = document.getElementById("gpsBtn");
      btn.disabled = true; btn.textContent = "取得中…";
      function done(){ btn.disabled = false; btn.textContent = "現在地を再取得"; }
      if (!("geolocation" in navigator)){
        log("gps_unavailable", {}, true);
        document.getElementById("statusText").innerHTML = "<strong>この端末では位置情報が使えません</strong>";
        done(); return;
      }
      navigator.geolocation.getCurrentPosition(
        function(p){ if(sim.on){ done(); return; } usePosition(p.coords.latitude, p.coords.longitude, false); done(); },
        function(err){
          log("gps_error", { code: err.code, message: err.message }, true);
          document.getElementById("statusText").innerHTML = "<strong>GPSエラー — 屋外で位置情報を許可してください</strong>";
          done();
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
      );
    }
    this.requestLocation = requestLocation;

    /* 疑似TrailMeシミュレーション（テスト用・実GPSではない） */
    function simBuildTrail(to){
      var start = { lat: to.lat - 0.0095, lng: to.lng - 0.0105 };
      var pts = [], steps = 80;
      for (var i = 0; i <= steps; i++){
        var t = i / steps;
        var curve = Math.sin(t * Math.PI) * 0.0008;
        pts.push({ lat: start.lat + (to.lat - start.lat) * t + curve, lng: start.lng + (to.lng - start.lng) * t - curve * 0.5 });
      }
      return pts;
    }
    function simStep(){
      if (!sim.on) return;
      if (sim.idx >= sim.pts.length){ simStop(); log("sim_end", {}, true); return; }
      var p = sim.pts[sim.idx++];
      usePositionSim(p.lat, p.lng);
      sim.timer = setTimeout(simStep, Math.max(200, 1200 / sim.speedMps * 0.08));
    }
    function usePositionSim(lat, lng){
      state.pos = { lat: lat, lng: lng };
      state.isDemo = true;
      setStatus();
      window.FieldLog.geo({ lat: lat, lng: lng, source: "sim_trailme" });
      bus.emit("pos:update", { lat: lat, lng: lng, src: "sim" });
    }
    function simStart(){
      if (sim.on) { simStop(); return; }
      var spots = Navi.config.spots;
      var target = state.selected >= 0 ? spots[state.selected] : spots[0];
      if (!target) return;
      sim.pts = simBuildTrail(target);
      sim.idx = 0; sim.on = true;
      if (state.watchId != null && ("geolocation" in navigator)){ navigator.geolocation.clearWatch(state.watchId); state.watchId = null; }
      var btn = document.getElementById("simBtn");
      if (btn){ btn.classList.add("on"); btn.textContent = "🧪 疑似trail停止"; }
      setStatus("<strong style=\"color:#fbbf24\">疑似シミュレーション中（実GPSではない）</strong> — TrailMe風に移動を再現");
      log("sim_start", { target: target.song, points: sim.pts.length }, true);
      simStep();
    }
    function simStop(){
      sim.on = false;
      if (sim.timer){ clearTimeout(sim.timer); sim.timer = null; }
      var btn = document.getElementById("simBtn");
      if (btn){ btn.classList.remove("on"); btn.textContent = "🧪 疑似trail"; }
      log("sim_stop", {}, true);
    }
    this.simStart = simStart; this.simStop = simStop;

    function startWatch(){
      if (!("geolocation" in navigator)) return;
      state.watchId = navigator.geolocation.watchPosition(
        function(p){
          if (sim.on) return; // sim active: ignore real GPS updates
          usePosition(p.coords.latitude, p.coords.longitude, false);
          if (p.coords.speed != null) state.pos.speed = p.coords.speed;
        },
        function(err){ log("watch_error", { code: err.code, message: err.message }, true); },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 }
      );
    }
    this.startWatch = startWatch;

    // UI配線
    var gpsBtn = document.getElementById("gpsBtn");
    if (gpsBtn) gpsBtn.addEventListener("click", requestLocation);
    var simBtn = document.getElementById("simBtn");
    if (simBtn) simBtn.addEventListener("click", function(){ if (sim.on) simStop(); else simStart(); });

    this._destroy = function(){
      simStop();
      if (state.watchId != null && ("geolocation" in navigator)){ navigator.geolocation.clearWatch(state.watchId); state.watchId = null; }
    };
  },
  init: function(ctx){
    document.getElementById("statusText").innerHTML = "<strong>現在地を取得中…（実GPS専用）</strong>";
    this.requestLocation();
    this.startWatch();
    var q = new URLSearchParams(location.search).get("sim");
    if (q === "1") setTimeout(this.simStart.bind(this), 800); // auto sim for reproducibility testing
  },
  destroy: function(){ if (this._destroy) this._destroy(); }
};
Navi.use(GeoPlugin);
