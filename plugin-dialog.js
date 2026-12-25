/* plugin-dialog.js — 対話ナビ（土地別妖怪・TTS）（SPEC §5）
   換骨奪胎ポイント: 音声エンジン差し替え可（speak だけ差し替える）。
   規約（SPEC §6）: setInterval 1本（setTimeout連鎖・2-4秒間隔）。イベント駆動。 */
"use strict";

var DialogPlugin = {
  name: "dialog",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus;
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
    function yokaiFor(pref){ return YOKAI[pref] || YOKAI["_default"]; }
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
    function dialogTick(){
      if (!state.dialogOn || !state.pos) return;
      Navi.plugins.get("radar").computeAll();
      var c = state.computed[0];
      if (!c){ state.dialogTimer = setTimeout(dialogTick, 1000); return; }
      var distM = c.dist * 1000;
      var y = yokaiFor(c.pref);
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
