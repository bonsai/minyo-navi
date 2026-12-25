/* navi-data.js — SPOTS データ契約（SPEC §4）
   最小契約: { song, place, muni, pref, lat, lng, acc:'area'|'geocoded', cat }
   正本: bonsai/kaidou-minyou data/<県>.json（スポット・座標の修正は正本側でのみ行う・2026-12-25 統合）。
   quest:1 = ミンヨウクエスト7曲（企画正本: minyou-projects/docs/udc2026/minyou-quest-7songs-20261225.md）。
   クエスト7曲のうち正本に未収録の5曲（おてもやん・安来節・ちゃっきり節・佐渡おけさ・江州音頭）は
   minyo-navi 側のスナップショット（出典: monument-spots-10.md・各県調査）。正本収録後に差し替え。 */
Navi.config.spots = [
  {id:"mie-iseondo", song:"伊勢音頭", place:"古市・川崎", muni:"伊勢市", pref:"三重県", lat:34.487, lng:136.709, acc:"area", cat:"民謡", reading:"いせおんど", kaidou:"参宮街道（東海道〜伊勢）", radius:500, note:"実在確認済み（コトバンク『日本大百科全書』ほか、キングレコード『日本の民謡 東海・北陸編』収録）。"},
  {id:"mie-okibiki", song:"お木曳木遣", place:"中島町・古市", muni:"伊勢市", pref:"三重県", lat:34.49, lng:136.715, acc:"area", cat:"神事歌", reading:"おきびききやり", kaidou:"参宮街道（東海道〜伊勢）", radius:500, note:"実在確認済み（Wikipedia「松前木遣」に伊勢神宮のお木曳木遣の歌詞・伝承が詳述）。"},
  {id:"mie-okage", song:"お蔭踊り", place:"宇治・おはらい町", muni:"伊勢市", pref:"三重県", lat:34.455, lng:136.728, acc:"area", cat:"盆踊り", reading:"おかげおどり", kaidou:"参宮街道（東海道〜伊勢）", radius:500, note:"実在確認済み（KAKEN研究課題「江戸時代後期の砂持・流行踊りと庶民意識に関する研究」、尼崎市立図書館だより『尼崎市史』引用）。発生は参りの沿道各地に広がった現象で、ここでは目的地・伊勢に置く。"},
  {id:"mie-owase", song:"尾鷲節", place:"尾鷲市街", muni:"尾鷲市", pref:"三重県", lat:34.07, lng:136.191, acc:"area", cat:"民謡", reading:"おわせぶし", kaidou:"熊野古道・伊勢路と志摩", radius:500, note:"実在確認済み（キングレコード『日本の民謡 東海・北陸編』収録、郷土芸能情報に尾鷲節保存会・歌碑の記載）。"},
  {id:"mie-kuwana", song:"桑名の殿様", place:"桑名宿", muni:"桑名市", pref:"三重県", lat:35.062, lng:136.684, acc:"area", cat:"民謡", reading:"くわなのとのさま", kaidou:"参宮街道（東海道〜伊勢）", radius:500, note:"実在確認済み（Wikipedia「民謡」三重県リスト、日本コロムビア『日本の民謡 名撰集』収録、Wikipedia「松前木遣」に桑名の殿さんの由来）。"},
  {id:"mie-kanko", song:"かんこ踊り（羯鼓踊）", place:"池山（野登寺）", muni:"亀山市", pref:"三重県", lat:34.88, lng:136.4, acc:"area", cat:"祭り・芸能", reading:"かんこおどり", kaidou:"参宮街道（東海道〜伊勢）", radius:500, note:"実在確認済み（三重県の郷土芸能情報：池山の羯鼓踊、保存会・文化財指定の記載）。座標は亀山市北西部の概略。"},
  {id:"mie-anori", song:"安乗の人形芝居", place:"安乗", muni:"志摩市", pref:"三重県", lat:34.357, lng:136.905, acc:"area", cat:"芝居・芸能", reading:"あのりのにんぎょうしばい", kaidou:"熊野古道・伊勢路と志摩", radius:500, note:"実在確認済み（三重県の郷土芸能情報に「安乗の人形芝居」として掲載）。"},
  {id:"nara-otaue", song:"御田植歌", place:"春日大社", muni:"奈良市", pref:"奈良県", lat:34.6813, lng:135.8485, acc:"area", cat:"神事歌", reading:"おたうえうた", kaidou:"奈良街道（上街道）", radius:300, note:"春日神社の御田植祭に歌われる田植歌。『日本民謡大観』収録。"},
  {id:"nara-asafu", song:"麻布晒し唄", place:"柳生", muni:"奈良市柳生町", pref:"奈良県", lat:34.7319, lng:135.9028, acc:"area", cat:"労働歌", reading:"あさふさらしうた", kaidou:"柳生街道", radius:400, note:"柳生村の唄として『民謡大観』の奈良リストに収録。麻布を晒す作業の歌。"},
  {id:"nara-okage", song:"お蔭踊", place:"柳生", muni:"奈良市柳生町", pref:"奈良県", lat:34.7319, lng:135.9028, acc:"area", cat:"踊り", reading:"おかげおどり", kaidou:"柳生街道", radius:400, note:"柳生村の唄として『民謡大観』の奈良リストに収録。"},
  {id:"nara-miwa-somen", song:"三輪素麺掛け唄", place:"三輪", muni:"桜井市", pref:"奈良県", lat:34.5258, lng:135.848, acc:"geocoded", cat:"労働歌", reading:"みわそうめんかけうた", kaidou:"山の辺の道", radius:400, note:"三輪そうめん作りの作業唄。大神神社の門前町。"},
  {id:"nara-kingyo", song:"金魚音頭", place:"大和郡山", muni:"大和郡山市", pref:"奈良県", lat:34.6451, lng:135.7667, acc:"geocoded", cat:"盆踊り", reading:"きんぎょおんど", kaidou:"郡山城下", radius:400, note:"金魚の養殖で知られる大和郡山の盆踊り。金魚踊りとも。"},
  {id:"nara-yoshino-kobiki", song:"吉野木挽唄", place:"吉野", muni:"吉野郡吉野町", pref:"奈良県", lat:34.4221, lng:135.9374, acc:"geocoded", cat:"労働歌", reading:"よしのこびきうた", kaidou:"吉野路", radius:500, note:"吉野の林業・木挽きの労働歌。"},
  {id:"nara-yoshino-ikada", song:"吉野筏流し歌", place:"吉野川", muni:"吉野郡吉野町", pref:"奈良県", lat:34.4221, lng:135.9374, acc:"geocoded", cat:"労働歌", reading:"よしのいかだながしうた", kaidou:"吉野路", radius:500, note:"吉野川の筏流しの労働歌。木材を川で運んだ時代の歌。"},
  {id:"nara-chabatake", song:"茶摘み唄", place:"大和高原（都祁）", muni:"奈良市都祁", pref:"奈良県", lat:34.6056, lng:135.9547, acc:"area", cat:"労働歌", reading:"ちゃつみうた", kaidou:"伊勢街道", radius:500, note:"大和高原のお茶摘みの歌。"},
  {id:"osaka-kawachi", song:"河内音頭", place:"常光寺", muni:"八尾市", pref:"大阪府", lat:34.617, lng:135.6, acc:"area", cat:"盆踊り", quest:1, reading:"かわちおんど", kaidou:"河内の音頭系譜", radius:500, note:"実在確認済み（八尾市公式サイト、Wikipedia「河内音頭」）。江州音頭（滋賀・八日市発祥）の全盛期を経て大阪で独自に発展した音頭で、元節は交野節とされる。"},
  {id:"osaka-katano", song:"交野節", place:"交野市星田・私市", muni:"交野市", pref:"大阪府", lat:34.788, lng:135.676, acc:"area", cat:"盆踊り", reading:"かたのぶし", kaidou:"京街道・淀川", radius:500, note:"実在確認済み（枚方市公式の指定調書、2023年に記録作成等の措置を講ずべき無形の民俗文化財として選択。保護団体：交野ヶ原交野節・おどり保存会ほか）。"},
  {id:"osaka-sumiyoshi", song:"住吉踊り", place:"住吉大社", muni:"大阪市住吉区", pref:"大阪府", lat:34.612, lng:135.493, acc:"area", cat:"祭り・芸能", reading:"すみよしおどり", kaidou:"紀州街道・泉州", radius:500, note:"実在確認済み（『日本民謡大観』目次、昭和館デジタルアーカイブ）。"},
  {id:"osaka-horie", song:"大阪盆踊歌（堀江盆踊唄）", place:"堀江", muni:"大阪市西区", pref:"大阪府", lat:34.672, lng:135.487, acc:"area", cat:"盆踊り", reading:"おおさかぼんおどりうた", kaidou:"京街道・淀川", radius:500, note:"実在確認済み（『日本民謡大観』目次、昭和館デジタルアーカイブ）。"},
  {id:"osaka-sanjikkoku", song:"淀川三十石船唄", place:"枚方・淀川", muni:"枚方市", pref:"大阪府", lat:34.815, lng:135.651, acc:"area", cat:"舟歌", reading:"よどがわさんじっこくふねうた", kaidou:"京街道・淀川", radius:500, note:"実在確認済み（『日本民謡大観』目次、昭和館デジタルアーカイブ）。"},
  {id:"osaka-danjiri", song:"地車囃子（だんじり囃子）", place:"岸和田城下", muni:"岸和田市", pref:"大阪府", lat:34.46, lng:135.371, acc:"area", cat:"祭り", reading:"だんじりばやし", kaidou:"紀州街道・泉州", radius:500, note:"実在確認済み（Wikipedia「地車囃子」、岸和田だんじり祭は1703年起源と伝わる）。"},
  {id:"osaka-senbon", song:"千本搗餅搗唄", place:"水間寺", muni:"貝塚市", pref:"大阪府", lat:34.405, lng:135.385, acc:"area", cat:"労働歌", reading:"せんぼんつきもちつきうた", kaidou:"紀州街道・泉州", radius:500, note:"実在確認済み（『日本民謡大観』目次、昭和館デジタルアーカイブ）。"},
  {id:"tokushima-awaodori", song:"阿波踊り（よしこの節）", place:"徳島市中心部", muni:"徳島市", pref:"徳島県", lat:34.07, lng:134.555, acc:"area", cat:"盆踊り・祭り", reading:"あわおどり", kaidou:"阿波の玄関口・吉野川下流", radius:500, note:"実在確認済み（キングレコード『四国民謡のすべて』収録「阿波踊り（よしこの節）」、徳島県の代表民謡）。"},
  {id:"tokushima-sekizoro", song:"せきぞろ（節季候）", place:"徳島市", muni:"徳島市", pref:"徳島県", lat:34.066, lng:134.56, acc:"area", cat:"民謡", reading:"せきぞろ", kaidou:"阿波の玄関口・吉野川下流", radius:500, note:"実在確認済み（『四国民謡のすべて』収録、徳島の民謡紹介記事）。"},
  {id:"tokushima-mugiuchi", song:"徳島麦打唄", place:"吉野川流域", muni:"吉野川市", pref:"徳島県", lat:34.066, lng:134.358, acc:"area", cat:"労働歌", reading:"とくしまむぎうちうた", kaidou:"阿波の玄関口・吉野川下流", radius:500, note:"実在確認済み（『四国民謡のすべて』収録「徳島麦打唄」、NDLレファレンス記録に「徳島麦打ち唄（阿波麦打ち唄）」）。座標は流域の概略。"},
  {id:"tokushima-iya-konahiki", song:"祖谷の粉ひき唄", place:"祖谷渓", muni:"三好市", pref:"徳島県", lat:33.935, lng:133.835, acc:"area", cat:"労働歌", reading:"いやのこなひきうた", kaidou:"祖谷路", radius:500, note:"実在確認済み（『四国民謡のすべて』収録、国立国会図書館『決定盤 日本の民謡 中国四国編』にも収録）。"},
  {id:"tokushima-iya-jinku", song:"祖谷甚句", place:"祖谷渓", muni:"三好市", pref:"徳島県", lat:33.94, lng:133.84, acc:"area", cat:"民謡", reading:"いやじんく", kaidou:"祖谷路", radius:500, note:"実在確認済み（『四国民謡のすべて』収録、NDLレファレンス記録）。"},
  {id:"tokushima-naruto-tairyo", song:"鳴門大漁節", place:"鳴門の海", muni:"鳴門市", pref:"徳島県", lat:34.173, lng:134.609, acc:"area", cat:"民謡", reading:"なるとたいりょうぶし", kaidou:"阿波の玄関口・吉野川下流", radius:500, note:"実在確認済み（Wikipedia「民謡」徳島県リスト、鳴門市観光情報「タビイコ」の民謡一覧）。"},
  {id:"tokushima-naruto-umago", song:"鳴門馬子唄ばやし", place:"鳴門市", muni:"鳴門市", pref:"徳島県", lat:34.168, lng:134.615, acc:"area", cat:"民謡", reading:"なるとうまごうたばやし", kaidou:"阿波の玄関口・吉野川下流", radius:500, note:"実在確認済み（Wikipedia「民謡」徳島県リスト、鳴門市観光情報「タビイコ」の民謡一覧）。"},
  {id:"wakayama-kushimoto", song:"串本節", place:"串本町", muni:"東牟婁郡串本町", pref:"和歌山県", lat:33.4858, lng:135.7869, acc:"area", cat:"民謡", reading:"くしもとぶし", kaidou:"熊野古道", radius:500, note:"和歌山民謡の中心曲。Spotify「和歌山民謡 総覧」11曲の大半が串本節の異唱（民謡クルセイダーズ、美空ひばり、都はるみ ほか）。"},
  {id:"wakayama-katsuura", song:"勝浦節", place:"那智勝浦町", muni:"東牟婁郡那智勝浦町", pref:"和歌山県", lat:33.6259, lng:135.9411, acc:"area", cat:"民謡", reading:"かつうらぶし", kaidou:"熊野古道", radius:500, note:"aki tenten（高橋亜紀、トロントの民謡ユニット ten ten）の勝浦節動画が検証済み。勝浦節は aki tenten の動画がなければ見つからなかった曲。"},
  {id:"wakayama-mikan", song:"みかん摘み唄", place:"有田", muni:"有田市", pref:"和歌山県", lat:34.0831, lng:135.1276, acc:"area", cat:"労働歌", reading:"みかんつみうた", kaidou:"紀伊路", radius:500, note:"有田みかん摘み唄。県立アーカイブに歌詞ページあり（「沖の暗いのに白帆が見える／あれは紀の国みかん船」）。ユーザーが今まさに下津でみかんを摘んでいる唄。場所は唄の本拠・有田に置く。"},
  {id:"wakayama-nachi-dengaku", song:"那智の田楽", place:"熊野那智大社", muni:"東牟婁郡那智勝浦町", pref:"和歌山県", lat:33.6259, lng:135.9411, acc:"area", cat:"祭り・芸能", reading:"なちのでんがく", kaidou:"熊野古道", radius:500, note:"那智の田楽・那智の扇祭りに関わる場所。座標は町レベルの概略（大社ピンポイントは未取得）。出典：和歌山県文化財目録。"},
  {id:"wakayama-kouchi", song:"河内祭の御舟行事", place:"古座川", muni:"東牟婁郡古座川町", pref:"和歌山県", lat:33.5317, lng:135.8146, acc:"area", cat:"祭り", reading:"こうちまつりのおふねぎょうじ", kaidou:"熊野古道", radius:500, note:"河内祭の御舟行事が伝承される古座川流域。座標は町レベルの概略。出典：和歌山県文化財目録。"},
  {id:"wakayama-okubo-jitsuki", song:"大窪の地搗唄", place:"下津町大窪", muni:"海南市下津町大窪", adr:"和歌山県海南市下津町大窪（大窪集会場）", pref:"和歌山県", lat:34.112987, lng:135.207681, acc:"area", cat:"民謡", quest:1, reading:"おおくぼのじつきうた", kaidou:"紀伊路", radius:500, note:"実在確認済み（県文化情報アーカイブ専用ページ、県民謡連合会CD「紀州民謡」収録）。代表地点は大窪集会場（集会所/バス停、NAVITIME POI 00576296）。"},
  {id:"wakayama-kumanogawa-ikada", song:"熊野川筏節", place:"熊野川町", muni:"新宮市熊野川町", pref:"和歌山県", lat:33.83, lng:135.97, acc:"area", cat:"民謡", reading:"くまのがわいかだぶし", kaidou:"熊野古道", radius:500, note:"実在確認済み（県文化情報アーカイブ、県民謡連合会CD収録）。座標は町レベル概略・要検証。"},
  /* ミンヨウクエスト7曲（企画正本: minyou-projects/docs/udc2026/minyou-quest-7songs-20261225.md） */
  {song:"おてもやん", place:"熊本市周辺", muni:"熊本市", pref:"熊本県", lat:32.8, lng:130.7, acc:"area", cat:"祭り・芸能", quest:1},
  {song:"安来節", place:"安来市", muni:"安来市", pref:"島根県", lat:35.43, lng:133.25, acc:"area", cat:"民謡", quest:1},
  {song:"ちゃっきり節", place:"静岡市周辺", muni:"静岡市", pref:"静岡県", lat:34.977, lng:138.383, acc:"area", cat:"民謡", quest:1},
  {song:"佐渡おけさ", place:"相川周辺", muni:"佐渡市", pref:"新潟県", lat:38.04, lng:138.31, acc:"area", cat:"民謡", quest:1},
  {song:"江州音頭", place:"彦根市・東近江市周辺", muni:"彦根市", pref:"滋賀県", lat:35.27, lng:136.26, acc:"area", cat:"音頭", quest:1}
];

