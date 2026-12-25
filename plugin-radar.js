/* plugin-radar.js — レーダー描画・blip・一覧（SPEC §5）
   換骨奪胎ポイント: レンダラ差し替え（Canvas/SVG/WebGL）可。
   規約（SPEC §6）: ポーリング描画禁止。pos:update / spot:select のイベント駆動のみ。 */
"use strict";

var RadarPlugin = {
  name: "radar",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus;
    var DIRS16 = ["北","北北東","北東","東北東","東","東南東","南東","南南東","南","南南西","南西","西南西","西","西北西","北西","北北西"];

    function dirName(deg){ return DIRS16[Math.round(deg / 22.5) % 16]; }

    function computeAll(){
      var spots = Navi.config.spots;
      state.computed = spots.map(function(s, i){
        var d = Navi.geo.haversineKm(state.pos.lat, state.pos.lng, s.lat, s.lng);
        var b = Navi.geo.bearingDeg(state.pos.lat, state.pos.lng, s.lat, s.lng);
        return { idx:i, song:s.song, place:s.place, muni:s.muni, pref:s.pref, lat:s.lat, lng:s.lng, acc:s.acc, cat:s.cat, dist:d, bearing:b };
      });
      state.computed.sort(function(a, b){ return a.dist - b.dist; });
    }
    this.computeAll = computeAll;

    function render(){
      if (!state.pos) return;
      computeAll();
      var radar = document.getElementById("radar");
      var blips = document.getElementById("blips");
      blips.innerHTML = "";
      var W = radar.clientWidth || 320;
      var inCount = 0;

      // 近傍3件にフォーカス（#52）: 3件以外は dim
      state.computed.forEach(function(c, rank){
        if (c.dist > state.rangeKm) return;
        inCount++;
        var frac = Math.min(c.dist / state.rangeKm, 1);
        var rPx = frac * (W / 2 - 6);
        var rad = c.bearing * Math.PI / 180;
        var x = W / 2 + Math.sin(rad) * rPx;
        var y = W / 2 - Math.cos(rad) * rPx;
        var focus = rank < 3;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "blip" + (state.selected === c.idx ? " selected" : "") + (focus ? "" : " dim");
        if (!focus){ btn.style.opacity = "0.35"; btn.style.transform = "scale(0.7)"; }
        btn.style.left = x + "px";
        btn.style.top = y + "px";
        btn.style.animationDelay = ((c.idx % 7) * 0.35) + "s";
        btn.setAttribute("aria-label", c.song + "、" + Navi.geo.fmtDist(c.dist) + "、" + dirName(c.bearing));
        btn.addEventListener("click", function(){ selectSpot(c.idx, false); });
        blips.appendChild(btn);
      });

      document.getElementById("inCount").textContent = inCount;
      document.getElementById("totalCount").textContent = Navi.config.spots.length;
      document.getElementById("rangeLabel").textContent =
        state.rangeKm === 32 ? "8 km（8里）" : state.rangeKm === 9999 ? "全国" : state.rangeKm + " km";

      var list = document.getElementById("spotList");
      list.innerHTML = "";
      state.computed.forEach(function(c, rank){
        var inRange = c.dist <= state.rangeKm;
        var focus = rank < 3;
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "spot-btn" + (inRange ? "" : " out") + (state.selected === c.idx ? " selected" : "");
        if (!focus && inRange) btn.style.opacity = "0.55";
        btn.innerHTML =
          '<span class="spot-main">' + ctx.esc(c.song) + '</span>' +
          '<span class="spot-sub">' + ctx.esc(c.place) + '・' + Navi.geo.fmtDist(c.dist) + '・' + dirName(c.bearing) + '</span>';
        btn.addEventListener("click", function(){ selectSpot(c.idx, true); });
        li.appendChild(btn);
        list.appendChild(li);
      });
      document.getElementById("listCount").textContent =
        "表示 " + Math.min(state.computed.length, 12) + " / 全 " + state.computed.length;
      renderDetail();
    }
    this.render = render;

    function renderDetail(){
      var box = document.getElementById("detail");
      if (state.selected < 0){ box.className = "detail empty"; box.textContent = "レーダー上の光点か、下の一覧のスポットをタップすると、曲名・場所・距離・方角がここに表示されます。"; return; }
      var c = null;
      for (var i = 0; i < state.computed.length; i++){
        if (state.computed[i].idx === state.selected){ c = state.computed[i]; break; }
      }
      if (!c) return;
      box.className = "detail";
      box.innerHTML =
        '<p class="song"><span class="tag">' + ctx.esc(c.cat) + '</span>' +
        '<span class="tag ' + (c.acc === "area" ? "acc-area" : "") + '">' +
          (c.acc === "area" ? "座標：概略" : "座標：特定済") + '</span>' + ctx.esc(c.song) + '</p>' +
        '<p class="place">' + ctx.esc(c.place) + ' ― ' + ctx.esc(c.muni) + '（' + ctx.esc(c.pref) + '）</p>' +
        '<div class="detail-grid">' +
          '<div class="cell"><div class="k">距離</div><div class="v"><span class="mono">' + Navi.geo.fmtDist(c.dist) + '</span></div></div>' +
          '<div class="cell"><div class="k">方角</div><div class="v">' + dirName(c.bearing) + ' <span class="mono">' + Math.round(c.bearing) + '°</span></div></div>' +
          '<div class="cell"><div class="k">緯度</div><div class="v mono">' + c.lat.toFixed(4) + '</div></div>' +
          '<div class="cell"><div class="k">経度</div><div class="v mono">' + c.lng.toFixed(4) + '</div></div>' +
        '</div>';
    }
    this.renderDetail = renderDetail;

    function selectSpot(idx, scroll){
      state.selected = idx;
      render();
      if (scroll){
        var box = document.getElementById("detail");
        if (box) box.scrollIntoView({ behavior:"smooth", block:"nearest" });
      }
      bus.emit("spot:select", { idx: idx, spot: Navi.config.spots[idx] });
    }
    this.selectSpot = selectSpot;

    // レンジ切替
    document.querySelectorAll("#rangeSeg button").forEach(function(b){
      b.addEventListener("click", function(){
        document.querySelectorAll("#rangeSeg button").forEach(function(x){ x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        state.rangeKm = parseFloat(b.getAttribute("data-range"));
        render();
      });
    });
    // 一覧クリック（event delegation）
    var listEl = document.getElementById("spotList");
    if (listEl) listEl.addEventListener("click", function(e){
      var btn = e.target.closest(".spot-btn"); if (!btn) return;
      var li = btn.closest("li");
      var idx = Array.prototype.indexOf.call(listEl.children, li);
      if (idx >= 0) selectSpot(idx, true);
    });

    bus.on("pos:update", render);
  }
};
Navi.use(RadarPlugin);
