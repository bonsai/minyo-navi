/* plugin-notes.js — Worker /notes 接続（SPEC §4・§5 新設）
   換骨奪胎ポイント: 接続しない構成（オフライン版）もこのプラグインを外すだけで成立。
   契約: APIベースは Navi.config.apiBase / トークンはURLハッシュ #t=（localStorageに残さない）
   認証: Bearer UPLOAD_TOKEN（#70-73 対応済み Worker に対して）
   GPS座標は送らない（spotId に紐づける・#73） */
"use strict";

var NotesPlugin = {
  name: "notes",
  install: function(ctx){
    var state = ctx.state, bus = ctx.bus;
    var apiBase = Navi.config.apiBase;

    // トークン: #t= から1回だけ取得し、履歴から除去（localStorageに残さない）
    function readToken(){
      if (Navi.config.token) return Navi.config.token;
      var m = location.hash.match(/[#&]t=([^&]+)/);
      if (m){
        Navi.config.token = decodeURIComponent(m[1]);
        history.replaceState(null, "", location.pathname + location.search);
      }
      return Navi.config.token;
    }

    function authHeaders(extra){
      var t = readToken();
      var h = Object.assign({ "Content-Type": "application/json" }, extra || {});
      if (t) h["Authorization"] = "Bearer " + t;
      return h;
    }

    // 一覧取得（spotId 未指定は全体・最大200件）
    async function loadNotes(spotId){
      var url = apiBase + "/notes?limit=50" + (spotId ? "&spotId=" + encodeURIComponent(spotId) : "");
      try {
        var res = await fetch(url, { headers: authHeaders() });
        if (res.status === 403){ renderNoteStatus("記録を見るには認証付きの専用リンクが必要です"); return []; }
        if (!res.ok) throw new Error("HTTP " + res.status);
        var j = await res.json();
        bus.emit("notes:changed", { spotId: spotId || "*", count: (j.notes || []).length });
        return j.notes || [];
      } catch(e){
        renderNoteStatus("note一覧の取得に失敗しました（オフラインでも他の機能は使えます）");
        return [];
      }
    }
    this.loadNotes = loadNotes;

    // 投稿（GPS座標は送らない）
    async function postNote(spotId, text, name){
      if (!spotId || !text || !text.trim()) return { ok: false, error: "spotId and text required" };
      try {
        var res = await fetch(apiBase + "/notes", {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ spotId: String(spotId).slice(0, 80), text: String(text).slice(0, 500), name: String(name || "匿名").slice(0, 40) })
        });
        if (res.status === 403) return { ok: false, error: "認証が必要です（専用リンクから開いてください）" };
        if (!res.ok) return { ok: false, error: "HTTP " + res.status };
        var j = await res.json();
        bus.emit("notes:changed", { spotId: spotId, count: null, posted: true });
        window.FieldLog.log("note_posted", { spotId: spotId }, true);
        return { ok: true, note: j.note };
      } catch(e){
        return { ok: false, error: "送信に失敗しました" };
      }
    }
    this.postNote = postNote;

    function renderNoteStatus(msg){
      var box = document.getElementById("notesBox");
      if (box) box.innerHTML = '<p class="muted" style="font-size:12px">' + Navi.esc(msg) + '</p>';
    }

    // 選択スポットのnote一覧を描画（innerHTMLは esc で全エスケープ・#71踏襲）
    async function renderNotesFor(spot){
      var box = document.getElementById("notesBox");
      if (!box || !spot) return;
      box.innerHTML = '<p class="muted" style="font-size:12px">読み込み中…</p>';
      var notes = await loadNotes(spot.song);   // spotId = song（現行Workerの契約）
      if (!notes.length){ box.innerHTML = '<p class="muted" style="font-size:12px">まだnoteはありません</p>'; return; }
      box.innerHTML = notes.map(function(n){
        return '<div class="noteItem"><b>' + Navi.esc(n.name) + '</b> ＠' + Navi.esc(n.spotId) +
          ' <span class="muted">' + new Date(n.ts).toLocaleString("ja-JP") + '</span><br>' + Navi.esc(n.text) + '</div>';
      }).join("");
    }
    this.renderNotesFor = renderNotesFor;

    bus.on("spot:select", function(p){ renderNotesFor(p.spot); });

    // note投稿フォーム（HTML側に notesBox/notesText/notesName/notesPost がある場合のみ有効）
    var postBtn = document.getElementById("notesPost");
    if (postBtn) postBtn.addEventListener("click", async function(){
      var spot = state.selected >= 0 ? Navi.config.spots[state.selected] : null;
      if (!spot){ alert("先にスポットを選択してください"); return; }
      var text = document.getElementById("notesText").value;
      var name = document.getElementById("notesName").value;
      var r = await postNote(spot.song, text, name);
      if (r.ok){ document.getElementById("notesText").value = ""; renderNotesFor(spot); }
      else alert(r.error);
    });
  }
};
Navi.use(NotesPlugin);
