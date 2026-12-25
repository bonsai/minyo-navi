/* plugin-dialog.js — 対話ナビ（土地別妖怪・TTS）（SPEC §5）
   換骨奪胎ポイント: 音声エンジン差し替え可（speak だけ差し替える）。
   規約（SPEC §6）: setInterval 1本（setTimeout連鎖・2-4秒間隔）。イベント駆動。 */
"use strict";

var DialogPlugin = {
  name: "dialog",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus;
    /* セリフ正本: ミンヨウクエスト7曲企画 §3（minyou-projects/docs/udc2026/minyou-quest-7songs-20261225.md）
       クエスト7曲は曲別セリフ・それ以外は土地別（民謡・民踊両対応） */
    var QUEST_LINES = {
      "大窪の地搗唄": { face: "🔨", name: "地搗きの精", lines: {
        far:  "西のほうから、木槌の音が聞こえる。",
        mid:  "ドン、ドンと。地面を固める唄じゃ。",
        near: "槌のリズムに、足も勝手に揃う。",
        in:   "ここが大窪。地を搗く唄は、土に残る。"
      }},
      "河内音頭": { face: "🥁", name: "河内の太鼓持ち", lines: {
        far:  "河内の平野に、太鼓が遠雷のように鳴る。",
        mid:  "盆の輪が回りだす。唄は止まらん。",
        near: "取っての声が、頭から離れん。",
        in:   "これが河内音頭。夜明けまで踊れるぞ。"
      }},
      "おてもやん": { face: "👟", name: "城下の御殿女中", lines: {
        far:  "熊本の城下から、賑やかな太鼓が聞こえる。",
        mid:  "おてもやん、おてもやん。誰のことじゃろうな。",
        near: "輪の中に、笑い声が混ざってくる。",
        in:   "到着じゃ。この唄は、熊本で生きた。"
      }},
      "安来節": { face: "🎣", name: "どじょうすくい師", lines: {
        far:  "安来の街に、三味線の音がすっと流れる。",
        mid:  "どじょすか、どじょすか。あの手の動き。",
        near: "蛍の光みたいに、唄が細く伸びる。",
        in:   "ここが安来。唄は今も生きとる。"
      }},
      "ちゃっきり節": { face: "🍚", name: "白秋の詩人", lines: {
        far:  "鉄道の開通祝いの唄が、遠くで聞こえる。",
        mid:  "ちゃっきり、ちゃっきり。茶漬けの唄？",
        near: "白秋の詞が、軽く口をついて出る。",
        in:   "これがちゃっきり節。昭和のはじめの速度じゃ。"
      }},
      "佐渡おけさ": { face: "⛴", name: "島の船頭", lines: {
        far:  "海を渡った先に、ハンヤ節の気配。",
        mid:  "おけさのリズムは、船に乗ってきた。",
        near: "鼓と三味線が、崖っぷちで響く。",
        in:   "ここが佐渡。おけさは島を巡る。"
      }},
      "江州音頭": { face: "🌊", name: "琵琶湖の音頭取り", lines: {
        far:  "琵琶湖のほとりから、音頭の声がする。",
        mid:  "これが元じゃ。河内も安来も、ここから。",
        near: "近江の夜に、節回しが長く伸びる。",
        in:   "ここが江州音頭のふるさと。源流に立った。"
      }}
    };
    var YOKAI = {
      "和歌山県": { face: "🦝", name: "バケ狸", lines: {
        far:  "まだ遠い。レーダーの向こうに、かすかな唄声がする。",
        mid:  "近づいてきた。鼓の音が聞こえる。",
        near: "もうすぐだ。踊りの輪が見えてきた。",
        in:   "到着だ。この唄は、ここで生まれた。"
      }},
      "奈良県": { face: "🦌", name: "神鹿", lines: {
        far:  "鹿がseen。遠き昔の唄の気配じゃ。",
        mid:  "春日の森の気配が近い。唄が漂うで。",
        near: "その先には、神の宴の唄が待っておる。",
        in:   "着いたのう。この唄は、神に捧げられたものじゃ。"
      }},
      "大阪府": { face: "🎭", name: "住吉の面", lines: {
        far:  ",portの街の唄が聞こえてこなさか？",
        mid:  "船唄の韻が漂おる。近的やな。",
        near: "あと稍急や。踊りの音がしてるで。",
        in:   "ついたな。この唄は、港の記憶や。"
      }},
      "_default": { face: "🦝", name: "バケ狸", lines: {
        far:  "まだ遠い。唄の気配だけする。",
        mid:  "近づいてきた。鼓の音がする。",
        near: "もうすぐだ。踊りの輪が見えてくる。",
        in:   "到着だ。この唄は、ここで生まれた。"
      }}
    };
    function yokaiFor(pref, song){
      if (song && QUEST_LINES[song]) return QUEST_LINES[song];
      return YOKAI[pref] || YOKAI["_default"];
    }
    function tierOf(distM){
      if (distM <= 500) return "in";
      if (distM <= 3000) return "near";
      if (distM <= 12000) return "mid";
      return "far";
    }

    function speak(text){
      if (!state.ttsOn || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text.replace(/[「」]/g, ""));
        u.lang = "ja-JP"; u.rate = 0.95; u.pitch = 1.0;
        var voices = window.speechSynthesis.getVoices();
        var ja = voices.find(function(v){ return v.lang && v.lang.toLowerCase().indexOf("ja") === 0; });
        if (ja) u.voice = ja;
        window.speechSynthesis.speak(u);
      } catch(e){}
    }
    this.speak = speak;

    var self = this;
    function nearestSpot(){
      // radarプラグインに依存しない（換骨奪胎: radarを外しても対話ナビは動く）
      var spots = Navi.config.spots, best = null;
      for (var i = 0; i < spots.length; i++){
        var d = Navi.geo.haversineKm(state.pos.lat, state.pos.lng, spots[i].lat, spots[i].lng);
        if (!best || d < best.d) best = { d: d, s: spots[i] };
      }
      return best ? { song: best.s.song, place: best.s.place, pref: best.s.pref, dist: best.d } : null;
    }
    function dialogTick(){
      if (!state.dialogOn || !state.pos) return;
      var c = nearestSpot();
      if (!c){ state.dialogTimer = setTimeout(dialogTick, 1000); return; }
      var distM = c.dist * 1000;
      var y = yokaiFor(c.pref, c.song);
      var tier = tierOf(distM);
      var line = y.lines[tier] || y.lines.far;

      document.getElementById("dnFace").textContent = y.face;
      document.getElementById("dnLine").textContent = line;
      document.getElementById("dnSub").textContent = y.name + " — " + c.song + "（" + c.place + "）";
      document.getElementById("dnDist").textContent = Navi.geo.fmtDist(c.dist);

      if (tier !== state.dialogTier){
        state.dialogTier = tier;
        speak(line);
        bus.emit("dialog:say", { text: line, tier: tier, spot: c.song, distM: Math.round(distM) });
        window.FieldLog.log("dialog", { tier: tier, spot: c.song, dist_m: Math.round(distM), line: line }, true);
      }
      state.dialogTimer = setTimeout(dialogTick, distM <= 500 ? 2000 : 4000);
    }

    function dialogStart(){
      if (!state.pos){ window.FieldLog.log("dialog_denied", { reason: "no_gps" }, true); alert("GPS未取得です。屋外で現在地を取得してから試してください。"); return; }
      state.dialogOn = true; state.dialogTier = null;
      document.getElementById("dialogNav").classList.add("on");
      window.FieldLog.log("dialog_start", {}, true);
      dialogTick();
    }
    this.dialogStart = dialogStart;

    function dialogStop(){
      state.dialogOn = false;
      if (state.dialogTimer){ clearTimeout(state.dialogTimer); state.dialogTimer = null; }
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      document.getElementById("dialogNav").classList.remove("on");
      window.FieldLog.log("dialog_stop", {}, true);
    }
    this.dialogStop = dialogStop;

    document.getElementById("dialogBtn").addEventListener("click", function(){
      if (state.dialogOn) dialogStop(); else dialogStart();
    });
    document.getElementById("dnStop").addEventListener("click", dialogStop);

    this._destroy = function(){ dialogStop(); };
  },
  destroy: function(){ if (this._destroy) this._destroy(); }
};
Navi.use(DialogPlugin);