/* 街道ルート（正本: kaidou-minyou data/<県>.json routes・spot id 参照） */
Navi.config.routes = [
  {id:"mie:sangu-kaido", name:"参宮街道（東海道〜伊勢）", note:"桑名宿から東海道を亀山へ、参宮街道を伊勢へ。参りの道そのものが唄の道。桑名の殿様→かんこ踊り→お木曳木遣→伊勢音頭→お蔭踊り。", spots:["mie-kuwana", "mie-kanko", "mie-okibiki", "mie-iseondo", "mie-okage"]},
  {id:"mie:iseji", name:"熊野古道・伊勢路と志摩", note:"志摩の人形芝居から、熊野古道伊勢路を尾鷲へ。和歌山版の熊野古道ルートと尾鷲・熊野川でつながる。", spots:["mie-anori", "mie-owase"]},
  {id:"nara:yagyu-kaido", name:"柳生街道", note:"奈良の街から剣豪の里・柳生へ抜ける古道。", spots:["nara-otaue", "nara-asafu", "nara-okage"]},
  {id:"nara:yamanobe", name:"山の辺の道", note:"三輪山の麓をたどる日本最古の道。", spots:["nara-miwa-somen"]},
  {id:"nara:yoshino-ji", name:"吉野路", note:"吉野川と林業の道。", spots:["nara-yoshino-kobiki", "nara-yoshino-ikada"]},
  {id:"osaka:keikaido", name:"京街道・淀川", note:"大阪から淀川をさかのぼる京街道。堀江の盆踊歌、淀川を往く三十石船の唄、枚方宿の先の交野節へ。", spots:["osaka-horie", "osaka-sanjikkoku", "osaka-katano"]},
  {id:"osaka:kawachi-genealogy", name:"河内の音頭系譜", note:"交野節→歌亀節→河内音頭という系譜が文献で確認できる（Wikipedia「河内音頭」、村井市郎『河内の音頭いまむかし』）。交野節は osaka-katano と重複する系譜上の起点。", spots:["osaka-katano", "osaka-kawachi"]},
  {id:"osaka:kishu-kaido", name:"紀州街道・泉州", note:"大阪市南部の住吉から泉州へ南下する街道筋。住吉踊、岸和田のだんじり囃子、貝塚・水間寺の餅搗唄。", spots:["osaka-sumiyoshi", "osaka-danjiri", "osaka-senbon"]},
  {id:"tokushima:awa-gateway", name:"阿波の玄関口・吉野川下流", note:"鳴門から徳島市内へ。海峡の唄、踊りの本場、商人の唄、吉野川流域の麦の唄。", spots:["tokushima-naruto-umago", "tokushima-naruto-tairyo", "tokushima-awaodori", "tokushima-sekizoro", "tokushima-mugiuchi"]},
  {id:"tokushima:iya-ji", name:"祖谷路", note:"吉野川をさかのぼり剣山の懐へ。秘境・祖谷の宴席唄と粉ひきの唄。", spots:["tokushima-iya-jinku", "tokushima-iya-konahiki"]},
  {id:"wakayama:kumano-kodo", name:"熊野古道", note:"紀伊半島の南海岸をたどる古道。串本→古座川→勝浦→那智と、民謡と祭りの地が連なる。", spots:["wakayama-kushimoto", "wakayama-kouchi", "wakayama-katsuura", "wakayama-nachi-dengaku", "wakayama-kumanogawa-ikada"]},
  {id:"wakayama:kii-ji", name:"紀伊路", note:"和歌山市から有田・田辺・新宮へ至る海岸の街道。いまはみかん摘み唄1件だけの種。田辺・日高方面の民謡が見つかれば足す。", spots:["wakayama-mikan", "wakayama-okubo-jitsuki"]}
];