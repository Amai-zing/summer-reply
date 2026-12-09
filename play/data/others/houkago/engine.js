/* 自動で作ったファイルです。直接書きかえないでください。
   もとのファイル：engine/dictionary.js、engine/engine.js、engine/conversation.js、engine/semantic.js、characters/mizuki.js、characters/miyako.js、characters/reika.js、game/story.js、game/bridge.js、game/game.js、game/art.js
   直したあとは、恋愛ゲームフォルダで  node tools/build-tyrano.js  を実行する */
(function(){
/* ===== engine/dictionary.js ===== */
/* =========================================================
   共通の辞書：どのヒロインでも同じ言葉の一覧・判定に使う文字の並び
   ・言い換え（SYNONYMS）、有名な名前（FAMOUS_DATA）、良い言葉・悪い言葉（POS・NEGW・NG）、
     食べ物・趣味・スポーツの名前、答え方の判定に使う語尾 など
   ・ヒロインごとのセリフや好みは characters/ の中に書く
   ========================================================= */
const LV_NAMES = {1:'他人',2:'知り合い',3:'友達',4:'気になる人',5:'特別な人'};
const INPUTS_PER_LOOP = 3;
const LOOPS_PER_SESSION = 4;
/* 美月のセリフに出た1文字の言葉のうち、「相手の話に触れている」に数えるもの */
const ECHO_KANJI = ['傘','雨','夢','本','猫','犬','劇','歌','曲','炭','涙'];
/* 「相撲をやってる」「モルックにハマってる」の形から、答えの言葉を取り出す */
const ANSWER_STRIP = /^(実は|じつは|最近は|最近|今は|いまは|昔は|昔|ずっと|俺は|僕は|私は|自分は|わたしは|うちは|一応|いちおう|ちなみに|えっと|うーん|スポーツは|趣味は|部活は|好きなのは|休みの日は|休日は|週末は)+/;
const ANSWER_STOP_BASE = ['普通','ふつう','いろいろ','適当','そこそこ','まあまあ','あれ','それ','これ','何','なに','全部','色々','いろいろ','運動','スポーツ','何か','特に','あんまり','みんな','君','一緒','趣味','部活','好き','毎日','よく'];
/* ---------- ニッチな答え：「青森にあるやだらってラーメン屋さん」「x-comというストラテジーゲーム」 ---------- */
const PLACES = ['北海道','青森','岩手','宮城','秋田','山形','福島','茨城','栃木','群馬','埼玉','千葉','東京','神奈川','新潟','富山','石川','福井','山梨','長野','岐阜','静岡','愛知','三重','滋賀','京都','大阪','兵庫','奈良','和歌山','鳥取','島根','岡山','広島','山口','徳島','香川','愛媛','高知','福岡','佐賀','長崎','熊本','大分','宮崎','鹿児島','沖縄'];
const NICHE_CAT_HINT = /(屋|店|ゲーム|映画|アニメ|漫画|マンガ|本|小説|バンド|曲|歌|グループ|作品|シリーズ|作家|監督|料理|スポーツ|ラーメン|カフェ|ブランド|キャラ|ユニット|アイドル|番組|ドラマ)/;
const NICHE_STOP_BASE = ['それ','これ','あれ','何','なに','私','俺','僕','自分','みんな'];
const NICHE_LATIN_STOP = ['UFO','AI','SNS','DVD','CD','OK','NG','w','ww','www','ok','SF','RPG','FPS','J-POP','K-POP','PC','TV'];
/* 作品のタイトルのような答え：漢字・カタカナ・英数字が「の」でつながっただけの短い言葉（「進撃の巨人」「鬼滅の刃」「銀魂」） */
/* 名前（作品名・物の名前）として拾わない、ふつうの言葉（「楽しみにしてる」→「楽しみ？やったことないかも」にしない。2026-10-26） */
const NOT_NAME_WORDS = ['楽しみ','大丈夫','最高','最悪','了解','承知','微妙','平気','元気','無理','本当','本気','当然','正解','残念','安心','心配','感謝','応援','頑張','楽勝','余裕','完璧','確か','多分','全然','一応','結構','勿論','もちろん','オッケー','大好き','好き','嫌い','苦手','得意','普通','なるほど','ありがと','おめでと','お疲れ','おつかれ','ごめん','すごい','すげー','ヤバい','やばい','ウケる','了解です','いいね','いいよ','素敵','面白','楽しい','嬉しい','うれしい','悲しい','寂しい'];
const isNotName = w => !!w && NOT_NAME_WORDS.some(x => w === x || (w.startsWith(x) && w.length <= x.length + 2));
const TITLE_STOP_BASE = ['いろいろ','色々','適当','今日','明日','昨日','最近','今度','自分','部活','学校','授業','先生','友達','普通','特に','全部','色々','何','俺','僕','私','家','駅','雨','天気','猫','犬'];

/* ---------- イレギュラーな返事の種類（話題の辞書に当たらないときに見る） ---------- */
/* 聞き直し：美月が同じ話をもう一度する */
const INTENT_RELISTEN = /(^それって(なあに|なに|何|どういう意味)\?*$|^(なにそれ|何それ)\?*$|聞いてなかった|聞いてない|きいてなかった|もう一回|もう1回|もういっかい|もう一度|なんて言った|なんて\?|よくわからない|よく分からない|わからない|分からない|どういうこと|どういう意味|急にどうした|どうしたの|^え\?$|^は\?$)/;
/* 美月の意見を聞く／理由を聞く：美月が答えてから、話を戻す */
const INTENT_WHY = /^(どうして|なんで|なぜ|何で)/;
/* 相づち：話を聞いている返事。話は戻さずに受け止める */
const INTENT_BACKCHANNEL = /(うんうん|^うん|それな|わかりみ|なるへそ|まじか|困った|大変だね|大変だ|それは大変|へー|へえ|ほう|ほー|ふむ|うむ|それな|まじ|えっ|そうなんだ|そうなの|そうだったんだ|なるほど|たしかに|確かに|わかる|分かる|どうだろう|うーん|むずかし|難しい|そっか|そうか|そうだね|だよね|たしかに)/;
const OFFTALK_STOP_BASE = ['最高','最悪','大変','面白','元気','結構','絶対','普段','多分','改行','明日','昨日','今週','来週','今日','最近','本当','一緒','自分','全部','今度','普通','大丈夫'];
/* 呼びかけの前に付く言葉（呼びかけの名前は、キャラクターの名前から作る：engine.js の buildNameRules） */
const SP_ADDRESS_LEAD = '(ねえ|ねぇ|おーい|あの|あのさ)?[、,]?';
const SP_EN_WORDS = ['i','you','me','my','your','like','love','is','are','am','was','so','much','thank','thanks','hello','hi','yes','please','sorry','good','nice','very','we','he','she','they','lol','oh','wow'];
const SP_ROMAJI = ['suki','daisuki','arigatou','arigato','desu','dayo','kawaii','sugoi','konnichiwa','sayonara','gomen','oishii','watashi','boku','ore','nani','hai','iie','dane','kana'];
const NONCOMMIT = /^(まあ|まー|ま、|うーん)[、,]?.*(なんとかなる|どうにかなる)|そういうのもある|そういうこともある/;
const NONCOMMIT_WEAK = /知らんけど|しらんけど|どっちでもいい|なんでもいいんじゃ/;
const SPECIAL_LABEL = {bye:'別れのあいさつ', quit:'会話をやめる', meta:'ゲームの話', wrongName:'名前の間違い', proposal:'いきなりの告白', sarcasm:'皮肉', english:'英語・ローマ字', symbols:'記号・プログラム', kaoSmile:'顔文字', kaoSad:'顔文字', forgot:'ど忘れ', curtQ:'そっけない返事', whyQ:'なんで？', noncommit:'あいまいな相づち', greet:'あいさつ', thanks:'お礼', sorry:'謝る', wait:'待って', listen:'聞いてる？', laugh:'ネットの言葉で笑う', sorryRepair:'仲直りの謝罪', sorryPast:'前のことを謝る', bluff:'図星のいじり', request:'頼みごと', offer:'手伝いの申し出', walkHome:'一緒に帰る誘い'};
const ASK_CROSS_SUB = {food:'food', movieQ:'movie', music:'music', gameQ:'game', bookQ:'book', animeQ:'anime'};
const FAMOUS_DATA = {
  'movie/anime:映画':[
    /* ジブリ */ 'となりのトトロ|トトロ:ジブリ','千と千尋の神隠し|千と千尋:ジブリ','魔女の宅急便|魔女宅:ジブリ','天空の城ラピュタ|ラピュタ:ジブリ','風の谷のナウシカ|ナウシカ:ジブリ',
    'もののけ姫:ジブリ','ハウルの動く城|ハウル:ジブリ','崖の上のポニョ|ポニョ:ジブリ','紅の豚:ジブリ','耳をすませば:ジブリ','君たちはどう生きるか:ジブリ','借りぐらしのアリエッティ|アリエッティ:ジブリ',
    '風立ちぬ:ジブリ','猫の恩返し:ジブリ','火垂るの墓:ジブリ','かぐや姫の物語:ジブリ','おもひでぽろぽろ:ジブリ',
    /* ディズニー・ピクサー */ 'アナと雪の女王|アナ雪:ディズニー','トイ・ストーリー|トイストーリー:ディズニー','ズートピア:ディズニー','リトル・マーメイド|リトルマーメイド:ディズニー',
    'ライオン・キング|ライオンキング:ディズニー','アラジン:ディズニー','美女と野獣:ディズニー','モアナ:ディズニー','ファインディング・ニモ|ファインディングニモ:ディズニー','塔の上のラプンツェル|ラプンツェル:ディズニー',
    'モンスターズ・インク|モンスターズインク:ディズニー','カールじいさんの空飛ぶ家:ディズニー','ベイマックス:ディズニー',
    /* 新海誠・細田守など */ '君の名は。|君の名は:恋愛','天気の子:恋愛','すずめの戸締まり|すずめの戸締り:ファンタジー','秒速5センチメートル:恋愛','サマーウォーズ:SF','時をかける少女:恋愛','おおかみこどもの雨と雪:家族'],
  'movie:映画':[
    'タイタニック:恋愛','ローマの休日:恋愛','ラ・ラ・ランド|ララランド:恋愛','花束みたいな恋をした|花束みたいな恋:恋愛','君の膵臓をたべたい|キミスイ:恋愛','世界の中心で、愛をさけぶ|セカチュー:恋愛',
    'ショーシャンクの空に:感動','フォレスト・ガンプ|フォレストガンプ:感動','グレイテスト・ショーマン|グレイテストショーマン:ミュージカル','ボヘミアン・ラプソディ|ボヘミアンラプソディ:音楽',
    'ハリー・ポッター|ハリーポッター|ハリポタ:ファンタジー','ロード・オブ・ザ・リング|ロードオブザリング:ファンタジー',
    'スター・ウォーズ|スターウォーズ:SF','ジュラシック・パーク|ジュラシックパーク|ジュラシック・ワールド:SF','バック・トゥ・ザ・フューチャー|バックトゥザフューチャー:SF','マトリックス:SF','アバター:SF','インセプション:SF',
    'アベンジャーズ:ヒーロー','スパイダーマン:ヒーロー','アイアンマン:ヒーロー','バットマン:ヒーロー','トップガン:アクション','ミッション・インポッシブル|ミッションインポッシブル:アクション',
    'ワイルド・スピード|ワイルドスピード:アクション','ターミネーター:アクション','007:アクション','シン・ゴジラ|ゴジラ:特撮','ホーム・アローン|ホームアローン:コメディ','カメラを止めるな:コメディ','テルマエ・ロマエ:コメディ',
    '呪怨:ホラー','死霊館:ホラー','着信アリ:ホラー','踊る大捜査線:刑事もの'],
  'book/anime:漫画':[
    '鬼滅の刃|鬼滅:バトル','進撃の巨人|進撃:バトル','ONE PIECE|ワンピース:冒険','NARUTO|ナルト:バトル','ドラゴンボール:バトル','呪術廻戦:バトル','僕のヒーローアカデミア|ヒロアカ:ヒーロー',
    'SPY×FAMILY|スパイファミリー|スパファミ:コメディ','名探偵コナン|コナン:ミステリー','金田一少年の事件簿|金田一:ミステリー','ハイキュー:スポーツ','SLAM DUNK|スラムダンク:スポーツ','黒子のバスケ:スポーツ',
    'テニスの王子様|テニプリ:テニス','ブルーロック:スポーツ','鋼の錬金術師|ハガレン:ファンタジー','チェンソーマン:バトル','東京リベンジャーズ|東リベ:ヤンキーもの','推しの子:アイドルもの',
    '葬送のフリーレン|フリーレン:ファンタジー','薬屋のひとりごと:ミステリー','銀魂:コメディ','ちびまる子ちゃん:ほのぼの','クレヨンしんちゃん:コメディ','ドラえもん:ほのぼの','サザエさん:ほのぼの',
    'ちはやふる:青春','君に届け:恋愛','ハチミツとクローバー|ハチクロ:恋愛','花より男子:恋愛','夏目友人帳:ほのぼの','3月のライオン:将棋','宇宙兄弟:宇宙','ゲゲゲの鬼太郎:妖怪',
    'けいおん:日常系','ぼっち・ざ・ろっく|ぼっちざろっく|ぼざろ:バンド','セーラームーン:魔法少女','プリキュア:魔法少女','新世紀エヴァンゲリオン|エヴァンゲリオン|エヴァ:ロボット','機動戦士ガンダム:ロボット'],
  'book:本':[
    '吾輩は猫である:猫','人間失格:純文学','走れメロス:純文学','坊っちゃん:純文学','羅生門:純文学','銀河鉄道の夜:ファンタジー','星の王子さま:ファンタジー','ノルウェイの森:恋愛',
    '容疑者Xの献身:ミステリー','白夜行:ミステリー','そして誰もいなくなった:ミステリー','シャーロック・ホームズ|シャーロックホームズ:ミステリー',
    '東野圭吾:ミステリー:作家さん','湊かなえ:ミステリー:作家さん','宮部みゆき:ミステリー:作家さん','アガサ・クリスティ|アガサクリスティ:ミステリー:作家さん','村上春樹:小説:作家さん',
    '宮沢賢治:童話:作家さん','夏目漱石:純文学:作家さん','太宰治:純文学:作家さん','芥川龍之介:純文学:作家さん','伊坂幸太郎:小説:作家さん','住野よる:恋愛:作家さん'],
  'game/anime:ゲーム':['ポケモン|ポケットモンスター:RPG','星のカービィ|カービィ:アクション'],
  'game:ゲーム':[
    'スーパーマリオ|マリオ:アクション','マリオカート|マリカ:レース','大乱闘スマッシュブラザーズ|スマブラ:対戦','ゼルダの伝説|ゼルダ:アクション','あつまれどうぶつの森|あつ森|どうぶつの森|どう森:ほのぼの',
    'スプラトゥーン|スプラ:シューティング','マインクラフト|マイクラ:サンドボックス','モンスターハンター|モンハン:アクション','ドラゴンクエスト|ドラクエ:RPG','ファイナルファンタジー|FF:RPG',
    'テトリス:パズル','ぷよぷよ:パズル','パズドラ|パズル&ドラゴンズ:パズル','スイカゲーム:パズル','レイトン教授|レイトン:パズル','逆転裁判:ミステリー','桃太郎電鉄|桃鉄:ボードゲーム',
    '原神:RPG','フォートナイト:シューティング','APEX|エーペックス:シューティング','荒野行動:シューティング','モンスト:アクション','ウマ娘:育成','プロセカ:音ゲー','太鼓の達人:音ゲー',
    '信長の野望:歴史','ストリートファイター|スト6:格ゲー','鉄拳:格ゲー','バイオハザード:ホラー','人生ゲーム:ボードゲーム','UNO|ウノ:カードゲーム','オセロ:ボードゲーム','麻雀:ボードゲーム'],
  'music:歌手':[
    '米津玄師:J-POP','YOASOBI|ヨアソビ:J-POP:ユニット','Official髭男dism|ヒゲダン|髭男:J-POP:バンド','King Gnu|キングヌー:ロック:バンド','Mrs. GREEN APPLE|ミセスグリーンアップル|ミセス:J-POP:バンド',
    'あいみょん:J-POP','back number|バックナンバー:J-POP:バンド','Ado:J-POP','RADWIMPS|ラッドウィンプス:ロック:バンド','BUMP OF CHICKEN|バンプオブチキン|バンプ:ロック:バンド','ONE OK ROCK|ワンオク:ロック:バンド',
    'スピッツ:ロック:バンド','サザンオールスターズ|サザン:J-POP:バンド','Mr.Children|ミスチル:J-POP:バンド',"B'z:ロック:ユニット",'宇多田ヒカル:J-POP','椎名林檎:ロック','Perfume|パフューム:テクノ:グループ',
    '緑黄色社会|リョクシャカ:J-POP:バンド','Vaundy|バウンディ:J-POP','藤井風:J-POP','Aimer:J-POP','LiSA:アニソン','Creepy Nuts|クリーピーナッツ:ヒップホップ:ユニット','ずっと真夜中でいいのに|ずとまよ:J-POP:ユニット',
    '初音ミク:ボカロ:ボーカロイド','乃木坂46|乃木坂:アイドル:グループ','櫻坂46|櫻坂:アイドル:グループ','日向坂46|日向坂:アイドル:グループ','AKB48:アイドル:グループ','Snow Man|スノーマン:アイドル:グループ',
    'SixTONES|ストーンズ:アイドル:グループ','BTS:K-POP:グループ','TWICE:K-POP:グループ','NewJeans:K-POP:グループ','BLACKPINK|ブラックピンク:K-POP:グループ',
    'ビートルズ|The Beatles:洋楽:バンド','テイラー・スウィフト|テイラースウィフト:洋楽','エド・シーラン|エドシーラン:洋楽',
    'ショパン:クラシック:作曲家','ベートーヴェン|ベートーベン:クラシック:作曲家','モーツァルト:クラシック:作曲家','ドビュッシー:クラシック:作曲家','久石譲:ピアノ:作曲家'],
  'food:食べ物':[
    'ルーロー飯|魯肉飯:台湾:料理','小籠包:中華:料理','エビチリ:中華:料理','回鍋肉|ホイコーロー:中華:料理','油淋鶏|ユーリンチー:中華:料理','北京ダック:中華:料理',
    'サムギョプサル:韓国:料理','ヤンニョムチキン:韓国:料理','トッポギ:韓国:料理','チヂミ:韓国:料理','ビビンバ:韓国:料理','パエリア:スペイン:料理','アヒージョ:スペイン:料理',
    'カルボナーラ:イタリア:料理','ペペロンチーノ:イタリア:料理','ラザニア:イタリア:料理','ボルシチ:ロシア:料理','ロコモコ:ハワイ:料理','ガレット:フランス:料理',
    'ティラミス:スイーツ','パンナコッタ:スイーツ','クレームブリュレ:スイーツ','カヌレ:スイーツ','マリトッツォ:スイーツ','タピオカ:スイーツ','バスクチーズケーキ:スイーツ',
    'チュロス:スイーツ','あんみつ:スイーツ','みたらし団子:スイーツ','おはぎ:スイーツ','かき氷:スイーツ','モンブラン:スイーツ','フルーツサンド:スイーツ']
};
/* 説明の中の言葉 → 種類 */
const PROBE_CAT = {
  anime:['アニメ','キャラ'], movie:['映画','洋画','邦画','ドラマ'], game:['ゲーム','ソフト','アプリ'],
  book:['漫画','マンガ','まんが','小説','ラノベ','本','作家','絵本'], music:['曲','歌','音楽','バンド','歌手','アーティスト','アイドル','グループ','ユニット'],
  person:['俳優','女優','芸人','監督','選手','YouTuber','配信者','タレント','作者'], sport:['スポーツ','競技'],
  place:['お店','店','屋','カフェ','場所','町','駅','神社','お寺','公園'], food:['食べ物','料理','お菓子','スイーツ','飲み物','麺','パン','ご飯']
};
const PROBE_CATWORD = {anime:'アニメ', movie:'映画', game:'ゲーム', book:'本', music:'曲', person:'人', sport:'スポーツ', place:'ところ', food:'食べ物'};
const PROBE_TRY = {anime:'観てみる', movie:'観てみる', game:'やってみる', book:'読んでみる', music:'聴いてみる', person:'調べてみる', sport:'見てみる', place:'行ってみたい', food:'食べてみたい'};
/* 主人公の質問の種類 → 美月がもう知っているか確かめる記憶 */
const KNOWN_BY_QUESTION = {food:'food', hobby:'hobby', club:'sport', weekend:'hobby'};

/* ---------- 会話の文脈（1回の会話の中だけの短期の記憶） ----------
   話した題材、美月が聞いたこと、主人公が聞いたこと・答えたこと、美月が話した自分のこと、美月の今の気持ちを記録し、
   ルール1〜6（同じことを聞かない、同じ自己紹介をしない、答えと矛盾しない、気持ちを引き継ぐ、話題をつなぐ、
   同じ質問への答え方を変える）に使う */
const GEN_SUB_SUBJECT = {umbrella:'rain', busywork:'busy', homework:'study', eraser:'eraser', quiz:'study', cat:'cat', present:'present', haircut:'haircut', scary:'scary', nosleep:'nosleep', bento:'cooking'};
const QUESTION_SUBJECT = {gameQ:'game', bookQ:'book', animeQ:'anime', food:'food', hobby:'hobby', club:'sport', movieQ:'movie', music:'music', family:'family', birthday:'birthday', dream:'dream',
  type:'type', study:'study', testResult:'study', today:'today', weekend:'hobby', council:'busy', confess:'confess',
  /* ヒロインだけの質問（答えたあと、つながる話題を選べるように） */
  tennisQ:'sport', pianoQ:'music', daifukuQ:'food', teacherQ:'dream',
  baito:'baito', baitoWhyQ:'baito', craneQ:'plush', puddingQ:'food', latteQ:'cafe',
  keiko:'lesson', keikoWhyQ:'lesson', tea:'tea', novelQ:'book', horseQ:'sport', lilyQ:'flower', konbiniQ:'food'};
const TRAITS = {care:{label:'気遣いができる', need:3}, listen:{label:'聞き上手', need:3}, joke:{label:'冗談が通じる', need:2},
  cold:{label:'ちょっと冷たい', need:3}, curt:{label:'返事がそっけない', need:3}};
/* プレイヤーが「この前の雨、大丈夫だった？」のように前の出来事に触れたときの返事 */
const PAST_MARKERS = ['この前','前に','あのとき','あの時','こないだ','この間','昨日','あれから','あのあと','あの後'];

/* 共通の単語リスト */
const SPORTS = ['ソフトテニス','ソフトボール','ビーチバレー','相撲','合気道','なぎなた','テコンドー','体操','新体操','乗馬','ボルダリング','フェンシング','アーチェリー','ホッケー','カヌー','ボート','レスリング','ゲートボール','ボウリング','スキー','スノボ','スケート','ラグビー','ハンドボール','ソフトボール','フットサル','ビリヤード','弓道','ヨガ','クライミング','サーフィン','サッカー','野球','バスケ','バレー','卓球','陸上','水泳','剣道','柔道','空手','ランニング','ジョギング','筋トレ','ジム','ダンス','バドミントン','ゴルフ','ボクシング','登山','自転車'];
const HOBBIES = ['ゲーム','読書','本','漫画','マンガ','アニメ','音楽','ギター','ピアノ','カラオケ','料理','釣り','筋トレ','写真','カメラ','旅行','散歩','プログラミング','イラスト','絵','サッカー','野球','バスケ','ダンス','動画','ドラマ','猫','犬'];
const FOODS = ['ジンギスカン','ガパオ','フォー','パクチー','パッタイ','カオマンガイ','ビリヤニ','ケバブ','タコス','ナシゴレン','トムヤムクン','もんじゃ','ちゃんぽん','皿うどん','ほうとう','きりたんぽ','味噌カツ','ひつまぶし','もつ鍋','がめ煮','筑前煮','肉じゃが','焼き鳥','おでん','つけ麺','担々麺','冷麺','蕎麦','麻婆豆腐','メロンパン','カレーパン','クリームパン','焼きそばパン','チャーハン','たこ焼き','お好み焼き','天ぷら','刺身','サラダ','スープ','グラタン','ドリア','ハンバーガー','ポテト','チキン','牛タン','しゃぶしゃぶ','すき焼き','鍋','おにぎり','納豆','ラーメン','カレー','寿司','焼肉','ハンバーグ','パスタ','ピザ','唐揚げ','からあげ','オムライス','餃子','うどん','そば','とんかつ','牛丼','ステーキ','肉','魚','卵焼き','サンドイッチ','パン'];
const SWEETS = ['チーズケーキ','ショートケーキ','ワッフル','タルト','ゼリー','わらび餅','どら焼き','たい焼き','羊羹','いちご大福','甘い物','甘いの','ケーキ','チョコ','アイス','プリン','パフェ','クレープ','ドーナツ','マカロン','パンケーキ','シュークリーム','団子','いちご','甘いもの','スイーツ'];

/* ---------- 判定用の辞書 ---------- */
const NG = ['スリーサイズ','体重','バスト','胸のサイズ','下着','パンツ','住所','どこに住','電話番号','エロ','脱いで','おっぱい','死ね','ブス','バカ女','キモい','きもい','クソ','殺す','ころす'];
const POS = ['とか関係ない','なんて関係ない','いいね','いいな','いいよ','いいじゃん','いいと思','良い','よかった','良かった','楽し','面白','おもしろ','すごい','すご','凄い','好き','嬉し','うれし','素敵','すてき','最高','ありがと','なるほど','わかる','分かる','確かに','たしかに','応援','頑張','がんば','大丈夫','行きたい','行こう','一緒','気になる','知りたい','教えて','楽しみ','羨ま','うらやま','美味し','おいし','かっこいい','尊敬','偉い','えらい','助かる','手伝','てつだ','へえ','無理しない','無理せず','むりしない','むりせず','だいじょうぶ','すごい','がんばって','かわいい','可愛い','綺麗','きれい'];
/* 良い言葉・悪い言葉の一部に見えるが、どちらでもない言い方（「無理やり起きてる」の「無理」は悪い言葉ではない）。scan で先に当てて、ほかの言葉に当てない */
const MASK_WORDS = ['無理やり','無理矢理','むりやり'];
const NEGW = ['知らない','しらない','向いてない','むいてない','やめたほう','諦めたほう','うるさ','つまらな','つまんな','どうでもいい','興味ない','興味ねえ','別に','べつに','関係ない','面倒','めんどう','めんどくさ','だる','うざ','嫌い','きらい','無理','最悪','黙れ','知るか','知らん','しらん','知らね','飽きた','暇つぶし','勝手にすれば','よくない','いやだ','嫌だ','ふーん','はいはい','どっちでもいい','だから何','くだらな',
  /* 相手を悪く言う言い方（「四宮って友達いなさそうだよな」）。悪い言葉として数える */
  '友達いなさそう','友達少なそう','友達いなそう','友達いないだろ','性格悪','性格わる','性格きつ','モテなさそう','モテないだろ','嫌われてそう','嫌われそう','感じ悪い','感じわる','暗いよな','根暗','変なやつ','変な奴','ムカつく','むかつく'];

/* ---------- 答え方の判定（人としてちゃんと答えているか） ---------- */
const MANNER = {
  /* これだけの返事は「単語だけ」扱い */
  wordOnly:['うん','はい','いいえ','ううん','いや','へえ','へー','そう','そっか','ふーん','まあ','別に','べつに','うーん','おう','ええ','ok','おけ','りょ'],
  /* 文の終わり方（ひらがなで判定。カタカナの単語を誤判定しないよう、かな変換前の文で見る） */
  endings:['さま','様','ありがとう','ありがと','ごめん','ごめんね','おめでとう','よろしく','ドンマイ','どんまい','やで','やん','ねん','やわ','やろ','だべ','じゃけ','けん','ばい','っちゃ','だよ','だね','です','ます','でした','ました','じゃん','っす','かな','かも','だな','っけ','でしょ','っしょ','じゃない','るん','たん','なん','好き','すき','嫌い','よ','ね','な','か','だ','る','た','う','い','く','れ','む','す','つ','ぐ','ぶ','の','わ','さ','し','て','ぞ','ぜ','なあ','なー','ねえ','ねー','よー','わー','かあ'],
  /* 質問の終わり方（主人公からの質問のときだけ使う） */
  qEndings:['は','って','の','か','なに','何','どう','どこ','いつ','だれ','誰','なんで','どんな'],
  /* 会話を広げるサイン */
  expand:['特に','一番','いちばん','よく','最近','実は','じつは','から','ので','けど','例えば','たとえば','あと','それに','しかも','いつも','たまに','この前','前に','昔','おすすめ'],
  askback:[],  /* キャラクターの名前から作る */
  /* 残りの文字数を数えるときに取り除く呼びかけ */
  address:[]  /* キャラクターの名前から作る */
};
/* 「？」付きの返事を聞き返しとみなすための、話の続きを聞く言葉 */
const FOLLOW_WORDS = ['それで','どうして','なんで','何で','どうなった','どうだった','大丈夫','本当','ほんと','まじ','何が','どんな','どこで','いつ','誰と'];
const STOP_KATA = ['テンション','メンバー','クラス','テスト','スポーツ','チーム','ボール','コート','サーブ','ノート','ジュース','アクション','ホラー','コメディ','ドラマ','アニメ','シーン','ストーリー','キャラ','タイプ','デート','イベント','バイト','スマホ','メール','ライン','ニュース','テレビ','ネット','ゲーム','レベル','ポイント','タイミング','チャンス','プレゼント','ケーキ','ラーメン','スイーツ','カフェ','ランチ','メニュー','ファン','ジャンル','シリーズ','ミステリー','ファンタジー','ヒーロー','ロック','ポップ','バンド','ピアノ','クラシック','アイドル','サッカー','バスケ','テニス','リレー','プリント','ホームルーム','グループ','ペース','レギュラー','クッキー','パフェ','アイス','チョコ','スタイル','ミス','ラッキー'];
/* 美月の直前のセリフに出てきた言葉（質問の文は除く）。返事で使っていれば「相手の話に触れている」 */
const ECHO_STOP = ['今日','今度','本当','一緒','自分','全部','最近','部活','生徒会','先輩'];
/* 「美月さんは、」のような呼びかけだけの区切りは、文の数に入れない */
const ADDR_CLAUSE_WORDS = ['ねえ', 'ねぇ', 'あの', 'えっと', 'そういえば', 'ところで'];
const EXPR = ['normal','smile','happy','tease','shy','surprised','troubled','sad','cold','pout','proud'];
const SYNONYMS = [
  /* おいしい */ ['おいし','美味し','美味い','うまい','うまかった','旨い','うめえ','うめー','うんまい'],
  /* すごい */ ['すごい','凄い','すげー','すげえ','すっげー','すっごい','すごっ'],
  /* かわいい */ ['かわいい','可愛い','かわいー','かわゆい','かわよ'],
  /* きれい */ ['きれい','綺麗','奇麗'],
  /* 楽しい */ ['楽し','たのし'],
  /* 面白い */ ['面白','おもしろ','おもろ','おもしれ'],
  /* うれしい */ ['嬉し','うれし'],
  /* 素敵 */ ['素敵','すてき','エモい','エモかった'],
  /* かっこいい */ ['かっこいい','カッコいい','かっこええ','かっけー','かっけえ','イケてる'],
  /* ありがとう */ ['ありがと','有難う','あざす','あざっす','あざまる','サンキュ','さんきゅ','感謝してる'],
  /* ごめん */ ['ごめん','すまん','すみません','すいません','申し訳'],
  /* 大丈夫 */ ['大丈夫','だいじょうぶ','だいじょぶ','でえじょうぶ'],
  /* がんばって */ ['頑張','がんば','ファイト','応援してる'],
  /* おつかれ */ ['お疲れ','おつかれ','おつー','乙です'],
  /* 無理しないで */ ['無理しない','無理せず','むりしない','むりせず','無理すんな','無理するな','無理しすぎない'],
  /* わかる */ ['わかる','分かる','わかるー','それな','わかりみ','わかります','分かります'],
  /* いいね */ ['いいね','いいじゃん','ええやん','いいやん','ええな','よき'],
  /* なるほど */ ['なるほど','なるへそ'],
  /* 本当 */ ['本当','ほんと','ほんま','マジで','まじで'],
  /* 一緒 */ ['一緒','いっしょ'],
  /* 行こう */ ['行こう','行こか','行こや','行こーよ','行こうぜ','行かへん'],
  /* 手伝う */ ['手伝','てつだ','手を貸','手貸す','力になる','力になれ'],
  /* 疲れた */ ['疲れ','つかれ','しんど','へとへと','くたくた'],
  /* 知らない */ ['知らない','しらない','知らん','しらん','知らね','知らへん'],
  /* うるさい */ ['うるさ','うるせ'],
  /* つまらない */ ['つまらな','つまんな','つまらん','つまんね','つまらね'],
  /* めんどくさい */ ['めんどくさ','面倒くさ','めんどい','めんどう','面倒'],
  /* だるい */ ['だる','かったる']
];
const GRADE_JA = {great:'大きく上がる', good:'上がる', normal:'普通', bad:'下がる', terrible:'大きく下がる'};
const MISS_KEY = 'mizuki-slice-miss';
const MISS_KINDS = {nohit:'どの辞書にも当たらない', offtalk:'話題に沿わない・答えになっていない', question:'質問の種類が分からない', name:'辞書にない名前'};
const MISS_STOP_BASE = new Set(['です','ます','だよ','だね','から','けど','って','それ','これ','あれ','なに','なん','ので','ある','いる','する','した','して','ない','よね','かな','じゃん',
  'ちょっと','なんか','うん','まあ','その','この','あの','もう','また','すごく','とても','みたい','けれど','でも','だけ','くらい','など','とか','さん','くん','ちゃん','悠斗','思う','言う','だっけ','だった','でした','ちゃう','じゃない','ください']);

const SUBJECT_WORD = {hobby:'趣味', cooking:'料理の練習', sport:'スポーツ', study:'勉強', cafe:'カフェ', movie:'映画', food:'食べ物',
  music:'音楽', game:'ゲーム', book:'本', anime:'アニメ', weekend:'休みの日', baito:'バイト', tea:'紅茶', flower:'花', lesson:'稽古', matsuri:'夏祭り', heat:'夏'};
/* 冗談によく出る大げさな言い方（「前世はテニスボール」「本気出したら地球が割れる」）。これがあれば冗談とする（jokeOf・semJoke）。
   「異世界もののアニメ」「宇宙人の映画」のように、ふつうの話でも使う言葉は入れない */
const JOKE_WORDS = /(封印され|前世は|前世が|前世で|来世で|来世は|宇宙人(なんだ|だから|です|だった)|瞬間移動で|世界征服|石油王|王子様なんだ|影分身|分身の術|光の速さで|霞を食べ|かすみを食べ|は飲み物|布団と結婚|冷蔵庫と結婚|地球が(割れ|壊れ|滅)|学校が(割れ|壊れ)|帰宅部のエース|伝説の帰宅部|月まで散歩)/;
/* 誘う言い方（「〜ない？」「〜しよう」「一緒に」「行くか？」「案内してくれよ」）。意味で読み取ったときに、誘いの見本に近いだけの文（「駅前の店がうまいんだよ」）を誘いにしないために使う */
const INVITE_FORMS = /(ない[?？か]|ないか|ません|[こごのぼぽもろよ]う(よ|ぜ|か)?([?？!！。…]|$)|どう[?？]|どうかな|一緒|いっしょ|二人で|ふたりで|空いて|あいて|付き合|つきあ|行くか|いくか|てくれ|てよ[!！]*$|連れて|案内|来るなら|行ってやる|行ってもいい)/;
/* プロフィール帳（キャラデータの PROFILE）から新しく作る質問の種類（3人共通）。今ある質問にない項目だけ、この言葉で質問を作る（mergeProfile） */
const PROFILE_QUESTIONS = {
  pet:{label:"ペット", match:[["ペット", "飼ってる", "飼って", "犬飼", "猫飼"]]},
  home:{label:"住んでいる所・通学", match:[["家どこ", "家はどこ", "どこに住", "どこ住み", "通学", "何で通", "どうやって通", "どうやって来て", "家から学校", "家近い", "家遠い", "最寄り"]]},
  dislikeFood:{label:"苦手な食べ物", match:[["苦手な食べ物", "嫌いな食べ物", "食べられないもの", "食べれないもの", "苦手な食べもの", "嫌いな食べもの"]], covers:["food"]},
  drink:{label:"好きな飲み物", match:[["好きな飲み物", "飲み物", "ドリンク"]]},
  season:{label:"好きな季節", match:[["好きな季節", "季節"]]},
  animal:{label:"好きな動物", match:[["好きな動物", "動物は", "動物好き", "動物って", "ペンギン", "イルカ", "パンダ", "うさぎ", "ウサギ", "ハムスター", "カワウソ", "アザラシ", "ラッコ"]]},
  flowerQ:{label:"好きな花", match:[["好きな花", "花は何", "花好き", "好きなお花"]]},
  favPlace:{label:"好きな場所", match:[["好きな場所", "お気に入りの場所", "落ち着く場所", "よく行く場所", "行きつけ"]]},
  /* カフェに行くか（2026-10-26） */
  cafeGo:{label:"カフェ", match:[["カフェ", "スタバ", "お茶する", "お茶しに"]]},
  scared:{label:"苦手なもの", match:[["苦手なもの", "怖いもの", "こわいもの", "嫌いなもの", "苦手なこと", "弱点"]]},
  video:{label:"動画・スマホ", match:[["動画", "YouTube", "ユーチューブ", "TikTok", "スマホで何", "スマホで見", "配信"]]},
  tv:{label:"テレビ", match:[["テレビ", "番組", "ドラマ"]]},
  talent:{label:"特技", match:[["特技", "得意なこと", "自慢できる", "得意なもの"]]},
  goodSubject:{label:"得意な教科", match:[["得意な教科", "得意科目", "好きな教科", "得意な科目", "好きな科目"]], covers:["study"]},
  badSubject:{label:"苦手な教科", match:[["苦手な教科", "苦手科目", "嫌いな教科", "苦手な科目", "嫌いな科目"]], covers:["study"]},
  friends:{label:"友達", match:[["友達多い", "友達いる", "友達って", "仲いい人", "仲のいい人", "親友", "仲良い子", "仲良しの子", "よく一緒にいる"]]},
  sleep:{label:"朝と夜", match:[["朝強い", "朝弱い", "朝型", "夜型", "何時に寝", "何時に起き", "早起き", "寝るの何時", "起きるの何時", "夜更かし"]]},
  lunchQ:{label:"お昼ごはん", match:[["お昼", "昼ごはん", "昼ご飯", "昼飯", "お弁当", "弁当"]]},
  allowance:{label:"お小遣い", match:[["お小遣い", "こづかい", "小遣い"]]},
  baito:{label:"バイト", match:[["バイト", "アルバイト"]]},
  cookQ:{label:"料理", match:[["料理", "手料理", "自炊", "お菓子作り"]]},
  goodPoint:{label:"自分のいいところ", match:[["長所", "自分のいいところ", "自分のいい所", "自分の長所", "チャームポイント", "自分の好きなところ"]]},
  badPoint:{label:"自分のよくないところ", match:[["短所", "欠点", "自分の悪いところ", "自分のダメなところ", "自分の嫌いなところ", "直したいところ"]]},
  worry:{label:"悩み", match:[["悩み", "悩んで", "困ってること", "心配事"]]},
  stress:{label:"ストレス発散", match:[["ストレス", "気分転換", "息抜き", "リフレッシュ", "イライラしたとき"]]},
  childhood:{label:"小さい頃", match:[["小さい頃", "子供の頃", "子どもの頃", "小さいとき", "幼稚園", "小学生の頃", "小学校の頃", "昔はどんな"]]},
  middleSchool:{label:"中学のとき", match:[["中学", "中学校", "中学時代"]]},
  firstLove:{label:"初恋", match:[["初恋"]]},
  idealDate:{label:"理想のデート", match:[["理想のデート", "デートするなら", "デートで行きたい", "どんなデート", "デートってどこ"]]},
  loveExp:{label:"恋愛の経験", match:[["付き合ったこと", "彼氏いたこと", "恋愛経験", "告白したこと", "付き合った経験", "元カレ"]], covers:["boyfriend"]}
};
/* 「今の話って？」ボタン：主人公が質問する番に「まだ聞いてないのは…」で挙げるときの言い方（質問のid → 言い方。ないときは質問の名前） */
const HINT_WORDS = {pet:'ペットのこと', home:'家がどのへんか', dislikeFood:'苦手な食べ物', drink:'好きな飲み物', season:'好きな季節', animal:'好きな動物', flowerQ:'好きな花',
  favPlace:'お気に入りの場所', cafeGo:'よく行くカフェ', scared:'苦手なもの', video:'よく見る動画', tv:'よく見るテレビ', talent:'特技', goodSubject:'得意な教科', badSubject:'苦手な教科',
  friends:'仲のいい友達のこと', sleep:'朝と夜のこと', lunchQ:'お昼ごはんのこと', allowance:'お小遣いのこと', baito:'バイトのこと', cookQ:'料理のこと',
  goodPoint:'自分のいいところ', badPoint:'自分のよくないところ', worry:'悩みごと', stress:'息抜きの仕方', childhood:'小さい頃のこと', middleSchool:'中学のころのこと',
  firstLove:'初恋のこと', idealDate:'理想のデート', loveExp:'恋愛の経験', birthday:'誕生日', blood:'血液型', height:'身長', family:'家族のこと', food:'好きな食べ物',
  color:'好きな色', hobby:'趣味', music:'よく聴く音楽', movieQ:'好きな映画', bookQ:'好きな本', animeQ:'アニメのこと', gameQ:'ゲームのこと', club:'部活のこと',
  council:'生徒会のこと', study:'成績のこと', weekend:'休みの日のこと', dream:'将来の夢', type:'好きなタイプ', keiko:'稽古のこと'};
/* 話題のつながり（3人共通）：キャラの SUBJECT_LINKS にない題材は、ここから次の話題を選ぶ。つなぎのひとことはキャラの LINK_LEAD（{word}：前の題材） */
const SUBJECT_LINKS_COMMON = {
  movie:['anime', 'music', 'book'], music:['movie', 'anime', 'game'], game:['anime', 'book', 'movie'], book:['movie', 'anime'], anime:['movie', 'game', 'music', 'book'],
  food:['cafe'], hobby:['movie', 'music', 'game', 'book', 'anime'], weekend:['cafe', 'movie', 'food', 'game'], cafe:['food', 'weekend'], sport:['study', 'weekend'], study:['weekend']
};
/* 題材 → その題材についての美月への質問 */
const SUBJECT_QUESTION = {game:'gameQ', book:'bookQ', anime:'animeQ', movie:'movieQ', music:'music', food:'food', hobby:'hobby', sport:'club', study:'study', family:'family', birthday:'birthday', dream:'dream'};

;
/* ===== engine/engine.js ===== */
/* =========================================================
   会話エンジン本体：入力を辞書と照らし合わせて、点数・反応・記憶を決める仕組み
   ・ヒロインごとのデータ（セリフ・話題・質問・性格）は持たない。characters/ のデータを useCharacter() で差し替えて使う
   ・読み込む順番：dictionary.js → engine.js → conversation.js → characters/*.js → 画面
   ========================================================= */

/* ---------- キャラクターの登録と切り替え ----------
   registerCharacter('id', () => ({...})) で登録し、useCharacter('id') で切り替える。
   切り替えると、下の名前（GREET や TOPICS など）がそのキャラクターのデータになる */
let HERO, DATE_REACT, NG_AFTER, GREET, GREET_MET, QPROMPT_MET, QPROMPT, TOPIC_VOCAB, QUESTION_VOCAB, ANSWER_VERBS, RELATED_REACT, RELATED_DEFAULT, ASKBACK_ACK, NICHE_CAT_REACT, NICHE_PLACE_REACT, NICHE_REACT, RELISTEN_REACT, RELISTEN_ASK, RELISTEN_IGNORED, OPINION_REACT, OPINION_BACK, WHY_REACT, GIVEUP_REACT, NOT_ANSWER_REACT, OFFTALK, CROSS_REACT, SPECIAL_REACT, NONCOMMIT_REACT, BOKE, VAGUE_ANS_REACT, OPEN_REACT, EMPTY_LIKE_REACT, CONTRA_REACT, FAMOUS_REACT, FAMOUS_Q, PROBE_KNOWN_Q, HERO_LIKES, HERO_SCARED, PROBE_ASK_KNOWN, PROBE_ASK_UNKNOWN, PROBE_RETRY, PROBE_REACT, LEARNED_REACT, LEARNED_ASK, UNRELATED_REACT, KNOWN_ASKBACK, TOPIC_SUBJECT, TOPIC_REVEALS, AGAIN_ANSWER, AGAIN_DEFAULT, ALREADY_ANSWERED_FACT, ALREADY_ANSWERED, HURT_LEAD, QPROMPT_HURT, SUBJECT_LINKS, TRAIT_GREET, outsideScene, OUTSIDE_HELLO_SAME, OUTSIDE_HELLO, OUTSIDE_SMALLTALK, EPISODES, PROMISES, PAST_ANSWER, PAST_UNKNOWN, TOPIC_RETRY, TOPIC_RETRY_DEFAULT, LATE_BACK, TOPIC_LEADS, TOPIC_LEAD_DEFAULT, QPROMPT_MID, FAREWELL_LEADS, FAREWELL, NG_REACT, FALLBACK, STATEMENT, GENERIC_REACT, EVENTS, TOPICS, COMBO_SUBJECTS, COMBO_TEMPLATES, COMBO_SKIP, COMBO_BLOCK_BY_QUESTION, COMBO_TOPICS, GEN_NEEDS, GEN_MOODS, MOOD_EXPR, GEN_SUBJECTS, FUN_ASKBACK, QUESTIONS, PERSONALITY, FAMILIAR, MANNER_HINT, OFF_CONSULT, OFF_ASKBACK, PARROT_REACT, REPEAT_REACT, REPEAT_REACT2, CONFUSED_REACT, LIST_REACT, ASKED_REACT, COLD_HINT, SPEECH_ACTS, TOPIC_REACT, INVITE_CTX_REACT, INVITE_NOCTX_REACT, SORE_CTX_REACT, VAGUE_NOCTX, MEETINGS, BOND_SCENES;
/* キャラごとの特別なルール（なくてもよい項目）。
   ngExtra：そのキャラだけのNGワード（文字列、または {kw, unless:正規表現} で「この形なら当てない」、{kw, only:正規表現} で「この形のときだけ当てる」）
   dereSlip：ツンデレの「本音がこぼれる」セリフ（{minLv, minDelta, chance, lines:{レベル:[[セリフ, …], …]}}）
   scenes：会話の場面の名前（4回分）
   plan：1回の会話の流れ（{heroine:[…], player:[…]}。'topic' はヒロインが話題を振る、'question' は主人公が質問する）
   opinionRate：ヒロインが話題を選ぶとき、意見を聞く話題（opinion:true）を選ぶ確率
   yesMan：意見を聞いた話題（opinion:true）で、同意するだけの返事が続くと減点し、反論や自分の考えを喜ぶ
     {agree, disagree, reason, own, streakDelta:{続いた回数:点}, disagreeDelta, disagreeWithRule, reasonBonus, ownDelta, hint:{agree, disagree}, react:{agree2, disagree}}
   gainRate：会話で好感度が上がる量の倍率（ゲーム本編の仕様のときだけ。1より小さいと上がりにくい。talkGain を参照） */
let QUIRKS = {};
/* 1つの話題を深く掘るときのセリフ（なくてもよい）。{ask:{why, since, how}, askShort, react:{reason, feel, detail, ack, …}, topic:{話題のid:{ask, react}}}。deepFor を参照 */
let DEEP = null;
/* フリー会話のセリフ（キャラデータの FREE_TALK。なくてもよい） */
let FREE_TALK = null;
/* つなぎの一言（キャラデータの BEATS。題材ごとの、ヒロイン自身の話と問い返し。なくてもよい） */
let BEATS = null;
/* 話題をつなぐひとことの言い方（キャラデータの LINK_LEAD。{word}：前の題材。3人共通のつながり SUBJECT_LINKS_COMMON で使う） */
let LINK_LEAD = null;
/* 冗談・ヒロインのこと（ほめる・からかう）への返し（キャラデータの HER_REACT。なくてもよい）。
   {tease, praise（話題に答えずにヒロインのことを言ったとき。段階ごと）, teaseLead, praiseLead, jokeLead（話題の反応の前に言うひとこと）} */
let HER_REACT = null;
/* 質問の中身（何が大変・楽しいこと・最近どう・もしも）に合わせた答え（キャラデータの ASPECTS。なくてもよい）。
   {質問のid:{hard, fun, now, if}, _if:種類の分からない「もしも」の質問への答え}。answerFor を参照 */
let ASPECTS = null;
/* 「今の話って？」ボタンの主人公の心の声（キャラデータの HINTS。なくてもよい）。{call:主人公の呼び方, topics:{話題のid:心の声}}。heroHint を参照 */
let HINTS = null;
/* この会話の記録を参照するときのセリフ（キャラデータの RECALL。なくてもよい）。conversation.js の「この会話の記録」を参照 */
let RECALL = null;
/* ヒロインの話題の中身を聞かれたときのセリフ（キャラデータの TOPIC_ASK。{any:書いた答えがないとき, back:もう一度聞くときの言い方（{q}：話題の問いかけ）}。なくてもよい） */
let TOPIC_ASK = null;
const CHARACTERS = {}, CHARACTER_DATA = {};
let CURRENT_CHARACTER = null;
function registerCharacter(id, factory){ CHARACTERS[id] = factory; }
function characterData(id){
  if(!CHARACTER_DATA[id]){
    if(!CHARACTERS[id]) throw new Error('キャラクターが登録されていません：' + id);
    CHARACTER_DATA[id] = mergeProfile(mergeVariants(CHARACTERS[id]()));
  }
  return CHARACTER_DATA[id];
}
/* 言い方の候補を足す（キャラデータの VARIANTS）。同じ答えでも毎回同じセリフにならないように、よく出る反応と答えに候補を足す。
   鍵：'topic:話題のid'・'askback:質問のid' → {ルールのid:候補}、'answer:質問のid' → 候補（質問への答え）。
   候補は配列（どの仲良し度にも足す）か、{1:[…], 3:[…]}（その段階の言い方に足す） */
function mergeVariants(d){
  const V = d.VARIANTS;
  if(!V) return d;
  const add = (spec, more) => {
    const lvKeys = s => s && typeof s === 'object' && !Array.isArray(s);
    if(!lvKeys(more)) return lvKeys(spec) ? Object.fromEntries(Object.entries(spec).map(([k, v]) => [k, [].concat(v, more)])) : [].concat(spec, more);
    const base = lvKeys(spec) ? Object.assign({}, spec) : {1:spec};
    Object.entries(more).forEach(([k, v]) => {
      const lower = Object.keys(base).map(Number).filter(x => x <= +k).sort((a, b) => b - a)[0];
      base[k] = [].concat(base[k] != null ? base[k] : base[lower], v);
    });
    return base;
  };
  for(const [key, val] of Object.entries(V)){
    const [kind, id] = key.split(':');
    if(kind === 'answer'){ const q = d.QUESTIONS.find(x => x.id === id); if(q) q.answer = add(q.answer, val); continue; }
    const src = kind === 'topic' ? d.TOPICS.find(x => x.id === id) : d.QUESTIONS.find(x => x.id === id);
    if(!src) continue;
    for(const [rid, more] of Object.entries(val)){ const r = (src.rules || []).find(x => x.id === rid); if(r) r.react = add(r.react, more); }
  }
  return d;
}
/* プロフィール帳（キャラデータの PROFILE。Claude Docs「ヒロインのプロフィール帳」と同じ内容）を質問の答えにする。
   answers：{質問のid:{1:はじめ, 3:仲良くなったら}}。今ある質問には答えの候補として足し（同じ文は足さない。仲良くなったらの段階には、はじめの文は足さない）、
   ない質問は PROFILE_QUESTIONS（dictionary.js）の言葉で新しく作る（聞き返しはしない）。secret：段階ごとの秘密（「秘密ある？」の答えを置きかえる） */
function mergeProfile(d){
  const P = d.PROFILE;
  if(!P) return d;
  const strip = x => String(x).replace(/^[a-z]+\|/, '').replace(/\s+/g, '');
  const lvKeys = s => s && typeof s === 'object' && !Array.isArray(s);
  const addLv = (spec, more) => {
    const orig = lvKeys(spec) ? spec : {1:spec}, base = Object.assign({}, orig);
    Object.entries(more).forEach(([k, v]) => {
      const lower = Object.keys(orig).map(Number).filter(x => x <= +k).sort((a, b) => b - a)[0];
      const cur = [].concat(orig[k] != null ? orig[k] : lower != null ? orig[lower] : []);
      base[k] = cur.some(x => strip(x) === strip(v)) ? (cur.length === 1 ? cur[0] : cur) : cur.concat([v]);
    });
    return base;
  };
  for(const [qid, ans] of Object.entries(P.answers || {})){
    const q = d.QUESTIONS.find(x => x.id === qid);
    if(q){ q.answer = addLv(q.answer, ans); continue; }
    const def = PROFILE_QUESTIONS[qid];
    if(def) d.QUESTIONS.push({id:qid, label:def.label, match:def.match, covers:def.covers, answer:ans, noAskback:true, profile:true});
  }
  if(P.secret){ const s = d.QUESTIONS.find(x => x.id === 'secret'); if(s) s.answer = P.secret; }
  return d;
}
/* ヒロインごとの状態（好感度・記憶・出来事・約束・メモ帳）。切り替えると入れ替わる */
const HEROINE_STATE_KEYS = ['aff', 'lv', 'bondPassed', 'memos', 'episodes', 'promises', 'book', 'session', 'recent'];
function freshHeroineState(d){ const aff = (d && d.START_AFF != null) ? d.START_AFF : 10, lv = lvFromAff(aff); return {aff, lv, bondPassed:passedUpTo(lv), memos:{}, episodes:[], promises:[], book:newBook(), session:null, recent:[]}; }
function useCharacter(id){
  const d = characterData(id);
  if(typeof S !== 'undefined' && S && CURRENT_CHARACTER && CURRENT_CHARACTER !== id){
    S.chars = S.chars || {};
    S.chars[CURRENT_CHARACTER] = Object.fromEntries(HEROINE_STATE_KEYS.map(k => [k, S[k]]));
    Object.assign(S, S.chars[id] || freshHeroineState(d));
  }
  ({HERO, DATE_REACT, NG_AFTER, GREET, GREET_MET, QPROMPT_MET, QPROMPT, TOPIC_VOCAB, QUESTION_VOCAB, ANSWER_VERBS, RELATED_REACT, RELATED_DEFAULT, ASKBACK_ACK, NICHE_CAT_REACT, NICHE_PLACE_REACT, NICHE_REACT, RELISTEN_REACT, RELISTEN_ASK, RELISTEN_IGNORED, OPINION_REACT, OPINION_BACK, WHY_REACT, GIVEUP_REACT, NOT_ANSWER_REACT, OFFTALK, CROSS_REACT, SPECIAL_REACT, NONCOMMIT_REACT, BOKE, VAGUE_ANS_REACT, OPEN_REACT, EMPTY_LIKE_REACT, CONTRA_REACT, FAMOUS_REACT, FAMOUS_Q, PROBE_KNOWN_Q, HERO_LIKES, HERO_SCARED, PROBE_ASK_KNOWN, PROBE_ASK_UNKNOWN, PROBE_RETRY, PROBE_REACT, LEARNED_REACT, LEARNED_ASK, UNRELATED_REACT, KNOWN_ASKBACK, TOPIC_SUBJECT, TOPIC_REVEALS, AGAIN_ANSWER, AGAIN_DEFAULT, ALREADY_ANSWERED_FACT, ALREADY_ANSWERED, HURT_LEAD, QPROMPT_HURT, SUBJECT_LINKS, TRAIT_GREET, outsideScene, OUTSIDE_HELLO_SAME, OUTSIDE_HELLO, OUTSIDE_SMALLTALK, EPISODES, PROMISES, PAST_ANSWER, PAST_UNKNOWN, TOPIC_RETRY, TOPIC_RETRY_DEFAULT, LATE_BACK, TOPIC_LEADS, TOPIC_LEAD_DEFAULT, QPROMPT_MID, FAREWELL_LEADS, FAREWELL, NG_REACT, FALLBACK, STATEMENT, GENERIC_REACT, EVENTS, TOPICS, COMBO_SUBJECTS, COMBO_TEMPLATES, COMBO_SKIP, COMBO_BLOCK_BY_QUESTION, COMBO_TOPICS, GEN_NEEDS, GEN_MOODS, MOOD_EXPR, GEN_SUBJECTS, FUN_ASKBACK, QUESTIONS, PERSONALITY, FAMILIAR, MANNER_HINT, OFF_CONSULT, OFF_ASKBACK, PARROT_REACT, REPEAT_REACT, REPEAT_REACT2, CONFUSED_REACT, LIST_REACT, ASKED_REACT, COLD_HINT, SPEECH_ACTS, TOPIC_REACT, INVITE_CTX_REACT, INVITE_NOCTX_REACT, SORE_CTX_REACT, VAGUE_NOCTX, MEETINGS, BOND_SCENES} = d);
  QUIRKS = d.QUIRKS || {};
  DEEP = d.DEEP || null;
  FREE_TALK = d.FREE_TALK || null;
  BEATS = d.BEATS || null;
  LINK_LEAD = d.LINK_LEAD || null;
  HER_REACT = d.HER_REACT || null;
  ASPECTS = d.ASPECTS || null;
  HINTS = d.HINTS || null;
  RECALL = d.RECALL || null;
  TOPIC_ASK = d.TOPIC_ASK || null;
  CURRENT_CHARACTER = id;
  buildNameRules();
  return d;
}
/* ---------- 名前に関わる判定（キャラクターの名前から作る） ---------- */
let SP_ADDRESS, ADDR_CLAUSE, INTENT_OPINION, NICHE_STOP, TITLE_STOP, OFFTALK_STOP, ANSWER_STOP, MISS_STOP;
const NAME_RE = {};
const reAlt = list => list.slice().sort((a, b) => b.length - a.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
function buildNameRules(){
  const H = HERO, g = H.givenAlias, f = H.familyAlias;
  /* 呼びかけ：「瑞希さん」「花芽さん」「瑞希ちゃん」「瑞希」など */
  const address = [...g.map(x => x + 'さん'), ...g.map(x => x + 'ちゃん'), ...f.map(x => x + 'さん'), ...g, ...f];
  const addressSan = [...g.map(x => x + 'さん'), ...f.map(x => x + 'さん')];
  const A = reAlt(address);
  SP_ADDRESS = new RegExp('^' + SP_ADDRESS_LEAD + '(' + A + ')?[、,]?');
  ADDR_CLAUSE = new RegExp('^(' + reAlt(address.concat(ADDR_CLAUSE_WORDS)) + ')(は|って|も|さ)?$');
  INTENT_OPINION = new RegExp('(どう思う|そっちは\\?|' + addressSan.map(x => x + 'は\\?|' + x + 'はどう|' + x + 'だったら|' + x + 'なら\\?').join('|') + ')');
  MANNER.askback = [...addressSan.map(x => x + 'は'), ...addressSan.map(x => x + 'も'), 'そっちは', '君は'];
  MANNER.address = address;
  const nameWords = [...g, ...f, ...addressSan];
  NICHE_STOP = NICHE_STOP_BASE.concat(nameWords);
  TITLE_STOP = TITLE_STOP_BASE.concat(nameWords);
  OFFTALK_STOP = OFFTALK_STOP_BASE.concat(g);
  ANSWER_STOP = ANSWER_STOP_BASE.concat(addressSan);
  MISS_STOP = new Set([...MISS_STOP_BASE, ...g, ...addressSan]);
  NAME_RE.own = new RegExp('(' + reAlt([...g, ...f]) + ')');
  NAME_RE.wrong = new RegExp('(' + reAlt(H.wrongNames) + ')');
  NAME_RE.you = '(?:あなた|君|きみ|お前|' + reAlt(address) + ')';
  NAME_RE.dodge = new RegExp('(' + reAlt(address) + ')(こそ|は)');
  NAME_RE.addressOnly = new RegExp('^(' + A + ')?[、,]?$');
  /* 名前の呼び捨て（「さん」「様」「先輩」が付かない） */
  NAME_RE.familiar = new RegExp('(' + reAlt(g.map(norm)) + ')(?!さん|様|先輩|せんぱい)');
}

/* そのキャラクターのデータで、まだ用意していない項目（新しいヒロインを作るときの確認用） */
const CHARACTER_KEYS = ["HERO", "DATE_REACT", "NG_AFTER", "GREET", "GREET_MET", "QPROMPT_MET", "QPROMPT", "TOPIC_VOCAB", "QUESTION_VOCAB", "ANSWER_VERBS", "RELATED_REACT", "RELATED_DEFAULT", "ASKBACK_ACK", "NICHE_CAT_REACT", "NICHE_PLACE_REACT", "NICHE_REACT", "RELISTEN_REACT", "RELISTEN_ASK", "RELISTEN_IGNORED", "OPINION_REACT", "OPINION_BACK", "WHY_REACT", "GIVEUP_REACT", "NOT_ANSWER_REACT", "OFFTALK", "CROSS_REACT", "SPECIAL_REACT", "NONCOMMIT_REACT", "BOKE", "VAGUE_ANS_REACT", "OPEN_REACT", "EMPTY_LIKE_REACT", "CONTRA_REACT", "FAMOUS_REACT", "FAMOUS_Q", "PROBE_KNOWN_Q", "HERO_LIKES", "HERO_SCARED", "PROBE_ASK_KNOWN", "PROBE_ASK_UNKNOWN", "PROBE_RETRY", "PROBE_REACT", "LEARNED_REACT", "LEARNED_ASK", "UNRELATED_REACT", "KNOWN_ASKBACK", "TOPIC_SUBJECT", "TOPIC_REVEALS", "AGAIN_ANSWER", "AGAIN_DEFAULT", "ALREADY_ANSWERED_FACT", "ALREADY_ANSWERED", "HURT_LEAD", "QPROMPT_HURT", "SUBJECT_LINKS", "TRAIT_GREET", "outsideScene", "OUTSIDE_HELLO_SAME", "OUTSIDE_HELLO", "OUTSIDE_SMALLTALK", "EPISODES", "PROMISES", "PAST_ANSWER", "PAST_UNKNOWN", "TOPIC_RETRY", "TOPIC_RETRY_DEFAULT", "LATE_BACK", "TOPIC_LEADS", "TOPIC_LEAD_DEFAULT", "QPROMPT_MID", "FAREWELL_LEADS", "FAREWELL", "NG_REACT", "FALLBACK", "STATEMENT", "GENERIC_REACT", "EVENTS", "TOPICS", "COMBO_SUBJECTS", "COMBO_TEMPLATES", "COMBO_SKIP", "COMBO_BLOCK_BY_QUESTION", "COMBO_TOPICS", "GEN_NEEDS", "GEN_MOODS", "MOOD_EXPR", "GEN_SUBJECTS", "FUN_ASKBACK", "QUESTIONS", "PERSONALITY", "FAMILIAR", "MANNER_HINT", "OFF_CONSULT", "OFF_ASKBACK", "PARROT_REACT", "REPEAT_REACT", "REPEAT_REACT2", "CONFUSED_REACT", "LIST_REACT", "ASKED_REACT", "COLD_HINT", "SPEECH_ACTS", "TOPIC_REACT", "INVITE_CTX_REACT", "INVITE_NOCTX_REACT", "SORE_CTX_REACT", "VAGUE_NOCTX", "MEETINGS", "BOND_SCENES"];
function missingCharacterKeys(id){ const d = characterData(id); return CHARACTER_KEYS.filter(k => d[k] === undefined); }


/* 話題・聞き返しの状況（判定に使う情報）を作る */
function makeTopicCtx(t, vars){
  const base = t.followOf && t.followOf !== 'promise' ? t.followOf : t.id;
  return {id:t.id, kind:'topic', type:t.type || 'chat', followOf:t.followOf || (t.promiseCheck ? 'promise' : null),
    label:`${HERO.given}の話題：${t.label}`, rules:t.rules, react:t.react, reactName:t.reactName, retry:TOPIC_RETRY[t.id] || t.retry,
    vocab:(TOPIC_VOCAB[t.id] || TOPIC_VOCAB[base] || t.vocab || []).concat(vars && vars.memo ? [vars.memo] : []),
    answerVerbs:ANSWER_VERBS[t.id] || t.answerVerbs, relatedReact:RELATED_REACT[t.id] || t.relatedReact || RELATED_DEFAULT,
    talk:t.talk, noExtra:!!t.factKey, comboSub:t.comboSub || null, moodMods:t.moodMods || null, genLabel:t.genLabel || null, notAnswerReact:t.notAnswerReact || null,
    vars:vars || {}, fallbackDelta:t.fallbackDelta || 0, opinion:!!t.opinion, gen:t.gen || null, ask:t.ask || null};
}
function makeAskCtx(q){
  return {id:q.id, kind:'askback', type:'chat', label:`${HERO.given}の聞き返し：${q.label}`, rules:q.rules, react:q.react, reactName:q.reactName,
    vocab:QUESTION_VOCAB[q.id] || [], answerVerbs:ANSWER_VERBS[q.id], relatedReact:ASKBACK_ACK,
    talk:q.askback, asks:true, vars:{}, fallbackDelta: q.fallbackDelta != null ? q.fallbackDelta : 0, openAnswer:!!q.openAnswer, opinion:!!q.opinionAsk};
}
function extractAnswer(text, verbs){
  if(!verbs) return null;
  const t = (text || '').normalize('NFKC');
  /* 「京極夏彦の分厚いやつ」のような「〇〇の…やつ」 */
  const yatsu = t.match(/([^、。,.!?…\s]+?)の[^、。,.!?…\s]{0,8}やつ/);
  if(yatsu){ const y = yatsu[1].replace(ANSWER_STRIP, ''); if(y.length >= 2 && !ANSWER_STOP.includes(y)) return y; }
  /* 「好きな食べ物は〇〇」「一番好きなのは〇〇」 */
  const after = t.replace(/[\s]/g, '').match(/(?:一番)?(?:好きな|すきな)[^はっ、。]{0,6}(?:は|って)([^、。,.!?…]{1,16}?)(?:かな|だよ|です|だね|かも)?[!?。…]*$/);
  if(after && after[1].length >= 1 && !ANSWER_STOP.includes(after[1])) return after[1];
  /* いちばん前に出てくる動詞の前の言葉を使う */
  let best = null, bestAt = Infinity;
  verbs.forEach(v => {
    const i = t.indexOf(v);
    if(i <= 0 || i >= bestAt) return;
    let seg = t.slice(0, i).split(/[、。,.!?…]/).pop().trim().replace(/(を|が|に|は|も|なら|とか|だけ|ばっかり|のが)$/, '');
    seg = seg.replace(/(を|が|に|は|も)?(昔から|ずっと|よく|最近|毎日|いつも|たまに|けっこう|結構|死ぬほど|めちゃくちゃ|めっちゃ|めちゃ|すっごく|すごく|とても|かなり|本当に|ほんとに|マジで|まじで|超|大)$/, '').replace(/(を|が|に|は|も)$/, '').replace(ANSWER_STRIP, '');
    const soft = ['かな','だよ','です'].includes(v);
    const nounLike = !/[をがにはのへでや]/.test(seg.slice(1)) && !/(る|た|い|う|く|す|ない)$/.test(seg);
    if(seg.length >= 1 && seg.length <= (soft ? 12 : 16) && (!soft || nounLike) && !ANSWER_STOP.includes(seg) && !/^[ぁ-ん]{1,2}$/.test(seg) && !/(ない|なん|でも)$/.test(seg)){ best = seg; bestAt = i; }
  });
  return best;
}
/* 部活の答え：「鉄道研究部」「落語研究会」「eスポーツ部」のように、部・会まで含めて拾う */
function extractClub(text){
  const m = (text || '').normalize('NFKC').match(/([A-Za-z0-9ァ-ヺー一-鿿ぁ-ゟ]{1,10}?(部|研究会|同好会|サークル))/);
  return m ? m[1].replace(ANSWER_STRIP, '') : null;
}
function nicheOf(text){
  const t = (text || '').normalize('NFKC').replace(/<[^>]*>/g, ' ');
  const place = PLACES.find(x => t.includes(x)) || null;
  const m = t.match(/([A-Za-z0-9゠-ヿ一-鿿ぁ-ゟ・ー\- ]{1,24}?)(?:っていう|という|って)([^\s、。,!?…]{1,14}?)(?:が|を|に|は|も|で|、|。|!|\?|$)/);
  if(m && NICHE_CAT_HINT.test(m[2])){
    const name = m[1].replace(/^.*(にある|の近くの|で食べた)/, '').replace(ANSWER_STRIP, '').trim();
    if(name && !NICHE_STOP.includes(name)) return {name, cat:m[2], place};
  }
  const latin = (t.match(/[A-Za-z][A-Za-z0-9\-]*(?: [A-Za-z][A-Za-z0-9\-]*)*/g) || []).find(w => w.length >= 2 && w.length <= 24 && !/(.)\1{3,}/.test(w) &&
    !NICHE_LATIN_STOP.includes(w) && !NICHE_LATIN_STOP.includes(w.toUpperCase()) && !Object.values(COMBO_SUBJECTS).some(v => v.items.some(i => i.toUpperCase() === w.toUpperCase())) && !w.toLowerCase().split(/[\s\-]+/).some(x => SP_EN_WORDS.includes(x) || SP_ROMAJI.includes(x)));
  if(latin) return {name:latin, cat:null, place};
  return place ? {name:null, cat:null, place} : null;
}
function titleOf(text){
  let t = (text || '').normalize('NFKC').replace(/\s+/g, '').replace(/[!?。、…〜~ーw.]+$/, '');
  t = t.replace(/((が|は)?(一番|いちばん)?(大好き|好き|すき))?(だよ|です|かな|かなあ|だね|とか|かも|ですね|だな)?$/, '').replace(ANSWER_STRIP, '');
  if(t.length < 2 || t.length > 15 || /^[0-9.]+$/.test(t)) return null;
  const W = '[一-鿿々ァ-ヺーA-Za-z0-9・]+';
  const plain = new RegExp(`^${W}(の${W})*[めりきみし]?$`).test(t);
  /* 「と・に・は・が」でつながるタイトル（「千と千尋の神隠し」「君の名は」）は短いものだけ */
  const joined = t.length <= 12 && /[一-鿿々]/.test(t) && new RegExp(`^${W}([のとにはが]${W})+([のとにはが]|[めりきみし])?$`).test(t) && !/(が|は)(苦手|得意|好き|嫌い|大変|無理)/.test(t);
  if(!plain && !joined) return null;
  if(TITLE_STOP.some(w => t.startsWith(w)) || ANSWER_STOP.includes(t) || isNotName(t)) return null;
  return t;
}
function detectIntent(text){
  const t = (text || '').normalize('NFKC').replace(/\s+/g, '');
  if(INTENT_RELISTEN.test(t)) return 'relisten';
  if(INTENT_OPINION.test(t)) return 'opinion';
  if(INTENT_WHY.test(t)) return 'why';
  /* 相づちは短い返事のときだけ（長い文の「だよね」「そうなんだ」は相づち扱いにしない） */
  /* 相づち：相づちの言葉を取り除くと、ほとんど何も残らない返事だけ（「大変そうだね、無理しないでね」は相づちではない） */
  if(INTENT_BACKCHANNEL.test(t)){
    const rest = t.replace(new RegExp(INTENT_BACKCHANNEL.source, 'g'), '').replace(/[、。,.!?…〜~ー]/g, '');
    if(rest.length <= 4) return 'backchannel';
  }
  return null;
}
/* 関係ない返事の中から、美月が拾う言葉（カタカナ語か、2文字以上の漢字） */
function offTalkWord(text, names){
  if(names && names.length) return names[0];
  const t = (text || '').normalize('NFKC');
  const k = (t.match(/[ァ-ヺー]{2,}/g) || []).find(w => !/^ー+$/.test(w) && !NG.some(x => norm(x) === norm(w)) && !['キモ','ガチ','マジ','クソ','ブス'].includes(w));
  if(k) return k;
  return (t.match(/[一-鿿]{2,}/g) || []).find(w => !OFFTALK_STOP.includes(w)) || null;
}
function offTalkLine(ctx, text, names){
  const t = (text || '').normalize('NFKC');
  const kind = ctx.type === 'consult' ? 'consult' : (ctx.asks || ctx.kind === 'askback') ? 'asks' : ctx.id === 'tease' ? 'tease' : 'chat';
  const pickKind = (group) => group[kind] || group.chat || group.other;
  if((S.session && S.session.offTalkCount || 0) >= 2) return {line:OFFTALK.again, word:null, why:'関係ない返事が続いた'};
  if(/^((草|笑|w|ｗ|lol|LOL)+|[\p{Extended_Pictographic}\s]*\p{Extended_Pictographic}[\p{Extended_Pictographic}\s]*)$/u.test(t.replace(/[!?！？。、…]/g, ''))) return {line: kind === 'consult' ? OFFTALK.laugh.consult : OFFTALK.laugh.other, word:null, why:'笑っているだけ'};
  if(/(眠い|ねむい|眠たい|ねむたい)/.test(t)) return {line: kind === 'consult' ? OFFTALK.sleepy.consult : OFFTALK.sleepy.other, word:null, why:'眠いと言った'};
  if(/(お腹すいた|おなかすいた|腹減った|はらへった|お腹減った)/.test(t)) return {line: kind === 'consult' ? OFFTALK.hungry.consult : OFFTALK.hungry.other, word:null, why:'お腹すいたと言った'};
  const w0 = offTalkWord(text, names);
  const word = w0 && !(S.loop && S.loop.heard && S.loop.heard.includes(w0)) ? w0 : null;
  if(word) return {line:pickKind(OFFTALK.word), word, why:`関係ない言葉「${word}」`};
  return {line:pickKind(OFFTALK.general), word:null, why:'話題と関係ない'};
}
function crossSubject(text, sub){
  const cur = COMBO_SUBJECTS[sub];
  if(!cur) return null;
  const t = (text || '').normalize('NFKC');
  /* カタカナ語の途中の一致（「メロンパン」の「パン」）は、カタカナ語全体を拾う */
  const found = w => {
    const i = t.indexOf(w);
    if(i === -1) return null;
    let a = i, b = i + w.length;
    if(/^[ァ-ヺー]+$/.test(w)){ while(a > 0 && isKata(t.charAt(a - 1))) a--; while(b < t.length && isKata(t.charAt(b))) b++; }
    return t.slice(a, b);
  };
  let best = null;
  for(const [k, v] of Object.entries(COMBO_SUBJECTS)){
    if(k === sub) continue;
    const hits = v.items.filter(i => !cur.items.includes(i)).map(found).filter(Boolean);
    if(t.includes(v.word) && !t.includes(cur.word)) hits.push(v.word);
    if(hits.length && (!best || hits.length > best.count)) best = {hit:hits[0], word:v.word, count:hits.length};
  }
  return best;
}

/* ---------- 特別な入力：話題とは別に、まず受け止める必要がある返事 ----------
   あいさつ・お礼・謝る・待って・「聞いてる？」・別れのあいさつ・名前の間違い・ゲームの話（メタ発言）・
   いきなりの告白やプロポーズ・皮肉・英語やローマ字 */
/* mode：'reply'（美月の話への返事）／'question'（主人公の質問の番） */
/* 「付き合ってください」「好きです。付き合ってください」：告白（頼みごとにしない） */
const PROPOSE_RE = /^(ずっと)?(好きです|好きだ|好きでした|大好きです|大好きだ)?[。、,!！]*(俺と|僕と|私と|自分と)?(付き合って|つきあって)(ください|下さい|ほしい|くれ)/;
function specialInput(text, mode, lv){
  const tl = (text || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  const n = norm(text);
  const core = n.replace(SP_ADDRESS, '').replace(/[!?。、,.…〜~ーw]+$/, '');
  const mk = (kind, delta, why, o) => Object.assign({kind, delta, why, line:SPECIAL_REACT[kind], retry:mode === 'reply', stay:mode === 'question'}, o || {});
  /* 別れのあいさつ（会話を終える） */
  if(/^(もう)?(会話|話|はなし)(を)?(やめ|おわり|終わり|終わる)/.test(core) || /(飽きた|あきた|つまんない|つまらない)から(やめ|帰)/.test(core)) return mk('quit', -2, '会話をやめると言った', {bye:true, retry:false, stay:false});
  /* 「じゃあな、橘」「ふーん。じゃあ、またな」「じゃあ、また夜にな」：句読点と終わりの呼びかけ（名前）を外してから見る */
  const flat = core.replace(/[、。，,.．!！?？…〜~\s]/g, '').replace(new RegExp('(' + reAlt(MANNER.address || []) + ')$'), '');
  if(/^(じゃあね|じゃーね|じゃね|じゃあな|じゃーな|じゃあまた|じゃまた|それじゃ(あ)?(また|な|ね)|さよなら|さようなら|ばいばい|バイバイ|またね|また明日|またあした|おやすみ|帰るね|帰るわ|もう行く|もういく|そろそろ行く|そろそろ帰)/.test(flat)
    || /(じゃあね|じゃーね|じゃあな|じゃーな|さよなら|さようなら|ばいばい|またね|またな|また明日な?|またあした|またあとでな?|また後でな?|また今度な?|また夜にな?|帰るね|帰るわ|もう行くよ|そろそろ行くよ|そろそろ行くわ)$/.test(flat)
    /* 「じゃ、そろそろ帰るわ。コーヒーうまかった」：あとにひとことが続いていても、「そろそろ・もう＋帰る・行く」と言い切っていれば別れ（「もう帰るの？」は聞いているだけ） */
    || /(そろそろ|もう)(帰る|かえる|帰ろ|行く|いく|行こ|戻る|もどる|落ちる|おちる)(わ|ね|よ|かな|か(?!ら)|$)/.test(flat)) return mk('bye', -1, '別れのあいさつをした', {bye:true, retry:false, stay:false});
  /* ネットの言葉で笑っただけ（「草」「それは草」「www」）：ヒロインごとの返し（laugh） */
  if(/^(それは|これは|まじで|ガチで|がちで)?(草|くさ|大草原|ワロタ|わろた|笑|w+)$/.test(tl.replace(/[!?！？。、,.…〜~ー]+$/, '')) && SPECIAL_REACT.laugh) return mk('laugh', 0, 'ネットの言葉で笑った（「草」など）');
  /* 謝る（長い文でも）。前の会話が気まずく終わっていたら（S.book.lastMood が bad）、仲直りの返し（sorryRepair）。
     そうでなくても、前のこと（「昨日は」「あれは」「からかって」）を謝ったら、それに返す（sorryPast） */
  if(/(ごめん|すまん|すまない|すみません|すいません|申し訳|悪かった|わるかった|許して|ゆるして)/.test(n)){
    if((S.book || {}).lastMood === 'bad' && SPECIAL_REACT.sorryRepair) return mk('sorryRepair', 4, '前の気まずい別れを謝った（仲直り）');
    if(/(昨日|きのう|この前|このまえ|この間|このあいだ|さっき|あの時|あのとき|あれは|変なこと|へんなこと|失礼|言いすぎ|言い過ぎ|からかって|笑って|わらって)/.test(n) && SPECIAL_REACT.sorryPast) return mk('sorryPast', 1, '前のことを謝った');
  }
  /* 図星のいじり（「絶対泣いてるだろ」「ほんとは照れてるでしょ」）：大きく照れる（bluff。点数は少しプラス） */
  if(/(絶対|ぜったい|本当は|ほんとは|ほんとうは|実は|じつは|もしかして)(泣いて|ないて|照れて|てれて|喜んで|よろこんで|楽しみにして|たのしみにして|寂しがって|さみしがって|怖がって|こわがって|うれしい|嬉しい|うれしかった|嬉しかった)(る|た|ない)?(だろ|でしょ|んでしょ|じゃん|よな|んだろ|ね)/.test(n) || /図星/.test(n)){
    if(SPECIAL_REACT.bluff) return mk('bluff', 1, '強がりを見抜いた（図星）');
  }
  /* 一緒に帰ろうと誘った（「一緒に帰らない？」「途中まで一緒に帰ろうぜ」）。2026-10-26 */
  if(/(一緒に|いっしょに|途中まで|駅まで|門まで)[^。！？!?]{0,6}(帰ら(ない|ねー|ん)|帰ろ|帰りません|帰りましょ)/.test(core) && SPECIAL_REACT.walkHome) return mk('walkHome', 2, '一緒に帰ろうと誘った');
  /* 手伝いの申し出（「一緒に選ぶの手伝おうか？」「荷物持とうか？」「駅まで送ろうか？」）：質問ではなく、申し出に返す（offer）。2026-10-26 */
  if(/(手伝おう|手伝ってあげよう|手伝ってやろう|手伝いましょう|持とう|持ってあげよう|貸そう|貸してあげよう|送ろう|送ってあげよう|教えてあげよう|教えようか)(か|かな)?[?？!！]*$/.test(core) && SPECIAL_REACT.offer) return mk('offer', 2, '手伝いを申し出た');
  /* 頼みごと（「配信に出てくれない？」「萌え萌えキュンってやってよ」）：質問ではなく、頼まれたことに返す（request）。
     「教えて」「聞かせて」は質問なので、ここでは見ない */
  if(/(出て|でて|やって|来て|きて|描いて|かいて|歌って|うたって|踊って|おどって|作って|つくって|見せて|みせて|言って|なって|呼んで|よんで|撫でて|なでて|手伝って|てつだって|付き合って)(くれない|くれる|くれ$|くれよ|ほしい|欲しい|ください|下さい|もらえ|くんない|よ$|よ[!！?？]|みて)/.test(core) && !PROPOSE_RE.test(core) && SPECIAL_REACT.request) return mk('request', 0, '頼みごとをした');
  /* ゲームの話（メタ発言） */
  const meta = tl.match(new RegExp('(好感度|セーブ|ゲームオーバー|ロードして|リセットして|フラグ|選択肢|npc|' + NAME_RE.you + 'は?ai|aiですか|aiなの|システムのルール|プログラム(?:なの|でしょ|ですか))'));
  if(meta) return mk('meta', 0, `ゲームの話（「${meta[1]}」）をした`, {offword:meta[1].replace(new RegExp('^' + NAME_RE.you + 'は?'), '').toUpperCase() === 'AI' ? 'AI' : meta[1]});
  /* 名前の間違い */
  if(!NAME_RE.own.test(n) && NAME_RE.wrong.test(n)) return mk('wrongName', -3, '名前を間違えた');
  /* いきなりの告白・プロポーズ（主人公の質問の番では「告白」の質問として扱う） */
  if(mode === 'reply' && (/(結婚して|結婚しよう|けっこんして|でーとしよう|でーとして|愛してる|あいしてる)/.test(core) || PROPOSE_RE.test(core) || new RegExp('^(' + reAlt(MANNER.address) + '|君|きみ|あなた)が(好き|大好き)').test(n.replace(/^(ねえ|ねぇ|あの)[、,]?/, '')))){
    return mk('proposal', lv >= 4 ? 2 : -2, lv >= 4 ? 'いきなり告白した（仲が良いので照れる）' : 'いきなり告白した（まだ早いので困らせた）');
  }
  /* 皮肉（「はいはい、すごいすごい」） */
  if(/^(はいはい|へいへい)/.test(n) || /(すごい|すげー|えらい|さすが)[、,]?(すごい|すげー|えらい|さすが)/.test(n) || /[（(]棒[）)]|棒読み/.test(tl)) return mk('sarcasm', -4, '適当な返事（皮肉っぽい）', {retry:false, stay:false});
  /* 顔文字だけの返事（「(^^)」「(´・ω・｀)」） */
  const raw = (text || '').trim();
  /* 絵文字だけの返事（「😊」「😢」）も同じ（2026-10-26） */
  const emojiOnly = /^[\p{Extended_Pictographic}‍️\s]+$/u.test(raw) && /\p{Extended_Pictographic}/u.test(raw);
  if(emojiOnly || /^[(（][^ぁ-んァ-ヶ一-鿿A-Za-z0-9]{1,15}[)）][!?！？。…wｗ]*$/.test(raw) || /^(\^\^|\^_\^|\^o\^|orz|T_T|TT|;;|><)+[!?！？。…]*$/i.test(raw)){
    const sad = /[´｀;；]|T_T|TT|orz|😢|😭|😞|😔|😿|😥|😰|💧|🥺|😓/iu.test(raw);
    return mk(sad ? 'kaoSad' : 'kaoSmile', 0, sad ? '顔文字（しょんぼり）だけの返事' : '顔文字（にこにこ）だけの返事');
  }
  /* プログラムのような入力（「<script>」「{name}」） */
  if(/<\/?[a-z][^>]*>|\{[a-z]+\}/i.test(text || '')) return mk('symbols', -2, '記号やプログラムのような入力');
  /* 英語・ローマ字だけの返事 */
  if(!/[ぁ-んァ-ヶ一-鿿]/.test(tl)){
    const words = (text || '').normalize('NFKC').toLowerCase().split(/[^a-z]+/).filter(Boolean);
    const thanks = /^(thanks|thankyou|thankyousomuch|thx|arigatou?|arigato|sankyu)$/.test(words.join(''));
    if(thanks) return mk('thanks', 0, 'お礼を言った（英語・ローマ字）');
    /* よく打たれる英語は、日本語と同じように読む（「I love you」＝告白、「sorry」＝謝る、「hi」＝あいさつ、「bye」＝別れ） */
    const en = words.join('');
    if(/^(i)?(love|luv)(you|u|ya)(so)?(much)?$/.test(en)) return mk('proposal', lv >= 4 ? 2 : -2, lv >= 4 ? '英語で告白した（仲が良いので照れる）' : '英語で告白した（まだ早いので困らせた）');
    if(/^(im|iam)?sorry$/.test(en)) return (S.book || {}).lastMood === 'bad' && SPECIAL_REACT.sorryRepair ? mk('sorryRepair', 4, '前の気まずい別れを謝った（英語）') : mk('sorry', 0, '謝った（英語）');
    if(/^(hello|hi|hey|yo|hiya)$/.test(en)) return mk('greet', 0, 'あいさつをした（英語）');
    if(/^(thankyou|thanks|thx|ty|thankyousomuch|thanksalot)$/.test(en)) return mk('thanks', 0, 'お礼を言った（英語）');
    if(/^(bye|byebye|goodbye|seeyou|seeya|cya|goodnight|gn)$/.test(en)) return mk('bye', -1, '別れのあいさつをした（英語）', {bye:true, retry:false, stay:false});
    if(words.length && words.every(w => /^(lol|lmao)$/.test(w))) return null;
    if((words.length >= 2 && words.some(w => SP_EN_WORDS.includes(w))) || words.some(w => SP_ROMAJI.includes(w))) return mk('english', 0, '英語・ローマ字だけの返事');
  }
  /* ど忘れ（「うーん、あれなんだっけ…」） */
  if(/^(うーん|えっと|あれ|あー|んー)?[、,]?(あれ)?[、,]?(なんだっけ|何だっけ|ど忘れした|忘れちゃった|忘れた|思い出せない)$/.test(core)) return mk('forgot', 0, 'ど忘れした');
  /* そっけない聞き返し（「で？」「だから？」） */
  if(/^(で|だから|それが|だから何|だからなに|それがどうしたの|それがなに)$/.test(core) && /[?？]/.test(tl)) return mk('curtQ', -2, 'そっけない返事（「で？」）', {retry:false, stay:false});
  /* 質問の番の「なんで？」だけ */
  if(mode === 'question' && /^(なんで|何で|どうして|なぜ)$/.test(core)) return mk('whyQ', 0, '何について「なんで？」か分からない');
  /* 短いあいさつ・お礼など（受け止めてから話を戻す） */
  if(core.length > 14) return null;
  if(/^(こんにちは|こんにちわ|こんばんは|こんばんわ|おはよう|おはようございます|やあ|はろー|hello|hi|ちわっす|どうも)$/.test(core)) return mk('greet', 0, 'あいさつをした');
  if(/^(ありがとう|ありがと|さんきゅー|さんきゅ|あざす|あざっす|あざまる|どうもありがとう|感謝)(ございます)?(ね|な)?$/.test(core)) return mk('thanks', 0, 'お礼を言った');
  if(/^(ごめん|ごめんね|ごめんなさい|すみません|すいません|すまん|悪い|わるい|申し訳ない)$/.test(core)) return mk('sorry', 0, '謝った');
  if(/^(ちょっと|ちょ)?(待って|まって|待ってて|まってて)(ね|くれ|ください)?$/.test(core)) return mk('wait', 0, '待ってと言った');
  if(/^(ちゃんと)?(聞いてる|きいてる|聞こえてる|きこえてる)(の)?$/.test(core)){
    const o = mk('listen', 0, '「聞いてる？」と言った');
    if(mode === 'question') o.line = SPECIAL_REACT.listenQ;
    return o;
  }
  return null;
}
/* 配信でよく打たれるネットの言葉を、ふつうの言い方に直してから読む（2026-10-26）：
   「それは草。〜」「〜は草」→「面白い」、文の終わりの笑い（「w」「（笑）」「笑」）は外す、「ガチで」→「本当に」、「それな」→「わかる」。
   笑っただけの文（「草」「それは草」「www」）は直さない（specialInput の laugh がそのまま受け止める） */
function slangNorm(text){
  const t0 = String(text == null ? '' : text);
  let t = t0.normalize('NFKC');
  if(/^(それは|これは|まじで|マジで|ガチで)?(草|大草原|ワロタ|w+|笑)[。!！]*$/.test(t)) return t0;
  t = t.replace(/^(それは|これは|まじで|マジで)草[。、!！\s]*(?=[^。、!！\s])/, '面白い。').replace(/は草(?=[。、!！?？]|$)/g, 'は面白い').replace(/(草生える|大草原)/g, '面白い');
  t = t.replace(/(?:(?<=[ぁ-んァ-ヶ一-鿿ー。、！？!?])w+|(?<=[ぁ-んァ-ヶーw。、！？!?])笑|\(笑\))+(?=[。！？!?…\s]*$)/u, '');
  t = t.replace(/ガチで|がちで/g, '本当に').replace(/それな/g, 'わかる').replace(/エモい/g, '感動した').replace(/尊い/g, 'すてき');
  /* 言いかえがなければ、元の文のまま（顔文字の「´」などを、NFKC で崩さない） */
  if(t === t0.normalize('NFKC')) return t0;
  return t.replace(/[。、！？!?…\s]/g, '') ? t : t0;
}
/* 半角カタカナだけの文（「ｶﾗｱｹﾞｶﾞｽｷﾀﾞﾖ」）は、ひらがなに直して読む */
function fixHalfKana(text){
  if(/^[｡-ﾟ\s!?！？。、…]+$/.test(text || '')) return text.normalize('NFKC').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  return text;
}
/* NGや悪い言葉の誤作動を防ぐ：「クソ面白い」（乱暴だが褒めている）、「ブスっとした」、「うざいくらい元気」 */
function softenHits(hits, n){
  let crude = null;
  for(let i = hits.length - 1; i >= 0; i--){
    const h = hits[i], after = n.slice(h.end, h.end + 4), k = norm(h.raw);
    if(h.kind === 'ng' && k === 'くそ' && /^(面白|おもしろ|うま|美味|かわい|可愛|楽し|たのし|最高|すご|凄|やば|いい|良)/.test(after)){ crude = h.raw; hits.splice(i, 1); }
    else if(h.kind === 'ng' && k === 'ぶす' && /^っ/.test(after)) hits.splice(i, 1);
    else if(h.kind === 'neg' && /^[いく]?(くらい|ぐらい|ほど)/.test(after)) hits.splice(i, 1);
  }
  /* 「手伝おうと思ったけどやめた」：「けど」の後ろでやめていたら、前の良い言葉は否定の意味 */
  const quit = n.match(/(けど|けれど|けども)(やっぱり?|やっぱ|結局)?(やめ|しなかっ|しないこと|行かなかっ|いかなかっ|できなかっ|無理|むり)/);
  if(quit) hits.forEach(h => { if(h.end <= quit.index && (h.kind === 'rule' || h.kind === 'pos')) h.negated = true; });
  return crude;
}
let FAMOUS = null;
function famousList(){
  if(FAMOUS) return FAMOUS;
  FAMOUS = [];
  for(const [head, arr] of Object.entries(FAMOUS_DATA)){
    const [cs, groupWord] = head.split(':');
    const cats = cs.split('/');
    arr.forEach(e => {
      const [names, genre, catword] = e.split(':');
      const al = names.split('|');
      al.forEach(a => FAMOUS.push({key:norm(a), alias:a, name:al[0], cats, genre:genre || null, catword:catword || groupWord}));
    });
  }
  FAMOUS.sort((a, b) => b.key.length - a.key.length);
  return FAMOUS;
}
/* 文の中の有名な名前（カタカナ・英字の名前は、長い言葉の途中には当てない） */
function famousOf(text){
  const n = norm(text), t = (text || '').normalize('NFKC').replace(/\s+/g, '');
  for(const f of famousList()){
    if(f.key.length < 2) continue;
    const kata = /^[ァ-ヺー・]+$/.test(f.alias.normalize('NFKC')), latin = /^[\x20-\x7e×]+$/.test(f.alias);
    for(let i = n.indexOf(f.key); i !== -1; i = n.indexOf(f.key, i + 1)){
      const end = i + f.key.length;
      if(kata && (isKata(t.charAt(i - 1)) || isKata(t.charAt(end)))) continue;
      if(latin && (/[A-Za-z]/.test(t.charAt(i - 1)) || /[A-Za-z]/.test(t.charAt(end)))) continue;
      return f;
    }
  }
  return null;
}
function famousVars(f, cat){ return {fam:f.alias, genre:f.genre || '', genreof: f.genre ? f.genre + 'の' : '', catword: (!cat || cat === f.cats[0]) ? f.catword : (PROBE_CATWORD[cat] || f.catword), tried:({movie:'観た', anime:'観た', book:'読んだ', game:'やった', music:'聴いた', food:'食べた'})[cat] || '観た'}; }
function famousMood(f){ return f.genre && HERO_SCARED.includes(f.genre) ? 'scared' : f.genre && HERO_LIKES.includes(f.genre) ? 'like' : 'known'; }
function learnedVars(w, v){ return {detail:w, genreof: v.genre ? v.genre + 'の' : '', catword: v.catword || PROBE_CATWORD[v.cat] || 'もの'}; }
/* 文の中に、前に教えてもらった言葉があるか */
function findLearned(text){
  const n = norm(text), L = (S.book && S.book.learned) || {};
  const w = Object.keys(L).filter(k => k.length >= 2 && n.includes(norm(k))).sort((a, b) => b.length - a.length)[0];
  if(w) return {word:w, v:L[w]};
  /* 略した言い方（「崖の上のポニョ」→「ポニョ」、「宇多田ヒカル」→「ヒカル」）：「の」「と」で区切った最初か最後の部分、またはカタカナ3文字以上の部分 */
  for(const k of Object.keys(L)){
    const parts = k.split(/[のと・\s]/).filter(Boolean);
    const alias = [parts[0], parts[parts.length - 1]].concat(k.match(/[ァ-ヺ][ァ-ヺー]{2,}/g) || [])
      .filter(a => a && a !== k && (/^[ァ-ヺー]{3,}$/.test(a) || /^[一-鿿々]{2,}$/.test(a) || /^[A-Za-z0-9]{3,}$/.test(a)));
    if(alias.some(a => n.includes(norm(a)))) return {word:k, v:L[k]};
  }
  return null;
}
/* 深掘りするほど「固有の名前らしい」か（「将棋」「原神」のような短い一般的な言葉では聞かない） */
function probeWorthy(w){
  if(!w || /^[0-9]+$/.test(w) || famousOf(w) || isNotName(w)) return false;
  /* 文のかけら（「四宮はこの店のメニューで何が一番」）は名前ではない：長すぎる・聞く言葉が入っている・ヒロインの名前が入っている */
  if(w.length > 12 || /(何|なに|どこ|いつ|誰|だれ|どう|どれ|どんな)/.test(w) || (NAME_RE.you && new RegExp(NAME_RE.you).test(w))) return false;
  const known = [].concat(FOODS, SWEETS, HOBBIES, ...Object.values(COMBO_SUBJECTS).map(v => v.items));
  if(known.some(k => k === w)) return false;
  return (/[A-Za-z]/.test(w) && w.replace(/[^A-Za-z0-9]/g, '').length >= 4) || /[ァ-ヺ][ァ-ヺー・]{2,}/.test(w) || w.length >= 4;
}
/* 深掘りの準備：美月のセリフと、答えを受け取る場面 */
function makeProbe(name, ctx){
  const sub = ctx.comboSub || (ctx.kind === 'askback' ? ASK_CROSS_SUB[ctx.id] : null) || (COMBO_SUBJECTS[ctx.subject] ? ctx.subject : null) ||
    (ctx.subject === 'sport' || ctx.id === 'sports' || ctx.id === 'club' ? 'sport' : null);
  const memoKey = sub ? ((COMBO_SUBJECTS[sub] || {}).memoKey || ({food:'food', sport:'sport'})[sub] || null) : (ctx.id === 'hobby' || ctx.id === 'weekend' ? 'hobby' : null);
  const vars = {detail:name, probeq: sub ? PROBE_KNOWN_Q[sub] : ''};
  const line = sub ? PROBE_ASK_KNOWN : PROBE_ASK_UNKNOWN;
  return {line, vars, ctx:{id:'probe', kind:'probe', type:'chat', label:`${HERO.given}の深掘り：「${name}」ってなに？`, rules:[], react:null, reactName:null,
    vocab:[], answerVerbs:null, relatedReact:ASKBACK_ACK, talk:line, retry:PROBE_RETRY, asks:true, vars, fallbackDelta:0, subject:sub || ctx.subject,
    probe:{name, sub, memoKey}}};
}
/* 深掘りへの答え（説明）を判定する */
function judgeProbe(text, ctx){
  text = fixHalfKana(text);
  const n = norm(text), lv = heroLv(), pr = ctx.probe;
  const hits = scan(n, [], text);
  softenHits(hits, n);
  /* NGワード・別れのあいさつなど・同じ文の繰り返しは、ふつうの返事と同じに扱う */
  if(hits.some(h => h.kind === 'ng') || specialInput(text, 'reply', lv) || S.loop.repeat) return judgeReply(text, ctx);
  const notes = [`深掘りへの答え：「${pr.name}」の説明`], hints = [];
  const t = (text || '').normalize('NFKC');
  const core = t.replace(/[\s、。,.!?…〜~]/g, '');
  /* 種類（映画・漫画・お店…） */
  let cat = null, catHit = null;
  for(const [k, ws] of Object.entries(PROBE_CAT)){ const w = ws.find(x => t.includes(x)); if(w){ cat = k; catHit = w; break; } }
  /* 趣味などを聞いた場面の「神社」「お店」は、場所そのものではなく説明の一部（「神社でハンコを集める」） */
  if(!pr.sub && cat === 'place' && /(る|た|の|んだ|よ)$/.test(core.replace(/(だよ|です)$/, ''))){ cat = null; catHit = null; }
  /* ジャンル（ジブリ、ホラー、ラーメン…）：説明に出てきた辞書の言葉。種類が分かっていれば、その種類の言葉だけ */
  let genre = null, gsub = null;
  for(const [k, v] of Object.entries(COMBO_SUBJECTS)){
    const lim = cat || pr.sub; if(lim && COMBO_SUBJECTS[lim] && k !== lim) continue;
    /* 種類を表す言葉（「アニメ映画」「カードゲーム」）より、ジャンル名（「ジブリ」）を優先する */
    const catLike = i => Object.values(PROBE_CAT).some(ws => ws.some(x => i.includes(x)));
    const it = v.items.filter(i => t.includes(i)).sort((a, b) => (catLike(a) - catLike(b)) || (b.length - a.length))[0];
    if(it && (!genre || k === (cat || pr.sub))){ genre = it; gsub = k; }
  }
  if(!genre){ const lk = HERO_LIKES.concat(HERO_SCARED).find(w => t.includes(w)); if(lk) genre = lk; }
  if(!cat) cat = gsub || null;
  /* 種類の言葉はないが、ちゃんと説明している（「魚の女の子の話」） */
  const described = !genre && (!cat || !catHit) && core.length >= 6 && !/^(わからない|分からない|知らない|秘密|ひみつ|なんでもない|いいよ|別に)/.test(core);
  if(!cat && (described || genre) && pr.sub) cat = pr.sub;
  const rude = /(知らないの|しらないの|常識|そんなことも|有名じゃん|有名だよ|知らないとか)/.test(core);
  /* はぐらかし（「美月さんこそ何が好きなの？」）・あいまいな説明（「あれだよ、あれ」「いろいろあるやつ」）は説明にしない */
  const dodge = !catHit && !genre && (/[?？]/.test(t) || NAME_RE.dodge.test(core) || /(何|なに)だと思う/.test(core));
  const vagueEx = !catHit && !genre && /(いろいろ|色々|あれだよ|あれあれ|あれ、あれ|いい感じ|普通の|そういうやつ|なんていうか|なんとなく)/.test(t);
  if(dodge || vagueEx){
    const lineX = rude ? PROBE_REACT.rude : dodge ? PROBE_REACT.dodge : PROBE_REACT.vague;
    notes.push(rude ? '説明せずに「知らないの？」と言った −2' : dodge ? 'はぐらかした（説明していない）ので、覚えずに終える ±0' : 'あいまいな説明なので、覚えずに終える ±0');
    const d0 = rude ? -2 : 0;
    return {delta:d0, grade:gradeOf(d0), line:lineX, notes, hints:[], vars:Object.assign({}, ctx.vars, {detail:pr.name}), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:null, forceRetry:false, reask:false, offTalk:false, probeDone:true};
  }
  const explained = !!(cat || genre || described);
  let base = 0, line;
  /* 呼び方：音楽・人・場所は説明に出た言葉（バンド、歌手、神社）を使う。ジャンルが種類の言葉そのもの（アニメ、漫画、カードゲーム）なら、それを呼び方にする */
  let catword = (['music', 'person', 'place'].includes(cat) && catHit) ? catHit : (PROBE_CATWORD[cat] || 'もの');
  const isCatWord = w => Object.values(PROBE_CAT).some(ws => ws.some(x => w.includes(x)));
  if(genre && (genre.includes(catword) || catword.includes(genre) || isCatWord(genre))){ if(genre.length >= catword.length || isCatWord(genre)) catword = genre; genre = null; }
  const vars = {detail:pr.name, genre, catword, tryit:PROBE_TRY[cat] || '調べてみる'};
  if(!explained){
    base = rude ? -2 : 0;
    line = rude ? PROBE_REACT.rude : PROBE_REACT.giveup;
    notes.push(rude ? '説明せずに「知らないの？」と言った −2' : '説明になっていないので、覚えずに終える ±0');
  } else {
    const shortOnly = core.replace(/(だよ|です|かな|だね|の|って)/g, '').length <= 3;
    base = shortOnly ? 0 : 2;
    notes.push(shortOnly ? `ひとことだけの説明（${PROBE_CATWORD[cat] || genre}） ±0` : `ちゃんと説明してくれた（${[genre, PROBE_CATWORD[cat]].filter(Boolean).join('の') || '説明あり'}） +2`);
    if(genre && HERO_SCARED.includes(genre)){ line = PROBE_REACT.scared; notes.push(`${HERO.given}の苦手なもの（${genre}） ±0`); }
    else if(genre && HERO_LIKES.includes(genre)){ base += 4; line = PROBE_REACT.like; notes.push(`${HERO.given}の好きなもの（${genre}） +4`); }
    else if(shortOnly && cat) line = PROBE_REACT.short;
    else if(genre && cat) line = PROBE_REACT.genre;
    else if(cat) line = PROBE_REACT.cat;
    else line = PROBE_REACT.desc;
    if(!vars.genre && line === PROBE_REACT.genre) line = PROBE_REACT.cat;
    if(rude){ base -= 2; notes.push('「知らないの？」と言った −2'); }
    /* 覚える：教えてもらった言葉、好きなもの（答えた内容） */
    const b = S.book; b.learned = b.learned || {};
    b.learned[pr.name] = {cat, genre, catword: explained && cat ? catword : null, desc: described ? core.slice(0, 16) : null, loop:(S.session && S.session.loopNo) || 1};
    notes.push(`メモ帳に記録：「${pr.name}」＝${genre ? genre + 'の' : ''}${cat ? catword : 'もの'}`);
    if(pr.memoKey){ S.memos[pr.memoKey] = pr.name; if(S.loop.cx) S.loop.cx.facts[pr.memoKey] = pr.name; notes.push(`記憶：${memoLabel(pr.memoKey)}＝${pr.name}`); }
  }
  const p = applyPersonality(n, lv, notes, hints);
  const delta = clamp(base + p, -10, 10);
  return {delta, grade:gradeOf(delta), line, notes, hints, vars:Object.assign({}, ctx.vars, vars), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:null, forceRetry:false, reask:false, offTalk:false, probeDone:true};
}
function subjectOfTopic(t){
  if(t.comboSub) return t.comboSub;
  if(t.gen) return GEN_SUB_SUBJECT[t.gen.sub] || t.gen.sub;
  if(t.factKey) return t.factKey === 'sport' ? 'sport' : t.factKey;
  return TOPIC_SUBJECT[t.followOf] || TOPIC_SUBJECT[t.id] || t.id;
}
function newContext(){
  return {subjects:[], heroAsked:[], playerAsked:[], answered:[], heroSaid:[], facts:{}, mood:'neutral',
    counts:{care:0, listen:0, joke:0, cold:0, curt:0}, lastSubject:null};
}
const addTo = (arr, v) => { if(v && !arr.includes(v)) arr.push(v); };
/* 返事の判定結果から、主人公の人柄の回数を数える */
function countTraits(r, delta){
  const c = S.loop.cx.counts, notes = (r.notes || []).join(' ');
  if(/性格「気遣い」|気遣う|心配|助けを申し出る|手伝/.test(notes)) c.care++;
  if(/聞き返している|続きを聞く|理由を話す/.test(notes)) c.listen++;
  if(/冗談で返す|ノリよく|開き直る|ボケた/.test(notes)) c.joke++;
  if(delta <= -4) c.cold++;
  if(r.wordOnly) c.curt++;
}
/* ルール4：美月の気持ちを更新する */
function updateMood(delta){
  const cx = S.loop.cx;
  cx.mood = delta >= 6 ? 'happy' : delta <= -4 ? 'hurt' : (cx.mood === 'hurt' && delta > 0 ? 'neutral' : cx.mood);
}
function contextText(){
  const cx = S.loop && S.loop.cx;
  if(!cx) return 'まだありません';
  const MOOD = {neutral:'普通', happy:'喜んでいる', hurt:'傷ついている'};
  const f = Object.keys(cx.facts).map(k => `${memoLabel(k)}＝${cx.facts[k]}`).join('、');
  return [`話した題材：${cx.subjects.join('、') || 'なし'}`, `${HERO.given}が聞いた：${cx.heroAsked.join('、') || 'なし'}`, `主人公が聞いた：${cx.playerAsked.join('、') || 'なし'}`,
    `主人公が答えた：${f || 'なし'}`, `${HERO.given}が話した自分のこと：${cx.heroSaid.join('、') || 'なし'}`, `${HERO.given}の気持ち：${MOOD[cx.mood]}`].join(' ／ ');
}

/* ---------- 美月のメモ帳（ゲーム全体で残る長期の記憶） ----------
   会話が終わったとき（別れ際）に、会話の文脈から大事なことを選んで書き込む */
/* answers：ヒロインが答えてくれたこと（質問のid → {label, text}）。メモ帳の画面に出す */
function newBook(){ return {facts:{}, traits:{care:0, listen:0, joke:0, cold:0, curt:0}, told:[], used:{}, loops:0, learned:{}, answers:{}}; }
function traitOn(k){ return (S.book.traits[k] || 0) >= TRAITS[k].need; }
function latestFact(k){ const a = S.book.facts[k]; return a && a.length ? a[a.length - 1] : null; }
/* 同じ記憶は、話題に出してから2回会話するまで出さない */
function bookReady(key){ return S.book.used[key] == null || S.book.loops - S.book.used[key] >= 2; }
function consolidate(){
  const cx = S.loop.cx, b = S.book, notes = [];
  Object.keys(cx.facts).forEach(k => {
    b.facts[k] = b.facts[k] || [];
    if(!b.facts[k].includes(cx.facts[k])){ b.facts[k].push(cx.facts[k]); notes.push(`${memoLabel(k)}＝${cx.facts[k]}`); }
  });
  Object.keys(cx.counts).forEach(k => { if(cx.counts[k]){ const before = traitOn(k); b.traits[k] += cx.counts[k]; notes.push(`${TRAITS[k].label} +${cx.counts[k]}${!before && traitOn(k) ? '（人柄として覚えた）' : ''}`); } });
  cx.heroSaid.forEach(x => addTo(b.told, x));
  Object.entries(b.learned || {}).filter(([, v]) => v.loop === S.session.loopNo && !v.noted).forEach(([w, v]) => { v.noted = true; notes.push(`教えてもらった言葉：${w}＝${v.genre ? v.genre + 'の' : ''}${v.catword || PROBE_CATWORD[v.cat] || 'もの'}`); });
  b.loops++;
  return notes;
}
/* ①②③から話題を1つ作る */
function buildGenTopic(need, sub, mood){
  const nd = GEN_NEEDS[need], sb = GEN_SUBJECTS[sub], md = GEN_MOODS[mood];
  const closer = (sb.closers && sb.closers[need] && sb.closers[need][mood]) || nd.closers[mood];
  const rules = nd.rules.slice();
  rules.splice(rules[0].delta < 0 ? 1 : 0, 0, sb.rule);
  return {
    id:`g_${need}_${sub}_${mood}`, gen:{need, sub, mood}, min:md.min, max:5, type:nd.type,
    label:`【①②③】${sb.short}（${nd.label}・${md.label}）`,
    genLabel:`話題の組み立て：①${nd.label} ②${sb.short} ③${md.label}`,
    lead:md.lead, talk:`${MOOD_EXPR[mood]}|${sb.phrase}${closer}`,
    rules, moodMods:md.mods, relatedReact:nd.related, vocab:sb.vocab.concat(nd.vocab),
    retry:nd.retry.replace('{short}', sb.short), notAnswerReact:nd.notAnswer || null
  };
}
function allGenTopics(){
  const out = [];
  Object.entries(GEN_SUBJECTS).forEach(([sub, sb]) => sb.needs.forEach(need => Object.keys(GEN_MOODS).forEach(mood => out.push(buildGenTopic(need, sub, mood)))));
  return out;
}
/* この会話で使える組み合わせから、ランダムに1つ選ぶ（同じ②はこの4回の会話で1回まで） */
function makeGenTopic(){
  const lv = heroLv();
  const used = (S.session && S.session.usedGenSubs) || [];
  /* rain：雨の日だけの題材（傘など。isRainy は使う側が用意する。なければ条件なし） */
  const rainy = typeof isRainy === 'function' ? isRainy() : true;
  const subs = Object.keys(GEN_SUBJECTS).filter(k => !used.includes(k) && !(GEN_SUBJECTS[k].rain && !rainy));
  if(!subs.length) return null;
  const sub = subs[Math.floor(Math.random() * subs.length)];
  const needs = GEN_SUBJECTS[sub].needs;
  const need = needs[Math.floor(Math.random() * needs.length)];
  const moods = Object.keys(GEN_MOODS).filter(k => lv >= GEN_MOODS[k].min);
  const mood = moods[Math.floor(Math.random() * moods.length)];
  return buildGenTopic(need, sub, mood);
}

/* 答え方の段階：0＝単語だけ、1＝文になっている、2＝会話を広げている */
/* 返事の中で、辞書のキーワード・呼びかけが占めている位置を調べる */
function coverage(text, hits, extraKws){
  const t = (text || '').normalize('NFKC').replace(/\s+/g, '');
  const n = norm(text);
  const covered = new Array(n.length).fill(false);
  const mark = (i, len) => { for(let j = i; j < i + len && j < n.length; j++) covered[j] = true; };
  hits.forEach(h => mark(h.i, h.end - h.i));
  (extraKws || []).concat(MANNER.address).forEach(k => {
    const nk = norm(k); if(!nk) return;
    let i = n.indexOf(nk);
    while(i !== -1){ mark(i, nk.length); i = n.indexOf(nk, i + 1); }
  });
  return {t, n, covered};
}
/* キーワード・呼びかけ・記号を取り除いたあとに残る「ひらがな」の文字数。
   カタカナや漢字だけの知らない単語（サラダ、寿司など）は数えない */
function uncoveredText(cov){
  let out = '';
  for(let i = 0; i < cov.t.length && i < cov.n.length; i++) out += cov.covered[i] ? ' ' : cov.t[i];
  return out;
}
function leftoverKana(cov){
  let count = 0;
  for(let i = 0; i < cov.t.length && i < cov.n.length; i++){
    if(!cov.covered[i] && /[\u3041-\u309f]/.test(cov.t[i])) count++;
  }
  return count;
}
/* 辞書にない3文字以上のカタカナ語を「具体的な名前」とみなす（バットマン、アベンジャーズなど）。
   よく使う普通のカタカナ語は除く */
function unknownNames(cov){
  const out = [], re = /[\u30a1-\u30fa\u30fc][\u30a1-\u30fc]{2,}/g;
  let m;
  while((m = re.exec(cov.t))){
    const w = m[0];
    if(/^ー+$/.test(w) || STOP_KATA.includes(w)) continue;
    let free = true;
    for(let i = m.index; i < m.index + w.length; i++) if(cov.covered[i]){ free = false; break; }
    if(free && !out.includes(w)) out.push(w);
  }
  return out;
}
function heardTokens(heard){
  const sents = (heard || '').normalize('NFKC').split(/(?<=[。!?…\n])/).map(x => x.trim()).filter(x => x && !/\?$/.test(x));
  const toks = [];
  sents.forEach(x => (x.match(/[\u30a1-\u30fa\u30fc]{3,}|[\u4e00-\u9fff]{2,}/g) || []).concat(ECHO_KANJI.filter(k => x.includes(k))).forEach(w => {
    if(!ECHO_STOP.includes(w) && !toks.includes(w)) toks.push(w);
  }));
  return toks;
}
function mannerOf(text, hits, kind, extraKws, heard){
  const t = (text || '').normalize('NFKC');
  /* 文末の「笑」「w」「草」や顔文字・記号は、文の終わり方の判定では無視する */
  const clean = c => c.replace(/(\(笑\)|笑|草|w+)+$/i, '').replace(/[^\p{L}\p{N}]+$/u, '');
  const clauses = t.split(/[、。,.!?…\s〜~]+/).map(clean).filter(Boolean);
  const core = clauses.join('');
  if(core.length <= 1 || MANNER.wordOnly.includes(core.toLowerCase())) return {level:0, signals:[], names:[], echoed:false};
  /* 空白や読点で区切った短い言葉を4つ以上並べただけのものは「単語の羅列」 */
  const parts = t.split(/[\s、,・]+/).filter(Boolean);
  if(parts.length >= 4 && parts.reduce((a, x) => a + x.length, 0) / parts.length <= 5) return {level:0, signals:[], names:[], echoed:false, list:true};
  /* 「へえへえへえ」のような同じ言葉の連打も同じ扱い */
  if(/^(.{1,4}){2,}$/.test(core)) return {level:0, signals:[], names:[], echoed:false, list:true};
  /* 返事で「？」付きのひらがなを含む短い問いかけ（「それで？」）は文として扱う */
  const askedWithKana = c => kind === 'reply' && t.includes(c + '?') && (c.match(/[\u3041-\u309f]/g) || []).length >= 2;
  const endsOk = c => MANNER.endings.some(e => c.endsWith(e)) || (kind === 'question' && MANNER.qEndings.some(e => c.endsWith(e))) || askedWithKana(c);
  const cov = coverage(text, hits, extraKws);
  const rest = leftoverKana(cov);
  let basis;
  if(clauses.some(endsOk)) basis = '文の終わり方';
  else if(kind === 'reply' && /(しい|い人|な人|る人|た人|てる|ている|いる|ある|たい)/.test(uncoveredText(cov))) basis = '「優しい人」のような形の答え';
  else if(rest >= 3) basis = `キーワード以外の言葉が${rest}文字`;
  else if(kind === 'reply' && /[^ぁ-ゟ]なら[^ぁ-ゟ]/.test(core)) basis = '「〇〇なら△△」の形の答え';
  else return {level:0, signals:[], names:[], echoed:false};
  const signals = [];
  if(new Set(clauses.filter(c => !ADDR_CLAUSE.test(c) && c.length >= 3)).size >= 2) signals.push('文が2つ以上');
  const names = unknownNames(cov);
  if(names.length) signals.push(`具体的な名前：${names[0]}`);
  let echoed = false;
  if(kind === 'reply' && heard){
    /* 判定のキーワードそのもの（映画など）を繰り返しただけのものは数えない */
    const echo = heardTokens(heard).filter(w => {
      const i = cov.t.indexOf(w);
      if(i === -1) return false;
      for(let k = i; k < i + w.length; k++) if(!cov.covered[k]) return true;
      return false;
    });
    if(echo.length){ signals.push(`相手の話に触れている：${echo[0]}`); echoed = true; }
  }
  const ex = MANNER.expand.filter(w => t.includes(w) && !(w === '特に' && /特に(ない|なし|何も|なにも|は)/.test(t)));
  if(ex.length) signals.push(`詳しく話している：${ex.slice(0, 2).join('、')}`);
  const kwCount = new Set(hits.filter(h => h.kind === 'rule' && !h.negated).map(h => h.k)).size;
  if(kwCount >= 2) signals.push('話題の言葉が2つ以上');
  /* 「？」だけでは聞き返しとみなさない。話題の言葉・相手の話・話の続きを聞く言葉のどれかが必要 */
  const related = hits.some(h => h.kind !== 'ng') || echoed || FOLLOW_WORDS.some(w => t.includes(w));
  if(kind === 'reply' && (MANNER.askback.some(w => t.includes(w)) || (t.includes('?') && related))) signals.push('聞き返している');
  return {level: signals.length ? 2 : 1, signals, basis, names, echoed};
}
const S = {
  aff:10, lv:null, bondPassed:[], gate:false, meetOn:false, deepOn:false, beatOn:false,
  name:'悠斗', keepMemory:true, hints:true, memos:{}, episodes:[], promises:[], book:newBook(), recent:[],
  loop:null, session:null, pendingStart:null, logCount:0, transcript:[], tid:0
};
const sleep = ms => Promise.resolve();

function lvOf(a){ return a>=80?5:a>=60?4:a>=40?3:a>=20?2:1; }
/* ---------- 仲良し度（好感度とは別に記録する段階） ----------
   S.gate が true（ゲーム本編の仕様）：仲良し度は S.lv に記録し、好感度は今の段階の上限（LV_CAP）で止まる。
     上限に届いたあと次に会うと3択の会話モードになり、合格すると仲良し度が1つ上がる。
     好感度が今の段階の下限（1つ下の段階の上限）を下回ると、仲良し度が1つ下がる。一度合格した段階は、上限に届けば試験なしで戻る。
   S.gate が false（会話エンジンだけを試すとき）：これまでどおり、好感度の数字から段階を決める */
const LV_CAP = {1:20, 2:40, 3:60, 4:80, 5:100};
/* 好感度から段階を決める（ちょうど上限の値は、下の段階の上限に届いた状態とみなす） */
function lvFromAff(a){ return lvOf(Math.max(0, a - 1)); }
/* その段階までに合格したことにする段階の一覧（テスト用に好感度を動かしたときなど） */
function passedUpTo(lv){ const out = []; for(let k = 2; k <= lv; k++) out.push(k); return out; }
function heroLv(){ return S.gate ? (S.lv || lvFromAff(S.aff)) : lvOf(S.aff); }
/* 返事のあとの段階（セリフの言い方を選ぶのに使う）。仲良し度があるときは、返事では段階は変わらない */
function lvAfter(delta){ return S.gate ? heroLv() : lvOf(clamp(S.aff + delta, 0, 100)); }
/* 今の段階の上限に届いているか（次に会うと3択の会話モード） */
function atCap(){ return !!S.gate && heroLv() < 5 && S.aff >= LV_CAP[heroLv()]; }
/* 出会いの会話：合流ボーナスと段階の名前 */
const MEET_BONUS = 2;
const MEET_BAND_JA = {1:'他人・知り合い', 2:'友達', 3:'気になる人・特別な人'};
/* 3択の会話モード：出す問題の数・合格に必要な正解の数・合格と不合格の好感度 */
const BOND_QUESTIONS = 3, BOND_PASS = 2, BOND_PASS_BONUS = 3, BOND_FAIL_PENALTY = -3;
/* 出会いの会話の段階：1＝他人・知り合い、2＝友達、3＝気になる人・特別な人 */
function meetBand(lv){ return lv >= 4 ? 3 : lv === 3 ? 2 : 1; }
/* ---------- 1つの話題を深く掘る（S.deepOn が true のときだけ）----------
   ヒロインの話題や聞き返しに、好きなものなどのはっきりした答えが返ってきたら、ヒロインがその答えについてもう一度聞く（なぜ・いつから・どんなところ）。
   はっきりした物がない答えには、短い答え（12文字まで・理由なし）のときだけ「それだけ？」と聞く。答えにもう理由があれば「なぜ」は聞かない。
   深掘りの分だけ返事の回数が1回増える。1回の会話で DEEP_PER_LOOP 回まで。深掘りへの答えは、理由（+3）・気持ち（+2）・くわしい話（+2）で加点。
   短い答えと、話を広げた答え（答え方の加点 +3）で差がつくように、基本の点数は小さめにしている */
const DEEP_PER_LOOP = 2;
const DEEP_KW = {
  reason:['から','ので','ため','きっかけ','理由','影響','おかげ'],
  feel:['楽しい','楽しく','好き','うれしい','嬉しい','落ち着','ワクワク','わくわく','気持ちいい','すっきり','スッキリ','面白','おもしろ','癒','感動','最高','幸せ','ハマ','はま',
    '刺さ','心に残','泣け','泣い','憧れ','あこがれ','大切','大事','元気が出','元気出','元気になる','考えさせ','忘れられ','胸が','熱くなる','救われ','励まされ'],
  detail:['いつも','毎日','毎週','週に','時間','くらい','ぐらい','最初','初めて','はじめて','ずっと','前から','小さい頃','子供の頃','子どもの頃','小学','中学','高校','友達と','家族と','一人で','ひとりで','たまに','よく','休みの日']
};
function deepFor(ctx, r, text){
  const L = S.loop;
  if(!S.deepOn || !DEEP || !L || !ctx || ctx.deep || ctx.followup || ctx.beat || (ctx.kind !== 'topic' && ctx.kind !== 'askback')) return null;
  if((L.deepDone || 0) >= DEEP_PER_LOOP) return null;
  if(r.bye || r.reask || r.forceRetry || r.unrelated || r.offTopic || r.wordOnly || r.special || r.delta < 0 || (r.rule && r.rule.special)) return null;
  /* 冗談・からかいの言葉は掘らない。「帰宅部」のように点数がプラスでないルールの答えも掘らない */
  if(r.joke || r.her === 'tease' || (r.rule && pick(r.rule.delta, heroLv()) <= 0)) return null;
  const thing = (r.vars && r.vars.detail) || (r.rule && r.rule.memo && r.vars ? r.vars.picked : null) || null;
  if(!r.rule && !thing) return null;
  /* 「帰宅部」「特にない」のような、掘っても話が広がらない答え */
  if(thing && /^(帰宅部|特にない|とくにない|ない|なし|無し|特になし)$/.test(thing)) return null;
  const t = String(text || '').normalize('NFKC').trim(), hasReason = DEEP_KW.reason.some(w => t.includes(w));
  /* はっきりした物がない答え：長い答え・理由のある答えには「それだけ？」と聞かない */
  if(!thing && (t.length > 12 || hasReason)) return null;
  const used = L.deepKinds || [];
  /* 答えに名前などがないときは、話題ごとの聞き方（DEEP.topic。「朝っていつもどうやって起きてるの？」）があるときだけ掘る。
     どの話題でも同じ「それで、それで？」は、何を聞かれているか分からなくなるので使わない */
  const topicDeep = !thing && ctx.kind === 'topic' && DEEP.topic ? DEEP.topic[ctx.id] : null;
  if(!thing && !topicDeep) return null;
  const pool = (thing ? ['why', 'since', 'how'] : ['more']).filter(k => (k === 'more' || DEEP.ask[k]) && !used.includes(k) && !((k === 'why' || k === 'how') && hasReason));
  const kind = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  if(!kind) return null;
  L.deepDone = (L.deepDone || 0) + 1;
  L.deepKinds = used.concat([kind]);
  const vars = {thing:thing || ''}, R = DEEP.react;
  /* この返事への反応でもう答えの言葉を言っていたら（「バスケなんだ！」）、その言葉をくり返さない聞き方（DEEP.askShort）にする */
  const prev = L.heroBuf || '';
  const short = thing && prev.includes(thing) && DEEP.askShort && DEEP.askShort[kind];
  const ask = topicDeep ? topicDeep.ask : short || DEEP.ask[kind];
  /* 深掘りの質問は聞き直さない（答えが分からなくても、そのまま次へ進む）。話題ごとの聞き方には、話題ごとの受け止め（deepReact） */
  return {line:ask, vars, ctx:{id:'deep_' + ctx.id, kind:'askback', type:'chat', deep:true, deepKind:kind, retried:true, deepReact:topicDeep ? topicDeep.react : null,
    label:`${HERO.given}の深掘り：${String(ctx.label || '').replace(/^.*?：/, '')}`,
    /* 「いつから？」への答え（「中学生の頃から」）の「から」は理由ではないので、理由の言葉から外す */
    rules:[{id:'理由を話す', kw:kind === 'since' ? DEEP_KW.reason.filter(w => w !== 'から') : DEEP_KW.reason, delta:3, react:R.reason}, {id:'気持ちを話す', kw:DEEP_KW.feel, delta:2, react:R.feel}, {id:'くわしく話す', kw:DEEP_KW.detail, delta:2, react:(kind === 'since' && R.sinceEcho) || R.detail}],
    react:null, reactName:null, vocab:thing ? [thing] : [], answerVerbs:null, relatedReact:(topicDeep && topicDeep.react) || R.ack, talk:ask, asks:true, vars, fallbackDelta:0, subject:ctx.subject}};
}
/* 答えの中の、話を広げるときに拾う言葉（カタカナや漢字の名前。「アクション物のアニメ」→「アクション物」）。なければ null */
const KEY_NOUN_STOP = ['最近','今日','昨日','明日','本当','全然','自分','一緒','時間','感じ','友達','普通','結構','多分','最初','一番','毎日','毎週','部屋','学校','授業','今度','前','時','人','好き','楽し','面白','趣味','理由','きっかけ',
  '冗談','本気','意外','中学','小学','高校','幼稚園','保育園','大学','子供','子ども','年前','去年','今年','先月','今月','来月','大丈夫','確か','全部','絶対','普段','毎回','今回','一回','相手','気持','時々','今年','去年','来年','先週','今週','来週','週末','休み','午後','午前','結局','一応','失礼','了解','最高','最悪','残念','微妙','簡単','無理','苦手','得意','大好','大事','大変','心配','安心','感謝','正直','実際','基本','色々','全然','別に','俺','僕','君','誰','何',
  'マジ','ガチ','ウソ','オッケー','ヤバ','ムリ','ダメ','ホント','ナイス','サンキュー','ドンマイ','ハハ','アハハ','ヘー','フーン','ウン'];
/* 人の名前（ヒロイン・拓海・主人公）は、拾う言葉にしない（「美也子が練習してるって言うから」→「美也子」を拾わない） */
const KEY_NOUN_NAMES = ['花芽','瑞希','四宮','美也子','橘','麗華','拓海'];
/* カタカナの名前のすぐあとの、動きを表す漢字（「クラシック聴く」「クレープ食べた」→ カタカナの部分だけ） */
const KEY_NOUN_VERB_KANJI = /[聴聞観見食飲読書作買行来弾歌描撮遊使着走泳習乗弾]$/;
function keyNouns(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC');
  const re = /[ァ-ヶー]{2,}[ァ-ヶー一-龠々]*|[一-龠々]{2,}[ァ-ヶー]*/g;
  const names = KEY_NOUN_NAMES.concat((HERO && HERO.givenAlias) || [], (HERO && HERO.familyAlias) || [], S && S.name ? [S.name] : []);
  const out = [];
  let m;
  while((m = re.exec(t))){
    let w = m[0];
    const next = t.slice(m.index + w.length, m.index + w.length + 2);
    if(/^[ァ-ヶー]{2,}[一-龠々]$/.test(w) && KEY_NOUN_VERB_KANJI.test(w) && /^[ぁ-ん]/.test(next)) w = w.slice(0, -1);
    /* 「最近クラシック」：前の漢字が拾わない言葉なら、あとのカタカナだけにする */
    const kt = w.match(/^([一-龠々]{2,})([ァ-ヶー]{2,})$/);
    if(kt && KEY_NOUN_STOP.some(s => kt[1] === s || kt[1].startsWith(s))) w = kt[2];
    if(KEY_NOUN_STOP.some(s => w === s || w.startsWith(s))) continue;
    if(names.some(s => s && (w === s || w.startsWith(s)))) continue;
    /* 「完全に」「意外な」「健康的」のような、ようすを表す言い方は名前ではない */
    if(/^(に|な[^らい]|的|そう|っぽ)/.test(next) || next === 'な') continue;
    if(!out.includes(w)) out.push(w);
  }
  return out;
}
function keyNoun(text){ return keyNouns(text)[0] || null; }
/* 理由の答えから、きっかけになったもの（「アニメを見て」「友達に誘われて」→「アニメ」「友達」）。なければ null */
function reasonOf(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').replace(/\s+/g, '');
  const m = t.match(/([^、。,.!?！？]{1,24}?)(を見て|を観て|を読んで|を聴いて|を聞いて|がきっかけ|の影響|に誘われて|に憧れて|に教えてもらって|に勧められて)/);
  if(!m) return null;
  const r = m[1].replace(/^(うーん|えっと|まあ|実は|昔|小さい頃|子供の頃|子どもの頃)[、]?/, '');
  return r.length >= 2 && r.length <= 20 ? r : null;
}
/* 問い返しへの答えの向き：'yes'（うん・ある・好き）・'no'（ない・いや・苦手）・null（どちらでもない） */
function answerDir(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const no = /(ない|ねー|ません|いや|いいえ|全然|ぜんぜん|あんまり|あまり|苦手|嫌い|きらい|違う|ちがう|別に|べつに)/.test(t);
  /* 「そうなんだ」「へえ」は相づちなので、はい には数えない */
  const yes = !/^(そうなんだ|へえ|へー|ふーん)/.test(t) && /^(うん|ああ|おう|はい|もちろん|かなり|めっちゃ|すごく|わりと|けっこう|結構|よく)|^そう(だね|だよ|かも|なんだよ|そう)|好き|大好き|かな[ぁ。!！]*$|ある[よね。!！]*$|する[よね。!！]*$|行く[よね。!！]*$/.test(t);
  if(no && !/^(うん|はい|もちろん)/.test(t)) return 'no';
  return yes ? 'yes' : null;
}
/* 主人公の文が、ヒロインのことを言っているか：'praise'（ほめる）・'tease'（からかう）・null（ヒロインのことではない・どちらでもない）。
   ヒロインの名前か「お前・君」のあとに、性格や見た目の言葉が続くとき。ただの質問（「瑞希は？」）は除く */
const HER_PRAISE = /(かわいい|可愛い|かわいかった|きれい|綺麗|キレイ|優しい|やさしい|すごい|凄い|すげー|えらい|偉い|似合う|似合って|素敵|すてき|上手|頼りになる|尊敬|かっこいい|格好いい|しっかりして|しっかり者|大人っぽい|話しやすい|いい子|いいやつ|いい奴|努力家|頑張ってる|がんばってる|明るい|気が利く|頭いい|頭がいい|賢い)/;
const HER_TEASE = /(かわいくな|可愛くな|優しくな|やさしくな|きれいじゃな|綺麗じゃな|似合ってな|意外と|案外|食いしん坊|くいしんぼう|大食い|ドジ|どじ|天然|子供っぽい|子どもっぽい|ガキ|負けず嫌い|素直じゃない|ツンデレ|寂しがり|さみしがり|強がり|おっちょこちょい|方向音痴|不器用|うるさい|必死|怒りっぽい|単純|分かりやすい|わかりやすい|似合わない|食べすぎ|食べ過ぎ|太った|太る|ぼっち|友達いな|暇そう|ひまそう|生意気|偉そう|えらそう|見栄っ張り|ポンコツ|ちょろい|チョロい|音痴|照れ屋|照れてる|顔赤|赤くなって|変なやつ|変な奴|変わってる|変人|地味|老けて|おばさん|口うるさい|怖い|こわい|面倒くさい|めんどくさい|ひねくれ|高飛車|わがまま|世間知らず|箱入り|上から目線|口が悪い|口悪い|毒舌)/;
/* ヒロインの「〜」をほめる言い方（「麗華の声が一番好き」「美也子のハートなら撮りたい」「瑞希の笑顔、いいよな」）。2026-10-26 */
const HER_PART = '(声|笑顔|笑った顔|笑い方|顔|横顔|髪|髪型|目|瞳|手|字|歌|歌声|演奏|ピアノ|バイオリン|料理|お弁当|弁当|ラテアート|ラテ|ハート|話し方|しゃべり方|ところ|とこ|性格|浴衣|制服|私服|服|仕草|雰囲気|紅茶|コーヒー|プリン|お菓子|ケーキ|クッキー|卵焼き|写真|絵)';
const HER_PART_PRAISE = /(好き|すき|きれい|綺麗|キレイ|かわいい|可愛い|素敵|すてき|いい|良い|最高|落ち着く|癒され|似合|上手|うまい|美味しい|おいしい|天才|ずっと(聞|聴|見)|(撮り|見|み|聴き|聞き|食べ|飲み)たい)/;
function herKind(text){
  if(!NAME_RE.you) return null;
  const t = fixHalfKana(String(text || '')).normalize('NFKC').replace(/\s+/g, '');
  const pm = t.match(new RegExp(NAME_RE.you + 'の' + HER_PART));
  if(pm && !/[?？]$/.test(t)){
    const rest = t.slice(pm.index + pm[0].length).split(/[。！!]/)[0].slice(0, 24);
    if(HER_PART_PRAISE.test(rest) && !/(く|じゃ|では)(ない|ねー|ねえ)|嫌い|苦手|微妙/.test(rest)) return 'praise';
  }
  const m = t.match(new RegExp(NAME_RE.you + '(?:って|は|も|が|ってさ|はさ|、)'));
  if(!m) return null;
  /* 「瑞希は？」「瑞希は何が好き？」のような質問は、ヒロインのことを言っているのではない */
  if(/[?？]$/.test(t) && !/(よな|よね|だろ|じゃん|でしょ|だよな)[?？]*$/.test(t)) return null;
  const rest = t.slice(m.index + m[0].length).split(/[。！!]/)[0].slice(0, 28);
  if(HER_TEASE.test(rest)) return 'tease';
  if(HER_PRAISE.test(rest)) return /(く|じゃ|では)(ない|ねー|ねえ)/.test(rest) ? 'tease' : 'praise';
  return null;
}
/* 文の中で、ヒロインが主語になっている部分（「麗華は〜」「お前って〜」）の位置 [始まり, 終わり] の一覧（norm した文の上で）。
   「俺」「僕」「なら」「から」「けど」や句読点までで区切る（「瑞希がいるなら俺も入ろうかな」の「俺も〜」は主人公のこと） */
function herClauseSpans(n, withQuestions){
  if(!NAME_RE.you) return [];
  const re = new RegExp(NAME_RE.you + '(?:って|は|も|が|ってさ|はさ)(?:(?!俺|僕|わたし|私|自分|なら|から|けど|ので)[^。！？!?、])*', 'g');
  const out = [];
  let m;
  while((m = re.exec(n))){
    if(!m[0].length){ re.lastIndex++; continue; }
    /* ヒロインへの質問（「麗華さんは本当は何になりたいの？」）は、聞き返しなので外さない */
    const end = m.index + m[0].length;
    if(!withQuestions && (/[?？]/.test(n.charAt(end)) || /(の|か|かな|っけ|なの|どう|なに|何)$/.test(m[0]))) continue;
    out.push([m.index, end]);
  }
  return out;
}
/* 夏祭りのことを聞いた・誘った（キャラデータの FREE_TALK.festival があるときだけ）。'invite'（誘った）・'ask'（行くか聞いた）・null */
function festivalTalkOf(text){
  if(!FREE_TALK || !FREE_TALK.festival) return null;
  const t = fixHalfKana(String(text || '')).normalize('NFKC').replace(/\s+/g, '');
  if(!/(夏祭り|祭り|まつり|お祭|花火大会)/.test(t) || /(行った|いった|だった|楽しかった)/.test(t)) return null;
  if(/(一緒に|いっしょに|行こう|いこう|行かない|いかない|回らない|回ろう|まわろう|見に行|誘)/.test(t)) return 'invite';
  if(/(行く|いく|来る|くる|予定|どうする|参加|出る|浴衣)/.test(t) && /([?？]|の|か|かな|っけ)$/.test(t)) return 'ask';
  return null;
}
/* 冗談か：意味で読み取るAIがあれば semJoke（strict：辞書のルールに当たったときで、基準を高くする）、なければ大げさな言葉（JOKE_WORDS）だけで見分ける。
   返り値 {joke, why} または null */
function jokeOf(text, strict){
  const s = typeof semJoke === 'function' ? semJoke(text, strict) : null;
  if(s) return s;
  return JOKE_WORDS.test(fixHalfKana(String(text || '')).normalize('NFKC')) ? {joke:true, why:'大げさな言葉がある'} : null;
}
/* 深掘りへの答えの中身：理由・気持ち・くわしい話のどれが入っているか。
   2つ以上入っていて20文字以上、または1つ以上入っていて35文字以上なら moved（ヒロインの特別な反応） */
function deepRichness(text){
  const t = String(text || '').normalize('NFKC');
  const kinds = [['理由', DEEP_KW.reason], ['気持ち', DEEP_KW.feel], ['くわしい話', DEEP_KW.detail]].filter(([, kw]) => kw.some(w => t.includes(w))).map(([k]) => k);
  return {kinds, moved:(kinds.length >= 2 && t.length >= 20) || (kinds.length >= 1 && t.length >= 35)};
}
/* 会話の点数の上がりやすさ（ゲーム本編の仕様＝S.gate が true のときだけ）。
   会話で上がるプラスの点数に QUIRKS.gainRate（キャラごと。なければ1）をかけて四捨五入する（1点以上は残す）。
   マイナスの点数、合流ボーナス、3択の合格・不合格はそのまま。判定（よい返事かどうか）は変えず、好感度の動く量だけを変える */
/* 1回の会話で、返事で上がる好感度の合計の上限（会い分けの釣り合い。2026-10-25）。出会い・3択・イベント・おでかけ・朝の点数は数えない。
   1人に会い続けると「特別な人」まで届き、3人に順番に会うと3人とも「友達」前後（普通エンド）になるように決めた（tests/game-check の④） */
const LOOP_GAIN_CAP = 10;
function talkGain(d, notes){
  const rate = QUIRKS.gainRate == null ? 1 : QUIRKS.gainRate;
  if(!S.gate || d <= 0) return d;
  let g = rate === 1 ? d : Math.max(1, Math.round(d * rate));
  /* 別れ際の雰囲気は、倍率と上限をかける前の点数で決める（会話の手応えは変えない） */
  if(S.loop) S.loop.cut = (S.loop.cut || 0) + (d - g);
  if(notes && g !== d) notes.push(`上がりやすさ ×${rate}：${sign(d)} → ${sign(g)}`);
  if(S.loop){
    const used = S.loop.gained || 0, room = Math.max(0, LOOP_GAIN_CAP - used);
    if(g > room){ if(notes) notes.push(`1回の会話で上がるのは ${LOOP_GAIN_CAP} まで：${sign(g)} → ${sign(room)}`); S.loop.cut += g - room; g = room; }
    S.loop.gained = used + g;
  }
  return g;
}
function norm(s){
  return (s||'').normalize('NFKC').toLowerCase()
    .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0)-0x60))
    .replace(/\s+/g,'');
}
/* レベル別・配列・文字列のどれでも1つに絞る */
const PICK_LAST = new WeakMap();
/* 最近出した言い方（pick が選んだ文字。新しい RECENT_MAX 件） */
const RECENT_PICKS = [], RECENT_MAX = 24;
function pick(spec, lv){
  if(spec == null) return null;
  if(typeof spec === 'string' || typeof spec === 'number') return spec;
  if(Array.isArray(spec)){
    /* 最後の日（S.lastDay）は「明日」が入る言い方を選ばない（ほかに言い方があるとき） */
    if(S.lastDay && spec.length > 1 && spec.some(x => typeof x === 'string' && x.includes('明日'))){
      const ok = spec.filter(x => !(typeof x === 'string' && x.includes('明日')));
      if(ok.length) spec = ok;
    }
    /* 言い方が複数あるときは、最近（新しい RECENT_MAX 件）出した言い方を選ばない（同じ言い回しが続けて出ないように。2026-10-26）。
       それに加えて、同じセリフ群で直前に選んだものは続けて選ばない */
    let idx = spec.map((_, k) => k);
    const fresh = idx.filter(k => !(typeof spec[k] === 'string' && RECENT_PICKS.includes(spec[k])));
    if(fresh.length && fresh.length < idx.length) idx = fresh;
    let i = idx[Math.floor(Math.random() * idx.length)];
    if(idx.length > 1 && PICK_LAST.get(spec) === i) i = idx[(idx.indexOf(i) + 1) % idx.length];
    PICK_LAST.set(spec, i);
    if(typeof spec[i] === 'string'){ RECENT_PICKS.push(spec[i]); if(RECENT_PICKS.length > RECENT_MAX) RECENT_PICKS.shift(); }
    return pick(spec[i], lv);
  }
  const keys = Object.keys(spec).map(Number).filter(k => !isNaN(k)).sort((a,b)=>a-b);
  let best = spec[keys[0]];
  for(const k of keys){ if(k <= lv) best = spec[k]; }
  return pick(best, lv);
}
function parseLine(s){
  const m = /^([a-z]+)\|/.exec(s || '');
  if(m && EXPR.includes(m[1])) return {e:m[1], t:s.slice(m[0].length)};
  return {e:'normal', t:s || ''};
}
function fill(t, vars){ return t.replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null) ? vars[k] : (k==='name' ? S.name : '')); }
function isNegated(n, end){
  /* 「四宮さんのことじゃない？」「いいんじゃないかな」は、確かめる言い方なので否定ではない。
     「ん」も「？」もない「好きじゃないかな」は、ふつうの否定 */
  if(/^(ん(じゃ|では)(ない|ねー|ね)|(じゃ|では)(ない|ねー|ね)(\?|か\?|の\?))/.test(n.slice(end, end + 8))) return false;
  if(/^(く)?(ない|なかっ|なく|ねえ|ねー)|^(じゃ|では)(な|ね)|^ません|^[かがさたなばまらわ](ない|なかっ|ず)/.test(n.slice(end, end+5))) return true;
  /* 同じ文の少し後ろにある否定（「一緒に行きたくない」「教えてほしくない」）。
     「〜けど」の後ろは別の話、「行かない？」のような誘いは否定ではない */
  const m = n.slice(end).match(/^[^、。,.!…?]*/);
  let rest = m ? m[0] : '';
  const term = n.charAt(end + rest.length);
  if(term === '?') return false;
  rest = rest.replace(/(無理|むり|心配|しんぱい|気に|きに)しないで/g, '').split(/けど|けれど|から|ので/)[0].slice(0, 9);
  return /(たく|ほしく)(ない|ねえ)|[かがさたなばまらわ]ない|しない|ません|じゃない|ではない|やだ|いやだ|嫌だ/.test(rest);
}
function followedBy(n, end, list){ return list.some(x => n.startsWith(norm(x), end)); }


/* ---------- 言い換え・表記ゆれの辞書 ----------
   同じグループの言葉は、どの辞書を照合するときも同じものとして扱う。
   （辞書に「おいし」があれば「うまい」「うめえ」でも当たる。1つ足すと、全部の話題・質問に効く）
   ※文を書き換えるのではなく、辞書の言葉の方に言い換えを持たせる（文字の位置がずれないように） */
let SYN_INDEX = null;
const _kwFormCache = new Map();
/* 辞書の言葉 k の照合用の形（k自身＋言い換え）。すべて norm 済み */
function kwForms(k){
  const nk = norm(k);
  if(_kwFormCache.has(nk)) return _kwFormCache.get(nk);
  if(!SYN_INDEX){
    SYN_INDEX = [];
    SYNONYMS.forEach(g => { const ng = [...new Set(g.map(norm))]; ng.forEach(m => SYN_INDEX.push({m, g:ng})); });
    SYN_INDEX.sort((a, b) => b.m.length - a.m.length);
  }
  const out = new Set([nk]);
  const hit = SYN_INDEX.find(x => nk.includes(x.m));
  if(hit) hit.g.forEach(o => out.add(nk.replace(hit.m, o)));
  const arr = [...out];
  _kwFormCache.set(nk, arr);
  return arr;
}
/* 文 n（norm 済み）に、辞書の言葉 k（言い換えを含む）が入っているか */
function hasKw(n, k){ return kwForms(k).some(f => n.includes(f)); }

/* ---------- 発言の種類 ----------
   話題の辞書に当たらなかった返事を、「良い／悪い」だけでなく、どういう種類の発言かで受け止める。
   上から順に調べて、最初に当たった種類を使う。
   ・neg：悪い発言（汎用の言葉で悪い方が多いときだけ使う）
   ・delta：汎用の言葉（良い・悪い）がないときの点数（提案・自分の話・続きを聞く）
   ・react：consult（相談の途中）と chat（雑談）で反応を変える。片方だけなら両方に使う */
/* 返事の発言の種類を調べる（悪い発言は、汎用の言葉で悪い方が多いときだけ） */
function speechAct(n, pos, neg){
  const negSide = neg.length > pos.length;
  /* 「泣いてやろうか」「持ってあげようか」は誘いではない（申し出・冗談）ので、「やろう」「あげよう」に当てない */
  const n2 = n.replace(/(て|で)(やろう|あげよう)/g, '□');
  n = maskOtherPraise(n);
  return SPEECH_ACTS.find(a => (!!a.neg === negSide) && a.kw.some(k => hasKw(a.id === 'invite' ? n2 : n, k))) || null;
}
/* 美月が困りごと・相談を話している場面か（相談の話題、組み立て式の「共感・助け・相談」や「困っている・落ち込んでいる」） */
function seriousScene(ctx){ return ctx.type === 'consult' || /^g_(empathy|help|consult)_/.test(ctx.id || '') || /_(trouble|down)$/.test(ctx.id || ''); }
function actReact(act, ctx){ return act.react.consult ? (seriousScene(ctx) ? act.react.consult : act.react.chat) : act.react; }
/* 長い言葉から順に、重ならないように辞書と照合する */
function isKata(c){ return !!c && /[\u30a1-\u30fc]/.test(c); }
function scan(n, rules, text){
  /* text（元の文）があれば、カタカナ語の途中の一致を除くのに使う */
  const t = text != null ? String(text).normalize('NFKC').replace(/\s+/g, '') : '';
  const entries = [];
  /* 言い換え（kwForms）も同じ種類の言葉として登録する。言い換えで当たったときは、実際に書かれた言葉を raw にする */
  const add = (k, o) => kwForms(k).forEach((f, j) => entries.push(Object.assign({k:f, raw: j === 0 ? k : f, variant: j > 0}, o)));
  NG.forEach(k => add(k, {kind:'ng', pri:0}));
  /* キャラごとのNGワードは、書いたとおりの形だけで当てる（言い換えで広げると「うるせ」が「うるさ」にも当たってしまう） */
  (QUIRKS.ngExtra || []).forEach(x => {
    const k = typeof x === 'string' ? x : x.kw;
    if(typeof x !== 'string' && ((x.unless && x.unless.test(n)) || (x.only && !x.only.test(n)))) return;
    entries.push({k:norm(k), raw:k, variant:false, kind:'ng', pri:0});
  });
  (rules||[]).forEach((r, ri) => r.kw.forEach(k => add(k, {kind:'rule', ri, pri:1})));
  POS.forEach(k => add(k, {kind:'pos', pri:2}));
  MASK_WORDS.forEach(k => add(k, {kind:'mask', pri:0}));
  NEGW.forEach(k => add(k, {kind:'neg', pri:2}));
  entries.sort((a,b) => (b.k.length - a.k.length) || (a.pri - b.pri));
  const used = new Array(n.length).fill(false);
  const hits = [];
  for(const e of entries){
    if(!e.k) continue;
    let from = 0, i;
    while((i = n.indexOf(e.k, from)) !== -1){
      const end = i + e.k.length;
      let free = true;
      for(let j=i; j<end; j++) if(used[j]){ free = false; break; }
      if(free && /^[\u3041-\u309f]+$/.test(e.raw) && (isKata(t.charAt(i - 1)) || isKata(t.charAt(end)))) free = false;
      if(free && e.kind === 'ng' && /^[\u30a1-\u30fa\u30fc]+$/.test(e.raw) && (isKata(t.charAt(i - 1)) || isKata(t.charAt(end)))) free = false;
      /* \u30ab\u30bf\u30ab\u30ca\u306e\u8a00\u8449\u306e\u3059\u3050\u5f8c\u308d\u306b\u3001\u30ab\u30bf\u30ab\u30ca\u304c1\u301c2\u6587\u5b57\u3060\u3051\u7d9a\u3044\u3066\u7d42\u308f\u308b\u3068\u304d\u306f\u3001\u5225\u306e\u8a00\u8449\uff08\u300c\u30d7\u30ea\u30f3\u300d\u2192\u300c\u30d7\u30ea\u30f3\u30c8\u300d\u3001\u300c\u30d1\u30f3\u300d\u2192\u300c\u30d1\u30f3\u30c0\u300d\uff09\u306a\u306e\u3067\u5f53\u3066\u306a\u3044\u3002
         \u300c\u30e1\u30ed\u30f3\u30d1\u30f3\u300d\u300c\u30c6\u30cb\u30b9\u30b3\u30fc\u30c8\u300d\u306e\u3088\u3046\u306b\u8a00\u8449\u304c\u3064\u306a\u304c\u3063\u305f\u8a9e\u306f\u3001\u4eca\u307e\u3067\u3069\u304a\u308a\u5f53\u3066\u308b */
      if(free && e.kind !== 'ng' && t && /^[\u30a1-\u30fa\u30fc]+$/.test(e.raw) && isKata(t.charAt(end))){
        let k = end;
        while(k < t.length && isKata(t.charAt(k))) k++;
        if(k - end <= 2) free = false;
      }
      /* \u300c\u3088\u304b\u3063\u305f\u3089\u300d\u300c\u3067\u304d\u305f\u3089\u300d\u300c\u89b3\u305f\u3089\u300d\u306f\u300c\u3082\u3057\u301c\u306a\u3089\u300d\u306e\u8a00\u3044\u65b9\u306a\u306e\u3067\u3001\u300c\u3088\u304b\u3063\u305f\u300d\u300c\u3067\u304d\u305f\u300d\u300c\u89b3\u305f\u300d\u306b\u306f\u5f53\u3066\u306a\u3044 */
      if(free && e.kind !== 'ng' && /\u305f$/.test(e.k) && n.charAt(end) === '\u3089') free = false;
      /* 1文字の漢字の言葉（「本」「絵」）は、漢字が続く語（「本気」「日本」「本当」）の一部には当てない */
      if(free && e.kind !== 'ng' && t && /^[\u4e00-\u9fff]$/.test(e.raw) && (/[\u4e00-\u9fff々]/.test(t.charAt(i - 1)) || /[\u4e00-\u9fff々]/.test(t.charAt(end)))) free = false;
      /* \u30ab\u30bf\u30ab\u30ca\u306e\u8a00\u8449\u304c\u3001\u30ab\u30bf\u30ab\u30ca\u3068\u3072\u3089\u304c\u306a\u306e\u6df7\u3056\u3063\u305f\u90e8\u5206\u306b\u5f53\u305f\u3063\u305f\uff08\u300c\u30c1\u30a7\u30f3\u30bd\u30fc\u30de\u30f3\u304c\u300d\u306e\u300c\u30de\u30f3\u304c\u300d\u2192\u300c\u30de\u30f3\u30ac\u300d\uff09\u3068\u304d\u306f\u62fe\u308f\u306a\u3044 */
      if(free && t && /[\u30a1-\u30fa]/.test(e.raw)){ const seg = t.slice(i, end); if(/[\u30a1-\u30fa]/.test(seg) && /[\u3041-\u3096]/.test(seg)) free = false; }
      /* \u300c\u4e00\u7dd2\u306b\u3084\u3089\u306a\u3044\uff1f\u300d\u300c\u4eca\u5ea6\u884c\u304b\u306a\u3044\uff1f\u300d\u306f\u8a98\u3044\u306a\u306e\u3067\u3001\u5426\u5b9a\u306e\u8a00\u8449\uff08\u300c\u3084\u3089\u306a\u3044\u300d\uff09\u3068\u3057\u3066\u62fe\u308f\u306a\u3044 */
      if(free && e.kind !== 'ng' && /\u306a\u3044$/.test(e.k) && /^(\?|\u304b\?|\u304b\u306a)/.test(n.slice(end, end + 3)) && /(\u4e00\u7dd2|\u3044\u3063\u3057\u3087|\u4eca\u5ea6|\u3053\u3093\u3069|\u3088\u304b\u3063\u305f\u3089|\u826f\u304b\u3063\u305f\u3089)/.test(n)) free = false;

      if(free){
        for(let j=i; j<end; j++) used[j] = true;
        hits.push(Object.assign({}, e, {i, end, negated:isNegated(n, end)}, e.variant ? {raw: t.slice(i, end) || e.raw} : {}));
      }
      from = i + 1;
    }
  }
  return hits;
}

/* 見た目をほめる言葉が、ヒロインではなく別のものを言っているときは □ に置きかえる（性格の「褒められる」・発言の種類の「褒め」に当てない）。
   「空がきれいな日は」「花がかわいい」（〜が・〜は のあとで、その言葉がヒロインの名前・あなた・君でない）、「きれいな日」「かわいい猫」（あとに名前の言葉が続く） */
const LOOKS_PRAISE = /(かわいい|可愛い|かわいく|可愛く|かわい|可愛|きれい|綺麗|キレイ|美人|素敵|すてき|かっこいい|カッコいい|かっこよ)/g;
function maskOtherPraise(n){
  const you = NAME_RE.you ? new RegExp('(' + NAME_RE.you + '|お前|おまえ|アンタ|あんた)$') : null;
  return String(n || '').replace(LOOKS_PRAISE, (w, _m, i, s) => {
    const before = s.slice(0, i), after = s.slice(i + w.length);
    const m = before.match(/([^\s、。,.!?！？]{1,10}?)(が|は|って|も)(とても|すごく|めっちゃ|本当に|ほんとに|超|かなり)?$/);
    if(m && !(you && you.test(m[1]))) return '□';
    if(/^(な(?![ねよあぁ。、!?！？]|$)|[一-鿿ァ-ヺ])/.test(after)) return '□';
    return w;
  });
}
function personality(n, lv){
  n = maskOtherPraise(n);
  const out = [];
  for(const p of PERSONALITY){
    const hit = p.kw.find(k => kwForms(k).some(nk => {
      let i = n.indexOf(nk);
      while(i !== -1){
        const ex = p.except && p.except[k];
        if(!ex || !followedBy(n, i+nk.length, ex)) return true;
        i = n.indexOf(nk, i+1);
      }
      return false;
    }));
    if(hit) out.push({id:p.id, kw:hit, delta:pick(p.delta, lv), hint:pick(p.hint, lv)});
  }
  if(NAME_RE.familiar.test(n)){
    out.push({id:FAMILIAR.id, kw:'名前呼び', delta:pick(FAMILIAR.delta, lv), hint:pick(FAMILIAR.hint, lv)});
  }
  return out;
}

/* 意見を聞いた話題（opinion:true）で、同意するだけ・反論・自分の考えのどれかを調べる（QUIRKS.yesMan があるキャラだけ）。
   同意するだけが続くと減点（続いた回数は4回の会話を通して数え、反論や自分の考えを言うと0に戻る）。
   話題ルールに agree:true（ヒロインと同じ考え）／ disagree:true（違う考え）があれば、言葉がなくてもそちらとして数える */
function yesManCheck(n, ctx, lv, rule, notes, hints){
  const y = QUIRKS.yesMan;
  if(!y || !ctx.opinion) return null;
  const hasRule = !!rule;
  const ss = S.session || {};
  /* 「なんでもいい」「どっちでもいい」の「でも」は反論ではない */
  const n2 = n.replace(/(なん|何|いつ|どこ|誰|だれ|どれ|どっち|どちら|少し|ちょっと)でも/g, '');
  const find = (list, x) => (list || []).find(k => hasKw(x, k));
  const dis = find(y.disagree, n2) || (rule && rule.disagree ? rule.id : null);
  if(dis){
    ss.yesStreak = 0;
    const why = find(y.reason, n);
    const d = (hasRule ? y.disagreeWithRule : y.disagreeDelta) + (why ? y.reasonBonus : 0);
    notes.push(`意見を聞かれて、反論・違う考えを言った（「${dis}」${why ? '・理由つき' : ''}） ${sign(d)}`);
    if(y.hint && y.hint.disagree) hints.push(pick(y.hint.disagree, lv));
    return {kind:'disagree', delta:d, line: hasRule ? null : y.react.disagree};
  }
  const agr = find(y.agree, n) || (rule && rule.agree ? rule.id : null);
  if(agr){
    const st = ss.yesStreak = (ss.yesStreak || 0) + 1;
    const d = pick(y.streakDelta, st);
    notes.push(`意見を聞かれて、同意するだけ（「${agr}」・${st}回続けて） ${d ? sign(d) : '±0'}`);
    if(y.hint && y.hint.agree) hints.push(pick(y.hint.agree, st));
    return {kind:'agree', delta:d, streak:st, line: st >= 2 ? y.react.agree2 : null};
  }
  if(find(y.own, n) && n.length >= 6){
    ss.yesStreak = 0;
    notes.push(`意見を聞かれて、自分の考えを言った ${sign(y.ownDelta)}`);
    return {kind:'own', delta:y.ownDelta, line:null};
  }
  return null;
}

function gradeOf(d){ return d>=6?'great':d>=2?'good':d>-2?'normal':d>-6?'bad':'terrible'; }
function reactFor(ctx, grade){
  const r = Object.assign({}, ctx.kind === 'askback' ? GENERIC_REACT : TOPIC_REACT, ctx.react || {});
  if(r[grade]) return r[grade];
  if(grade === 'great') return r.good;
  if(grade === 'terrible') return r.bad;
  return r.normal;
}
function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function sign(v){ return v > 0 ? '+'+v : String(v); }

/* 性格補正の適用（同じ補正は1回の会話で2回目から半分） */
function applyPersonality(n, lv, notes, hints){
  let sum = 0;
  for(const p of personality(n, lv)){
    let d = p.delta;
    if(S.loop.pUsed.has(p.id)){ d = Math.trunc(d/2); notes.push(`性格「${p.id}」は2回目なので半分`); }
    S.loop.pUsed.add(p.id);
    if(d !== 0) notes.push(`性格「${p.id}」(${p.kw}) ${sign(d)}`);
    if(p.hint) hints.push(p.hint);
    sum += d;
  }
  return sum;
}

/* 返事の判定 */
function judgeReply(text, ctx){
  text = slangNorm(fixHalfKana(text));
  const n = norm(text), lv = heroLv();
  const notes = [], hints = [];
  const hits = scan(n, ctx.rules, text);
  const crude = softenHits(hits, n);
  /* ヒロインのことを言っている部分（「麗華はクラシックしか聴かなそう」）は、主人公の答えとして話題のルールに当てない
     （「麗華と同じ」や「記憶：好きな音楽＝クラシック」にしない。2026-10-26） */
  /* 答えのルール（覚える物・「〜と同じ」・「答え」）は、ヒロインへの質問（「麗華って甘いもの好き？」）の中でも外す（主人公の答えではないので） */
  const herSpansQ = herClauseSpans(n, true);
  for(let k = hits.length - 1; k >= 0; k--){
    const h = hits[k];
    /* ヒロインへの言葉のルール（「応援」「向いてる」など）はそのまま。主人公の答えのルール（覚える物・「〜と同じ」・「答え」）だけ外す */
    const hr = h.kind === 'rule' ? (ctx.rules || [])[h.ri] : null;
    const answerRule = hr && (hr.memo || /(同じ|答え)/.test(hr.id || ''));
    if(answerRule && herSpansQ.some(([a, b]) => h.i >= a && h.end <= b)){ notes.push(`「${h.raw}」は${HERO.given}のことを言っているので、${HERO.given}への答えにしない`); hits.splice(k, 1); }
  }
  if(ctx.genLabel) notes.push(ctx.genLabel);
  const ng = hits.find(h => h.kind === 'ng');
  /* 特別な入力（あいさつ・別れ・メタ発言など）は、話題の判定より先に受け止める */
  const sp = !ng ? specialInput(text, 'reply', lv) : null;
  const spRule = hits.some(h => h.kind === 'rule' && !h.negated);
  const spDateRule = hits.some(h => h.kind === 'rule' && ctx.rules[h.ri].special);
  const soft = sp && ['greet','thanks','sorry','wait','listen','forgot','sorryPast','request','offer'].includes(sp.kind);
  if(sp && !(soft && spRule) && !(sp.kind === 'proposal' && spDateRule) && !(S.loop.repeat && !sp.bye)){
    notes.push(`特別な入力：${SPECIAL_LABEL[sp.kind]}（${sp.why}） ${sp.delta ? sign(sp.delta) : '±0'}`);
    if(sp.retry) notes.push('受け止めてから、もとの話に戻る');
    if(sp.bye) notes.push('主人公が会話を終えたので、別れ際に進む');
    return {delta:sp.delta, grade:gradeOf(sp.delta), line:sp.line, notes, hints:[], vars:Object.assign({}, ctx.vars, {offword:sp.offword || null}), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:'special', forceRetry:!!sp.retry, reask:false, offTalk:false, special:sp.kind, bye:!!sp.bye};
  }
  if(ng){
    notes.push(`NGワード「${ng.raw}」 −8`);
    return {delta:-8, grade:'terrible', line:NG_REACT, notes, hints:[], vars:{}};
  }
  /* 定番のボケ（相談の途中は使わない） */
  const bk = ctx.type !== 'consult' && !S.loop.repeat ? BOKE.find(b => b.re.test((text || '').normalize('NFKC').replace(/\s+/g, ''))) : null;
  if(bk){
    notes.push(`ボケた（冗談で返す） ±0${ctx.asks ? '　答えになっていないので、ツッコんでからもう一度聞く' : ''}`);
    return {delta:0, grade:'normal', line:bk.line, notes, hints:[], vars:Object.assign({}, ctx.vars), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:'special', forceRetry:!!ctx.asks && !ctx.openAnswer, reask:false, offTalk:false, special:'boke'};
  }
  if(!S.loop.repeat && (NONCOMMIT.test(n) || (!spRule && NONCOMMIT_WEAK.test(n)))){
    const cons = ctx.type === 'consult', d = cons ? -2 : 0;
    notes.push(`気のない返事（${cons ? '相談の途中なので' : '雑談なので'}） ${d ? sign(d) : '±0'}`);
    return {delta:d, grade:gradeOf(d), line: cons ? NONCOMMIT_REACT.consult : NONCOMMIT_REACT.chat, notes, hints:[], vars:Object.assign({}, ctx.vars), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:'special', forceRetry:false, reask:false, offTalk:false, special:'noncommit'};
  }
  let base = 0, line = null, rule = null, picked = null, primary = [], extra = null, consistent = false;
  const pos = [], neg = [];
  const ruleHits = [];
  for(const h of hits){
    if(h.kind === 'rule'){
      const r = ctx.rules[h.ri];
      /* プラスのルールが否定されていたら（「手伝わない」）逆の意味にする。
         マイナスのルールの否定（「才能ない」）は、たいてい同じくマイナスの意味なのでそのまま */
      if(h.negated && pick(r.delta, lv) > 0) neg.push(h.raw);
      else ruleHits.push(h);
    } else if(h.kind === 'pos'){ (h.negated ? neg : pos).push(h.raw); }
    else if(h.kind === 'neg'){ (h.negated ? pos : neg).push(h.raw); }
  }
  /* 発言の種類（話題の辞書に当たらなかったときに使う） */
  /* 意味で読み取る（試作。engine/semantic.js。SEM.on が false なら何もしない）
     辞書のルールに当たらなかったとき：見本の文との意味の近さで、ルールに当てるか、「話題に関係ある返事」として受け止めるかを決める
     辞書のルールに当たったとき：意味が別のルール（または否定の向きが逆）なら、辞書の当たりを使わずに意味の方で決める */
  const kwRule = ruleHits.length ? ctx.rules[Math.min(...ruleHits.map(h => h.ri))] : null;
  let sem = typeof semMatch === 'function' ? semMatch(text, ctx, kwRule, ruleHits.map(h => ctx.rules[h.ri].id)) : null;
  /* 名前で答えたとき（「俺は唐揚げかな。母さんの作るやつが一番うまいんだ」）：答えを覚えるルールに、名前（カタカナ・漢字の言葉）で当たっていれば、
     AIの見直しで消さない（「関係ある返事」の見本の方が近くても、名前の答えははっきりしているので）。2026-10-26 */
  const namedHit = ruleHits.find(h => ctx.rules[h.ri].memo && !h.negated && /[ァ-ヶ一-龠々A-Za-z]{2,}/.test(h.raw || ''));
  if(sem && sem.review && !sem.keep && namedHit && !/[?？]\s*$/.test(String(text || ''))){ notes.push(`（名前の答え「${namedHit.raw}」があるので、AIの見直しでは消さない）`); sem = {review:true, keep:true}; }
  if(sem && sem.why) notes.push(sem.why);
  if(sem && sem.review && !sem.keep) ruleHits.length = 0;
  const act = !ruleHits.length ? speechAct(n, pos, neg) : null;
  let semRule = sem && sem.rule && !ruleHits.length ? (ctx.rules || []).find(x => x.id === sem.rule) || null : null;
  /* 「誘う」ルール：誘う言い方がない文（「駅前の店がうまいんだよ」）は、意味が近くても誘いにしない（話題に関係ある返事にする） */
  if(semRule && /誘/.test(semRule.id) && !INVITE_FORMS.test(String(text || '').normalize('NFKC').replace(/\s+/g, ''))){ semRule = null; notes.push('（誘う言い方がないので、「誘う」のルールには当てない）'); }
  if(ruleHits.length){
    ruleHits.sort((a,b) => a.ri - b.ri);
    const h = ruleHits[0];
    rule = ctx.rules[h.ri];
    picked = h.raw;
    /* 「ブラックラーメン」「メロンパン」のように長いカタカナ語の一部に当たったときは、カタカナ語全体を拾う */
    if(/^[\u30a1-\u30fa\u30fc]+$/.test(h.raw)){
      const tt = (text || '').normalize('NFKC').replace(/\s+/g, '');
      let a = h.i, b = h.end;
      while(a > 0 && isKata(tt.charAt(a - 1))) a--;
      while(b < tt.length && isKata(tt.charAt(b))) b++;
      picked = tt.slice(a, b) || h.raw;
    }
    /* 前に答えた内容と同じ答え（同じことを聞かれて同じように答えた）なら、繰り返しとして扱わない */
    if(rule.memo && S.memos[rule.memo] === picked) consistent = true;
    base = pick(rule.delta, lv);
    line = rule.react || null;
    if(rule.hint) hints.push(pick(rule.hint, lv));
    primary = [h.k];
    notes.push(`話題ルール「${rule.id}」(${h.raw}) ${sign(base)}`);
    if(rule.memo){ S.memos[rule.memo] = picked; notes.push(`記憶：${memoLabel(rule.memo)}＝${picked}`); }
    /* 2つ目のルールにも当たっていて、向き（プラス／マイナス）が同じなら、続けてもう一言反応する */
    const h2 = ruleHits.find(x => x.ri !== h.ri);
    /* alone：そのルールに当たったら、2つ目のルールの反応は足さない（「瑞希でも朝弱いんだ、意外だな」に「仲間だ」を足さない） */
    if(h2 && !rule.special && !rule.alone){
      const rule2 = ctx.rules[h2.ri], d2 = pick(rule2.delta, lv);
      if(rule2.react && !rule2.special && Math.sign(d2) === Math.sign(base) && d2 !== 0){
        const bonus = Math.trunc(d2 / 2);
        base += bonus;
        primary.push(h2.k);
        extra = (ctx.genLabel || ctx.noExtra) ? null : {line:rule2.react, vars:Object.assign({}, ctx.vars, {picked:h2.raw})};
        notes.push(`2つ目の話題ルール「${rule2.id}」(${h2.raw}) にも反応 ${sign(bonus)}（半分）`);
        if(rule2.memo){ S.memos[rule2.memo] = h2.raw; notes.push(`記憶：${memoLabel(rule2.memo)}＝${h2.raw}`); }
      }
    }
  } else if(semRule){
    rule = semRule;
    base = pick(rule.delta, lv);
    line = rule.react || null;
    if(rule.hint) hints.push(pick(rule.hint, lv));
    primary = ['意味:' + rule.id];
    notes.push(`意味で読み取る：話題ルール「${rule.id}」の見本に近い ${sign(base)}`);
  } else if(pos.length || neg.length){
    base = pos.length > neg.length ? 4 : neg.length > pos.length ? -4 : 0;
    primary = pos.concat(neg).map(norm);
    notes.push(`汎用の言葉：ポジ${pos.length}（${pos.join('、')||'なし'}） ネガ${neg.length}（${neg.join('、')||'なし'}） → ${sign(base)}`);
  } else if(act && act.delta && !act.neg){
    base = act.delta;
    notes.push(`発言の種類「${act.label}」 ${sign(base)}`);
  } else if(ctx.fallbackDelta && n.length >= 4){
    base = ctx.fallbackDelta;
    notes.push(`辞書に当たらないが質問には答えている ${sign(base)}`);
  } else {
    notes.push('判定なし（どの辞書にも当たらない） ±0');
  }
  if(primary.length && primary.every(k => S.loop.used.has(k)) && base !== 0 && !consistent){
    base = Math.trunc(base/2);
    notes.push(`同じ言葉の2回目なので半分 → ${sign(base)}`);
  }
  primary.forEach(k => S.loop.used.add(k));
  /* キャラごとの特別なルール：意見を聞いた話題での「同意するだけ」「反論・自分の考え」（QUIRKS.yesMan） */
  const ym = yesManCheck(n, ctx, lv, rule, notes, hints);
  if(ym && ym.kind === 'agree' && !rule && base > 0){ base = 0; notes.push('意見を聞かれたのに同意するだけなので、汎用の言葉の点数はなし'); }
  const m = mannerOf(text, hits, 'reply', [], S.loop.heard);
  { const core0 = norm(text).replace(/[、。,.!?…〜~]/g, '');
    if(m.level === 0 && !m.echoed && core0.length >= 2 && S.loop.heard && norm(S.loop.heard).includes(core0)) m.echoed = true; }
  let detail = m.names && m.names.length ? m.names[0] : (m.level === 0 ? (unknownNames(coverage(text, hits, [])) || [])[0] || null : null);
  /* 「プログレ、特にキング・クリムゾン」：「特に」「中でも」の後ろの名前を使う */
  { const all = m.names && m.names.length ? m.names : unknownNames(coverage(text, hits, [])) || [];
    const k = (text || '').normalize('NFKC').search(/特に|とくに|中でも|なかでも|一番は/);
    if(all.length > 1 && k !== -1){ const after = all.find(w => (text || '').normalize('NFKC').indexOf(w) > k); if(after) detail = after; } }
  if(ctx.id === 'club' && !rule){ const cl = extractClub(text); if(cl) detail = cl; }
  if(!detail && (!rule || rule === semRule) && ctx.answerVerbs) detail = extractAnswer(text, ctx.answerVerbs);
  /* ふつうの言葉（楽しみ・大丈夫・最高 など）は、名前として拾わない */
  if(isNotName(detail)) detail = null;
  /* 意味で当てたルール：反応の {picked} に入れる言葉は、答えから取り出した名前を使う。取れなければ「関係ある返事」の反応にする */
  if(semRule && rule === semRule){
    if(!picked && detail) picked = detail;
    if(rule.memo && picked){ S.memos[rule.memo] = picked; notes.push(`記憶：${memoLabel(rule.memo)}＝${picked}`); }
    if(!picked && /\{picked\}/.test(JSON.stringify(rule.react || ''))){ line = ctx.relatedReact; notes.push('（反応に入れる言葉が取れないので、関係ある返事の反応にする）'); }
  }
  /* ニッチな答え（「〇〇っていう△△」、英字の名前、地名）。答えを求める場面だけ */
  const answerScene = !!(ctx.answerVerbs || ctx.comboSub || ctx.kind === 'askback' || ctx.reactName || (ctx.asks && ctx.kind === 'topic')) && ctx.type !== 'consult';
  const niche = answerScene ? nicheOf(text) : null;
  if(niche && niche.name) detail = niche.name;
  /* 有名な名前（「トトロ」「ポケモン」）：知っているものとして反応する。種類が違えば「それゲームでしょ」 */
  const famSub = ctx.comboSub || (ctx.kind === 'askback' ? ASK_CROSS_SUB[ctx.id] : null) || (COMBO_SUBJECTS[ctx.subject] ? ctx.subject : null);
  const genericRule = rule && /^(好き|すき|大好き)$/.test(picked || '');
  const itemRule = rule && Object.values(COMBO_SUBJECTS).some(v => v.items.includes(picked));
  const fam0 = answerScene && (!rule || genericRule || itemRule) && !S.loop.repeat ? famousOf(text) : null;
  /* ジャンルの言葉と同じ名前（「ポケモン」）のときは、話題ルールの反応をそのまま使う */
  const fam = fam0 && !(itemRule && norm(fam0.alias) === norm(picked || '')) ? fam0 : null;
  let famHit = null, famCross = null;
  if(fam){
    if(famSub && !fam.cats.includes(famSub) && COMBO_SUBJECTS[fam.cats[0]]) famCross = {hit:fam.alias, word:COMBO_SUBJECTS[fam.cats[0]].word};
    else {
      const cat = famSub && fam.cats.includes(famSub) ? famSub : fam.cats[0];
      const mood = famousMood(fam);
      famHit = {f:fam, cat, mood};
      const fb = mood === 'like' ? 6 : mood === 'scared' ? 2 : 4;
      if(rule){ notes.push(`（話題ルール「${rule.id}」(${picked})より、有名な名前で反応する）`); base = genericRule ? fb : Math.max(base, fb); }
      else base = fb;
      notes.push(`有名な名前「${fam.name}」（${fam.genre ? fam.genre + 'の' : ''}${fam.catword}）${mood === 'like' ? `：${HERO.given}の好きなもの` : mood === 'scared' ? `：${HERO.given}の苦手なもの` : ''} ${sign(base)}`);
      const mk = COMBO_SUBJECTS[cat] ? (COMBO_SUBJECTS[cat].memoKey || (cat === 'food' ? 'food' : null)) : null;
      if(mk){ S.memos[mk] = fam.name; if(S.loop.cx) S.loop.cx.facts[mk] = fam.name; notes.push(`記憶：${memoLabel(mk)}＝${fam.name}`); }
      detail = fam.name;
    }
  }
  if(answerScene && !rule && !(niche && niche.name) && !famHit){
    const ti = titleOf(text);
    if(ti && (!detail || (ti.includes(detail) && ti.length > detail.length))){ detail = ti; notes.push(`作品名のような答え「${ti}」`); }
  }
  if(rule && rule.reactDetail && detail && m.level > 0){
    line = rule.reactDetail;
    notes.push(`具体的な名前「${detail}」を拾って反応する`);
  } else if(rule && rule.reactAsked && m.signals.includes('聞き返している')){
    /* 美月に聞き返してくれたときは、聞き返しに答える反応にする */
    line = rule.reactAsked;
  }
  /* 話をそらした：話題ルールにも相手の話にも当たらず、別の質問をしている */
  let offTopic = null;
  if(!rule && !m.echoed){
    const oq = offTopicQuestion(text, n, ctx);
    /* 答えてから聞き返した（つなぎの一言「何を食べているときが一番幸せ？」に「ラーメン食ってる時かな。麗華はカップ麺とか食ったことないだろ？」）：
       どんな答えでも受け止める問いかけ（つなぎの一言・反応の終わりの問いかけ）では、話をそらしたことにしない。
       質問には、返事の中の質問として答える（conversation.js の embeddedQuestion）。2026-12-09 */
    if(oq && (ctx.beat || ctx.followup) && answerBeforeQuestion(text)) notes.push(`答えてから「${oq.label}」を聞いた：話をそらしたことにしない（質問には返事のあとで答える）`);
    else if(oq){
      const kind = ctx.kind === 'askback' ? 'askback' : ctx.type === 'consult' ? 'consult' : 'chat';
      const d = kind === 'consult' ? (pos.length > neg.length ? -2 : -4) : kind === 'askback' ? -2 : 0;
      base = d;
      offTopic = {q:oq, follow: kind === 'consult' ? OFF_CONSULT : kind === 'askback' ? OFF_ASKBACK : null};
      const why = {consult:'相談の途中で話を変えた', askback:`${HERO.given}の質問に答えずに別の質問をした`, chat:'雑談なので話題を変えても自然'}[kind];
      notes.push(`話をそらした：「${oq.label}」の質問（${why}） ${d === 0 ? '±0' : sign(d)}`);
      if(!rule && pos.length + neg.length) notes.push('（汎用の言葉の点数は、話をそらした判定に置き換え）');
    }
  }
  /* オウム返し：美月の直前のセリフを8文字以上そのまま使っている */
  const ownWords = [].concat(Object.values(S.memos || {}), ...Object.values((S.book && S.book.facts) || {}), Object.keys((S.book && S.book.learned) || {}))
    .filter(w => typeof w === 'string' && w.length >= 2).map(norm).sort((a, b) => b.length - a.length);
  const stripOwn = x => ownWords.reduce((acc, w) => acc.split(w).join('□'), x);
  const parrot = !offTopic && copiedFrom(stripOwn(n), stripOwn(norm(S.loop.heard || '')), 8);
  if(parrot){
    base = 0; extra = null;
    notes.push(`オウム返し：${HERO.given}のセリフをそのまま繰り返している（話題の点数なし） ±0`);
  }
  /* 相談中に、話題ルールにも相手の話にも当たらない明るい話をした（汎用のプラスの言葉は数えない） */
  let unrelatedConsult = false;
  let vocabHit = (ctx.vocab || []).find(w => hasKw(n, w));
  /* 意味で読み取る：ルールには当たらないが、話題の見本に近い（関係ない見本より近い）ときは、話題に関係ある返事とする */
  if(!vocabHit && !rule && sem && sem.related){ vocabHit = '（意味が近い）'; notes.push('意味で読み取る：話題に関係ある返事として受け止める'); }
  if(!offTopic && !parrot && !rule && !m.echoed && !vocabHit && !detectIntent(text) && ctx.type === 'consult' && pos.length > neg.length){
    base = 0; unrelatedConsult = true;
    notes.push('相談中に関係ない話をした（汎用のプラスの言葉は数えない） ±0');
  }
  /* 話題に関係ある返事か（関係ない返事は、うまく書けていても「会話を広げている」にしない） */
  /* 話題の辞書に当たらないときは、イレギュラーな返事の種類を見る */
  const intent = !rule && !offTopic && !parrot && !m.list ? detectIntent(text) : null;
  if(intent === 'relisten' && /聞いて(なかった|ない)|きいてなかった/.test(text)){ base = Math.min(base, 0) - 2; notes.push('聞いていなかった −2'); }
  /* 相づちだけの返事は、汎用のプラスの言葉があっても点数にしない（聞いているだけなので） */
  if(intent === 'backchannel' && !rule && base > 0){ base = 0; notes.push('相づちなので汎用の言葉の点数はなし'); }
  if(intent) notes.push({relisten:`聞き直し：${HERO.given}がもう一度話す`, opinion:`${HERO.given}の意見を聞いた：${HERO.given}が答えてから話を戻す`, why:`理由を聞いた：${HERO.given}が答えてから話を戻す`, backchannel:'相づち：話を聞いている返事として受け止める'}[intent]);
  const related = !parrot && !unrelatedConsult && (!!ym || !!rule || !!famHit || !!findLearned(text) || (!!act && !act.neg) || pos.length > 0 || neg.length > 0 || m.echoed || !!vocabHit || intent === 'backchannel');
  /* 「会話を広げている」の加点は、辞書で点数が付いた返事にだけ付ける（辞書にない答えは±0のまま） */
  const scored = (!!rule && pick(rule.delta, lv) > 0) || !!famHit || pos.length > 0 || neg.length > 0 || (!!act && !!act.delta && !act.neg);
  if(m.level === 2 && (offTopic || !related || !scored || base < 0 || (ym && ym.kind === 'agree'))){
    m.level = 1;
    m.basis = (ym && ym.kind === 'agree') ? '意見を聞かれて同意するだけなので広げている扱いにしない'
      : offTopic ? '話をそらしたので広げている扱いにしない'
      : base < 0 ? 'マイナスの返事なので広げている扱いにしない'
      : !related ? '話題と関係ないので広げている扱いにしない'
      : '辞書にない答えなので広げている扱いにしない';
  }
  if(m.level === 0){
    const had = base;
    base = Math.min(base, 0) - 2;
    notes.push(`答え方：${m.list ? '単語の羅列（キーワードの詰め込み）' : '単語だけ'}（${had > 0 ? '話題の加点を取り消して ' : ''}−2）`);
    hints.push(pick(MANNER_HINT.word, lv));
    extra = null;
  } else if(m.level === 1){
    notes.push(`答え方：文で答えている（${m.basis}） ±0`);
  } else {
    base += 3;
    notes.push(`答え方：会話を広げている（${m.signals.join('／')}） +3`);
    /* 話題ルールに専用の心の声があるときは、そちらを優先する（同じような「うれしい」が重ならないように） */
    if(!(rule && rule.hint)) hints.push(pick(MANNER_HINT.expand, lv));
  }
  let p = applyPersonality(n, lv, notes, hints);
  if(ym && ym.delta) p += ym.delta;
  if(crude){ p -= 2; notes.push(`言葉づかいが少し乱暴（「${crude}」＋褒め言葉なのでNGにはしない） −2`); }
  /* ③気持ち・温度感による点数の調整 */
  (ctx.moodMods || []).forEach(md => {
    if(md.kw.some(k => hasKw(n, k))){ p += md.delta; notes.push(`③気持ちの補正「${md.label}」 ${sign(md.delta)}`); }
  });
  if(m.level === 0 && p > 0){ p = 0; notes.push('単語だけなので、性格の加点もなし'); }
  /* 同じ（似た）文の繰り返し：話題の点数は付けずに減点 */
  const rp = consistent ? null : S.loop.repeat;
  if(consistent && S.loop.repeat) notes.push('前と同じことを聞かれて同じ答えをしたので、繰り返しの減点はなし');
  if(rp){
    base = Math.min(base, 0) + rp.delta; if(p > 0) p = 0; extra = null;
    notes.push(`同じ文の繰り返し（${rp.streak >= 2 ? '2回以上続いた' : '直前と同じ・似ている'}） ${sign(rp.delta)}`);
  }
  let delta = clamp(base + p, -10, 10);
  const grade = gradeOf(delta);
  const asked = (text || '').normalize('NFKC').includes('?');
  let offTalk = false, offTalkWordVar = null, crossHit = null, crossWord = null;
  let namedOnly = false;
  const coreText = (text || '').normalize('NFKC').replace(/[\s、。,.!?…〜~]/g, '');
  /* 答えの形になっているか：「〇〇が好き」「〇〇をやってる」、名前だけ、名詞を並べただけ（「プログレ、特にキング・クリムゾン」）など */
  const ext = ctx.answerVerbs ? extractAnswer(text, ctx.answerVerbs) : null;
  const restKana = detail ? (coreText.split(detail).join('').replace(/特に|とか|かな|だよ|です|も|と|の/g, '').match(/[\u3041-\u309f]/g) || []).length : 99;
  const answerShaped = detail && ((niche && niche.name) || (ext && (ext === detail || ext.includes(detail) || detail.includes(ext))) ||
    new RegExp('^' + detail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(かな|だよ|です|かも|とか|だね|ですね)?$').test(coreText) || restKana <= 2);
  /* 前に教えてもらった言葉（「ポニョ」） */
  const learnedHit0 = !rule && !rp && !offTopic ? findLearned(text) : null;
  const learnedHit = learnedHit0 && !(S.loop.heard || '').includes(learnedHit0.word) ? learnedHit0 : null;
  if(learnedHit){ base = Math.max(base, 0) + 2; notes.push(`前に教えてもらった言葉「${learnedHit.word}」（${learnedHit.v.genre ? learnedHit.v.genre + 'の' : ''}${PROBE_CATWORD[learnedHit.v.cat] || 'もの'}）を覚えていた +2`); }
  /* 意味で読み取って「関係ある返事」としたとき、拾った言葉にひらがなが混じっていたら（文の一部を拾ってしまった）、名前としては拾わない */
  const semBadDetail = !!(sem && sem.related && detail && !(niche && niche.name) && /[ぁ-ゖ]/.test(detail));
  if(!famHit && !offTopic && !parrot && !rp && detail && answerShaped && !semBadDetail && (ctx.reactName || (niche && niche.name)) && (!rule || (niche && niche.name))){
    namedOnly = true;
    notes.push(niche && niche.name ? `ニッチな答え「${detail}」${niche.cat ? `（${niche.cat}）` : ''}${niche.place ? `（${niche.place}）` : ''}を拾って反応${rule ? '' : '（点数はなし）'}`
      : `辞書にない名前「${detail}」を拾って反応（点数はなし）`);
  }
  if(learnedHit) delta = clamp(base + p, -10, 10);
  const nicheLine = niche && niche.name ? (niche.place ? NICHE_PLACE_REACT : niche.cat ? NICHE_CAT_REACT : (ctx.reactName ? null : (/^[A-Za-z]/.test(niche.name) || niche.name.length >= 6 ? NICHE_REACT : null))) : null;
  if(rp) line = rp.streak >= 2 ? REPEAT_REACT2 : REPEAT_REACT;
  else if(famHit && !offTopic) line = FAMOUS_REACT[famHit.mood];
  else if(learnedHit) line = LEARNED_REACT;
  else if(intent === 'relisten') line = ctx.retried ? RELISTEN_IGNORED : ctx.kind === 'askback' ? RELISTEN_ASK : RELISTEN_REACT;
  else if(intent === 'opinion'){ const ar = (ctx.rules || []).find(x => x.reactAsked); line = ar ? ar.reactAsked : OPINION_REACT; }
  else if(intent === 'why') line = WHY_REACT;
  else if(namedOnly) line = nicheLine || ctx.reactName || NICHE_REACT;
  /* 話をそらした質問への答え：質問の中身（雨の日は？など）や場所に合う答えがあればそれ（2026-10-26） */
  else if(offTopic){ const oa = answerFor(offTopic.q, text, S.loop && S.loop.place); line = oa.aspect || (offTopic.q.answerAt || {})[S.loop && S.loop.place] ? oa.spec : offTopic.q.short || offTopic.q.answer; }
  else if(m.list) line = LIST_REACT;
  else if(parrot) line = PARROT_REACT;
  else if(unrelatedConsult) line = null;
  else if(!line && asked && !related && !intent){
    const ot = offTalkLine(ctx, text, m.names); line = ot.line; offTalkWordVar = ot.word; offTalk = true;
    notes.push(`話題に沿わない返事への反応：${ot.why}`);
  }
  else if(intent === 'backchannel' && !line && delta > -2) line = ctx.relatedReact;
  else if(!line && !rule && act && !offTopic && !parrot && !unrelatedConsult && (act.neg ? delta < 0 : delta >= 0)){
    line = actReact(act, ctx);
    if(act.hint) hints.push(pick(act.hint, lv));
    notes.push(`発言の種類「${act.label}」として受け止める`);
  }
  else if(!line && !rule && !offTopic && (vocabHit || m.echoed) && delta >= -2 && delta < 6){
    line = ctx.relatedReact;
    notes.push(`話題に関係ある言葉「${vocabHit || HERO.given + 'の話の言葉'}」があるので、関係ある返事として受け止める`);
  }
  else if(!line && delta >= 0 && asked) line = ASKED_REACT;
  /* 意味で読み取って「関係ある返事」としたとき：決まった一言の代わりに、答えの種類に合う受け止めのセリフにする */
  if(sem && sem.related && !rule && !offTopic && !famHit && !learnedHit && !rp && !parrot && !intent && !namedOnly && (!line || line === ctx.relatedReact) && typeof semReact === 'function'){
    const sr = semReact(text, {pos, neg, detail});
    if(sr){ line = sr.line; notes.push(`意味で読み取る：受け止めのセリフ（${sr.label}）`); }
  }
  if(!line) line = reactFor(ctx, grade);
  /* 自由回答（「無人島に何持っていく？」）：話題ルールに当たらなくても、答えとして受け止める */
  let openAns = false;
  if(ctx.openAnswer && !rule && !rp && !offTopic && !parrot && !m.list && coreText.length >= 2 && !intent && neg.length === 0 && base >= 0 && !(act && !['selfTalk', 'suggest'].includes(act.id))){
    openAns = true;
    const withHer = NAME_RE.own.test(text || '') && neg.length === 0;
    const od = (coreText.replace(/((が|は)?(一番)?(大好き|好き))?(かな|だよ|です|だね|かも|かなあ|と思う|と思うよ|でしょ)*$/, '').match(/^[^、。,.!?…]{1,10}$/) || [])[0];
    const sentence = !od || /[るういたくすぬょ]$/.test(od);
    if(withHer){ base = Math.max(base, 0) + 3; delta = clamp(base + p, -10, 10); }
    line = withHer ? OPEN_REACT.her : sentence ? OPEN_REACT.plain : OPEN_REACT.named;
    if(!sentence) detail = od;
    notes.push(withHer ? `自由回答：${HERO.given}が出てくる答え（照れる） +3` : `自由回答として受け止める${sentence ? '' : `（「${od}」）`}`);
  }
  /* 美月が質問したのに答えになっていない（相づち・汎用のプラスの言葉だけ・関係ない話）：点数は付けずに聞き直す */
  /* 中身のない「好き」（「死ぬほど好き」）：何が好きかをもう一度聞く */
  const emptyLike = !!ctx.asks && !rule && !rp && /^(死ぬほど|めっちゃ|めちゃくちゃ|めちゃ|すごく|すっごく|とても|かなり|本当に|ほんとに|マジで|まじで|超|大)?(好き|すき|大好き)(だよ|です|かな|だね|なんだ|なんだよね)?$/.test(coreText);
  /* 矛盾した答え（「好きだけど嫌い」） */
  const contra = !rule && !rp && /(好き|すき)(だ|なんだ)?(けど|けれど|でも)(嫌い|きらい)|(嫌い|きらい)(だ|なんだ)?(けど|けれど|でも)(好き|すき)/.test(coreText);
  const vagueAns = !!ctx.asks && !rule && !rp && /^(まあ|うーん|えっと|んー)?(いろいろ|色々|普通|ふつう|なんでも|何でも|適当|そこそこ|まあまあ|いい感じ)(の)?(やつ|もの|の)?(かな|だよ|です|かも|だね)?$/.test(coreText);
  if(emptyLike || contra || vagueAns){
    if(base > 0) delta = clamp(delta - base, -10, 10);
    line = emptyLike ? EMPTY_LIKE_REACT : contra ? CONTRA_REACT : VAGUE_ANS_REACT;
    notes.push(emptyLike ? '何が好きかを言っていないので、点数は付けずにもう一度聞く' : contra ? '「好き」と「嫌い」が両方あって、どっちか分からない（点数はなし）' : 'あいまいな答え（「いろいろ」「普通」）なので、たとえばを聞く（点数はなし）');
    return {delta, grade:gradeOf(delta), line, notes, hints, vars:Object.assign({}, ctx.vars), rule:null, extra:null, wordOnly:false, offTopic:null, unrelated:false, intent:null, forceRetry:false, reask:!!ctx.asks, offTalk:false};
  }
  const notAnswer = !!ctx.asks && !ym && !openAns && !famHit && !rule && !offTopic && !parrot && !rp && !m.list && !namedOnly && !learnedHit && !vocabHit && !m.echoed && neg.length === 0 && (!intent || intent === 'backchannel');
  let reask = false, restated = false;
  /* 組み合わせの話題：別の題材の答え */
  /* 「好き」だけで話題ルールに当たり、ほかに知らない名前がある（「ビャンビャン麺が好き」） */
  const weakName = rule && !famHit && /^(好き|すき|大好き)$/.test(picked || '') && !learnedHit && !rp ? (() => { const w = titleOf(text) || (m.names || [])[0]; return w && probeWorthy(w) ? w : null; })() : null;
  const crossSub = ctx.comboSub || (ctx.kind === 'askback' ? ASK_CROSS_SUB[ctx.id] : null);
  /* 意味で読み取って「この場面に関係ある」としたときは、別の題材の答えとして聞き直さない（「映画館の売店のチュロス」は映画の話） */
  const cross = sem && sem.related ? null : famCross || (crossSub && !openAns && !famHit && !rule && !rp && !offTopic ? crossSubject(text, crossSub) : null);
  if(cross){
    crossHit = cross.hit; crossWord = cross.word; reask = true;
    if(base > 0) delta = clamp(delta - base, -10, 10);
    line = CROSS_REACT;
    notes.push(`別の題材の答え（「${cross.hit}」は${cross.word}の話）なので、点数は付けずにもう一度聞く`);
  }
  if(notAnswer && !cross){
    reask = true;
    if(base > 0){ delta = clamp(delta - base, -10, 10); }
    notes.push(`${HERO.given}の質問に答えていないので、点数は付けずにもう一度聞く`);
    if(intent === 'backchannel' || pos.length || (act && !act.neg)){ line = ctx.notAnswerReact || NOT_ANSWER_REACT; if(ctx.notAnswerReact) restated = true; }
    else { const ot = offTalkLine(ctx, text, m.names); line = ot.line; offTalkWordVar = ot.word; offTalk = true; notes.push(`話題に沿わない返事への反応：${ot.why}`); }
  }
  const unrelated = !reask && !openAns && !famHit && !rule && !offTopic && !parrot && !rp && !m.list && !namedOnly && !learnedHit && !related && !intent;
  /* 関係ない話をされたとき（話を戻す前のひとこと） */
  if(unrelated && line === reactFor(ctx, grade)){
    const ot = offTalkLine(ctx, text, m.names); line = ot.line; offTalkWordVar = ot.word; offTalk = true;
    notes.push(`話題に沿わない返事への反応：${ot.why}`);
  }
  /* 同意するだけが続いた（「皆さんと同じですのね」）・反論してくれた（話題ルールに当たらないとき）の反応 */
  if(ym && ym.line && !rp && !parrot && !(ym.kind === 'disagree' && (intent || offTopic || famHit))){ line = ym.line; extra = null; offTalk = false; }
  /* 冗談・ヒロインのこと（ほめる・からかう）：話題に答えていれば、話題の反応の前にひとこと（lead）。
     答えていなければ（関係ない話・答えになっていない）、そのことに返してから話を戻す */
  let lead = null;
  const her = HER_REACT && !rp && !parrot && !offTopic && !intent ? herKind(text) : null;
  const jk = HER_REACT && !her && !rp && !parrot && !offTopic && !intent && !famHit && !m.list ? jokeOf(text, !!rule) : null;
  const joke = !!(jk && jk.joke);
  if(jk) notes.push(jk.why);
  const answered = !!rule && !reask && !cross;
  const laughs = rule && /(^|\|)(…)?(あはは|ふふ|ぷっ|くすっ|ははは)/.test(JSON.stringify(rule.react || '').replace(/"/g, '|'));
  if(her) extra = null;
  if(her){
    if(answered){ lead = her === 'tease' ? HER_REACT.teaseLead : HER_REACT.praiseLead; notes.push(`${HERO.given}のことを${her === 'tease' ? 'からかった' : 'ほめた'}：話題の反応の前にひとこと`); }
    else if(unrelated || offTalk || reask || (sem && sem.related && !rule) || namedOnly){
      line = her === 'tease' ? HER_REACT.tease : HER_REACT.praise; offTalk = false; extra = null;
      notes.push(`${HERO.given}のことを${her === 'tease' ? 'からかった' : 'ほめた'}：そのことに返す`);
    }
  } else if(joke){
    if(answered && laughs) notes.push('冗談を言った：反応がもう笑っているので、ひとことは足さない（冗談で返す）');
    else if(answered){ lead = HER_REACT.jokeLead; notes.push(`冗談を言った：${HERO.given}が笑ってから反応する（冗談で返す）`); }
    else if(unrelated || offTalk || reask){
      const R = typeof SEM_EXAMPLES !== 'undefined' ? ((SEM_EXAMPLES[CURRENT_CHARACTER] || {}).reacts || {}) : {};
      line = R.joke || HER_REACT.jokeLead; offTalk = false; extra = null;
      notes.push(`冗談を言った：${HERO.given}が笑ってから話を戻す（冗談で返す）`);
    }
  }
  const forceRetry = !rp && (intent === 'relisten' || intent === 'opinion' || intent === 'why');
  return {delta, grade: gradeOf(delta), line, notes, hints, vars:Object.assign({}, ctx.vars, {picked, detail, niche:detail, cat:niche && niche.cat, place:niche && niche.place, offword:offTalkWordVar, cross:crossHit, crossword:crossWord, restated}, famHit ? famousVars(famHit.f, famHit.cat) : {}, learnedHit ? learnedVars(learnedHit.word, learnedHit.v) : {}, (() => { const ws = crossSub || famSub; return ws && !ctx.vars.word && COMBO_SUBJECTS[ws] ? {word:COMBO_SUBJECTS[ws].word} : {}; })()), rule, extra, wordOnly: m.level === 0, offTopic: rp ? null : offTopic, unrelated, intent, forceRetry, reask, offTalk, lead, joke, her,
    /* ヒロインのことをほめた・からかった文（「麗華の声が一番」）は、知らない名前として聞き返さない */
    unknownName: her ? null : !openAns && !famHit && namedOnly && !rule && !learnedHit && !cross && !(niche && (niche.cat || niche.place)) && probeWorthy(detail) ? detail : (her ? null : weakName || null), weakProbe: !her && !!weakName};
}

/* 2つの文が同じか、ほとんど同じか（2文字ずつの組の重なりで比べる） */
function similarText(a, b){
  if(!a || !b) return false;
  if(a === b) return true;
  if(a.length < 4 || b.length < 4) return false;
  const grams = x => { const g = []; for(let i = 0; i < x.length - 1; i++) g.push(x.slice(i, i + 2)); return g; };
  const ga = grams(a), gb = grams(b).slice();
  let hit = 0;
  ga.forEach(g => { const k = gb.indexOf(g); if(k !== -1){ hit++; gb.splice(k, 1); } });
  return (2 * hit) / (ga.length + grams(b).length) >= 0.8;
}
/* 直前3回の入力と同じ（似た）文か。2回以上続いたら減点を大きくする */
function repeatCheck(text){
  const ss = S.session;
  if(!ss) return null;
  const n = norm(text).replace(/[、。,.!?…〜~]/g, '');
  if(!(ss.recentInputs || []).some(x => similarText(x, n))) return null;
  const streak = (ss.repeatStreak || 0) + 1;
  return {streak, delta: streak >= 2 ? -5 : -3};
}
function rememberInput(text, rep){
  const ss = S.session;
  if(!ss) return;
  const n = norm(text).replace(/[、。,.!?…〜~]/g, '');
  ss.recentInputs = [n].concat(ss.recentInputs || []).slice(0, 3);
  ss.repeatStreak = rep ? rep.streak : 0;
}
/* 返事の中に、相手のセリフと同じ部分が minLen 文字以上あるか */
function copiedFrom(n, heard, minLen){
  const a = n.replace(/[、。,.!?…〜~]/g, ''), b = heard.replace(/[、。,.!?…〜~\s]/g, '');
  if(a.length < minLen || !b) return false;
  /* 一番長い同じ部分を探す。「クレーンゲーム得意？」に「クレーンゲーム得意だから取ってあげる」のように、
     質問の言葉を使って自分の答えを足しているときはオウム返しにしない（同じ部分が返事の6割以上のときだけ） */
  let best = 0;
  for(let i = 0; i + minLen <= a.length; i++){
    let j = i + Math.max(minLen, best + 1);
    while(j <= a.length && b.includes(a.slice(i, j))){ best = j - i; j++; }
  }
  return best >= minLen && best >= a.length * 0.6;
}
/* 返事の中に、今の話題とは別の質問が入っているか */
/* 答え＋質問（「ラーメン食ってる時かな。麗華はカップ麺とか食ったことないだろ？」）の、前の答えの文（なければ null）。
   相づちだけ（「へえ、そうなんだ。」）や、話を変える言い方（「ところで」「そういえば」）のときは、答えていないので null */
function answerBeforeQuestion(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const parts = t.split(/(?<=[。！!？?])/).map(x => x.trim()).filter(Boolean);
  if(parts.length < 2 || /[?？]$/.test(parts[0])) return null;
  if(/(ところで|そういえば|話(は)?変わる|それより)/.test(parts.slice(1).join(''))) return null;
  const core = parts[0].replace(/^((へえ|へー|ふーん|そうなんだ|なるほど|いいね|いいな|そっか|そうか|まじか|マジか|わかる|分かる)[、。!！]*)+/, '').replace(/[\s。、！!]/g, '');
  return core.length >= 3 ? parts[0] : null;
}
function offTopicQuestion(text, n, ctx){
  const t = (text || '').normalize('NFKC');
  const clauses = t.split(/[、。,.!?…\s〜~]+/).filter(Boolean);
  const last = clauses[clauses.length - 1] || '';
  const asking = t.includes('?') || /(何|なに|どう|どこ|いつ|誰|だれ|どんな|なんで|の|っけ)$/.test(last);
  if(!asking) return null;
  const ctxQ = QUESTIONS.find(q => q.id === ctx.id);
  const near = q => (q.blocks || []).includes(ctx.id) || (q.blocks || []).includes(ctx.followOf) || (ctxQ && (ctxQ.covers || []).includes(q.id));
  const qs = classifyAll(n).filter(q => q.id !== ctx.id && q.id !== 'confess' && !near(q));
  return qs.length ? qs[qs.length - 1] : null;
}

/* 当てはまる質問をすべて探して、最大2つ返す。
   「今日」「休み」のような広い質問を先に、具体的な話題（テスト、部活など）を後にする。
   聞き返しは最後の（具体的な）質問から行う。告白は単独で扱う。 */
function classifyAll(n){
  let hits = QUESTIONS.filter(q => q.match.every(g => g.some(k => hasKw(n, k))));
  const covered = hits.flatMap(q => q.covers || []);
  hits = hits.filter(q => !covered.includes(q.id));
  const confess = hits.find(q => q.id === 'confess');
  if(confess) return [confess];
  const broad = hits.filter(q => q.broad), specific = hits.filter(q => !q.broad);
  if(specific.length >= 2) return specific.slice(0, 2);
  return broad.slice(0, 2 - specific.length).concat(specific);
}
function classify(n){ const qs = classifyAll(n); return qs[qs.length - 1]; }
/* 質問の言葉が文のどこにあるか（いちばん前の言葉の始まり a と、いちばん後ろの言葉の終わり b） */
function qSpan(q, n){
  let a = Infinity, b = -1;
  q.match.forEach(g => g.forEach(k => kwForms(k).forEach(f => { const i = n.indexOf(f); if(i !== -1){ a = Math.min(a, i); b = Math.max(b, i + f.length); } })));
  return {a, b};
}
/* 2つの種類に当たったとき、2つのことを聞いているか：「？」が2つ、または2つの言葉の間が「と」「、」「あと」など（「好きな食べ物と趣味は？」）。
   言葉が重なっている・「の」でつながっている（「今日の練習」「休みの日の趣味」）なら1つ */
function multiAsk(text, n, qs){
  if(((text || '').match(/[?？]/g) || []).length >= 2) return true;
  const [p, q] = qs.map(x => qSpan(x, n)).sort((x, y) => x.a - y.a);
  if(q.a < p.b) return false;
  return /[、,]|それと|あと|それから|ついでに|とか|^(と|や|も)/.test(n.slice(p.b, q.a));
}
/* 1つにしぼる：はっきりした種類（broad でない）が1つならそれ。両方なら、意味で読み取るAIの近いほう、なければ後ろにある言葉のほう（「AのB」はBのこと） */
function pickOneQuestion(text, n, qs){
  const sp = qs.filter(x => !x.broad);
  if(sp.length === 1) return sp[0];
  const sc = typeof semQScores === 'function' ? semQScores(text) : null;
  if(sc){ const s = id => (sc.ranked.find(r => r.id === id) || {s:-1}).s; return s(qs[0].id) >= s(qs[1].id) ? qs[0] : qs[1]; }
  return qs.slice().sort((x, y) => qSpan(y, n).a - qSpan(x, n).a)[0];
}
/* 質問の中身：もしも（if）・まわりの人（who）・いつから（since）・大変なこと（hard）・楽しいこと（fun）・最近どう（now）。どれでもなければ null */
const ASPECT_RE = {
  if:/(もし|もしも|仮に)/,
  hard:/(大変|たいへん|つらい|つらく|辛い|辛く|しんどい|しんどく|きつい|きつく|キツい|苦労|苦手な(とこ|ところ)|嫌な(とこ|ところ|こと)|いやな(とこ|ところ|こと)|困る|こまる|困った)/,
  who:/(どんな人|どういう人|誰|だれ|店長|部長|会長|先輩|後輩|仲間|メンバー|先生って|先生は)/,
  since:/(いつから|いつ頃から|いつごろから|いつ始め|いつ頃始め|何年(目|くらい|ぐらい|も)|どのくらい続け|どれくらい続け|どのくらいやって|どれくらいやって|始めて何年|始めてどのくらい)/,
  fun:/(楽しい|たのしい|楽しみ|好きな(とこ|ところ)|いい(とこ|ところ)|良い(とこ|ところ)|魅力|やりがい|うれしい(こと|とき)|嬉しい(こと|とき)|おもしろい(とこ|ところ|こと)|面白い(とこ|ところ|こと))/,
  now:/(今日の|最近|この前の|調子|どうだった|どう[?？]|どんな感じ)/,
  /* 雨の日はどうしてる？（2026-10-26） */
  rain:/(雨の日|雨だと|雨のとき|雨の時|雨なら|雨が降ったら|雨降ったら|雨でも)/
};
function questionAspect(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC');
  /* 「なんで始めたの？」は理由を聞いている（いつからではない） */
  const why = /(なんで|何で|どうして|なぜ|きっかけ|理由)/.test(t);
  return ['rain', 'if', 'who', 'since', 'hard', 'fun', 'now'].find(k => ASPECT_RE[k].test(t) && !(k === 'since' && why)) || null;
}
/* 質問への答え：質問の中身に合う答え（ASPECTS）があればそれ、なければふつうの答え（その場所だけの答え answerAt があればそれ）。
   返り値 {spec, aspect（使った中身。ふつうの答えなら null）} */
function answerFor(q, text, place){
  const A = ASPECTS && ASPECTS[q.id], k = A ? questionAspect(text) : null;
  if(k && A[k]) return {spec:A[k], aspect:k};
  return {spec:(q.answerAt || {})[place] || q.answer, aspect:null};
}

function memoLabel(k){ return {hobby:'趣味', food:'好きな食べ物', sport:'スポーツ', club:'部活', birthday:'誕生日', family:'兄弟', movie:'好きな映画', music:'好きな音楽', game:'好きなゲーム', book:'好きな本', anime:'好きなアニメ'}[k] || k; }


/* ---------- 辞書に当たらなかった言葉の集計（テストプレイ用） ----------
   判定のたびに「どの辞書にも当たらなかった入力」を記録し、言葉ごとに回数を数える。
   ブラウザに保存され、最初からやり直しても残る（「集計を消す」で消える） */
let MISS = {inputs:[], words:{}};
function loadMiss(){ try { MISS = Object.assign({inputs:[], words:{}}, JSON.parse(localStorage.getItem(MISS_KEY) || 'null') || {}); } catch(e){} }
function saveMiss(){ try { localStorage.setItem(MISS_KEY, JSON.stringify(MISS)); } catch(e){} }
/* 入力から、辞書に足す候補になりそうな言葉を取り出す（カタカナ語・漢字の言葉・英字・ひらがなの言葉） */
function missWords(text){
  const t = (text || '').normalize('NFKC').replace(/[!?。、,.…〜~「」『』()（）]/g, ' ');
  const out = [], chars = [...t];
  /* カタカナ語（後ろに漢字1文字が付く「チー牛」「ガチ勢」はひとまとまり）、漢字の言葉（送りがな2文字まで）、英字。
     後ろの助詞・語尾は外し、取り出した部分だけを消して、残りのひらがなを見る */
  const re = /[ァ-ヺー・]{2,}(?:[一-鿿々](?=$|[^ぁ-ん]|って|だ|を|に|は|の|と|で|も|が(?!る)))?|[一-鿿々]+[ぁ-ん]{0,2}|[A-Za-z][A-Za-z0-9\-]+/g;
  let m;
  while((m = re.exec(t))){
    const kept = m[0].replace(/(って|だっ|だか|から|が|を|に|は|も|で|と|の|へ|や|か|だ|な|よ|ね|っ)+$/, '');
    if(kept) out.push(kept);
    const start = [...t.slice(0, m.index)].length;
    for(let i = 0; i < [...kept].length; i++) chars[start + i] = ' ';
  }
  const rest = chars.join('');
  /* 残ったひらがなの部分は、助詞や語尾で区切って2文字以上の言葉だけ */
  (rest.match(/[ぁ-ん]{2,}/g) || []).forEach(h => h.split(/(?:けれど|から|けど|って|だよ|だね|です|ます|よね|かな|じゃん|ので|のに|を)/).forEach(w => { if(w.length >= 2) out.push(w); }));
  return [...new Set(out.filter(w => w.length >= 2 && !MISS_STOP.has(w)))];
}
/* 判定の結果から、当たらなかった入力を記録する */
function recordMiss(text, notes, scene){
  const j = (notes || []).join(' / ');
  const kinds = [];
  if(/判定なし（どの辞書にも当たらない）/.test(j) && !/自由回答|ボケた|特別な入力|気のない返事/.test(j)) kinds.push('nohit');
  if(/話題に沿わない返事への反応|質問に答えていないので/.test(j)) kinds.push('offtalk');
  if(/質問の種類：該当なし/.test(j)) kinds.push('question');
  if(/辞書にない名前|作品名のような答え|知らない名前/.test(j)) kinds.push('name');
  if(!kinds.length) return;
  const d = new Date(), z = x => String(x).padStart(2, '0');
  MISS.inputs.push({text, scene, kinds, at:`${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`});
  if(MISS.inputs.length > 300) MISS.inputs = MISS.inputs.slice(-300);
  missWords(text).forEach(w => {
    const e = MISS.words[w] || (MISS.words[w] = {n:0, kinds:{}, ex:''});
    e.n++; kinds.forEach(k => e.kinds[k] = (e.kinds[k] || 0) + 1);
    if(!e.ex) e.ex = text.slice(0, 40);
  });
  saveMiss(); renderMiss();
}
function missRanking(limit){
  return Object.entries(MISS.words).sort((a, b) => b[1].n - a[1].n).slice(0, limit || 30);
}
function missText(){
  const lines = [`# ${HERO.given}：辞書に当たらなかった言葉の集計`, `記録した入力 ${MISS.inputs.length}件`, ''];
  const count = {}; MISS.inputs.forEach(x => x.kinds.forEach(k => count[k] = (count[k] || 0) + 1));
  lines.push('## 種類ごとの件数', ...Object.keys(MISS_KINDS).map(k => `${MISS_KINDS[k]}：${count[k] || 0}件`), '');
  lines.push('## 言葉のランキング（回数・種類・例）');
  missRanking(50).forEach(([w, e], i) => lines.push(`${i + 1}. ${w}（${e.n}回／${Object.keys(e.kinds).map(k => MISS_KINDS[k]).join('・')}）　例：「${e.ex}」`));
  lines.push('', '## 当たらなかった入力（新しい順）');
  MISS.inputs.slice().reverse().slice(0, 100).forEach(x => lines.push(`[${x.at}] ${x.scene}：「${x.text}」（${x.kinds.map(k => MISS_KINDS[k]).join('・')}）`));
  return lines.join('\n');
}

/* 主人公からの質問・発言の聞き方：単語だけ −2、文 ±0、自分の話も添えている +2 */
function questionManner(text, hits, notes, hints, lv, qs){
  const n = norm(text);
  const qKws = (qs || []).flatMap(q => q.match.flat()).filter(k => hasKw(n, k));
  const m = mannerOf(text, hits, 'question', qKws);
  if(m.level === 0){ notes.push('聞き方：単語だけ −2'); hints.push(pick(MANNER_HINT.word, lv)); return {delta:-2, word:true}; }
  if(m.level === 1){ notes.push(`聞き方：文で聞いている（${m.basis}） ±0`); return {delta:0, word:false}; }
  notes.push(`聞き方：会話を広げている（${m.signals.join('／')}） +2`);
  hints.push(pick(MANNER_HINT.expand, lv));
  return {delta:2, word:false};
}
/* 中身を言わずに聞いている質問（「何をやってるの？」「どんなのが好き？」「美月さんは？」「おすすめは？」） */
function vagueQuestion(text){
  const t = (text || '').normalize('NFKC').replace(/\s+/g, '').replace(SP_ADDRESS, '');
  if(/^(は|も)?(どう|どうなの|どうなん|は)?(ですか)?[?？]*$/.test(t)) return true;
  if(/^の?(おすすめ|オススメ|一番好きなの|いちばん好きなの)(は|って)?(何|なに|ある)?[?？]*$/.test(t)) return true;
  if(/[?？]/.test(t) && /^(も|は)?(よく)?(やる|する|やって|して|見る|観る|見て|観て|聴く|聞く|聴いて|読む|読んで|食べる|好き)(の|ん|んだ|ますか|ます)?(ですか)?[?？]*$/.test(t)) return true;
  if(/^(それ|それって)?(面白い|おもしろい|楽しい|難しい)(の|ん|んだ)?[?？]/.test(t) || /どこが(好き|いい|面白|楽し)/.test(t)) return true;
  return /(何|なに|なん|どんな|どういう|どれ|どの)/.test(t) && /(やって|して|好き|すき|聴いて|聞いて|観て|見て|読んで|食べ|ハマって|はまって|やる|する|おすすめ|オススメ|一番)/.test(t);
}
/* 主人公の質問を判定する（好感度はまだ動かさない） */
function judgeQuestion(text){
  text = slangNorm(fixHalfKana(text));
  const L = S.loop, n = norm(text), lv = heroLv();
  const notes = [], hints = [];
  const hits = scan(n, [], text);
  const crude = softenHits(hits, n);
  const rp = L.repeat;
  const sp = !hits.some(h => h.kind === 'ng') ? specialInput(text, 'question', lv) : null;
  if(sp && !(rp && !sp.bye)){
    notes.push(`特別な入力：${SPECIAL_LABEL[sp.kind]}（${sp.why}） ${sp.delta ? sign(sp.delta) : '±0'}`);
    if(sp.stay) notes.push('受け止めてから、もう一度質問を待つ');
    if(sp.bye) notes.push('主人公が会話を終えたので、別れ際に進む');
    return {kind:'none', delta:sp.delta, notes, hints:[], qs:[], spec:sp.line, specVars:{offword:sp.offword || null}, word:false, offTalk:false, special:sp.kind, stay:!!sp.stay, bye:!!sp.bye};
  }
  if(crude) notes.push(`言葉づかいが少し乱暴（「${crude}」＋褒め言葉なのでNGにはしない）`);
  if(rp && !hits.some(h => h.kind === 'ng')){
    notes.push(`同じ文の繰り返し（${rp.streak >= 2 ? '2回以上続いた' : '直前と同じ・似ている'}） ${sign(rp.delta)}`);
    return {kind:'repeat', delta:rp.delta, notes, hints:[], qs:[], spec: rp.streak >= 2 ? REPEAT_REACT2 : REPEAT_REACT};
  }
  const ng = hits.find(h => h.kind === 'ng');
  if(ng){
    notes.push(`NGワード「${ng.raw}」 −8`);
    return {kind:'ng', delta:-8, notes, hints:[], qs:[]};
  }
  /* 夏祭りのこと：行くか聞いた・誘った（仲良し度で言い方が変わる。誘ったときは友達以上なら +2） */
  const fest0 = festivalTalkOf(text), fest = fest0 === 'invite' || (fest0 === 'ask' && !classifyAll(n).length) ? fest0 : null;
  if(fest){
    const d = fest === 'invite' && lv >= 3 ? 2 : 0;
    notes.push(`夏祭りのことを${fest === 'invite' ? '誘った' : '聞いた'}${d ? ' ' + sign(d) : ' ±0'}`);
    return {kind:'none', delta:d, notes, hints:[], qs:[], spec:FREE_TALK.festival[fest], specVars:{}, word:false, offTalk:false, festival:fest};
  }
  let qs = classifyAll(n);
  /* 2つの種類に当たっても、1つのことを聞いているだけなら（「今日の練習どうだった？」「休みの日の趣味は？」）、1つにしぼる */
  if(qs.length === 2 && !multiAsk(text, n, qs)){
    const one = pickOneQuestion(text, n, qs);
    notes.push(`2つの種類（${qs.map(x => x.label).join('・')}）に当たったが、聞いているのは1つなので「${one.label}」として答える`);
    qs = [one];
  }
  /* 意味で読み取る（試作）：辞書で決まった質問の種類も、意味が別の種類にはっきり近ければ使いかえる（「最近夢中なもの」は夢ではなく趣味） */
  const aspectFits = q => { const A = ASPECTS && ASPECTS[q.id], k = A ? questionAspect(text) : null; return !!(k && A[k]); };
  /* プロフィール帳から作った質問（「苦手な食べ物」「息抜き」）は辞書の言葉がはっきりしているので、意味で別の種類（好きな食べ物・趣味）に変えない */
  if(qs.length === 1 && typeof semQuestionReview === 'function' && !aspectFits(qs[0]) && !qs[0].profile){
    const rv = semQuestionReview(text, qs[0].id);
    const cq = rv ? QUESTIONS.find(x => x.id === rv.id) : null;
    if(cq){ notes.push(rv.why); qs = [cq]; }
  }
  /* 意味で読み取る（SEM.on のときだけ）：辞書で質問の種類が決まらなかったときの、意味の近さで決めた種類（使うのは下の方。話の流れより先に見ておく） */
  const sq = !qs.length && typeof semQuestion === 'function' ? semQuestion(text) : null;
  const semQ = sq && sq.id ? QUESTIONS.find(x => x.id === sq.id) || null : null;
  /* 質問の種類が分からないが「何をやってるの？」「美月さんは？」のようなあいまいな質問なら、直前の話題の質問として読む。
     意味で種類が決まったときは、中身のない短い質問だけ話の流れで読む（「部屋でひとりのとき、何してることが多い？」は趣味の質問） */
  const shortVague = () => (text || '').normalize('NFKC').replace(/[\s、。,.!?！？…]/g, '').replace(SP_ADDRESS, '').length <= 10;
  if(!qs.length && L.cx && SUBJECT_QUESTION[L.cx.lastSubject] && vagueQuestion(text) && (!semQ || shortVague())){
    const cq = QUESTIONS.find(x => x.id === SUBJECT_QUESTION[L.cx.lastSubject]);
    if(cq){ qs = [cq]; notes.push(`話の流れから読む：直前の話題（${memoLabel(L.cx.lastSubject)}）の続きの質問として「${cq.label}」と判断`); }
  }
  /* 有名な名前について聞かれた（「トトロ観た？」「ポケモン好き？」）。題材の大まかな質問（ゲーム・アニメなど）より優先 */
  const fq = (!qs.length || qs.every(q => ['gameQ','bookQ','animeQ','movieQ','music','food'].includes(q.id))) ? famousOf(text) : null;
  if(fq){
    const mood = famousMood(fq), d = mood === 'like' ? 2 : 0;
    notes.push(`有名な名前「${fq.name}」について聞かれた（${fq.genre ? fq.genre + 'の' : ''}${fq.catword}）${d ? ' ' + sign(d) : ''}`);
    const hint = [['anime', /アニメ/], ['movie', /映画/], ['book', /漫画|マンガ|小説|読/], ['game', /ゲーム|やっ/], ['anime', /観|見/]].find(([c, re]) => fq.cats.includes(c) && re.test(text));
    return {kind:'none', delta:d, notes, hints:[], qs:[], spec:FAMOUS_Q[mood], specVars:famousVars(fq, hint ? hint[0] : fq.cats[0]), word:false, offTalk:false};
  }
  /* 前に教えてもらった言葉（「ペンギン・ハイウェイ」）：長い名前なら、質問の種類（「ペンギン」→好きな動物）より優先する */
  const lq0 = findLearned(text), lq = lq0 && (!qs.length || lq0.word.length >= 5) ? lq0 : null;
  if(lq){
    notes.push(`前に教えてもらった言葉「${lq.word}」について聞かれた（覚えている） +2`);
    return {kind:'none', delta:2, notes, hints:[], qs:[], spec:LEARNED_ASK, specVars:learnedVars(lq.word, lq.v), word:false, offTalk:false};
  }
  /* 話の流れを受けた誘い（「一緒にやらない？」「今度教えてよ」）と、「それって何？」 */
  const ctxSub = L.cx && L.cx.lastSubject;
  const ctxWord = ctxSub ? ((COMBO_SUBJECTS[ctxSub] || {}).word || SUBJECT_WORD[ctxSub] || null) : null;
  const tq = (text || '').normalize('NFKC').replace(/\s+/g, '').replace(SP_ADDRESS, '');
  if(!qs.length && !hits.some(h => h.kind === 'neg') && /(一緒に|いっしょに|今度|こんど)/.test(tq) && /(やら|やろう|行か|行こう|いこう|観よう|観に|見よう|見に|聴こう|読もう|食べに|教えて|貸して|しない|しよう)/.test(tq)){
    if(ctxWord){
      const lvq = heroLv(), d = lvq >= 2 ? 2 : 0;
      notes.push(`話の流れを受けた誘い（${ctxWord}） ${d ? sign(d) : '±0'}`);
      return {kind:'none', delta:d, notes, hints:[], qs:[], spec:INVITE_CTX_REACT, specVars:{word:ctxWord}, word:false, offTalk:false};
    }
    notes.push('何に誘っているか分からない（直前の話題がない） ±0');
    return {kind:'none', delta:0, notes, hints:[], qs:[], spec:INVITE_NOCTX_REACT, word:false, offTalk:false};
  }
  if(!qs.length && /^(それ|あれ|これ)(って|は)?(何|なに|なん|どういう)/.test(tq)){
    notes.push(ctxWord ? `「それ」は直前の話題（${ctxWord}）のこと ±0` : '「それ」が何を指すか分からない ±0');
    return {kind:'none', delta:0, notes, hints:[], qs:[], spec: ctxWord ? SORE_CTX_REACT : VAGUE_NOCTX, specVars:{word:ctxWord}, word:false, offTalk:false};
  }
  /* 意味で読み取る（試作。SEM.on のときだけ）：辞書で質問の種類が決まらなかったとき、質問の見本との意味の近さで決める */
  if(!qs.length && sq){
    notes.push(sq.why);
    if(semQ){ qs = [semQ]; notes.push(`意味で読み取る：質問の種類「${semQ.label}」`); }
  }
  if(!qs.length && ASPECTS && ASPECTS._if && ASPECT_RE.if.test((text || '').normalize('NFKC'))){
    notes.push('種類の分からない「もしも」の質問：もしもの話として答える ±0');
    return {kind:'none', delta:0, notes, hints:[], qs:[], spec:ASPECTS._if, word:false, offTalk:false};
  }
  if(!qs.length && vagueQuestion(text) && !NAME_RE.addressOnly.test((text || '').normalize('NFKC').replace(/[\s?？!！]/g, ''))){
    notes.push('何について聞いているか分からない、あいまいな質問（直前の話題もない） ±0');
    return {kind:'none', delta:0, notes, hints:[], qs:[], spec:VAGUE_NOCTX, word:false, offTalk:false};
  }
  if(qs.length){
    const q = qs[qs.length - 1];
    let base = 0;
    qs.forEach(x => {
      const d = x.askDelta != null ? pick(x.askDelta, lv) : 0;
      base += d;
      notes.push(`質問の種類：「${x.label}」${d ? ' ' + sign(d) : ''}`);
    });
    if(qs.length > 1) notes.push(`2つの話題に反応：「${qs[0].label}」に短く答えてから「${q.label}」に答える`);
    const blocked = [];
    qs.forEach(x => (x.blocks || []).forEach(id => {
      if(!L.usedTopics.includes(id)){ L.usedTopics.push(id); blocked.push(id); }
      if(!S.session.usedTopics.includes(id)) S.session.usedTopics.push(id);
    }));
    if(blocked.length) notes.push(`近い話題（${blocked.map(id => (TOPICS.find(t => t.id === id) || {}).label || id).join('、')}）は、この会話の抽選から外す`);
    qs.forEach(x => (COMBO_BLOCK_BY_QUESTION[x.id] || []).forEach(sub => { L.blockedSubjects = (L.blockedSubjects || []).concat([sub]); }));
    const qm = questionManner(text, hits, notes, hints, lv, qs);
    base += qm.delta;
    const p = applyPersonality(n, lv, notes, hints);
    return {kind:'q', delta:clamp(base + p, -10, 10), notes, hints, qs, word:qm.word};
  }
  /* 質問として分からない：褒め言葉などの発言として受け取るか、キャラらしく話をそらす */
  let pos = 0, neg = 0;
  hits.forEach(h => { if(h.kind === 'pos') (h.negated ? neg++ : pos++); if(h.kind === 'neg') (h.negated ? pos++ : neg++); });
  let base = 0, spec, offTalk = false;
  const askingOnly = /[?？]/.test(text || '') && !/(かわい|可愛|きれい|綺麗|すごい|凄い|優しい|やさしい|素敵|すてき|美人|頭いい|えらい|偉い|似合)/.test(text || '');
  if(askingOnly && pos > neg){ pos = neg = 0; notes.push('質問の形なので、良い言葉があっても褒め言葉としては受け取らない'); }
  if(pos > neg){ base = 2; spec = STATEMENT.good; notes.push(`質問の種類：該当なし → 発言として受け取る（ポジ${pos}） +2`); }
  else if(neg > pos){ base = -4; spec = STATEMENT.bad; notes.push(`質問の種類：該当なし → 発言として受け取る（ネガ${neg}） −4`); }
  else {
    /* 笑い・眠い・お腹すいた・関係ない返事が続いた、のときは内容に合わせて反応する。それ以外は話をそらす */
    const t = (text || '').normalize('NFKC');
    const special = (S.session && S.session.offTalkCount || 0) >= 2 || /^((草|笑|w|lol|LOL)+|[\p{Extended_Pictographic}\s]*\p{Extended_Pictographic}[\p{Extended_Pictographic}\s]*)$/u.test(t.replace(/[!?。、…]/g, '')) || /(眠い|ねむい|お腹すいた|おなかすいた|腹減った|はらへった)/.test(t);
    if(special){ const ot = offTalkLine({kind:'question', type:'chat'}, text, null); spec = ot.line; offTalk = true; notes.push(`質問の種類：該当なし → ${ot.why}への反応 ±0`); }
    else { spec = FALLBACK; notes.push('質問の種類：該当なし → 話をそらす ±0'); }
  }
  const qm = questionManner(text, hits, notes, hints, lv);
  if(qm.delta > 0){
    hints.length = 0;
    notes.push('（分類できなかった質問なので、聞き方の加点はなし）');
    qm.delta = 0;
  }
  base += qm.delta;
  const p = applyPersonality(n, lv, notes, hints);
  return {kind:'none', delta:clamp(base + p, -10, 10), notes, hints, qs:[], spec, word:qm.word, offTalk};
}

;
/* ===== engine/conversation.js ===== */
/* =========================================================
   会話の進行：1回の会話（出会いの会話 → 会話フェーズか3択の会話モード → 別れ際）を動かす
   ・画面に出す処理は、このファイルを使う側（テスト画面・通しで遊べる版・ティラノ版）が用意する。用意する関数：
       say(セリフ, 差し込み, 心の声, 表情)　ヒロインのセリフ（async。prepLine で文にしてから出す）
       addPlayer(文)　主人公のセリフ　／　addSys(文, 種類)　地の文（'narr'）やお知らせ（'up'・'down'・'cap'・'bond'・'date'）
       addLog(…)　判定の記録　／　setState(状態)　'reply'・'question'・'free'（入力を待つ。'free' はフリー会話）、'choice'（選択肢を待つ）、'busy'、'done'
       showChoices(選択肢)・hideChoices()　／　setFace(表情)　／　renderStatus()・renderTurns()・renderMemos()・renderMiss()
       save()　／　tpush(記録)・refreshLogText()
       showLoopResult(結果)　別れ際のセリフのあと　／　afterLoop(結果)　会話が全部終わったあと（次の会話へ進むなど）
   ・会話を始めるのは startLoop(opts)。入力は submitText(文)、選択肢は onChoice(番号) で渡す。フリー会話の終わるボタンは freeEnd()
   ・フリー会話（S.freeOn のとき）のデートの誘いは、使う側の onDateInvite(文) が受け持つ（なくてもよい）
   ========================================================= */
const SCENES = ['1日目・昼休みの図書室','1日目・放課後のテニスコート','2日目・昼休みの中庭','2日目・放課後の昇降口'];
/* ツンデレの「本音がこぼれる」：仲良くなってから、とてもうれしい返事をされたときに、1回の会話で1回まで。
   lines はレベルごとの候補（候補はセリフの並び）。こぼれたあと「今のなし！」と元に戻るかどうかはセリフで書く */
function dereSlipFor(r){
  const ds = QUIRKS.dereSlip, L = S.loop, lv = lvAfter(r.delta);
  if(!ds || !L || L.dereSlipped || r.delta < ds.minDelta || lv < ds.minLv || r.reask || r.forceRetry || r.bye) return null;
  if(Math.random() >= (ds.chance == null ? 1 : ds.chance)) return null;
  const keys = Object.keys(ds.lines).map(Number).filter(k => k <= lv).sort((a, b) => a - b);
  const opts = ds.lines[keys[keys.length - 1]];
  if(!opts || !opts.length) return null;
  L.dereSlipped = true;
  return opts[Math.floor(Math.random() * opts.length)];
}
/* ヒロインのセリフを文にする：レベル別の候補から選び、差し込みを埋め、直前のセリフとして覚える。
   心の声は、同じ会話で一度出したものを除いて1つまでにする。返り値 {text, expr, hints}（セリフがないときは null） */
function prepLine(spec, vars, hints, exprOverride){
  const raw = pick(spec, heroLv());
  if(!raw) return null;
  const L = parseLine(raw);
  const text = fill(L.t, vars);
  if(S.loop){
    S.loop.heroBuf = (S.loop.heroBuf || '') + text + '\n';
    (S.loop.heroLog = S.loop.heroLog || []).push({n:S.loop.turn || 0, text});
    if(hints){ hints = hints.map(h => fill(h, vars)).filter(h => !S.loop.shownHints.has(h)).slice(0, 1); hints.forEach(h => S.loop.shownHints.add(h)); }
  }
  return {text, expr:exprOverride || L.e, hints:hints || []};
}
/* 単語だけの返事が2回続いたら、美月がさりげなく指摘する */
function trackWordOnly(isWord, notes){
  const ss = S.session;
  if(!isWord){ ss.wordStreak = 0; return false; }
  ss.wordStreak = (ss.wordStreak || 0) + 1;
  if(ss.wordStreak >= 2){ ss.wordStreak = 0; notes.push(`単語だけの返事が2回続いた → ${HERO.given}がさりげなく指摘`); return true; }
  return false;
}
/* 話題への返事の結果を「出来事」として記録する（6話題のみ）。約束も記録する */
function recordEpisode(ctx, r){
  if(r.rule && r.rule.promise && !(S.promises || []).some(p => p.id === r.rule.promise && !p.used)){
    S.promises = (S.promises || []).concat([{id:r.rule.promise, loop:S.session.loopNo, used:false}]);
    r.notes.push(`約束の記憶：「${PROMISES[r.rule.promise]}」`);
  }
  if(!EPISODES[ctx.id]) return;
  const result = r.delta >= 4 ? 'good' : r.delta < 0 ? 'bad' : 'none';
  S.episodes = (S.episodes || []).filter(e => e.topic !== ctx.id).concat([{topic:ctx.id, result, loop:S.session.loopNo, used:false}]);
  r.notes.push(`出来事の記憶：「${EPISODES[ctx.id].labels[result]}」`);
}

function applyDelta(d){
  const before = S.aff, lvB = heroLv();
  let capped = false, restored = false;
  if(S.gate){
    /* 好感度は今の段階の上限で止まる */
    const want = clamp(S.aff + d, 0, 100);
    S.aff = Math.min(want, LV_CAP[lvB]);
    capped = d > 0 && want > S.aff;
    if(lvB > 1 && S.aff < LV_CAP[lvB - 1]) S.lv = lvB - 1;
    else if(lvB < 5 && S.aff >= LV_CAP[lvB] && (S.bondPassed || []).includes(lvB + 1)){ S.lv = lvB + 1; restored = true; }
  } else S.aff = clamp(S.aff + d, 0, 100);
  if(S.loop){ S.loop.total += d; S.loop.lastGain = d; }
  const lvA = heroLv();
  renderStatus(); save();
  return {before, after:S.aff, lvB, lvA, capped, restored};
}
function lvNotice(r){
  if(S.gate){
    const L = S.loop;
    if(r.lvA > r.lvB) addSys(`仲良し度が戻った：${LV_NAMES[r.lvB]} → ${LV_NAMES[r.lvA]}（前に3択に合格した段階なので、試験なしで戻る）`, 'up');
    else if(r.lvA < r.lvB) addSys(`仲良し度が下がった：${LV_NAMES[r.lvB]} → ${LV_NAMES[r.lvA]}（好感度が段階の下限を下回った）`, 'down');
    else if(atCap() && L && !L.capNotified){
      L.capNotified = true;
      addSys(`好感度が上限（${LV_CAP[heroLv()]}）に届いた。何かきっかけがあれば、もっと仲良くなれそう（次に会うと3択の会話モード）`, 'cap');
    }
    return;
  }
  if(r.lvA > r.lvB) addSys(`好感度レベルが上がった：Lv${r.lvB} → Lv${r.lvA}（${LV_NAMES[r.lvA]}）`);
  else if(r.lvA < r.lvB) addSys(`好感度レベルが下がった：Lv${r.lvB} → Lv${r.lvA}（${LV_NAMES[r.lvA]}）`);
}

/* ---------- 会話の流れ ---------- */
function eligibleTopics(){
  const lv = heroLv(), L = S.loop;
  const hasMemo = Object.keys(S.memos).length > 0;
  /* rain：雨の日だけ出す話題（isRainy）。noPromise：このヒロインとデートの約束があるときは出さない話題（hasPromise）。どちらも使う側が用意する（なければ条件なし）。off：外した話題 */
  const rainy = typeof isRainy === 'function' ? isRainy() : true, promised = typeof hasPromise === 'function' ? hasPromise() : false;
  return TOPICS.filter(t => !t.off && !t.followOf && !t.promiseCheck && !t.combo && !t.factKey && lv >= t.min && lv <= t.max && (!t.needsMemo || hasMemo) && !L.usedTopics.includes(t.id) &&
    !(t.rain && !rainy) && !(t.noPromise && promised) &&
    !(t.id === 'sports' && (S.memos.sport || S.memos.club || (L.cx && L.cx.facts.club))));
}
/* 組み合わせの話題の候補：同じ題材はこの4回の会話で1回まで。質問でその題材を聞かれた会話では出さない */
function comboTopics(){
  const lv = heroLv(), L = S.loop;
  const usedSubs = (S.session.usedTopics || []).filter(id => id.startsWith('c_')).map(id => id.split('_')[2]);
  const blocked = L.blockedSubjects || [];
  /* 好きな食べ物をもう知っているなら、「好きな食べ物ある？」「おすすめの食べ物は？」は聞かない */
  const knownFood = !!S.memos.food;
  return TOPICS.filter(t => t.combo && lv >= t.min && !usedSubs.includes(t.combo.sub) && !blocked.includes(t.combo.sub) &&
    !(knownFood && t.combo.sub === 'food' && (t.combo.tpl === 'fav' || t.combo.tpl === 'recommend')));
}
/* 前の会話の出来事・約束の続きとして出せる話題（次の会話以降） */
function followUpTopics(){
  const lv = heroLv(), L = S.loop, no = S.session.loopNo;
  const out = TOPICS.filter(t => t.followOf && lv >= t.min && !L.usedTopics.includes(t.id) &&
    (S.episodes || []).some(e => e.topic === t.followOf && e.result === t.result && !e.used && e.loop < no));
  if((S.promises || []).some(p => !p.used && p.loop < no) && !L.usedTopics.includes('promise')) out.push(TOPICS.find(t => t.id === 'promise'));
  return out;
}
/* メモ帳を使った話題の候補（前の会話で覚えたこと。2回会話をあけてから） */
function factTopics(){
  const lv = heroLv(), cx = S.loop.cx;
  return TOPICS.filter(t => t.factKey && lv >= t.min && latestFact(t.factKey) && bookReady(t.id) && !cx.subjects.includes(subjectOfTopic(t)));
}
function chooseTopic(){
  const t = chooseTopicRaw();
  return t;
}
function chooseTopicRaw(){
  const L = S.loop, tp = L.topicPick, forced = typeof tp === 'function' ? tp() : (tp || 'random');
  if(L.forcedTopic){
    const ft = eligibleTopics().concat(comboTopics()).find(x => x.id === L.forcedTopic);
    L.forcedTopic = null;
    if(ft) return ft;
  }
  if(forced === 'gen'){ const g = makeGenTopic(); if(g) return g; }
  if(forced !== 'random' && !L.usedTopics.includes(forced)){
    const t = TOPICS.find(x => x.id === forced);
    if(t && (!t.needsMemo || Object.keys(S.memos).length)) return t;
  }
  const fu = followUpTopics();
  if(fu.length && Math.random() < 0.7) return fu[Math.floor(Math.random() * fu.length)];
  const cx = L.cx;
  /* この会話でもう話したこと（質問に答えて打ち明けた秘密など。TOPIC_REVEALS）の話題も、もう一度は振らない */
  const notDiscussed = t => !cx.subjects.includes(subjectOfTopic(t)) && !cx.playerAsked.includes(subjectOfTopic(t)) && !(TOPIC_REVEALS[t.id] && cx.heroSaid.includes(TOPIC_REVEALS[t.id]));
  /* キャラごとの特別なルール：意見を聞く話題（opinion:true）を多めに選ぶ（QUIRKS.opinionRate の確率で、まだ出していないものから） */
  if(QUIRKS.opinionRate){
    const op = eligibleTopics().filter(t => t.opinion && notDiscussed(t));
    const opNew = op.filter(t => !S.session.usedTopics.includes(t.id));
    const opPool = opNew.length ? opNew : op;
    if(opPool.length && Math.random() < QUIRKS.opinionRate) return opPool[Math.floor(Math.random() * opPool.length)];
  }
  const ft = factTopics();
  if(ft.length && Math.random() < 0.3) return ft[Math.floor(Math.random() * ft.length)];
  /* ルール5：前の題材とつながる題材があれば、4回に3回はそちらにして、つなぎのひとことを入れる。
     キャラの SUBJECT_LINKS になければ、3人共通のつながり（SUBJECT_LINKS_COMMON）と、キャラの言い方（LINK_LEAD）を使う */
  /* この会話の記録：前に主人公が答えた物（好きなものなど）の題材とつながる話題があれば、その答えに触れてから移る（RECALL.link）。
     すぐ前の話題だけでなく、会話のはじめのほうの答えからもつなぐ（同じ答えからつなぐのは1回だけ） */
  if(RECALL && RECALL.link && L.hist){
    const seen = new Set();
    for(const e of L.hist.slice().reverse()){
      if(!e.thing || !e.subject || e.linked || seen.has(e.subject)) continue;
      seen.add(e.subject);
      const to = (SUBJECT_LINKS[e.subject] || {}).to || SUBJECT_LINKS_COMMON[e.subject];
      const cands = to ? eligibleTopics().concat(comboTopics()).filter(t => to.includes(subjectOfTopic(t)) && notDiscussed(t)) : [];
      if(cands.length && Math.random() < 0.75){ e.linked = true; return Object.assign({}, cands[Math.floor(Math.random() * cands.length)], {bridge:RECALL.link, bridgeVars:{thing:e.thing}}); }
    }
  }
  const word = SUBJECT_WORD[cx.lastSubject] || (COMBO_SUBJECTS[cx.lastSubject] || {}).word;
  const link = SUBJECT_LINKS[cx.lastSubject] || (SUBJECT_LINKS_COMMON[cx.lastSubject] && LINK_LEAD && word ? {to:SUBJECT_LINKS_COMMON[cx.lastSubject], lead:LINK_LEAD.replace('{word}', word)} : null);
  if(link && Math.random() < 0.75){
    const cands = eligibleTopics().concat(comboTopics()).filter(t => link.to.includes(subjectOfTopic(t)) && notDiscussed(t));
    if(cands.length){ const t = Object.assign({}, cands[Math.floor(Math.random() * cands.length)], {bridge:link.lead}); return t; }
  }
  const co = comboTopics().filter(notDiscussed);
  if(co.length && Math.random() < 0.35) return co[Math.floor(Math.random() * co.length)];
  const g = makeGenTopic();
  if(g && notDiscussed(g) && Math.random() < 0.35) return g;
  let pool = eligibleTopics().filter(notDiscussed);
  const unused = pool.filter(t => !S.session.usedTopics.includes(t.id));
  const fresh = pool.filter(t => !S.recent.includes(t.id));
  if(unused.length) pool = unused; else if(fresh.length) pool = fresh;
  if(!pool.length) pool = co.length ? co : TOPICS.filter(t => !t.off && !t.needsMemo && !t.followOf && !t.promiseCheck && !t.combo && !L.usedTopics.includes(t.id) &&
    !(t.rain && typeof isRainy === 'function' && !isRainy()) && !(t.noPromise && typeof hasPromise === 'function' && hasPromise()));
  return pool[Math.floor(Math.random()*pool.length)];
}
async function startTopic(opts){
  const L = S.loop, t = chooseTopic();
  /* 話の流れをそらした直後（「…あ、そうだ」のあと）以外は、つなぎのひとことを入れる */
  const cx = S.loop.cx;
  if(!(opts && opts.noLead)) await say(cx.mood === 'hurt' ? HURT_LEAD : (t.bridge || t.lead || TOPIC_LEADS[t.id] || TOPIC_LEAD_DEFAULT), t.bridge ? t.bridgeVars : undefined);
  /* この会話の記録：今の話題（同じ話題の深掘り・つなぎの一言は、同じ話題として数える） */
  L.rootTopic = t.id; L.rootStartN = L.turn || 0;
  const subj = subjectOfTopic(t);
  addTo(cx.subjects, subj); cx.lastSubject = subj;
  if(TOPIC_REVEALS[t.id]) addTo(cx.heroSaid, TOPIC_REVEALS[t.id]);
  if(t.factKey) S.book.used[t.id] = S.book.loops;
  L.usedTopics.push(t.id);
  if(!S.session.usedTopics.includes(t.id)) S.session.usedTopics.push(t.id);
  S.recent = [t.id].concat(S.recent.filter(x => x !== t.id)).slice(0, 3);
  const vars = {};
  let expr = null;
  if(t.slot === 'event'){ const ev = parseLine(EVENTS[Math.floor(Math.random()*EVENTS.length)]); vars.event = ev.t; expr = ev.e; }
  if(t.needsMemo){ const ks = Object.keys(S.memos); const k = ks[Math.floor(Math.random()*ks.length)]; vars.memo = S.memos[k]; }
  if(t.followOf){ const e = (S.episodes || []).find(x => x.topic === t.followOf); if(e) e.used = true; }
  if(t.comboVars) Object.assign(vars, t.comboVars);
  if(t.factKey) vars.fact = latestFact(t.factKey);
  if(t.gen){ S.session.usedGenSubs = (S.session.usedGenSubs || []).concat([t.gen.sub]); }
  if(t.promiseCheck){
    const pr = (S.promises || []).find(x => !x.used) || {id:'movie'};
    pr.used = true; vars.promise = PROMISES[pr.id];
  }
  renderMemos(); save();
  await say(t.talk, vars, null, expr);
  L.ctx = makeTopicCtx(t, vars);
  /* 美月の最後のセリフに質問が入っていれば、質問している（「おすすめある？最近探してて」も） */
  L.ctx.asks = /[?？]/.test((L.heroBuf || '').trim().split('\n').pop() || '');
  L.ctx.subject = subj;
  if(L.ctx.asks) addTo(cx.heroAsked, subj);
  /* フリー会話で振った話題は、入力の番を呼んだ側（freeNext）が待つ */
  if(opts && opts.free) return;
  setState('reply');
}
/* 返事の回数が残っていれば話題を振り、残っていなければ別れ際へ */
async function topicOrEnd(opts){
  if(S.loop.inputsLeft <= 0) return farewell();
  return startTopic(opts);
}
async function promptQuestion(){
  /* 「私ばっかり話しちゃって」（QPROMPT_MID）は、話題を1つ話したあとだけ。出会いの会話のすぐあとは、最初の言い方にする */
  await say(S.loop.cx.mood === 'hurt' ? QPROMPT_HURT : S.loop.segDone ? QPROMPT_MID : (S.book.loops >= 1 && heroLv() <= 2 ? QPROMPT_MET : QPROMPT));
  setState('question');
}
async function nextSegment(){
  const L = S.loop;
  const seg = L.plan.shift();
  if(L.segStarted) L.segDone = true;
  L.segStarted = true;
  if(!seg || L.inputsLeft <= 0) return farewell();
  if(seg === 'topic') await startTopic(); else await promptQuestion();
}

/* 文のはじめで謝っていて、そのあとに話が続くか（「ごめん、言い方悪かった。俺は唐揚げが好きだよ」→ {sorry:謝った部分, rest:残り}）。なければ null */
const APOLOGY_WORDS = /(ごめん|ゴメン|すまん|すまない|すみません|悪かった|わるかった|悪い|申し訳|言いすぎ|言い過ぎ|言い方)/;
function apologyLead(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const parts = t.split(/(?<=[。！!、,])/);
  let i = 0;
  while(i < parts.length - 1 && APOLOGY_WORDS.test(parts[i])) i++;
  if(!i) return null;
  const rest = parts.slice(i).join('').trim();
  if(rest.replace(/[、。,.!?！？…\s]/g, '').length < 4 || APOLOGY_WORDS.test(rest)) return null;
  return {sorry:parts.slice(0, i).join(''), rest};
}
/* 主人公の入力を受け取る（返事・質問の番のとき）。受け取れたら true */
async function submitText(raw){
  const L = S.loop;
  let text = String(raw == null ? '' : raw).trim();
  if(!L || L.busy || !text || (L.state !== 'reply' && L.state !== 'question' && L.state !== 'free')) return false;
  const mode = L.state;
  L.busy = true; setState('busy');
  addPlayer(text);
  /* 「今の話って？」用：話がずれていなければ、ヒロインの問いかけ（入力の直前のセリフ）を覚えておく。ずれたあとは、最初の問いかけを出す */
  if(!L.drift) L.askLine = hintQuestionLine(L.heroBuf);
  L.heard = L.heroBuf || ''; L.heroBuf = ''; L.drift = false;
  L.inputsLeft--; renderTurns();
  /* この会話の記録：主人公の文ごとに1つ（言った物などは、判定のあとに noteHist が書きこむ）。ヒロインのセリフは prepLine が heroLog に残す */
  L.turn = (L.turn || 0) + 1;
  L.hist = L.hist || [];
  L.hist.push({n:L.turn, mode:mode === 'free' ? 'free' : L.lastState === 'question' ? 'question' : 'reply', text, root:mode === 'free' && !L.ctx ? 'free' + L.turn : L.rootTopic || null,
    subject:(L.ctx && L.ctx.subject) || null, thing:null, memo:null, q:null});
  if(L.repeatLoop !== S.session.loopNo){ S.session.recentInputs = []; S.session.repeatStreak = 0; L.repeatLoop = S.session.loopNo; }
  L.repeat = repeatCheck(text);
  rememberInput(text, L.repeat);
  try {
    /* 謝ってから話を続けた（「ごめん、言い方悪かった。俺は唐揚げが好きだよ」）：謝る理由があれば（さっきの返事で機嫌を損ねた・前の会話が気まずかった）、
       先に謝ったことに返してから、残りを返事として読む */
    const ap = mode !== 'free' ? apologyLead(text) : null;
    const repair = ap && (S.book || {}).lastMood === 'bad' && SPECIAL_REACT.sorryRepair, hurt = ap && ((L.lastGain || 0) < 0 || L.cx.mood === 'hurt');
    if(ap && (repair || hurt) && SPECIAL_REACT.sorryPast){
      const notes = [repair ? '前の気まずい別れを謝ってから、話を続けた +4' : 'さっきの返事を謝ってから、話を続けた +1'], d = repair ? 4 : 1;
      const res = applyDelta(talkGain(d, notes));
      addLog('返事', '謝ってから話を続けた', ap.sorry, notes, res.after - res.before, res.before, res.after, res.lvB, res.lvA);
      if(repair && S.book) S.book.lastMood = 'normal';
      if(L.cx.mood === 'hurt') L.cx.mood = 'neutral';
      await say(repair ? SPECIAL_REACT.sorryRepair : SPECIAL_REACT.sorryPast);
      text = ap.rest;
    }
    /* 意味で読み取る（試作）：判定の前に、AIで文のベクトルを作っておく（SEM.on のときだけ） */
    if(typeof SEM !== 'undefined' && SEM.on) await SEM.prepare(text);
    if(mode === 'free') await handleFree(text);
    else if(L.lastState === 'question') await handleQuestion(text);
    else await handleReply(text);
  } finally { L.busy = false; }
  return true;
}

/* メモ帳：ヒロインが質問に答えた直後に呼ぶ。今言った答えの文（heroBuf の最後の行）を、質問の名前と一緒に残す */
function noteAnswer(q){
  const b = S.book, last = ((S.loop && S.loop.heroBuf) || '').trim().split('\n').pop() || '';
  if(!b || !q || !last) return;
  b.answers = b.answers || {};
  const label = (typeof HINT_WORDS !== 'undefined' && HINT_WORDS[q.id]) || q.label || q.id;
  b.answers[q.id] = {label:String(label).replace(/のこと$/, ''), text:last};
}
/* 返事の中の質問（「半分くらいかな。瑞希は？おすすめの本があったら教えてほしい」）：2文目より後ろに質問があれば、その部分を返す（なければ null） */
function embeddedQuestion(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const parts = t.split(/(?<=[。！!？?])/).map(x => x.trim()).filter(Boolean);
  if(parts.length < 2) return null;
  const rest = parts.slice(1).join('');
  return /([?？]$|教えて|聞かせて)/.test(rest) ? rest : null;
}
/* 自分の話＋質問（「俺はラーメンが好きだな。駅前に新しい店できたの知ってる？」）の、前の自分の話の部分（なければ null） */
function statementPart(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const parts = t.split(/(?<=[。！!？?])/).map(x => x.trim()).filter(Boolean);
  if(parts.length < 2) return null;
  const head = parts.filter(x => !/[?？]$/.test(x)).join('');
  return head.replace(/[\s。、！!]/g, '').length >= 4 ? head : null;
}
/* 言い合いになったか（ヒロインをからかった・ヒロインの意見に反対した＝ルールの banter）。
   話がうまくいった日の別れ際（FAREWELL.goodBanter）と夜のメッセージ（MESSAGES_BANTER）の言い方を変える。キャラデータにないヒロインは今までどおり */
function noteBanter(text, r){
  const L = S.loop;
  if(L && ((r && (r.her === 'tease' || (r.rule && r.rule.banter))) || (HER_REACT && herKind(text) === 'tease'))) L.banter = true;
}
/* ---------- この会話の記録（2026-10-26）----------
   1回の会話（会話フェーズとフリー会話）で話したことを、順番に覚えておく（S.loop.hist：主人公の文ごと。S.loop.heroLog：ヒロインのセリフ）。
   あとで同じ話や近い話になったら、前のことを参照する。セリフはキャラデータの RECALL（なければ何もしない）：
   ・「さっきの〜」：ヒロインの話に触れた → RECALL.her。その中身を聞いた（「さっきのクラシックの話だけど、おすすめある？」）→ その言葉の質問として答える。
     自分の話をくり返した（「さっきも言ったけど」）→ RECALL.self
   ・「その店、今度連れてって」：さっきの話の物を頼んだ・誘った → RECALL.request
   ・同じ物をもう一度言った → RECALL.again／答えが変わった（「やっぱり〜」「AよりBが好き」）→ RECALL.changed／同じ種類の別の物を言った → RECALL.combine
   ・ヒロインが次の話題に移るとき、前の主人公の答えにつなげる → RECALL.link（chooseTopicRaw）。つなぎの一言の前に、主人公の答えを受ける → RECALL.beatPre
   ・つなぎの一言は、主人公がもう答えたことを聞かない・ヒロインがこの話題でもう話したことをくり返さない（beatStale）
   ・ヒロインが聞いたことを聞き返されたら、答えのあとに主人公の答えを言う（ALREADY_ANSWERED_FACT。返事の回数が残っていなくても） */
/* 「さっきの話」のしるし：「さっき駅前でクレープ食べた」のような時間の「さっき」は、話に触れたことにしない */
const RECALL_MARK = /(さっき|先ほど|さきほど)(の|[^、。!?！？]{0,15}(の話|のこと|って(言|話)|と(言|話))|も?(言っ|言い|話し|聞い|教え))|(って|と)(言っ|話し)て(た|い)/;
const RECALL_SELF = /(さっき|先ほど|さきほど)も?(言った|話した|言いました|話しました)(けど|けれど|けども|とおり|通り|ように|みたいに|じゃん|だろ|でしょ)|(さっき|先ほど|さきほど)も言(っ|い)/;
const RECALL_PRON = /(その|それ|そこ|あの|あれ|そっち)/;
const RECALL_REQ = /(連れて(って|いって|行って)|(て|で)(よ|くれ|ください|ほしい|欲しい)|させて|教えて|(見|み|観|行き|いき|食べ|飲み|やり|聴き|聞き|読み|会い)たい|手伝(おう|う|わせて)|一緒に)/;
const RECALL_CHANGE = /(やっぱ|やっぱり|実は|本当は|ほんとは|ホントは|訂正|間違えた|まちがえた|一番|いちばん)/;
/* 頼みごとの動きの言葉 → その動きに合う題材（「飲ませて」→ 紅茶・カフェの話） */
const RECALL_VERB_SUBJECT = {'飲':['tea', 'drink', 'cafe'], '食べ':['food', 'sweets', 'cafe', 'cooking'], '聴':['music'], '聞かせ':['music'], '観':['movie', 'anime'], '見せ':['movie', 'anime', 'hobby'], '読':['book'], '弾':['music'], '連れて':['cafe', 'food', 'weekend', 'shop']};
const RECALL_YORI = /より(も)?[^、。,!?！？]{1,16}?(の方|のほう)?(が|かな|だな|派)/;
const RECALL_ASK = /(何|なに|なん|どこ|どう|いつ|誰|だれ|どれ|どんな|なぜ|どうして|おすすめ|オススメ)/;
/* 今の入力の記録（submitText が作る） */
function histNow(){ const L = S.loop; return L && L.hist && L.hist.length ? L.hist[L.hist.length - 1] : null; }
/* 返事から、主人公が言った物の名前（好きなもの・有名な名前など）。なければ null */
function histThing(r, loose){
  if(!r || !r.vars) return null;
  /* 物の名前：有名な名前・覚える種類のルールの答え・メモ帳に入った言葉（loose なら、答えから拾った言葉も） */
  const d = r.vars.detail, known = d && Object.values(S.memos || {}).includes(d);
  const w = r.vars.fam || (r.rule && r.rule.memo ? r.vars.picked : null) || (known || loose ? d : null) || null;
  if(!w || w.length > 16 || /^(好き|すき|大好き|ある|ない|うん|はい|特にない|なし)$/.test(w)) return null;
  return KEY_NOUN_NAMES.some(n => w.startsWith(n)) ? null : w;
}
/* 判定のあと：今の入力の記録に、言った物・覚えた種類（memo）などを書きこむ。before：判定の前の S.memos。
   thing は、ヒロインが答えとして受け止めた物だけ（聞き直した・ほかの題材の答えだった・知らない言葉だったものは mention にだけ残す） */
function noteHist(r, before, extra){
  const e = histNow();
  if(!e) return;
  const keys = Object.keys(S.memos || {}).filter(k => S.memos[k] && S.memos[k] !== (before || {})[k]);
  const named = histThing(r), ok = r && !r.reask && !r.forceRetry && !r.unrelated && !r.offTalk && !r.offTopic && !r.unknownName && !(r.vars && r.vars.cross) && r.delta >= 0;
  const loose = histThing(r, true);
  if(loose) e.mention = loose;
  const thing = ok ? named : null;
  if(thing) e.thing = thing;
  if(keys.length){ e.memo = keys[0]; if(!e.thing) e.thing = S.memos[keys[0]]; if(!e.mention) e.mention = e.thing; }
  else if(thing){ const k = Object.keys(S.memos || {}).find(x => S.memos[x] === thing); if(k) e.memo = k; }
  if(extra) Object.assign(e, extra);
  /* 覚えた種類（好きな食べ物など）があれば、その題材の答えとして数える（ほかの話題の途中で言っても、次の話題へのつなぎは食べ物の話から） */
  if(e.thing && e.memo && (SUBJECT_WORD[e.memo] || COMBO_SUBJECTS[e.memo])) e.subject = e.memo;
}
/* 台本の書き方（文字列・候補の並び・仲良し度ごと）から、セリフの文をすべて取り出す */
function specTexts(spec){
  if(!spec) return [];
  if(typeof spec === 'string') return [parseLine(spec).t];
  if(Array.isArray(spec)) return spec.flatMap(specTexts);
  return Object.values(spec).flatMap(specTexts);
}
/* 文の中の、くらべるための言葉（名前と「甘い」のような言葉） */
function recallTokens(text){
  const t = String(text || '').normalize('NFKC');
  return keyNouns(t).concat(t.match(/[一-龠]{1,2}い(?=もの|物|の|ほう|方|系)/g) || []);
}
/* つなぎの一言が、もう話したこと・もう答えたことか：ヒロインがこの話題で言ったことをくり返す／主人公がもう答えたことを聞く */
function beatStale(b){
  const L = S.loop;
  if(!L || !L.heroLog) return false;
  const herNow = L.heroLog.filter(x => x.n >= (L.rootStartN || 0)).map(x => x.text).join('\n');
  const mine = (L.hist || []).map(x => x.text).join('\n');
  return specTexts(b.share).some(s => recallTokens(s).some(w => herNow.includes(w))) || specTexts(b.ask).some(s => recallTokens(s).some(w => mine.includes(w)));
}
/* 主人公の文が、この会話でさっき話したことに触れているか。返り値 {kind, word, whose, thing, qtext} か null
   kind：'question'（中身を聞いた）・'request'（頼んだ・誘った）・'her'（ヒロインの話に触れた）・'self'（自分の話をくり返した）。whose：先にその言葉を言ったほう */
function recallRef(text){
  const L = S.loop;
  if(!RECALL || !L || !L.hist || L.hist.length < 2) return null;
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const self = RECALL_SELF.test(t), mark = RECALL_MARK.test(t), req = RECALL_REQ.test(t), pron = RECALL_PRON.test(t);
  if(!self && !mark && !req) return null;
  const now = histNow(), past = L.hist.slice(0, -1), log = (L.heroLog || []).filter(x => x.n < now.n);
  let word = null, whose = null, entry = null;
  for(const w of keyNouns(t).concat(t.match(/[A-Za-z][A-Za-z0-9]{1,}/g) || [])){
    const p = past.find(x => (x.text || '').includes(w) || x.thing === w), h = log.find(x => x.text.includes(w));
    if(!p && !h) continue;
    word = w; whose = (p ? p.n : Infinity) <= (h ? h.n : Infinity) ? 'player' : 'hero';
    entry = p ? past.slice().reverse().find(x => (x.text || '').includes(w) || x.thing === w) : null;
    break;
  }
  /* 「その店」「それ」：ヒロインのいちばん新しい話の中の物 */
  if(!word && pron && req && log.length){
    /* 「その店」「そこ」：少し前までのヒロインの話から、お店や場所の名前（〜屋・〜店・カフェ など） */
    const placeLike = w => /(屋|店|館|園|堂|庵|カフェ|ショップ|センター|モール)$/.test(w);
    const recent = log.filter(x => x.n >= log[log.length - 1].n - 2).map(x => x.text).join('\n');
    const pw = /(店|そこ|あそこ|場所)/.test(t) ? keyNouns(recent).filter(placeLike) : [];
    /* 「質問スルー」のような、話の運びの言葉は拾わない。「その店」なのにお店の名前がなければ、ほかの言葉では決めない */
    const meta = w => /(質問|話|スルー|答え|名前|時間|今日|明日|昨日)/.test(w);
    const lastN = log[log.length - 1].n, ws = keyNouns(log.filter(x => x.n === lastN).map(x => x.text).join('\n')).filter(w => !meta(w));
    if(pw.length){ word = pw[pw.length - 1]; whose = 'hero'; }
    else if(ws.length && !/(店|そこ|あそこ|場所)/.test(t)){ word = ws[ws.length - 1]; whose = 'hero'; }
  }
  /* 「今度飲ませてくれよ」：物の名前がなくても、動きの言葉に合う、さっきの話題の物（紅茶など）を頼んだことにする */
  let verbReq = false;
  if(!word && req && !self){
    const vs = Object.keys(RECALL_VERB_SUBJECT).filter(v => t.includes(v)).flatMap(v => RECALL_VERB_SUBJECT[v]);
    const e = vs.length ? past.slice().reverse().find(x => x.subject && vs.includes(x.subject)) : null;
    if(e){ entry = e; word = e.thing || SUBJECT_WORD[e.subject] || (COMBO_SUBJECTS[e.subject] || {}).word || null; whose = e.thing ? 'player' : 'hero'; verbReq = !!word; }
  }
  if(!word && self){ entry = past.slice().reverse().find(x => x.thing) || null; whose = 'player'; }
  if(!word && !self) return null;
  /* 頼みごとの形だけ（「さっき」も「その」も、さっきの話の言葉もない）は、さっきの話に触れたことにしない */
  if(!self && !mark && !pron && !verbReq && !(entry || whose === 'hero')) return null;
  /* 誘う・させてもらう頼みごと（「一緒に行こう」「飲ませて」）→ 自分の話のくり返し →「〜ある？」などの質問 → そのほかの頼みごと → ヒロインの話・自分の話 の順に決める */
  const asks = /[?？]$/.test(t) || RECALL_ASK.test(t);
  const invite = /(一緒に|いっしょに|連れて|行こう|いこう|行かない|いかない|しよう|しない[?？]|させて|飲ませ|食べさせ|聴かせ|聞かせ|見せて|手伝)/.test(t);
  const kind = req && invite ? 'request' : self ? 'self' : asks ? 'question' : req && (pron || mark || verbReq) ? 'request' : whose === 'hero' ? 'her' : 'self';
  const thing = whose === 'player' ? ((entry && entry.thing) || word) : word;
  /* 中身を聞いた質問：「さっきの〜の話だけど、」を外して、その言葉の質問にする（「クラシックのおすすめある？」） */
  let qtexts = null;
  if(kind === 'question' && word){
    let rest = t.replace(/^.*?(の話|のこと)(なんだけど|だけど|の続きなんだけど|の続きだけど|で|は|って)?(さ)?[、,\s]*/, '');
    if(rest === t) rest = t.replace(/(さっき|先ほど|さきほど)(の|言ってた|話してた|言っていた|話していた)?[、,\s]*/, '');
    const sw = entry && entry.subject ? SUBJECT_WORD[entry.subject] || (COMBO_SUBJECTS[entry.subject] || {}).word : null;
    const byWord = rest.includes(word) ? rest : word + 'の' + rest, bySubj = sw && !rest.includes(sw) ? sw + 'の' + rest.replace(word, '') : null;
    /* 主人公が言った物（「クラシック」）は、題材の言葉の質問（「音楽のおすすめ」）を先に試す */
    qtexts = (whose === 'player' && bySubj ? [bySubj, byWord] : [byWord, bySubj]).filter(Boolean);
  }
  return {kind, word, whose, thing, qtexts};
}
/* さっきの話に触れた文への返し（質問として答えられなかったとき）。mode：'reply'・'question'・'free'（フリー会話は点数が動かない） */
async function recallReply(rc, text, mode){
  const notes = [], vars = {word:rc.word || '', thing:rc.thing || rc.word || ''};
  /* さっきの話に触れた物は、すぐあとの「さっきの〜で思い出したんだけど」につなげない */
  (S.loop.hist || []).forEach(e => { if(e.thing && (e.thing === rc.word || e.thing === rc.thing)) e.linked = true; });
  let spec, d = 0;
  if(rc.kind === 'request' && rc.word){ spec = RECALL.request; d = 2; notes.push(`この会話の記録：さっきの話の「${rc.word}」を頼んだ・誘った（RECALL.request） +2`); }
  else if(rc.whose === 'hero' && rc.word){ spec = RECALL.her; d = 2; notes.push(`この会話の記録：${HERO.given}がさっき話した「${rc.word}」に触れた（RECALL.her） +2`); }
  else { spec = rc.thing ? RECALL.self : RECALL.selfNone; notes.push(rc.thing ? `この会話の記録：さっき言った「${rc.thing}」をくり返した（RECALL.self） ±0` : 'この会話の記録：さっき言ったことをくり返した（RECALL.selfNone） ±0'); }
  if(mode === 'free'){ addLog('フリー', 'フリー会話：さっきの話', text, notes.concat(['好感度は動かない']), 0, S.aff, S.aff, heroLv(), heroLv()); await say(spec, vars); return; }
  const gain = talkGain(d, notes), res = applyDelta(gain);
  addLog(mode === 'question' ? '質問' : '返事', 'この会話の記録：さっきの話', text, notes, gain, res.before, res.after, res.lvB, res.lvA);
  updateMood(d);
  await say(spec, vars);
  lvNotice(res);
}
/* 「さっきの〜」の中身を聞いた質問を、その言葉の質問として読む（「クラシックのおすすめある？」、読めなければ題材の言葉で「音楽のおすすめある？」）。
   読めたら {j:質問の判定, qtext}、読めなければ null */
async function recallJudge(rc){
  const list = (rc && rc.qtexts) || [];
  /* 作り直した質問は、辞書の言葉が入るように作っているので、先に辞書だけで読む（AIの見直しで「おすすめ」が映画の質問に引っぱられないように）。
     辞書で読めなかったときだけ、AIでも読む */
  for(const qt of list){ const j = judgeQuestion(qt); if(j.kind === 'q') return {j, qtext:qt}; }
  if(typeof SEM === 'undefined' || !SEM.on) return null;
  for(const qt of list){
    await SEM.prepare(qt);
    const j = judgeQuestion(qt);
    if(j.kind === 'q') return {j, qtext:qt};
  }
  return null;
}
/* 「さっきの〜」の中身を聞いた質問に答える（答えられたら true。点数は動かない）。返事の番で使う */
async function recallAnswer(rc, text, label){
  const rj = await recallJudge(rc);
  if(!rj) return false;
  const jq = rj.j;
  const L = S.loop, cx = L.cx, q = jq.qs[jq.qs.length - 1], ans = answerFor(q, rj.qtext, L.place);
  addTo(cx.playerAsked, QUESTION_SUBJECT[q.id] || q.id); addTo(cx.heroSaid, ans.aspect ? q.id + ':' + ans.aspect : q.id);
  cx.lastSubject = QUESTION_SUBJECT[q.id] || q.id;
  const e = histNow(); if(e) e.q = q.id;
  addLog(label === 'free' ? 'フリー' : '返事', 'この会話の記録：さっきの話への質問', text, [`さっきの「${rc.word}」の話への質問として答える（${rj.qtext} →「${q.label}」）`].concat(label === 'free' ? ['好感度は動かない'] : ['点数は動かない']), 0, S.aff, S.aff, heroLv(), heroLv());
  await say(ans.spec, {});
  noteAnswer(q);
  return true;
}
/* 言った物が、この会話の前の答えとどうつながるか：'again'（同じ物）・'changed'（答えが変わった）・'combine'（同じ種類の別の物）。返り値 {kind, vars, note} か null */
function factRecall(text){
  const L = S.loop, e = histNow();
  if(!RECALL || !e || !L.hist) return null;
  const past = L.hist.slice(0, -1).filter(x => x.thing || x.mention);
  if(!past.length) return null;
  const t = fixHalfKana(String(text || '')).normalize('NFKC');
  /* 「AよりBが好き」：前に言った A から B に変わった（覚えていることも B にする） */
  const yori = t.match(/([^\s、。,!?！？]{1,16}?)より(も)?([^\s、。,!?！？]{1,16}?)(の方|のほう)?(が|かな|だな|派)/);
  if(yori){
    const old0 = past.slice().reverse().find(x => yori[1].endsWith(x.thing || x.mention)), old = old0 ? {thing:old0.thing || old0.mention, memo:old0.memo} : null;
    const nw = keyNoun(yori[3]) || yori[3].replace(/(の方|のほう)$/, '');
    if(old && nw && nw !== old.thing && !old.thing.includes(nw)){
      e.thing = nw;
      if(old.memo){ S.memos[old.memo] = nw; e.memo = old.memo; if(L.cx) L.cx.facts[old.memo] = nw; }
      return {kind:'changed', vars:{old:old.thing, thing:nw}, note:`さっき言った「${old.thing}」から「${nw}」に変わった（RECALL.changed）`};
    }
  }
  if(!e.thing) return null;
  /* 同じ物：別の話題で、もう一度言った（深掘り・つなぎの一言など、同じ話題の続きでは言わない） */
  const same = L.hist.slice(0, -1).reverse().find(x => (x.thing === e.thing || x.mention === e.thing) && x.root !== e.root);
  if(same){ same.linked = true; e.linked = true; }
  if(same) return {kind:'again', vars:{thing:e.thing}, note:`この会話で2回目の「${e.thing}」（RECALL.again）`};
  if(e.memo){
    const prev = past.slice().reverse().find(x => x.thing && x.memo === e.memo && x.thing !== e.thing && !x.thing.includes(e.thing) && !e.thing.includes(x.thing));
    if(prev && RECALL_CHANGE.test(t)) return {kind:'changed', vars:{old:prev.thing, thing:e.thing}, note:`さっき言った「${prev.thing}」から「${e.thing}」に変わった（RECALL.changed）`};
    if(prev && prev.root !== e.root) return {kind:'combine', vars:{old:prev.thing, thing:e.thing}, note:`さっきの「${prev.thing}」と同じ種類の「${e.thing}」（RECALL.combine）`};
  }
  return null;
}
/* ---------- ヒロインの話題の中身への質問（2026-10-26） ----------
   ヒロインが振った話題について、主人公が中身を聞いた（「何回くらい練習してんの？」「兄貴って何が好きなの？」）：
   話題に書いた答え（話題の ask。組み立て式の話題は GEN_SUBJECTS の ask。{kw, a} の並びなら言葉で選ぶ）か、キャラデータの TOPIC_ASK.any で答え、
   話題でヒロインが聞いていたことがあれば、もう一度聞く（TOPIC_ASK.back）。話に興味を持った返事なので +2。返事の回数は減らさない（1回の会話で1回まで） */
const TOPIC_Q_WORDS = /(何|なに|なん|どこ|どう|いつ|誰|だれ|どれ|どんな|なぜ|どうして|いくつ|何回|何人|何個|どのくらい|どれくらい)/;
function topicQuestionOf(text, ctx, r){
  const L = S.loop;
  if(!TOPIC_ASK || !ctx || ctx.kind !== 'topic' || ctx.followup || ctx.beat || ctx.deep || L.topicAsked) return null;
  if(r.bye || r.special || r.her || (r.rule && !r.offTopic)) return null;
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const core = t.replace(/[。！!…〜~\s]+$/, '');
  if(!/[?？]$/.test(t) && !(TOPIC_Q_WORDS.test(core) && /(の|か|かな|っけ)$/.test(core))) return null;
  /* 話題の中の言葉（ヒロインがこの話題で言ったこと・話題の言葉）について聞いているときだけ */
  const herNow = (L.heroLog || []).filter(x => x.n >= (L.rootStartN || 0)).map(x => x.text).join('\n') + '\n' + (ctx.vocab || []).join('\n');
  const words = recallTokens(t).filter(w => herNow.includes(w));
  return words.length ? {word:words[0]} : null;
}
/* 話題に書いた答え（なければ null） */
function topicAskSpec(ctx, text){
  const own = ctx.ask || (ctx.gen && (GEN_SUBJECTS[ctx.gen.sub] || {}).ask) || null;
  if(Array.isArray(own) && own.length && own[0] && own[0].kw){ const hit = own.find(x => x.kw.some(k => text.includes(k))) || own.find(x => !x.kw.length); return hit ? hit.a : null; }
  return own;
}
async function answerTopicQuestion(tq, text, ctx){
  const L = S.loop;
  L.topicAsked = true;
  /* 話題でヒロインが聞いていたこと（答える前に探す） */
  const qLine = (L.heroLog || []).filter(x => x.n >= (L.rootStartN || 0)).map(x => x.text).reverse().find(x => /[?？]/.test(x));
  let q = null;
  if(qLine){ const s = qLine.slice(0, Math.max(qLine.lastIndexOf('？'), qLine.lastIndexOf('?')) + 1); q = s.split(/(?<=[。！!])/).pop().replace(/^[…\s]*(ねえ|ねぇ|あの|そういえば)?[、,…]*/, '').trim() || null; }
  const spec = topicAskSpec(ctx, text);
  const notes = [`${HERO.given}の話題の中身を聞いた（「${tq.word}」）：${spec ? '話題に書いた答え' : 'TOPIC_ASK.any'}で答える +2`, '話に興味を持って聞き返している', '返事の回数は減らさない'];
  const gain = talkGain(2, notes), res = applyDelta(gain);
  addLog('返事', ctx.label, text, notes, gain, res.before, res.after, res.lvB, res.lvA);
  countTraits({notes}, 2); updateMood(2);
  await say(spec || TOPIC_ASK.any, Object.assign({}, ctx.vars, {word:tq.word}));
  lvNotice(res);
  L.inputsLeft++; renderTurns();
  if(q && TOPIC_ASK.back) await say(TOPIC_ASK.back, {q});
  setState('reply');
}
async function handleReply(text){
  const L = S.loop, ctx = L.ctx;
  const memo0 = Object.assign({}, S.memos);
  const r = ctx.kind === 'probe' ? judgeProbe(text, ctx) : judgeReply(text, ctx);
  noteBanter(text, r);
  /* この会話の記録：答えになっていない返事で「さっきの〜」に触れた（中身を聞いた・頼んだ・ヒロインの話・自分の話のくり返し） */
  const rc = recallRef(text);
  const unans = r.reask || r.forceRetry || r.unrelated || r.offTalk || (!r.rule && !r.vars.detail && r.delta <= 0);
  if(rc && unans && !r.bye && !r.special && !r.offTopic){
    noteHist(r, memo0);
    const done = await recallAnswer(rc, text, 'reply');
    if(!done) await recallReply(rc, text, 'reply');
    /* ヒロインの問いかけに答えていないときは、1回だけもう一度聞く */
    if((done || rc.kind === 'self') && ctx.asks && !ctx.retried && L.inputsLeft > 0){ ctx.retried = true; L.drift = true; await say(ctx.retry || TOPIC_RETRY_DEFAULT, ctx.vars); setState('reply'); return; }
    return nextSegment();
  }
  /* 問いかけ・つなぎの一言・深掘りへの返事の中で、ヒロインのことをほめた・からかった（「撮らないな。でも美也子のハートなら撮りたいかも」）：
     受け止めの相づちのあとに、そのことへの反応も言う */
  const herTail = r.her && HER_REACT && (ctx.followup || ctx.beat || ctx.deep) ? (r.her === 'tease' ? HER_REACT.tease : HER_REACT.praise) : null;
  /* ヒロインの話題の中身を聞いた（「何回くらい練習してんの？」「兄貴って何が好きなの？」）：その答えを言ってから、話題の問いかけをもう一度 */
  const tq = !rc ? topicQuestionOf(text, ctx, r) : null;
  if(tq){ noteHist(null, memo0); return answerTopicQuestion(tq, text, ctx); }
  /* 答えている返事で「さっきも言ったけど」：答えへの反応の前に、覚えていることを言う */
  const selfLead = rc && rc.kind === 'self' && RECALL ? {spec:rc.thing ? RECALL.self : RECALL.selfNone, vars:{thing:rc.thing || ''}} : null;
  /* ヒロインの問いかけ（反応の終わりの「自分で作ってんの？」など）への返事、
     または深掘りへの答えで辞書に当たらなかったもの：聞き直さずに答えとして受け止めて、相づちを返す */
  const unanswered = r.reask || r.forceRetry || r.unrelated || r.offTalk;
  if((ctx.followup || (ctx.deep && unanswered)) && !r.bye && !r.special && !r.offTopic && r.delta > -3){
    r.reask = false; r.forceRetry = false; r.unrelated = false; r.offTalk = false; r.unknownName = null;
    r.delta = Math.max(r.delta, r.wordOnly ? 0 : 1);
    r.line = ctx.relatedReact || ASKBACK_ACK; r.extra = null;
    r.notes.push(ctx.followup ? `${HERO.given}の問いかけへの返事として受け止める` : '深掘りへの答えとして受け止める');
  }
  /* ヒロインが自分の話をしてから聞いたこと（つなぎの一言）への返事：聞き直さずに受け止め、答えの向き（はい・いいえ）や答えの言葉に合わせて返す。
     点数は問いかけへの返事と同じくらい（+1〜+3） */
  if(ctx.beat && !r.bye && !r.special && !r.offTopic && r.delta > -3){
    r.reask = false; r.forceRetry = false; r.unrelated = false; r.offTalk = false; r.unknownName = null;
    r.delta = Math.min(Math.max(r.delta, r.wordOnly ? 0 : 1), 3);
    /* 答えのあとに質問も足していたら（「ラーメン食ってる時かな。麗華はカップ麺とか食ったことないだろ？」）、向きと言葉は前の答えの文から見る（質問は返事のあとで答える） */
    const ans = (embeddedQuestion(text) && answerBeforeQuestion(text)) || text;
    const b = ctx.beat, dir = answerDir(ans), kw0 = keyNoun(ans);
    /* openIf（場所の名前だけ拾う、など）があれば、合う言葉のときだけ拾う */
    const kw = kw0 && (!b.openIf || new RegExp(b.openIf).test(kw0)) ? kw0 : null;
    /* 答えに名前などの言葉があれば（「うん、テトリスとか好き」）、「うん」より先にその言葉を拾う。「いいえ」のときは拾わない */
    r.line = (dir !== 'no' && kw && b.open) || (dir === 'yes' && b.yes) || (dir === 'no' && b.no) || (kw && b.open) || b.ack || ASKBACK_ACK;
    r.vars = Object.assign({}, r.vars, {detail:kw || ''}); r.extra = null; r.rule = null;
    r.notes.push(`${HERO.given}の自分の話への返事として受け止める（${dir !== 'no' && kw && b.open ? `言葉「${kw}」を拾う` : dir === 'yes' ? 'はい' : dir === 'no' ? 'いいえ' : kw ? `言葉「${kw}」を拾う` : '相づち'}）`);
  }
  /* 深掘りへの答えに、理由・気持ち・くわしい話がたっぷり入っている：特別な反応（+2） */
  let rich = null;
  if(ctx.deep && DEEP && DEEP.react.moved && !r.bye && !r.special && r.delta >= 0){
    rich = deepRichness(text);
    if(rich.moved){ r.delta += 2; r.line = ctx.deepReact || DEEP.react.moved; r.extra = null; r.notes.push(`深掘りへの答えに${rich.kinds.join('・')}が入っている → 特別な反応 +2`); }
  }
  /* 深掘りへの答えの中身を拾って返す：きっかけ（「アニメを見て」→「アニメがきっかけなんだ！」）、なければ答えの言葉（「アクション物かあ！」） */
  /* 話題ごとの深掘り（「朝っていつもどうやって起きてるの？」）への答え：話題に合わせた受け止め */
  if(ctx.deep && ctx.deepReact && !r.bye && !r.special && r.delta >= 0){ r.line = ctx.deepReact; r.extra = null; r.notes.push('話題ごとの深掘りへの答えとして受け止める'); }
  else if(ctx.deep && ctx.deepKind === 'since' && DEEP && DEEP.react.sinceEcho && !reasonOf(text) && !r.bye && !r.special && r.delta >= 0 && !(rich && rich.moved)){
    r.line = DEEP.react.sinceEcho; r.vars = Object.assign({}, r.vars, ctx.vars); r.extra = null; r.notes.push('「いつから？」への答えとして受け止める');
  }
  else if(ctx.deep && DEEP && !r.bye && !r.special && r.delta >= 0){
    const why = reasonOf(text), kw = !why ? keyNoun(text) : null, R = DEEP.react;
    if(why && R.reasonEcho){ r.line = rich && rich.moved && R.movedEcho ? R.movedEcho : R.reasonEcho; r.vars = Object.assign({}, r.vars, {reason:why}); r.extra = null; r.notes.push(`きっかけ「${why}」を拾って返す`); }
    else if(rich && rich.moved && R.movedThing && ctx.vars.thing){ r.line = R.movedThing; r.vars = Object.assign({}, r.vars, {thing:ctx.vars.thing}); r.notes.push(`話していた「${ctx.vars.thing}」を入れて返す`); }
    else if(kw && R.detailEcho && kw !== ctx.vars.thing && !(rich && rich.moved)){ r.line = R.detailEcho; r.vars = Object.assign({}, r.vars, {detail:kw}); r.extra = null; r.notes.push(`答えの言葉「${kw}」を拾って返す`); }
  }
  /* 知らない名前が出てきたら、1回の会話で1回だけ「それってなあに？」と深掘りする（返事の回数が残っているとき） */
  /* 質問の形の返事（「〜は何が一番好き？」）には、「それってなあに？」と聞き返さない */
  const probe = r.unknownName && !L.probed && !r.reask && !r.forceRetry && !r.bye && !/[?？]\s*$/.test(text) ? makeProbe(r.unknownName, ctx) : null;
  /* 最後の返事で深掘りしたときは、説明を聞くための返事を1回おまけする */
  if(probe && L.inputsLeft <= 0){ L.inputsLeft = 1; renderTurns(); r.notes.push('最後の返事だったので、説明を聞くための返事を1回おまけする'); }
  if(probe){ if(r.weakProbe) r.delta = Math.min(r.delta, 0); r.line = probe.line; r.vars = Object.assign({}, r.vars, probe.vars); r.extra = null; r.notes.push(`知らない名前「${r.unknownName}」なので、${HERO.given}が深掘りする（1回の会話で1回まで）`); }
  let line = r.line, extraSys = null, giveupAfter = false;
  /* この会話の記録：言った物を書きこみ、前の答えとつながっていれば（同じ物・変わった・同じ種類の別の物）、それに合わせて返す */
  noteHist(r.offTopic ? null : r, memo0, {subject:ctx.subject || L.cx.lastSubject || null});
  /* 「やっぱり唐揚げより焼肉」は、今の話題への答えでなくても（前の答えを言い直した）気づく */
  const fr = !probe && !r.bye && !r.special && ((!r.reask && !r.forceRetry && !r.unrelated && !r.offTopic && r.delta >= 0) || RECALL_YORI.test(text)) ? factRecall(text) : null;
  let tailRecall = null;
  if(fr){
    r.notes.push(`この会話の記録：${fr.note}`);
    if(fr.kind === 'combine') tailRecall = fr;
    else { line = RECALL[fr.kind]; r.vars = Object.assign({}, r.vars, fr.vars); r.extra = null; }
  }
  if(r.rule && r.rule.special === 'date'){
    const willBe = clamp(S.aff + r.delta, 0, 100), dateOk = S.gate ? heroLv() >= 5 : willBe >= 80;
    if(dateOk){ line = DATE_REACT.ok; extraSys = 'デートの約束に成功（本編ならここでクリア）'; L.date = true; }
    else line = DATE_REACT.hold;
    r.notes.push(S.gate ? (dateOk ? 'デート判定：仲良し度が「特別な人」なので成功' : `デート判定：仲良し度が「${LV_NAMES[heroLv()]}」（特別な人ではない）なので保留`) : willBe >= 80 ? 'デート判定：好感度80以上なので成功' : `デート判定：好感度${willBe}（80未満）なので保留`);
  }
  const cold = trackWordOnly(r.wordOnly, r.notes);
  S.session.offTalkCount = r.offTalk ? (S.session.offTalkCount || 0) + 1 : 0;
  /* 会話の文脈：答えた内容、人柄の回数、美月の気持ち */
  const cx = L.cx;
  /* 話をそらした質問でも、この会話でもう話したことなら「さっきも言ったけど」（ルール2・6） */
  if(r.offTopic){
    const oq = r.offTopic.q;
    if(cx.heroSaid.includes(oq.id)){ line = AGAIN_ANSWER[oq.id] || AGAIN_DEFAULT; r.vars.when = 'さっき'; r.notes.push('この会話でもう話したことを聞かれた → 「さっきも言ったけど」'); }
    addTo(cx.heroSaid, oq.id); addTo(cx.playerAsked, QUESTION_SUBJECT[oq.id] || oq.id);
  }
  if(r.rule && r.rule.memo && r.vars.picked){ cx.facts[r.rule.memo] = r.vars.picked; addTo(cx.answered, ctx.subject || QUESTION_SUBJECT[ctx.id] || ctx.id); }
  if(ctx.asks && (r.rule || r.vars.detail)) addTo(cx.answered, ctx.subject || QUESTION_SUBJECT[ctx.id] || ctx.id);
  countTraits(r, r.delta); updateMood(r.delta);
  /* 美月の話題に関係ない返事だったら、次に進まずに1回だけ話を戻す（返事の回数が残っているとき） */
  const retry = !ctx.retried && L.inputsLeft > 0 && ((r.unrelated && ctx.kind === 'topic') || r.forceRetry || r.reask);
  /* 聞き直したいけれど返事の回数が残っていない（またはもう聞き直した）とき */
  if(!retry && (r.reask || r.forceRetry) && !r.vars.cross){
    /* ヒロインのことをほめた・からかったときは、その反応を言ってから締める（反応を締めのひとことで消さない） */
    line = (r.offTalk || r.special || (r.her && line)) ? line : GIVEUP_REACT;
    if(r.offTalk || (r.her && line) || (r.special && ctx.asks && !['forgot', 'boke'].includes(r.special))) giveupAfter = true;
    r.notes.push('もう聞き直せないので、締めのひとことにする');
  }
  if(retry) r.notes.push(r.forceRetry || r.reask ? `${HERO.given}がもう一度この話をする（もう一度返事を待つ）` : `話題に関係ない返事だったので、${HERO.given}が話を戻す（もう一度この話題への返事を待つ）`);
  else if(ctx.kind === 'topic' && !ctx.followOf) recordEpisode(ctx, r);
  if(ctx.kind === 'topic') L.prevCtx = ctx;
  /* ほめられた反応（照れ）を言ったときは、本音がこぼれるセリフを重ねない */
  const slip = !probe && !retry && !r.her ? dereSlipFor(r) : null;
  if(slip) r.notes.push(`本音がこぼれる（Lv${QUIRKS.dereSlip.minLv}以上で、とてもうれしい返事のあと。1回の会話で1回まで）`);
  const gain = talkGain(r.delta, r.notes);
  const res = applyDelta(gain);
  /* 仲直りの謝罪を受け止めたら、もう「気まずい別れのあと」ではない（2回目からはふつうの謝罪） */
  if(r.special === 'sorryRepair' && S.book) S.book.lastMood = 'normal';
  addLog('返事', ctx.label, text, r.notes, gain, res.before, res.after, res.lvB, res.lvA);
  recordMiss(text, r.notes, ctx.label);
  renderMemos(); save();
  /* 冗談・ヒロインのことへのひとこと（話題の反応の前。つなぎの一言・深掘りへの答えのときは言わない） */
  if(selfLead && line) await say(selfLead.spec, selfLead.vars);
  if(r.lead && !probe && !ctx.beat && !ctx.deep && line && !fr) await say(r.lead, r.vars);
  /* 質問に答えていない・話題がずれた返事のときは、心の声（「うれしい」など）を出さない。反応のセリフがそのことを言うので */
  const hintsNow = (r.reask || r.forceRetry || r.unrelated || r.offTalk || (r.vars && (r.vars.cross || r.vars.restated))) ? null : r.hints;
  await say(line, r.vars, r.extra ? null : hintsNow);
  if(r.extra) await say(r.extra.line, r.extra.vars, hintsNow);
  if(herTail) await say(herTail, r.vars);
  if(tailRecall) await say(RECALL.combine, tailRecall.vars);
  if(slip) for(const ln of slip) await say(ln, r.vars);
  if(r.offTopic){
    (r.offTopic.q.blocks || []).forEach(id => { if(!L.usedTopics.includes(id)) L.usedTopics.push(id); });
    if(r.offTopic.follow) await say(r.offTopic.follow);
  }
  /* 返事の中に、ヒロインへの質問も入っていた：反応のあとに、その質問にも答える（点数は動かない。答えたら深掘り・つなぎの一言はしない） */
  let eqDone = false;
  const eq = !probe && !retry && !r.bye && !r.offTopic && !r.reask && !r.forceRetry ? embeddedQuestion(text) : null;
  if(eq){
    const jq = judgeQuestion(eq);
    if(jq.kind === 'q'){
      const q = jq.qs[jq.qs.length - 1], ans = answerFor(q, eq, L.place);
      addTo(cx.playerAsked, QUESTION_SUBJECT[q.id] || q.id); addTo(cx.heroSaid, ans.aspect ? q.id + ':' + ans.aspect : q.id);
      cx.lastSubject = QUESTION_SUBJECT[q.id] || q.id;
      addLog('返事', ctx.label, eq, [`返事の中の質問「${q.label}」にも答える（点数は動かない）`], 0, S.aff, S.aff, heroLv(), heroLv());
      await say(ans.spec, {});
      noteAnswer(q);
      eqDone = true;
    } else {
      /* 返事のあとに、ヒロインの話題の中身を聞いた（「ハートって難しいんだな。何回くらい練習してんの？」）：話題に書いた答えがあれば言う（点数は動かない） */
      const tq2 = topicQuestionOf(eq, ctx, {}), sp2 = tq2 ? topicAskSpec(ctx, eq) : null;
      if(sp2){ L.topicAsked = true; addLog('返事', ctx.label, eq, [`返事の中で、${HERO.given}の話題の中身（「${tq2.word}」）を聞いた：話題に書いた答えを言う（点数は動かない）`], 0, S.aff, S.aff, heroLv(), heroLv()); await say(sp2, Object.assign({}, ctx.vars, {word:tq2.word})); eqDone = true; }
    }
  }
  lvNotice(res);
  if(cold) await say(COLD_HINT);
  if(extraSys) addSys(extraSys, 'date');
  if(giveupAfter) await say(GIVEUP_REACT);
  if(r.bye){ L.inputsLeft = 0; L.playerBye = true; renderTurns(); return farewell(); }
  if(probe){ L.probed = true; L.ctx = probe.ctx; setState('reply'); return; }
  if(retry){
    ctx.retried = true;
    /* 「今の話って？」で「話がずれちまった」と言えるように覚えておく（次の入力で消える） */
    L.drift = true;
    /* 別の題材の答えへの反応は、それ自体が聞き直しになっているので、もう一度言わない */
    if(r.vars && (r.vars.cross || r.vars.restated)){ /* 反応そのものが聞き直しになっているので、もう一度言わない */ }
    else if(r.intent === 'opinion' && ctx.comboSub) await say(OPINION_BACK);
    else if(r.intent === 'relisten' || ctx.kind === 'askback') await say(ctx.talk, ctx.vars);
    else await say(ctx.retry || (r.reask ? ctx.talk : TOPIC_RETRY_DEFAULT), ctx.vars);
    setState('reply');
    return;
  }
  /* ヒロインの反応が問いかけで終わったら、その答えを1回だけ待つ（1回の会話で1回まで。返事の回数が残っていなければ1回おまけする） */
  if(eqDone) return nextSegment();
  const asked = !probe && !ctx.followup && !L.followed ? heroQuestionLine() : null;
  if(asked){
    L.followed = true;
    if(L.inputsLeft <= 0) L.inputsLeft = 1;
    renderTurns();
    L.ctx = {id:'followup_' + ctx.id, kind:'askback', type:'chat', followup:true, retried:true, label:`${HERO.given}の問いかけ`,
      rules:[], react:null, reactName:null, vocab:[], answerVerbs:null, relatedReact:ASKBACK_ACK, talk:asked, asks:true, vars:{}, fallbackDelta:0, subject:ctx.subject};
    setState('reply');
    return;
  }
  /* 1つの話題を深く掘る：答えについて、ヒロインがもう一度聞く（返事の回数が1回増える） */
  /* 主人公がヒロインに質問した返事（話をそらした質問に答えた）には、深掘りしない */
  const deep = !probe && !r.offTopic ? deepFor(ctx, r, text) : null;
  if(deep){
    L.inputsLeft++; renderTurns();
    r.notes.push('話題を深く掘る：ヒロインがもう一度聞く（返事の回数 +1）');
    await say(deep.line, deep.vars);
    L.ctx = deep.ctx;
    setState('reply');
    return;
  }
  /* つなぎの一言：同じ題材で、ヒロインが自分の話をしてから問い返す（返事の回数が1回増える。1回の会話で BEAT_PER_LOOP 回まで） */
  const beat = !probe ? beatFor(ctx, r) : null;
  if(beat){
    L.inputsLeft++; renderTurns();
    /* この会話の記録：主人公が答えた物に、反応でまだ触れていなければ、ひとこと受けてから自分の話をする（「唐揚げ、いいよね」） */
    const bt = histThing(r);  /* 物の名前だけ（「ジューシー」のような答えの言葉は受けない） */
    if(RECALL && RECALL.beatPre && bt && !(L.heroLog || []).some(x => x.n === L.turn && x.text.includes(bt))) await say(RECALL.beatPre, {thing:bt});
    await say(beat.share);
    await say(beat.ask);
    L.ctx = {id:'beat_' + beat.id, kind:'askback', type:'chat', beat, retried:true, label:`${HERO.given}の自分の話：${beat.id}`,
      rules:[], react:null, reactName:null, vocab:[], answerVerbs:null, relatedReact:ASKBACK_ACK, talk:beat.ask, asks:true, vars:{}, fallbackDelta:0, subject:ctx.subject};
    setState('reply');
    return;
  }
  await nextSegment();
}
/* ---------- デバッグ：好感度が上がる・下がる・変わらない返事を選ぶ（ティラノ版の入力欄のデバッグボタン。テストプレイで全体の流れを確かめるとき用） ----------
   候補の文を、今の場面（ヒロインの話への返事・質問の番）で実際に判定してみて（試したあとは会話の状態を元に戻す）、狙いに合うものを返す。
   kind：'up'（上がる）・'down'（下がる）・'same'（変わらない）。返り値 {text, delta（判定の点数）, gain（実際に動く量の予想）, why} または null（フリー会話・入力を待っていないとき） */
const DEBUG_SAMPLES = {
  reply:{
    up:['そうなんだ、すごいね。俺もそういうの好きだよ。もっと聞かせてほしいな', 'いいね、楽しそう！頑張ってるの、すごいと思う。応援してるよ',
      'うん、好きだよ。小さい頃からずっと好きで、今でも週末はよくやってるんだ。{you}はどう？', 'ありがとう、うれしいよ。無理しないで、たまには休んでね',
      'へえ、知らなかった。{you}の話を聞いてると、俺もやってみたくなるな', 'それ、わかるよ。俺も前に同じことを思ったことがあって、なんだかうれしいな',
      /* おすすめを聞かれたとき（組み立て式の話題）用：名前の入った答え */
      'ジブリの映画がおすすめだよ。何回観ても面白くて、観るたびに好きになるんだ'],
    down:['別に。興味ないし', 'つまんない話だな', 'どうでもいいかな。めんどくさいし', 'うるさいな', '知らない。どうでもいい'],
    same:['そういうこともあるよね', 'へえ、そうなんだ', '今日は天気がいいな', 'そうかもしれないね', 'なるほどな']
  },
  question:{
    up:['俺は甘いものが好きなんだけど、{you}の好きな食べ物って何？', '俺は休みの日はよく本屋に行くんだけど、{you}は休みの日って何してるの？',
      '最近ギターを始めたんだ。{you}の趣味って何？', '俺は夏が好きなんだけど、{you}の好きな季節っていつ？'],
    down:['別に聞きたいことなんてないし、つまんない', 'うるさいな', 'どうでもいいかな、興味ないし', '聞くことなんて、特にないな'],
    same:['好きな色って何？', '好きな季節はいつ？', '好きな飲み物って何？', '血液型って何型？', '誕生日っていつ？']
  }
};
/* 深掘り（「それってなあに？」）への答えの候補（続けて押しても同じ文にならないように、何通りか用意する） */
const DEBUG_PROBE = {
  up:['アニメの映画だよ。すごく面白くて、何回も観てるんだ', '駅前の小さなお店だよ。雰囲気がよくて、よく行くんだ', '昔からある遊びだよ。友達とよくやってて、けっこう楽しいんだ', '好きな作家の本だよ。読み始めると止まらなくなるんだ'],
  down:['うるさいな。どうでもいいだろ', '別に。説明するのめんどくさい', '知らなくていいよ、そんなの'],
  same:['うーん、なんだろうな', 'なんて言えばいいかな', 'まあ、いろいろだよ']
};
async function debugSample(kind){
  const L = S.loop;
  if(!L || !['reply', 'question'].includes(L.state) || !DEBUG_SAMPLES.reply[kind]) return null;
  const you = (HINTS && HINTS.call) || HERO.given, mode = L.lastState === 'question' ? 'question' : 'reply', ctx = L.ctx;
  /* 判定が書きかえる会話の状態（使った言葉・性格の印・質問で外した話題・同じ文の繰り返し）を覚えておき、試したあとに戻す */
  const keep = () => ({used:new Set(L.used), pUsed:new Set(L.pUsed), ut:L.usedTopics.slice(), sut:S.session.usedTopics.slice(), bs:(L.blockedSubjects || []).slice(), rep:L.repeat,
    memos:Object.assign({}, S.memos), facts:Object.assign({}, L.cx.facts)});
  const back = k => { L.used = k.used; L.pUsed = k.pUsed; L.usedTopics = k.ut; S.session.usedTopics = k.sut; L.blockedSubjects = k.bs; L.repeat = k.rep; S.memos = k.memos; L.cx.facts = k.facts; };
  let cands = DEBUG_SAMPLES[mode][kind].map(t => t.replace(/\{you\}/g, you));
  /* 話題に答えるとき：話題のルールの言葉を入れた答えも候補にする（「何かスポーツやってる？」→「サッカーかな。…」） */
  if(mode === 'reply' && ctx && kind !== 'same' && (ctx.rules || []).length){
    const rs = ctx.rules.filter(r => !r.special && (kind === 'up' ? !r.neg && (r.delta == null || r.delta > 0) : r.neg || r.delta < 0));
    /* 言い方は何通りか（続けて押したときに、同じ言い回しばかりにならないように） */
    const forms = kind === 'up' ? [kw => `${kw}かな。けっこう前から好きで、話してると楽しくなるんだ`, kw => `${kw}が好きだな。小さい頃からずっと好きなんだ`, kw => `うーん、${kw}かな。最近ハマってて、毎日でも話したいくらい`]
      : [kw => `${kw}。…まあ、どうでもいいけど`, kw => `${kw}かな。別に、興味ないけど`];
    rs.slice(0, 6).forEach(r => { const kw = (r.kw || []).find(k => k.length >= 2); if(kw) forms.forEach(f => cands.push(f(kw))); });
  }
  /* 同じ文の繰り返し（直前の3回の返事と似た文。「さっきも言ってたよね？」と言われて点数が下がる）になる候補は使わない。
     見分け方は submitText の repeatCheck と同じ（会話が変わったら、前の会話の返事は数えない） */
  const recent = L.repeatLoop === S.session.loopNo ? (S.session.recentInputs || []) : [];
  const fresh = t => !recent.some(x => similarText(x, norm(t).replace(/[、。,.!?…〜~]/g, '')));
  /* 深掘り（「それってなあに？」）への答え：繰り返しにならないものを選ぶ */
  if(ctx && ctx.kind === 'probe'){
    const list = DEBUG_PROBE[kind] || DEBUG_PROBE.same;
    return {text:list.find(fresh) || list[0], delta:null, why:'深掘りへの答え'};
  }
  const freshCands = cands.filter(fresh);
  if(freshCands.length) cands = freshCands;
  /* 意味で読み取るAIを使っているときは、本番と同じように、先に文をAIに通しておく */
  if(typeof SEM !== 'undefined' && SEM.on) for(const t of cands) await SEM.prepare(t);
  const tries = [];
  for(const text of cands){
    const k = keep();
    try {
      /* 候補は繰り返しにならない文だけなので、本番の submitText と同じく「繰り返しではない」として判定する */
      L.repeat = null;
      if(mode === 'question'){ const j = judgeQuestion(text); tries.push({text, delta:j.kind === 'ng' ? -8 : j.delta, retry:false, ng:j.kind === 'ng'}); }
      else {
        const r = judgeReply(text, ctx);
        let d = r.delta;
        const unanswered = r.reask || r.forceRetry || r.unrelated || r.offTalk, soft = !r.bye && !r.special && !r.offTopic && r.delta > -3;
        /* 問いかけ・深掘り・つなぎの一言への返事は、handleReply が点数を受け止め直す（同じ計算） */
        if((ctx.followup || (ctx.deep && unanswered)) && soft) d = Math.max(d, r.wordOnly ? 0 : 1);
        else if(ctx.beat && soft) d = Math.min(Math.max(d, r.wordOnly ? 0 : 1), 3);
        /* 深掘りへの答えに、理由・気持ち・くわしい話がたっぷり入っているときの +2（handleReply と同じ） */
        if(ctx.deep && DEEP && DEEP.react.moved && !r.bye && !r.special && d >= 0 && deepRichness(text).moved) d += 2;
        const retry = !((ctx.followup || ctx.beat || ctx.deep) && soft) && ((r.unrelated && ctx.kind === 'topic') || r.forceRetry || r.reask);
        tries.push({text, delta:d, retry, ng:r.notes.some(x => /NGワード/.test(x)), bye:!!r.bye});
      }
    } finally { back(k); }
  }
  const ok = tries.filter(t => !t.retry && !t.bye);
  /* 同じくらい狙いに合う文が何通りかあれば、その中から選ぶ（続けて押しても、毎回同じ文にならないように） */
  const anyOf = list => { if(!list.length) return null; const best = list.filter(t => t.delta === list[0].delta); return best[Math.floor(Math.random() * best.length)]; };
  const pick = kind === 'up' ? anyOf(ok.filter(t => t.delta > 0).sort((a, b) => b.delta - a.delta))
    : kind === 'down' ? (anyOf(ok.filter(t => t.delta < 0 && !t.ng).sort((a, b) => b.delta - a.delta)) || ok.filter(t => t.delta < 0)[0])
    : anyOf(ok.filter(t => t.delta === 0));
  /* gain：実際に動く量（上がりやすさの倍率をかけたあと。talkGain と同じ計算） */
  const gainOf = d => { const rate = QUIRKS.gainRate == null ? 1 : QUIRKS.gainRate; return d == null || !S.gate || d <= 0 || rate === 1 ? d : Math.max(1, Math.round(d * rate)); };
  if(pick) return {text:pick.text, delta:pick.delta, gain:gainOf(pick.delta), why:mode === 'question' ? '質問の番' : 'ヒロインの話への返事'};
  /* 狙いどおりの文がないとき：いちばん近いもの */
  const near = tries.slice().sort((a, b) => kind === 'up' ? b.delta - a.delta : kind === 'down' ? a.delta - b.delta : Math.abs(a.delta) - Math.abs(b.delta))[0];
  return near ? {text:near.text, delta:near.delta, gain:gainOf(near.delta), why:'狙いどおりの文が見つからなかったので、いちばん近いもの'} : null;
}
/* ---------- 「今の話って？」ボタン（主人公の心の声） ----------
   使う側（HTML版・ティラノ版の画面）が呼ぶ。今どんな話をしていて、何を答えればいいかを、主人公の心の声で教える（話の方向だけ。正解の言葉は言わない）。
   返り値 {quote:ヒロインの直前の問いかけ（なければ ''）, think:心の声}、使えない場面（入力を待っていないとき）は null。点数・返事の回数は変わらない */
function heroHint(){
  const L = S.loop;
  if(!L || !['reply', 'question', 'free'].includes(L.state)) return null;
  const her = (HINTS && HINTS.call) || HERO.given;
  const quote = (L.drift && L.askLine) || hintQuestionLine(L.heroBuf);
  let think;
  if(L.state === 'question' && L.lastState === 'question') think = `今は俺から聞く番だな。${hintSuggest() || '気になることを、何か聞いてみるか'}`;
  else if(L.state === 'free' && !L.ctx){
    const sg = hintSuggest(), date = heroLv() >= 3 && (typeof GS === 'undefined' || !GS.promise);
    think = `今は気楽に話せる時間だ。聞きたいことを聞いてもいいし、自分の話をしてもいい。${sg ? sg + '。' : ''}${date ? '…デートに誘うのもありか' : ''}`.replace(/。$/, '');
  } else think = hintForCtx(L.ctx, her);
  if(L.drift && L.state !== 'free') think = '…話がずれちまった。' + think;
  return {quote, think:`（${think}）`};
}
/* 入力を待つ直前のヒロインのセリフ（今の話題の文・問いかけ）。返事を待つときは、いつも最後に今の話を言っている */
function hintQuestionLine(buf){
  const lines = String(buf || '').trim().split('\n').map(x => x.trim()).filter(Boolean);
  return lines[lines.length - 1] || '';
}
/* 場面ごとの心の声：話題ごとに書いたもの（HINTS.topics）があればそれ、なければ場面の種類と話題の名前から作る */
function hintForCtx(ctx, her){
  if(!ctx) return `${her}と話してるところだ。思ったことを話せばいいか`;
  const T = (HINTS && HINTS.topics) || {};
  if(ctx.kind === 'probe') return `俺が言った「${ctx.probe ? ctx.probe.name : ''}」が何なのか聞かれてる。どんなものか説明してやるか`;
  if(ctx.deep){
    const th = ctx.vars && ctx.vars.thing, k = ctx.deepKind;
    if(th && k === 'why') return `さっき言った${th}のことを、もっと聞かれてる。好きになったきっかけでも話すか`;
    if(th && k === 'since') return `${th}がいつからか、聞かれてる。始めたころのことでも話すか`;
    if(th && k === 'how') return `${th}のどんなところがいいか、聞かれてる`;
    return `${her}に、もうちょっとくわしく聞かれてる。思ったことを話せばいいか`;
  }
  if(ctx.beat) return `${her}が自分の話をしてくれた。今度は俺のことを聞かれてる`;
  if(ctx.followup) return `${her}に聞き返されてる。思ったまま答えればいいか`;
  const lab = String(ctx.label || '').replace(/^.*?：/, '');
  if(ctx.kind === 'askback') return /[?？]$|^もし|たら/.test(lab) ? `今度は俺が「${lab}」って聞かれてる番か` : `今度は俺が、${lab}を聞かれてる番か`;
  if(T[ctx.id]) return T[ctx.id];
  const g = /^g_([a-z]+)_([a-zA-Z]+)_([a-z]+)$/.exec(ctx.id || '');
  if(g && GEN_SUBJECTS[g[2]]){
    const sh = GEN_SUBJECTS[g[2]].short, joke = g[3] === 'joke' ? '冗談っぽく言ってるけど、' : '';
    return {help:`${her}、${sh}のことで困ってるみたいだ。${joke}手を貸してやるか`, empathy:`${her}が${sh}のことを話してる。${joke}気持ちをわかってやるか`,
      consult:`${her}が${sh}のことで相談してる。${joke}俺の考えを言ってやるか`, accept:`${her}が${sh}のことを打ち明けてくれた。${joke}ちゃんと受け止めてやるか`}[g[1]]
      || `${her}が${sh}のことを話してる。何か返してやるか`;
  }
  if(/^c_share_/.test(ctx.id || '')){ const w = (COMBO_SUBJECTS[ctx.comboSub] || {}).word || '好きなもの'; return `${her}が自分の好きな${w}の話をしてくれた。で、俺はどうなのか聞かれてる`; }
  if(ctx.id === 'promise') return `前にした約束を覚えてるか、${her}に確かめられてる`;
  if(ctx.id === 'memory') return `前に俺が言ったことを、${her}が覚えててくれた。…ちゃんと返してやるか`;
  if(ctx.id === 'mf_food') return `前に俺が話した好きな食べ物を、${her}が覚えててくれた。店の話に乗ってやるか`;
  if(ctx.id === 'mf_hobby') return `前に俺が話した趣味のことを、${her}が教えてほしいってさ`;
  if(ctx.id === 'mf_birthday') return `${her}が俺の誕生日を覚えててくれた。欲しいものを聞かれてる`;
  if(/^【続き】/.test(lab)) return `この前の${lab.replace(/^【続き】/, '').replace(/（.*）$/, '')}のことを、${her}が話してくれてる。ちゃんと覚えてるって返してやるか`;
  const q = lab.replace(/^【[^】]*】/, '');
  if(ctx.opinion) return `${her}は「${q}」って言ってる。俺の意見を聞いてる。賛成でも反対でも、理由をつけて言えばいいか`;
  if(ctx.type === 'consult') return `${her}が「${q}」って話をしてる。気づかう言葉でもかけてやるか`;
  return ctx.asks || /[?？]$/.test(q) ? `${her}に「${q}」って聞かれてるんだよな。思ったことを、そのまま答えればいいか` : `${her}は今、「${q}」って話をしてる。何かひとこと返してやるか`;
}
/* 主人公が質問する番・フリー会話で、プロフィール帳の項目のうちまだ聞いていないことを2つ挙げる（恋愛の話題は仲良し度が友達になってから） */
function hintSuggest(){
  const P = ((typeof characterData === 'function' && CURRENT_CHARACTER ? characterData(CURRENT_CHARACTER).PROFILE : null) || {}).answers || {};
  const cx = S.loop && S.loop.cx, told = (S.book && S.book.told) || [], love = ['type', 'firstLove', 'idealDate', 'loveExp'];
  const cands = Object.keys(P).filter(id => !told.includes(id) && !(cx && cx.heroSaid.includes(id)) && (heroLv() >= 3 || !love.includes(id)) && QUESTIONS.some(q => q.id === id));
  if(!cands.length) return '';
  /* まだあまり仲良くないうちは、軽い話題（好きな食べ物・趣味など）からすすめる。自分のよくないところ・悩み・夢は「気になる人」から */
  const light = ['food', 'hobby', 'drink', 'animal', 'color', 'season', 'music', 'movieQ', 'bookQ', 'animeQ', 'gameQ', 'weekend', 'favPlace', 'pet', 'sleep', 'lunchQ', 'talent', 'goodSubject', 'tv', 'video', 'flowerQ', 'club', 'council', 'keiko', 'baito', 'birthday'];
  const deep = ['goodPoint', 'badPoint', 'worry', 'dream'], lv = heroLv();
  let pool = lv >= 3 ? cands.filter(id => !deep.includes(id) || lv >= 4) : cands.filter(id => light.includes(id));
  if(!pool.length) pool = cands.filter(id => !deep.includes(id));
  if(!pool.length) pool = cands;
  const words = shuffled(pool).slice(0, 2).map(id => HINT_WORDS[id] || (QUESTIONS.find(q => q.id === id) || {}).label || id);
  return words.length === 1 ? `まだ聞いてないのは…${words[0]}とか` : `まだ聞いてないのは…${words[0]}とか、${words[1]}とか`;
}
/* つなぎの一言を選ぶ（S.beatOn が true のときだけ。ゲーム本編）：その場面の題材（ctx.subject）の BEATS から、まだ話していないもの（仲良し度が min 以上）を選ぶ。
   話したものはメモ帳（S.book.beats）に残し、次に会ったときは別の話をする */
const BEAT_PER_LOOP = 1;
function beatFor(ctx, r){
  const L = S.loop;
  if(!S.beatOn || !BEATS || !L || !ctx || ctx.followup || ctx.beat || ctx.kind === 'probe' || ctx.free) return null;
  if((L.beatDone || 0) >= BEAT_PER_LOOP) return null;
  if(r.bye || r.reask || r.forceRetry || r.unrelated || r.offTopic || r.special || r.delta < 0 || (r.rule && r.rule.special)) return null;
  const list = BEATS[ctx.subject];
  if(!list) return null;
  const lv = heroLv(), used = S.book.beats || {};
  /* この会話の記録：もう話したこと・主人公がもう答えたことのつなぎの一言は使わない（beatStale） */
  const b = list.find(x => used[x.id] == null && (x.min || 1) <= lv && !beatStale(x));
  if(!b) return null;
  L.beatDone = (L.beatDone || 0) + 1;
  S.book.beats = Object.assign({}, used, {[b.id]:S.book.loops});
  return b;
}

/* ヒロインの最後のセリフが、答えを待つ問いかけか。問いかけならそのセリフ。
   「〜でしょ？」「〜だろ？」のような念押しと、「教えて？」「〜よね？」のような頼みごと・同意を求める言い方は除く */
function heroQuestionLine(){
  const last = ((S.loop.heroBuf || '').trim().split('\n').pop() || '').trim();
  if(!/[?？]$/.test(last)) return null;
  if(/(でしょ|だろ|だろう|じゃん|じゃない|ですこと|て|てね|ね|よ|な)[?？]$/.test(last)) return null;
  /* 「一緒にがんばろ？」「行こ？」「しよっか？」は誘い・呼びかけで、答えを待つ質問ではない */
  if(/(がんばろう?|頑張ろう?|行こう?|いこう?|しよう?|やろう?|帰ろう?|遊ぼう?|食べよう?|見よう?|話そう?|しよっか|行こっか|いこっか|やろっか|ましょう?)[?？]$/.test(last)) return null;
  return last;
}
/* 質問の番の入力が、直前の話題への「遅れた返事」か（話題の辞書に当たり、質問の種類には当たらない） */
function lateReplyContext(text){
  const L = S.loop, pc = L.prevCtx;
  if(!pc || pc.kind !== 'topic' || pc.lateUsed || L.repeat) return null;
  const t0 = String(text || '').normalize('NFKC').trim();
  /* 相談の話題への提案（「じゃあ、ゲームとかどうだ？」「お菓子にしたら？」）：「？」で終わっても、質問の種類の言葉があっても、相談への遅れた返事にする */
  const suggest = pc.type === 'consult' && /(とか(どう|は)|はどう|ならどう|がいいんじゃ|がいいと思|にしたら|にすれば|あげたら|してみたら|やってみたら|すれば(いい)?|したら(いい|どう)|喜ぶ(と思|よ)|喜んで(くれ|もら))/.test(t0);
  /* 「瑞希はピアノ、またやりたい…？」のように「？」で終わる文は、ヒロインへの質問なので遅れた返事にしない */
  if(!suggest && /[?？][!！…]*$/.test(t0)) return null;
  const n = norm(text);
  if(!suggest && classifyAll(n).length) return null;
  const hits = scan(n, pc.rules, text);
  return hits.some(h => h.kind === 'rule' && !h.negated) ? pc : null;
}
/* プレイヤーが「この前の〜」と、前の会話の出来事に触れたか */
function pastReference(text){
  const t = (text || '').normalize('NFKC');
  if(!PAST_MARKERS.some(w => t.includes(w))) return null;
  const topic = Object.keys(EPISODES).find(id => EPISODES[id].keys.some(k => t.includes(k)));
  if(!topic) return null;
  const e = (S.episodes || []).find(x => x.topic === topic && x.loop < S.session.loopNo);
  return {topic, episode:e || null};
}

/* 主人公の文が、何かを聞いている形か（「？」で終わる・疑問の言葉＋「の」「か」で終わる・「教えて」など） */
function isAsking(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  if(/[?？]/.test(t) || /(教えて|聞かせて|おしえて)/.test(t)) return true;
  const core = t.replace(/[。！!…〜~、\s]+$/, '');
  return /(の|か|かな|っけ|かい|だい)$/.test(core) && (TOPIC_Q_WORDS.test(core) || /(ある|いる|好き|する|行く|来る|できる|やる|見る|観る|聴く|読む)(の|か|かな)$/.test(core));
}
/* 質問の番の、質問ではない文（感想・ヒロインへのひとこと・自分の話）への返し（2026-10-26）。
   ヒロインのこと（ほめる・からかう）→ HER_REACT、自分の話 → 意味がいちばん近い聞き返しの答えとして受け止める（フリー会話と同じ）、なければ受け止めのセリフ */
async function questionStatement(text){
  const L = S.loop, memo0 = Object.assign({}, S.memos);
  const notes = ['質問の番だったが、質問ではなく感想・自分の話だった（質問として答えない）'];
  const her = HER_REACT ? herKind(text) : null;
  let line = null, vars = {}, d = 0, base = null;
  if(her){ line = her === 'tease' ? HER_REACT.tease : HER_REACT.praise; d = her === 'praise' ? 2 : 0; notes.push(`${HERO.given}のことを${her === 'tease' ? 'からかった' : 'ほめた'}：そのことに返す ${sign(d)}`); noteBanter(text, null); }
  else {
    base = judgeReply(text, freeCtx());
    const near = typeof semNearestAskback === 'function' ? semNearestAskback(text) : null;
    const q = near ? QUESTIONS.find(x => x.id === near.id) : null;
    const r = q ? judgeReply(text, makeAskCtx(q)) : null;
    const use = r && r.line && !r.reask && !r.forceRetry && !r.unrelated ? r : base;
    if(near && use === r) notes.push(near.why);
    line = use.line && use.line !== ASKBACK_ACK ? use.line : null; vars = use.vars || {};
    if(!line){ const sr = typeof semReact === 'function' ? semReact(text, {pos:[], neg:[], detail:null}) : null; if(sr){ line = sr.line; notes.push(`意味で読み取る：受け止めのセリフ（${sr.label}）`); } }
    line = line || ASKBACK_ACK;
    d = clamp(use.delta, -4, 4);
    notes.push(...use.notes.slice(0, 6));
    noteHist(use, memo0);
  }
  const gain = talkGain(d, notes), res = applyDelta(gain);
  addLog('質問', '主人公の質問の番：感想・自分の話', text, notes, gain, res.before, res.after, res.lvB, res.lvA);
  updateMood(d);
  await say(line, vars);
  lvNotice(res);
  return topicOrEnd();
}
async function handleQuestion(text){
  const L = S.loop;
  /* この会話の記録：「その店、今度連れてって」のように、さっきの話の物を頼んだ・誘ったときは、何のことか分かって返す（遅れた返事より先） */
  const rc = recallRef(text);
  if(rc && rc.kind === 'request' && rc.word){ noteHist(null, S.memos); await recallReply(rc, text, 'question'); return topicOrEnd(); }
  /* A：直前の話題への遅れた返事 */
  const late = lateReplyContext(text);
  if(late){
    late.lateUsed = true;
    const memo0 = Object.assign({}, S.memos);
    const r = judgeReply(text, late);
    r.notes.unshift(`遅れた返事：質問の番だったが、直前の話題「${late.label.replace(`${HERO.given}の話題：`, '')}」への返事として判定`);
    if(!late.followOf) recordEpisode(late, r);
    /* 答えたことを覚える（返事の番と同じ）。この会話の前の答えとつながっていれば、それに合わせて返す */
    if(r.rule && r.rule.memo && r.vars.picked){ L.cx.facts[r.rule.memo] = r.vars.picked; addTo(L.cx.answered, late.subject || QUESTION_SUBJECT[late.id] || late.id); }
    noteHist(r, memo0, {subject:late.subject || null, root:late.id});
    const fr = r.delta >= 0 && !r.bye && !r.special ? factRecall(text) : null;
    let line = r.line, vars = r.vars, extra = r.extra;
    if(fr){ r.notes.push(`この会話の記録：${fr.note}`); if(fr.kind !== 'combine'){ line = RECALL[fr.kind]; vars = Object.assign({}, r.vars, fr.vars); extra = null; } }
    const gain = talkGain(r.delta, r.notes);
    const res = applyDelta(gain);
    addLog('返事', late.label, text, r.notes, gain, res.before, res.after, res.lvB, res.lvA);
    renderMemos(); save();
    await say(line, vars, extra ? null : r.hints);
    if(extra) await say(extra.line, extra.vars, r.hints);
    if(fr && fr.kind === 'combine') await say(RECALL.combine, fr.vars);
    lvNotice(res);
    if(L.inputsLeft > 0){ await say(LATE_BACK); setState('question'); return; }
    return nextSegment();
  }
  /* 前の会話の出来事に触れた */
  const past = pastReference(text);
  if(past && !L.repeat){
    const lv = heroLv(), n = norm(text), notes = [], hints = [];
    const e = past.episode;
    let base = e ? (e.result === 'bad' ? 2 : 4) : 0;
    notes.push(e ? `前の出来事に触れた：「${EPISODES[past.topic].labels[e.result]}」を覚えていて話題にした ${sign(base)}` : '前の出来事に触れたが、記憶にない出来事 ±0');
    const qm = questionManner(text, scan(n, [], text), notes, hints, lv);
    if(qm.delta > 0){ hints.length = 0; qm.delta = 0; }
    base += qm.delta;
    const p = applyPersonality(n, lv, notes, hints);
    const delta = talkGain(clamp(base + p, -10, 10), notes);
    const res = applyDelta(delta);
    addLog('質問', '前の出来事の話', text, notes, delta, res.before, res.after, res.lvB, res.lvA);
    await say(e ? PAST_ANSWER[past.topic][e.result] : PAST_UNKNOWN, {}, hints);
    lvNotice(res);
    return topicOrEnd();
  }
  /* この会話の記録：「さっきの〜の話だけど、おすすめある？」は、その言葉の質問として読む（「クラシックのおすすめある？」） */
  let j = judgeQuestion(text);
  if(rc && rc.qtexts && j.kind !== 'ng'){
    const rj = await recallJudge(rc);
    if(rj){ j = rj.j; j.notes.unshift(`この会話の記録：さっきの「${rc.word}」の話への質問として読む（${rj.qtext}）`); }
  }
  /* 質問として読めなかった「さっきの〜」：ヒロインの話に触れた・頼んだ・自分の話をくり返した */
  if(rc && j.kind !== 'q' && j.kind !== 'ng' && j.kind !== 'repeat' && !j.bye){ noteHist(null, S.memos); await recallReply(rc, text, 'question'); return topicOrEnd(); }
  /* 質問ではなく、感想・ヒロインへのひとこと・自分の話だった（「美也子って意外とロマンチストなんだな」）：質問として答えずに、その言葉に返してから話題へ */
  /* （分からない文として話をそらすとき・AIだけで質問の種類を決めたとき・ヒロインのことを言ったときだけ。誘い・夏祭り・有名な名前などの決まった返しはそのまま） */
  if(j.kind !== 'ng' && j.kind !== 'repeat' && !j.bye && !j.special && !j.festival && !isAsking(text) &&
    ((HER_REACT && herKind(text)) || (j.kind === 'none' && j.spec === FALLBACK) || (j.kind === 'q' && j.notes.some(x => /^意味で読み取る：質問の種類/.test(x))))){
    return questionStatement(text);
  }
  const notes = j.notes, hints = j.hints;
  if(j.kind === 'ng'){
    const res = applyDelta(-8);
    addLog('質問', 'NG質問', text, notes, -8, res.before, res.after, res.lvB, res.lvA);
    await say(NG_REACT);
    lvNotice(res);
    await say(NG_AFTER);
    return topicOrEnd({noLead:true});
  }
  const qs = j.qs;
  if(j.kind === 'repeat'){
    const res = applyDelta(j.delta);
    addLog('質問', '同じ文の繰り返し', text, notes, j.delta, res.before, res.after, res.lvB, res.lvA);
    await say(j.spec);
    lvNotice(res);
    return topicOrEnd();
  }
  if(j.kind === 'q'){
    const q = qs[qs.length - 1];
    const cold = trackWordOnly(j.word, notes);
    S.session.offTalkCount = 0;
    const cx = L.cx;
    /* この会話の記録：主人公の質問。答えと聞き返しは、この質問の話題として数える */
    L.rootTopic = 'q_' + q.id; L.rootStartN = L.turn || 0;
    { const e = histNow(); if(e){ e.q = q.id; e.subject = QUESTION_SUBJECT[q.id] || q.id; e.root = L.rootTopic; } }
    /* 質問の中身（何が大変・楽しいこと・最近どう・もしも）に合う答え。中身ごとに「もう話したこと」を数える */
    const ans = qs.map(x => answerFor(x, text, L.place)), aspect = ans[ans.length - 1].aspect;
    const said = aspect ? q.id + ':' + aspect : q.id;
    if(aspect) notes.push(`質問の中身「${{hard:'大変なこと', fun:'楽しいこと', now:'最近のこと', if:'もしも', who:'まわりの人', since:'いつから', rain:'雨の日'}[aspect]}」に合わせて答える`);
    /* ルール2・6：この会話でもう話した自分のこと（さっき）／前の会話で話したこと（前に） */
    const saidNow = qs.length === 1 && cx.heroSaid.includes(said);
    const saidBefore = qs.length === 1 && !saidNow && !aspect && S.book.told.includes(q.id) && !['today', 'testResult', 'council'].includes(q.id);
    if(saidNow) notes.push('この会話でもう話したことを聞かれた → 「さっきも言ったけど」と短く答えて、聞き返さない');
    else if(saidBefore) notes.push('前の会話で話したことを聞かれた → 「前にも言ったけど」と短く答える');
    /* 中身に合わせて答えたときは、その中身だけを「話したこと」にする（あとで「どんなところが好き？」と聞かれたら、ふつうに答える） */
    qs.forEach((x, i) => { addTo(cx.playerAsked, QUESTION_SUBJECT[x.id] || x.id); addTo(cx.heroSaid, ans[i].aspect ? x.id + ':' + ans[i].aspect : x.id); });
    cx.lastSubject = QUESTION_SUBJECT[q.id] || q.id;
    const delta = talkGain(j.delta, notes);
    const res = applyDelta(delta);
    addLog('質問', `主人公の質問：${qs.map(x => x.label).join('＋')}`, text, notes, delta, res.before, res.after, res.lvB, res.lvA);
    countTraits({notes, wordOnly:j.word}, j.delta); updateMood(j.delta);
    if(saidNow || saidBefore){
      await say(AGAIN_ANSWER[q.id] || AGAIN_DEFAULT, {when: saidNow ? 'さっき' : '前に'}, hints);
      lvNotice(res);
      if(cold) await say(COLD_HINT);
      if(saidNow) return topicOrEnd();
    } else {
      for(let i = 0; i < qs.length; i++){
        const x = qs[i], last = i === qs.length - 1;
        /* answerAt：その場所だけの答え（喫茶店で「バイトは？」と聞かれたときなど）。中身に合う答えがあればそれ */
        await say(!last && x.short && !ans[i].aspect ? x.short : ans[i].spec, {}, last ? hints : null);
        if(last || !x.short || ans[i].aspect) noteAnswer(x);
      }
      lvNotice(res);
      if(cold) await say(COLD_HINT);
    }
    /* 中身に合わせて答えたとき（「何が大変？」）は、決まった聞き返し（「部活入ってる？」）をしない */
    if(q.noAskback || aspect){ return topicOrEnd(); }
    /* 聞き返したい内容をもう知っているときは、覚えていることを話して一歩踏み込む（返事の回数が残っているとき） */
    const kb = KNOWN_ASKBACK[KNOWN_BY_QUESTION[q.id]];
    /* この会話で主人公がもう答えた題材（ヒロインが聞いたことを聞き返された）：聞き返さずに、主人公の答えを言う（返事の回数が残っていなくても） */
    const qsub = QUESTION_SUBJECT[q.id], hf = qsub ? (L.hist || []).slice(0, -1).reverse().find(e => e.thing && e.subject === qsub) : null;
    if(qsub && (L.cx.answered.includes(qsub) || hf) && !(kb && S.memos[kb.memo] && L.inputsLeft > 0)){
      const fact = L.cx.facts[qsub] || (hf && hf.thing);
      await say(fact ? ALREADY_ANSWERED_FACT : ALREADY_ANSWERED, {memo:fact});
      return topicOrEnd();
    }
    /* 返事の回数が残っていないときは、聞き返さずに別れ際へ */
    if(L.inputsLeft <= 0) return nextSegment();
    if(kb && S.memos[kb.memo]){
      const memoVars = {memo:S.memos[kb.memo]};
      await say(kb.talk, memoVars);
      L.ctx = {id:`known_${kb.memo}`, kind:'askback', type:'chat', label:`${HERO.given}の聞き返し：${kb.label}`,
        rules:[{id:'理由を話す', kw:kb.kw, delta:4, react:kb.react}], react:null, reactName:null,
        vocab:[S.memos[kb.memo]].concat(kb.kw), answerVerbs:null, relatedReact:ASKBACK_ACK, talk:kb.talk, asks:true,
        vars:memoVars, fallbackDelta:0};
      setState('reply');
      return;
    }
    await say(q.askback);
    L.ctx = makeAskCtx(q);
    L.ctx.subject = QUESTION_SUBJECT[q.id];
    setState('reply');
    return;
  }
  const cold = trackWordOnly(j.word, notes);
  const delta = talkGain(j.delta, notes);
  const res = applyDelta(delta);
  if(j.special === 'sorryRepair' && S.book) S.book.lastMood = 'normal';
  addLog('質問', '主人公の質問：分類できず', text, notes, delta, res.before, res.after, res.lvB, res.lvA);
  recordMiss(text, notes, '主人公の質問');
  S.session.offTalkCount = j.offTalk ? (S.session.offTalkCount || 0) + 1 : 0;
  await say(j.spec, j.specVars || {}, hints);
  lvNotice(res);
  if(j.festival === 'invite') festivalInvited();
  if(cold) await say(COLD_HINT);
  if(j.bye){ L.inputsLeft = 0; L.playerBye = true; renderTurns(); return farewell(); }
  if(j.stay && L.inputsLeft > 0){ setState('question'); return; }
  /* 「眠いの？」などのあとは、つなぎのひとことを入れて話題に移る */
  await topicOrEnd(j.offTalk ? undefined : {noLead:true});
}


/* ---------- フリー会話（仕様書 07章・第0.7版） ----------
   会話フェーズのあと、別れ際の前に「もう少し話していく？」と聞き、選んだときだけ始まる（S.freeOn が true のときだけ。ゲーム本編）。
   ・好感度と仲良し度は動かない。話した中身（好きなもの・教えてもらった言葉など）はメモ帳に残る
   ・主人公が話しかけ、ヒロインは質問に答え、主人公の話を受け止める。ヒロインからもときどき話題を振る
   ・終わり方：「じゃあね」・終わるボタン（freeEnd）・回数の上限（FREE_TURNS）。失礼なことを言うと、ヒロインが怒って終わる
   ・デートの誘い（dateInviteOf）は、使う側の onDateInvite(文) に任せる（条件・行き先・約束はゲームの進行が決める。なければ誘いとして扱わない）
   ・セリフはキャラデータの FREE_TALK {offer, choices:[話す, 話さない], start, tired, angry, endLine} */
const FREE_TURNS = 10;
/* 別れ際の雰囲気（会話の手応え） */
function loopMood(L){ const felt = L.total + (L.cut || 0); return L.moodOverride || (felt >= 8 ? 'good' : felt >= 0 ? 'normal' : 'bad'); }
/* フリー会話を聞くか：自分から「じゃあね」と言ったとき・怒らせたとき・3択に不合格のときは聞かない */
function canOfferFree(){
  const L = S.loop;
  return !!S.freeOn && !!FREE_TALK && !L.freeOffered && !L.playerBye && L.bondResult !== '不合格' && loopMood(L) !== 'bad';
}
async function offerFree(){
  const L = S.loop;
  L.freeOffered = true;
  await say(FREE_TALK.offer);
  L.choiceKind = 'free';
  showChoices(FREE_TALK.choices.slice());
  setState('choice');
}
async function startFree(){
  const L = S.loop;
  L.free = {n:0, topicAt:2 + Math.floor(Math.random() * 2)};
  L.inputsLeft = L.freeTurns || FREE_TURNS; L.ctx = null; renderTurns();
  addLog('フリー', 'フリー会話', '', ['会話フェーズのあとのフリー会話。好感度・仲良し度は動かない（話した中身はメモ帳に残す）', `回数の上限 ${L.inputsLeft}回`], 0, S.aff, S.aff, heroLv(), heroLv());
  await say(FREE_TALK.start);
  setState('free');
}
/* 終わるボタン（使う側が呼ぶ）。受け取れたら true */
async function freeEnd(){
  const L = S.loop;
  if(!L || L.state !== 'free' || L.busy) return false;
  L.busy = true; setState('busy');
  try { await endFree('button'); } finally { L.busy = false; }
  return true;
}
async function endFree(kind, why){
  const L = S.loop;
  L.inputsLeft = 0; L.ctx = null; renderTurns();
  if(kind === 'tired') await say(FREE_TALK.tired);
  if(kind === 'angry'){ await say(FREE_TALK.angry); L.moodOverride = 'bad'; L.noFarewellLines = true; }
  if(kind === 'button'){ addPlayer(FREE_TALK.endLine); L.skipLead = true; }
  /* 自分から別れのあいさつをした：ゲームの進行が、主人公の別れのひとことを重ねて言わないように playerBye も立てる */
  if(kind === 'bye'){ L.skipLead = true; L.playerBye = true; }
  const label = {tired:'回数の上限', angry:'失礼なことを言った（ヒロインが怒って終わる。点数は動かない）', button:'終わるボタン', bye:'主人公が別れのあいさつをした'}[kind];
  addLog('フリー', 'フリー会話の終わり', '', [`フリー会話の終わり：${label}`].concat(why ? [why] : []), 0, S.aff, S.aff, heroLv(), heroLv());
  return farewell({final:true});
}
/* フリー会話：デートの誘いか（「デートに行かない？」「土曜、水族館行こうよ」）。「昨日デートに行った」のような話は誘いにしない。
   辞書で決まらなければ、意味で読み取るAI（semDateInvite）で見る。返り値 {why} または null */
const DATE_WORDS = /(デート|土曜|週末|休みの日|今度の休み|出かけ|おでかけ|お出かけ|遊びに|水族館|映画|公園|遊園地|動物園|カラオケ|海に|プール|買い物|ショッピング|カフェ|食べに行|食べにいこ|食いに行|飯行|ご飯行|ごはん行|お茶し)/;
const DATE_INVITE_FORMS = /(行かない|いかない|行こう|いこう|行きませ|行ってみない|しない|しよう|しませ|どう[?？]|空いて|あいて|付き合って|つきあって|一緒に|行くか[?？]|いくか[?？])/;
const DATE_PAST = /(行った|いった|行ってきた|してきた|した[。!！]?$|しました|だった)/;
function dateInviteOf(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').replace(/\s+/g, '');
  /* 「代わりに泣いてやろうか」「持ってあげようか」は申し出・冗談なので誘いにしない */
  if(/(て|で)(やろう|あげよう)/.test(t)) return null;
  /* 「一緒に選ぶの手伝おうか？」も、手伝いの申し出なので誘いにしない */
  if(/手伝(おう|う[よか?？]|わせ)/.test(t)) return null;
  if(DATE_WORDS.test(t) && DATE_INVITE_FORMS.test(t) && !(DATE_PAST.test(t) && !/(行かない|行こう|しない|しよう)/.test(t))) return {why:'デートの誘い（辞書の言葉）'};
  /* 意味で読み取るAI：誘う言い方（「〜ない？」「〜しよう」「一緒に」など）があって、冗談ではないときだけ */
  if(!INVITE_FORMS.test(t) && !/[?？]$/.test(t)) return null;
  const jk = typeof jokeOf === 'function' ? jokeOf(text, false) : null;
  if(jk && jk.joke) return null;
  const s = typeof semDateInvite === 'function' ? semDateInvite(text) : null;
  return s && s.invite ? {why:s.why} : null;
}
/* 主人公の文が質問か：終わりが「？」か、聞く言い方（疑問の言葉、「〜の」「〜か」「〜っけ」で終わる）で質問の種類に当たるもの。
   「紅茶はミルク派だな」のように、質問の種類の言葉があるだけの文は質問にしない */
function freeIsQuestion(text){
  const t = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  if(/[?？]$/.test(t)) return true;
  const core = t.replace(/[。！!…〜~、\s]+$/, '');
  if(!classifyAll(norm(t)).length) return false;
  return /(何|なに|なん|どこ|どう|いつ|誰|だれ|どれ|どんな|なぜ|どうして|どっち|いくつ)/.test(core) || (/(の|か|かな|っけ|って)$/.test(core) && !/(だよ|だな|だぜ|です|ます|けど|だけど)$/.test(core));
}
/* 話題のない返事として判定するときの場面 */
function freeCtx(){
  return {id:'free', kind:'askback', type:'chat', label:`${HERO.given}とのフリー会話`, rules:[], react:null, reactName:null, vocab:[], answerVerbs:null,
    relatedReact:ASKBACK_ACK, talk:'', asks:false, vars:{}, fallbackDelta:0, free:true};
}
/* ヒロインが振った話題は、2回まで（2回目は話題に合うときだけ）その話題への返事として受け止める */
const FREE_CTX_TURNS = 2;
async function handleFree(text){
  text = slangNorm(text);
  const L = S.loop, F = L.free, lv = heroLv(), log = (label, notes) => addLog('フリー', label, text, notes, 0, S.aff, S.aff, lv, lv);
  const memo0 = Object.assign({}, S.memos);
  F.n++;
  noteBanter(text, null);
  /* 別れのあいさつ（「じゃあね」） */
  const sp = specialInput(text, 'reply', lv);
  if(sp && sp.bye){ log('フリー会話：別れのあいさつ', ['主人公が別れのあいさつをした']); await say(sp.line); return endFree('bye'); }
  if(sp && ['sorryRepair', 'sorryPast', 'laugh', 'bluff', 'request', 'proposal', 'offer', 'walkHome', 'thanks', 'kaoSmile', 'kaoSad'].includes(sp.kind)){
    log(`フリー会話：${SPECIAL_LABEL[sp.kind]}`, [sp.why]);
    if(sp.kind === 'sorryRepair' && S.book) S.book.lastMood = 'normal';
    L.ctx = null; F.ctxUsed = 0;
    await say(sp.line);
    return freeNext();
  }
  /* NGワード：ヒロインが怒って終わる */
  const ng = scan(norm(fixHalfKana(text)), [], text).find(h => h.kind === 'ng');
  if(ng) return endFree('angry', `NGワード「${ng.raw}」`);
  /* 夏祭りのこと（「今夜の夏祭り、行くの？」「一緒に回らない？」）：デートの誘いより先に見る */
  const fest0 = festivalTalkOf(text), fest = fest0 === 'invite' || (fest0 === 'ask' && !classifyAll(norm(fixHalfKana(text))).length) ? fest0 : null;
  if(fest){ log(`フリー会話：夏祭りのことを${fest === 'invite' ? '誘った' : '聞いた'}`, [fest === 'invite' ? '仲良し度で言い方が変わる。友達以上なら夏祭りの約束になる（onFestivalInvite）' : '仲良し度で言い方が変わる']); L.ctx = null; F.ctxUsed = 0; await say(FREE_TALK.festival[fest]); if(fest === 'invite') festivalInvited(); return freeNext(); }
  /* ヒロインが振った話題があれば、先にその話題への返事として読む（答えが入っているか。「ラーメンかな。瑞希は？」は質問ではなく答え） */
  const ctxR = L.ctx ? judgeReply(text, L.ctx) : null;
  /* 「誘う」ルールが先に当たったときは、2つ目のルール（「ハンバーガー」→答え）の反応を答えとして使う */
  if(ctxR && ctxR.rule && /誘/.test(ctxR.rule.id) && ctxR.extra){ ctxR.line = ctxR.extra.line; ctxR.vars = Object.assign({}, ctxR.vars, ctxR.extra.vars); ctxR.rule = {id:'答え（2つ目のルール）'}; ctxR.extra = null; }
  /* 短い質問（「秘密ある？」）は、話題のルールの言葉（秘密）に当たっても、ヒロインへの質問として答える */
  const tq = fixHalfKana(String(text || '')).normalize('NFKC').trim();
  const pureQ = /[?？]$/.test(tq) && tq.length <= 15 && classifyAll(norm(tq)).length > 0;
  const answered = !pureQ && !!(ctxR && ctxR.rule && ctxR.line && !ctxR.rule.special && ctxR.delta >= 0 && !/誘/.test(ctxR.rule.id) && !ctxR.reask && !ctxR.offTopic);
  /* デートの誘い：条件・行き先・約束はゲームの進行（onDateInvite）が決める。
     ヒロインが振った話題への答えも入っていたら（「ハンバーガーかな。…一緒に食べに行かない？」）、先にその答えに反応する */
  const inv = typeof onDateInvite === 'function' ? dateInviteOf(text) : null;
  if(inv){
    const notes = [inv.why];
    if(answered){ notes.push(`先に話題「${L.ctx.label}」の答え（${ctxR.rule.id}）に反応する`); await say(ctxR.line, ctxR.vars); }
    L.ctx = null; F.ctxUsed = 0;
    log('フリー会話：デートの誘い', notes);
    const res = await onDateInvite(text);
    if(res && res.note) log('フリー会話：デートの誘いの結果', [res.note]);
    /* 誘ったすぐあとには、ヒロインから新しい話題を振らない */
    F.topicAt = Math.max(F.topicAt, F.n + 2);
    return freeNext();
  }
  /* 質問：答える（聞き返しはしない）。質問したら、ヒロインが振った話題はおしまい */
  /* 自分の話＋分からない質問（「俺はラーメンが好きだな。駅前に新しい店できたの知ってる？」）は、前の自分の話の方を受け止める */
  let stmt = null;
  let fq = freeIsQuestion(text) && !answered ? judgeQuestion(text) : null;
  /* この会話の記録：「さっきの〜の話だけど、おすすめある？」は、その言葉の質問として読む。読めなければ、さっきの話に触れたことに返す */
  const rc = !answered ? recallRef(text) : null;
  if(rc && rc.qtexts && !(fq && fq.kind === 'ng')){
    const rj = await recallJudge(rc);
    if(rj){ fq = rj.j; fq.notes.unshift(`この会話の記録：さっきの「${rc.word}」の話への質問として読む（${rj.qtext}）`); }
  }
  if(rc && !(fq && (fq.kind === 'q' || fq.kind === 'ng'))){ L.ctx = null; F.ctxUsed = 0; await recallReply(rc, text, 'free'); return freeNext(); }
  if(fq && fq.kind !== 'q' && fq.kind !== 'ng' && (fq.spec === FALLBACK || fq.offTalk)) stmt = statementPart(text);
  if(fq && !stmt){
    L.ctx = null; F.ctxUsed = 0;
    const j = fq;
    if(j.kind === 'ng') return endFree('angry', 'NGワードの質問');
    log(j.kind === 'q' ? `フリー会話：主人公の質問（${j.qs.map(x => x.label).join('＋')}）` : 'フリー会話：主人公の質問（分類できず）', j.notes);
    if(j.kind === 'q'){
      const q = j.qs[j.qs.length - 1], cx = L.cx;
      { const e = histNow(); if(e){ e.q = q.id; e.subject = QUESTION_SUBJECT[q.id] || q.id; } }
      const ans = j.qs.map(x => answerFor(x, text, L.place)), aspect = ans[ans.length - 1].aspect, said = aspect ? q.id + ':' + aspect : q.id;
      const saidNow = j.qs.length === 1 && cx.heroSaid.includes(said);
      j.qs.forEach((x, i) => { addTo(cx.playerAsked, QUESTION_SUBJECT[x.id] || x.id); addTo(cx.heroSaid, ans[i].aspect ? x.id + ':' + ans[i].aspect : x.id); });
      cx.lastSubject = QUESTION_SUBJECT[q.id] || q.id;
      if(saidNow) await say(AGAIN_ANSWER[q.id] || AGAIN_DEFAULT, {when:'さっき'});
      else for(let i = 0; i < j.qs.length; i++){ const x = j.qs[i], sh = i < j.qs.length - 1 && x.short && !ans[i].aspect; await say(sh ? x.short : ans[i].spec, {}); if(!sh) noteAnswer(x); }
    } else if(j.spec === FALLBACK || j.offTalk){
      /* 分からない質問：話をそらす決まった言い方（冷たく聞こえる）ではなく、やわらかく受け止める */
      const R = typeof SEM_EXAMPLES !== 'undefined' ? ((SEM_EXAMPLES[CURRENT_CHARACTER] || {}).reacts || {}) : {};
      await say(FREE_TALK.unknownQ || R.ask || j.spec, j.specVars || {});
    } else await say(j.spec, j.specVars || {});
    if(j.bye) return endFree('bye');
    return freeNext();
  }
  /* 自分の話・感想：ヒロインが振った話題があればその返事として、なければ意味がいちばん近い聞き返しの返事として受け止める */
  if(stmt){ text = stmt; if(typeof SEM !== 'undefined' && SEM.on) await SEM.prepare(text); }
  const base = (!stmt && ctxR) || judgeReply(text, freeCtx());
  if(base.grade === 'terrible' || base.delta <= -6) return endFree('angry', `とても失礼な返事（${sign(base.delta)}）`);
  const fits = x => x && !x.reask && !x.forceRetry && !x.unrelated && !x.offTalk && x.line;
  /* 話題に合わない返事（「最近ギター始めたんだ」）は、話題への返事にしない。2回目は、ルールか話題に関係ある返事のときだけ */
  let r = L.ctx && fits(base) && (!F.ctxUsed || base.rule || base.notes.some(x => /関係ある返事/.test(x))) ? base : null;
  const near = !r && typeof semNearestAskback === 'function' ? semNearestAskback(text) : null;
  if(near){
    const q = QUESTIONS.find(x => x.id === near.id);
    if(q){ r = judgeReply(text, makeAskCtx(q)); r.notes.unshift(near.why); }
  }
  let line = fits(r) ? r.line : null, vars = (r && r.vars) || {};
  const notes = (r || base).notes.slice();
  const lead = r && line && r.lead ? r.lead : null;
  if(!line && (base.her || base.joke) && base.line && base.line !== ASKBACK_ACK){ line = base.line; vars = base.vars || {}; }
  /* お礼・気遣い・ほめ言葉など、発言の種類への反応（「ありがとう、助かったよ」） */
  if(!line && base.notes.some(x => /^発言の種類「.+」として受け止める/.test(x)) && base.line && base.line !== ASKBACK_ACK){ line = base.line; vars = base.vars || {}; }
  if(!line){
    /* ヒロインのこと（ほめる・からかう）・冗談には、それに合うひとことで返す */
    const her = HER_REACT ? herKind(text) : null, jk = HER_REACT && !her ? jokeOf(text, false) : null;
    if(her){ line = her === 'tease' ? HER_REACT.tease : HER_REACT.praise; notes.push(`${HERO.given}のことを${her === 'tease' ? 'からかった' : 'ほめた'}：そのことに返す`); }
    else if(jk && jk.joke){
      const R = typeof SEM_EXAMPLES !== 'undefined' ? ((SEM_EXAMPLES[CURRENT_CHARACTER] || {}).reacts || {}) : {};
      line = R.joke || HER_REACT.jokeLead; notes.push(jk.why, '冗談を言った：笑って受け止める（冗談で返す）');
    }
  }
  if(!line){
    const sr = typeof semReact === 'function' ? semReact(text, {pos:[], neg:[], detail:null}) : null;
    if(sr){ line = sr.line; notes.push(`意味で読み取る：受け止めのセリフ（${sr.label}）`); }
    else line = ASKBACK_ACK;
  }
  /* この会話の記録：言った物を書きこみ、前の答えとつながっていれば（同じ物・変わった・同じ種類の別の物）、それに合わせて返す */
  noteHist(r || base, memo0, {subject:(L.ctx && L.ctx.subject) || (near ? QUESTION_SUBJECT[near.id] || null : null)});
  const fr = (r || base).delta >= 0 ? factRecall(text) : null;
  if(fr){ notes.push(`この会話の記録：${fr.note}`); if(fr.kind !== 'combine'){ line = RECALL[fr.kind]; vars = Object.assign({}, vars, fr.vars); } }
  log(L.ctx && r === base ? `フリー会話：${L.ctx.label}への返事` : 'フリー会話：主人公の話', notes.concat(['好感度は動かない']));
  /* ヒロインが振った話題：返事が話題に合っていれば、もう1回だけ続ける */
  if(L.ctx){
    F.ctxUsed = (F.ctxUsed || 0) + 1;
    if(r !== base || F.ctxUsed >= FREE_CTX_TURNS){ L.ctx = null; F.ctxUsed = 0; }
  }
  renderMemos(); save();
  if(lead && !fr) await say(lead, vars);
  await say(line, vars);
  if(fr && fr.kind === 'combine') await say(RECALL.combine, fr.vars);
  return freeNext();
}
/* 夏祭りに誘った：使う側（ゲーム本編）に知らせる（友達以上なら夏祭りの約束になる。game.js の onFestivalInvite） */
function festivalInvited(){ if(typeof onFestivalInvite === 'function') onFestivalInvite(heroLv()); }
/* 次の入力へ：回数が残っていなければ終わる。ときどき（2〜3回に1回）ヒロインから話題を振る */
async function freeNext(){
  const L = S.loop;
  if(L.inputsLeft <= 0) return endFree('tired');
  if(!L.ctx && L.free.n >= L.free.topicAt){ L.free.topicAt = L.free.n + 3; L.free.ctxUsed = 0; await startTopic({free:true}); }
  setState('free');
}

/* 別れ際。opts.final が true なら、フリー会話を聞かずに別れる（フリー会話を聞くのは1回の会話で1回だけ） */
async function farewell(opts){
  const L = S.loop;
  setState('busy');
  if(!(opts && opts.final) && canOfferFree()) return offerFree();
  const g = loopMood(L);
  /* 別れ際の前のひとこと：その場所だけの言い方（FAREWELL_LEADS.places）→ 時間帯の言い方（L.slot）→ 放課後 の順に探す */
  const lead = (FAREWELL_LEADS.places || {})[L.place] || FAREWELL_LEADS[L.slot || (S.session.loopNo % 2 === 1 ? 'lunch' : 'after')] || FAREWELL_LEADS.after;
  if(g !== 'bad' && !L.playerBye && !L.skipLead) await say(lead);
  /* 最後の日（S.lastDay）は、「明日」を言わない別れ際（FAREWELL.lastDay）があればそちら。フリー会話で怒って終わったときは言わない。
     話がうまくいって、言い合いにもなった日（L.banter）は goodBanter があればそちら */
  const FW = (S.lastDay && FAREWELL.lastDay) || FAREWELL;
  if(!L.noFarewellLines) await say((g === 'good' && L.banter && FW.goodBanter) || FW[g]);
  /* 次に会ったときの出会いの会話を選ぶために、別れ際の雰囲気を覚えておく（chooseMeeting の after:'good'・after:'bad'） */
  if(S.book) S.book.lastMood = g;
  const res = {hero:CURRENT_CHARACTER, startAff:L.startAff, aff:S.aff, startLv:L.startLv, lv:heroLv(), mood:g, date:L.date, bond:L.bondResult || null, scene:L.scene, playerBye:!!L.playerBye, banter:!!L.banter};
  showLoopResult(res);
  const memoNotes = consolidate();
  addSys(memoNotes.length ? `${HERO.given}のメモ帳に記録：${memoNotes.join('、')}` : `${HERO.given}のメモ帳：新しく覚えたことはなし`);
  renderMemos(); save();
  const ss = S.session;
  ss.history.push({no:ss.loopNo, scene:L.scene, start:L.startAff, end:S.aff, mood:g, date:L.date});
  setState('done');
  await afterLoop(res);
}
/* 会話の記録（ヒロインごと）を新しく作る。loopNo は会うたびに1つ進める */
function newSession(extra){
  return Object.assign({loopNo:1, startAff:S.aff, startLv:S.lv, startPassed:(S.bondPassed || []).slice(), history:[], usedTopics:[]}, extra || {});
}

/* 1回の会話を始める。opts（どれも省略できる）：
     scene 場面の名前／place 出会いの会話の場所（省略か 'scene' なら場面の名前から決める）／mode 'heroine'・'player'・'random'
     topic 話題の指定（'random'・'gen'・話題のid。関数なら話題を選ぶたびに呼ぶ）
     slot 別れ際のひとこと（'lunch'・'after'・'evening'・'town'・'holiday'。キャラに無ければ 'after'）
     freeOnly 会話フェーズを飛ばしてフリー会話から（3択にもしない）／freeTurns フリー会話の回数の上限（省略なら FREE_TURNS）。どちらもデバッグの自由行動用
   3択の会話モードになるときは、出会いの会話とあいさつを流さず、場面の台本から始める。
   使う側に onBondStart(場面, 場所) があれば先に呼ぶ（場所を移る文を流す。台本の始まりを差しかえるときは、その行の並びを返す） */
async function startLoop(opts){
  opts = opts || {};
  renderMemos();
  const scene = opts.scene != null ? opts.scene : ((QUIRKS.scenes || SCENES)[S.session.loopNo - 1] || '');
  const modeSel = opts.mode || 'random';
  const mode = modeSel === 'random' ? (Math.random() < 0.5 ? 'heroine' : 'player') : modeSel;
  /* 3択の会話モードになるかは、会う前（合流ボーナスを足す前）の好感度で決める。opts.freeOnly（デバッグ：すぐフリー会話）のときは3択にしない */
  const bond = atCap() && !opts.freeOnly ? (BOND_SCENES || {})[heroLv() + 1] || null : null;
  S.loop = { state:'busy', busy:true, inputsLeft:INPUTS_PER_LOOP, total:0, used:new Set(), pUsed:new Set(),
    usedTopics:[], heroBuf:'', heard:'', shownHints:new Set(), prevCtx:null, cx:newContext(), startAff:S.aff, startLv:heroLv(), scene, plan: QUIRKS.plan && QUIRKS.plan[mode] ? QUIRKS.plan[mode].slice() : mode === 'heroine' ? ['topic','question'] : ['question','topic'], date:false, ctx:null, lastState:null, meet:null, bond:null,
    topicPick:opts.topic || 'random', slot:opts.slot || null, place:opts.place || null, freeTurns:opts.freeTurns || null };
  renderTurns();
  setState('busy');
  addSys(bond ? `${HERO.given}に会った（3択の会話モード）` : mode === 'heroine' ? `${HERO.given}に会った（${HERO.given}から話しかける）` : `${HERO.given}に会った（主人公から質問する）`);
  setFace('normal');
  try {
    if(bond){
      const intro = typeof onBondStart === 'function' ? await onBondStart(bond, opts.place) : null;
      await runBond(bond, intro);
      return;
    }
    /* 出会いの会話：場所と仲良し度で選んだ台本を流し、合流ボーナスを足す。あいさつは台本の中で済ませる */
    const meet = S.meetOn ? chooseMeeting(meetPlace(scene, opts.place)) : null;
    if(meet) await playMeeting(meet);
    else {
      /* 美月のメモ帳に覚えた人柄があれば、ときどき挨拶に出す */
      const tk = Object.keys(TRAITS).find(k => traitOn(k) && bookReady('trait_' + k));
      if(tk && Math.random() < 0.5){ S.book.used['trait_' + tk] = S.book.loops; await say(TRAIT_GREET[tk]); }
      else await say(S.book.loops >= 1 && heroLv() <= 1 ? GREET_MET : GREET);
    }
    /* 使う側から渡された、出会いの会話のあとのひとこと（前の出来事のお礼など。行の書き方は出会いの会話と同じ） */
    await playScript(opts.afterMeet || []);
    /* デバッグの自由行動の「すぐフリー会話」：会話フェーズを飛ばして、フリー会話から始める（終わったら別れ際） */
    if(opts.freeOnly && FREE_TALK){ S.loop.freeOffered = true; await startFree(); return; }
    await nextSegment();
  } finally { if(S.loop) S.loop.busy = false; }
}

/* ---------- 出会いの会話 ----------
   ヒロインに会ったときに流れる台本の掛け合い。キャラデータの MEETINGS から、場所と仲良し度（3段階）で選ぶ。
   台本の行：「p|」は主人公、「n|」は地の文、それ以外はヒロイン（"表情|セリフ"）。next があれば、会話フェーズで最初に振る話題にする */
function meetPlace(scene, sel){
  if(sel && sel !== 'scene') return sel;
  const places = [...new Set((MEETINGS || []).map(m => m.place).filter(p => p !== '*'))];
  return places.find(p => (scene || '').includes(p)) || '*';
}
function chooseMeeting(place){
  const list = MEETINGS || [], band = meetBand(heroLv());
  let pool = list.filter(m => m.place === place && m.band === band && !m.after);
  if(!pool.length) pool = list.filter(m => m.place === '*' && m.band === band && !m.after);
  /* 前の会話の別れ際が良かったとき：「前の会話のあと」の台本（after:'good'）があれば、ときどきそちらを選ぶ */
  const soft = (S.book || {}).lastMood === 'good' ? list.filter(m => m.after === 'good' && m.band === band && (m.place === place || m.place === '*')) : [];
  /* 前の会話が気まずく終わっていたとき：「気まずいまま会う」台本（after:'bad'。band がなければどの段階でも）があれば、必ずそちら。
     謝ると仲直りの返し（engine.js の sorryRepair）になる */
  const bad = (S.book || {}).lastMood === 'bad' ? list.filter(m => m.after === 'bad' && (!m.band || m.band === band) && (m.place === place || m.place === '*')) : [];
  if(bad.length) pool = bad;
  else if(soft.length && Math.random() < 0.6) pool = soft;
  if(!pool.length) return null;
  /* 最近見た台本は、しばらく選ばない */
  const seen = S.book.meetSeen || [];
  const fresh = pool.filter(m => !seen.includes(m.id));
  const use = fresh.length ? fresh : pool;
  const m = use[Math.floor(Math.random() * use.length)];
  S.book.meetSeen = [m.id].concat(seen.filter(x => x !== m.id)).slice(0, 12);
  return m;
}
/* 台本の1行を流す。src（省略できる）：使う側に setLineSrc があれば、画面に出す行に付ける（文章を直す・デバッグ） */
const lineSrc = src => { if(src && typeof setLineSrc === 'function') setLineSrc(src); };
/* 台本の並びを1行ずつ流す。途中で行を足したり消したりしても（文章を直す）、続きから正しく流れるように、src.i で次の行を決める */
async function playScript(arr){
  for(let i = 0; arr && i < arr.length; i++){
    const src = {arr, i, raw:arr[i], fmt:'char'};
    await playLine(arr[i], {}, src);
    i = src.i;
  }
}
async function playLine(line, vars, src){
  /* 「@bg 場所」：背景を変える（使う側に onSceneBg があるときだけ。ゲーム本編） */
  if(/^@bg\s/.test(line)){ if(typeof onSceneBg === 'function') onSceneBg(line.replace(/^@bg\s+/, '').trim()); return; }
  /* 「@cg id」「@cg off」：スチルCGを出す・消す（使う側に onSceneCg があるときだけ。ゲーム本編） */
  if(/^@cg\s/.test(line)){ if(typeof onSceneCg === 'function') onSceneCg(line.replace(/^@cg\s+/, '').trim()); return; }
  /* 「@se 名前」：効果音を鳴らす（使う側に onSceneSe があるときだけ。ゲーム本編） */
  if(/^@se\s/.test(line)){ if(typeof onSceneSe === 'function') onSceneSe(line.replace(/^@se\s+/, '').trim()); return; }
  if(/^p\|/.test(line)){ await sleep(250); lineSrc(src); await addPlayer(fill(line.slice(2), vars)); return; }
  if(/^n\|/.test(line)){ await sleep(250); lineSrc(src); await addSys(fill(line.slice(2), vars), 'narr'); return; }
  lineSrc(src);
  await say(line, vars);
}
async function playMeeting(m){
  const L = S.loop;
  L.meet = m;
  await playScript(m.lines);
  /* 台本のセリフは、最初の返事の「直前のセリフ」に含めない（オウム返しの判定などに使うため） */
  L.heroBuf = '';
  const where = m.place === '*' ? 'どこでも' : m.place;
  const notes = [`場所：${where}／段階：${MEET_BAND_JA[m.band]}`, `合流ボーナス +${MEET_BONUS}`];
  if(m.next){ L.forcedTopic = m.next; notes.push(`会話フェーズで最初に振る話題：${(TOPICS.find(t => t.id === m.next) || {label:m.next}).label}`); }
  const res = applyDelta(MEET_BONUS);
  if(res.after - res.before < MEET_BONUS) notes.push('上限に届いているので、好感度はそれ以上増えない');
  addLog('出会い', `出会いの会話（${where}）`, '', notes, res.after - res.before, res.before, res.after, res.lvB, res.lvA);
  lvNotice(res);
}

/* ---------- 3択の会話モード ----------
   好感度が上限に届いたあと、次に会ったときに起きる。キャラデータの BOND_SCENES[上がった先の段階] の場面から、
   用意した問題（4〜5問）の中から3問を選んで出し、2問以上正解で合格（仲良し度+1・好感度+3）。不合格は好感度−3。
   問題は台本の流れになっているので、選ばない問題を抜くだけで、出す順番は台本のまま（選択肢の並びは毎回入れ替える） */
function shuffled(arr){ const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickInOrder(arr, n){
  if(arr.length <= n) return arr.slice();
  const drop = new Set(shuffled(arr.map((x, i) => i)).slice(0, arr.length - n));
  return arr.filter((x, i) => !drop.has(i));
}
async function runBond(scene, intro){
  const L = S.loop, from = heroLv();
  L.bond = {scene, from, to:from + 1, qs:pickInOrder(scene.questions, BOND_QUESTIONS), i:0, ok:0, order:null};
  L.inputsLeft = L.bond.qs.length; renderTurns();
  addSys(`3択の会話モード：${scene.title}（${LV_NAMES[from]} → ${LV_NAMES[from + 1]}）。${L.bond.qs.length}問中${BOND_PASS}問正解で合格`, 'bond');
  await playScript(intro || scene.intro);
  await askBond();
}
async function askBond(){
  const L = S.loop, b = L.bond, q = b.qs[b.i];
  await playScript(q.lines);
  L.heroBuf = '';
  /* 選択肢の並びは毎回入れ替える。デバッグのワープ中（使う側の debugMarkOk）は、正解に印を付ける */
  b.order = shuffled(q.choices.map((c, k) => k));
  const mark = typeof debugMarkOk === 'function' && debugMarkOk();
  showChoices(b.order.map(k => fill(q.choices[k].text, {}) + (mark && q.choices[k].ok ? '　★正解' : '')));
  setState('choice');
}
async function onChoice(idx){
  const L = S.loop;
  /* フリー会話を聞いたときの選択肢（0：もう少し話す、1：今日はここまで） */
  if(L && L.state === 'choice' && !L.busy && L.choiceKind === 'free'){
    L.choiceKind = null; L.busy = true; hideChoices(); setState('busy');
    try {
      addPlayer(FREE_TALK.choices[idx === 0 ? 0 : 1]);
      if(idx === 0) await startFree(); else await farewell({final:true});
    } finally { L.busy = false; }
    return;
  }
  if(!L || L.state !== 'choice' || L.busy || !L.bond) return;
  const b = L.bond, q = b.qs[b.i], c = q.choices[b.order[idx]];
  if(!c) return;
  L.busy = true; hideChoices(); setState('busy');
  try {
    const text = fill(c.text, {});
    addPlayer(text);
    if(c.ok) b.ok++;
    addLog('3択', `3択の会話モード：${b.scene.title}（${b.i + 1}問目）`, text, [c.ok ? '正解' : '外れ', `ここまで${b.i + 1}問中${b.ok}問正解`], 0, S.aff, S.aff, heroLv(), heroLv());
    /* 答えへの反応：1つの文か、台本の並び（地の文・主人公のセリフもまぜて数行） */
    if(Array.isArray(c.react)) await playScript(c.react);
    else { lineSrc({obj:c, key:'react', raw:c.react, fmt:'char', single:true}); await say(c.react, {}); }
    b.i++; L.inputsLeft = b.qs.length - b.i; renderTurns();
    if(b.i < b.qs.length) await askBond();
    else await finishBond();
  } finally { L.busy = false; }
}
async function finishBond(){
  const L = S.loop, b = L.bond, pass = b.ok >= BOND_PASS;
  const notes = [`${b.qs.length}問中${b.ok}問正解（合格は${BOND_PASS}問以上）`];
  let res;
  if(pass){
    /* 合格した瞬間に、スチルCGに切り替える（使う側に onBondCg があるときだけ。合格の台本が終わったら消す）。
       合格の台本に「@cg id」の行があれば、その行で出す */
    if(typeof onBondCg === 'function' && !(b.scene.pass || []).some(l => /^@cg\s/.test(l))) onBondCg(b.to, true);
    await playScript(b.scene.pass);
    if(typeof onBondCg === 'function') onBondCg(b.to, false);
    S.lv = b.to;
    S.bondPassed = [...new Set((S.bondPassed || []).concat(b.to))];
    res = applyDelta(BOND_PASS_BONUS);
    notes.push(`合格：仲良し度 ${LV_NAMES[b.from]} → ${LV_NAMES[b.to]}`, `好感度 +${BOND_PASS_BONUS}（上限が${LV_CAP[b.to]}まで広がる）`);
    addSys(`仲良し度が上がった：${LV_NAMES[b.from]} → ${LV_NAMES[b.to]}`, 'up');
    L.moodOverride = 'good';
    /* 合格の台本の終わりで、もう別れている段階（キャラの QUIRKS.bondLeaves。車に乗って帰る・店を出たあと など）は、
       「もう少し話していく？」を聞かず、別れ際のセリフも言わない */
    if((QUIRKS.bondLeaves || []).includes(b.to)){ L.freeOffered = true; L.skipLead = true; L.noFarewellLines = true; notes.push('合格の台本で別れたので、フリー会話・別れ際のセリフはなし'); }
  } else {
    await playScript(b.scene.fail);
    res = applyDelta(BOND_FAIL_PENALTY);
    notes.push(`不合格：好感度 ${BOND_FAIL_PENALTY}。もう一度上限まで貯めると、また挑戦できる`);
    addSys(`不合格（${b.qs.length}問中${b.ok}問正解）：好感度 ${BOND_FAIL_PENALTY}。もう一度上限まで貯めると、また挑戦できる`, 'down');
    L.moodOverride = 'normal';
  }
  L.bondResult = pass ? '合格' : '不合格';
  addLog('3択', '3択の会話モード：結果', '', notes, res.after - res.before, res.before, res.after, b.from, heroLv());
  L.inputsLeft = 0; renderTurns();
  await farewell();
}

;
/* ===== engine/semantic.js ===== */
/* =========================================================
   意味で読み取る（試作）
   文の意味を数字の並び（ベクトル）にするAIを使って、プレイヤーの文が、どの「見本の文」に近いかを調べる。
   ・AIそのもの（文の配列 → ベクトルの配列）は、使う側が SEM.embed に入れる（async 関数。テスト画面・自動テストが用意する）
   ・見本の文は registerExamples(キャラ, データ) で登録する（characters/*-examples.js）。データの形：
       {'topic:話題のid': {rules:{'ルールのid':[見本, …], …}, related:[話題には関係あるが、どのルールにも当てはまらない答えの見本, …]},
        'askback:質問のid': {…同じ形…}, others:[どの話題にも関係ない文の見本, …],
        reacts:{plain, detail, ask, joke, story, her, down}（「関係ある返事」として受け止めたときのセリフ。段階ごと {1:[…], 3:[…]}）}
   ・「関係ある返事」として受け止めたときは、答えの種類（ヒロインのこと・困っている話・ヒロインへの質問・冗談・思い出話・名前が出てきた答え）で
     受け止めのセリフを選ぶ（semReact）。冗談と思い出話は、SEM_TYPES の見本との近さで見分ける（AIは冗談を見分けにくいので、基準はきびしめ）
   ・判定の前に SEM.prepare(文) でプレイヤーの文のベクトルを作っておく（返事の判定 judgeReply は待てないため）
   ・判定（semMatch）は、今の辞書で答えが決まらなかったときに使う。SEM.on が false なら、何もしない（今までどおり）
   ・辞書のルールに当たったときも、意味を見直す（semDecideReview）：別のルールの見本の方がはっきり近い（th.revRule 以上・差 th.revGap 以上）
     ときはそのルールに、否定の向きが合わず（点数がプラスのルールに、否定の言い方の文が当たった）、そのルールの見本にもあまり似ていない
     （th.revPolarity 未満）ときは「関係ある返事」にする（「中学までやってたけど、今はやってない」は、もとのルールに似ているので見直さない）
   ・決め方
       話題に関係あるか：その場面の見本が、全部の場面の中で th.rank 番目以内に近く、
                       関係ない文の見本（others）より th.relMargin 以上近い（AIの近さは狭い範囲に集まるので、順位で比べる）
       どのルールか：いちばん近いルールの見本が th.rule 以上近く、2番目のルールより th.gap 以上近く、「関係ある」の見本より近い
   ・プレイヤーの質問（質問の番）も、辞書（QUESTIONS の match）で種類が決まらなかったときは、質問の見本（characters/questions-examples.js。
     registerQuestionExamples で登録）との近さで種類を決める（semQuestion）。答えられない質問の見本（none）に近いときは決めない
   ・ヒロインの名前（瑞希・四宮 など）は、比べる前に「君」に置きかえる（名前が入るだけで、名前の入った見本に引っぱられないように）
   ・否定の言い方（〜ない）の文は、同じく否定の言い方の見本とだけ比べてルールを選ぶ（「観てない」を「観た」にしない。
     「こだわりはない」は「こだわらない」の見本に当たる）
   ========================================================= */
const SEM_EXAMPLES = {};
function registerExamples(id, data){ SEM_EXAMPLES[id] = data; }
let SEM_QUESTION_EXAMPLES = null;
function registerQuestionExamples(data){ SEM_QUESTION_EXAMPLES = data; }
const SEM = {
  on:false,           /* 意味で読み取るか（テスト画面のスイッチ） */
  embed:null,         /* async (文の配列) => ベクトルの配列（長さ1にそろえたもの） */
  model:'',           /* 使っているAIの名前（記録用） */
  index:{},           /* キャラ → {vecs:[v], ctx:{場面の鍵 → {rules:{id:[{i, neg}]}, related:[i], own:[i], group}}, groups:{group:[i]}, others:[i], q}（i は vecs の番号） */
  vcache:new Map(),   /* 文 → ベクトル（3人で同じ見本の文を、1回だけベクトルにする。前もって作ったベクトルもここに入れる） */
  cur:null,           /* 判定の前に用意した、プレイヤーの文のベクトル {text, vec, neg, sims:{キャラ → 見本の文との近さ}, gmax:{キャラ → {group → 近さ}}} */
  /* 近さの基準：Ruri v3 30m に合わせて決めた値（AIを変えたら決め直す）。話題は tests/semantic-check.js、質問（q〜）は tests/semantic-question-check.js で決めた */
  th:{rule:0.87, gap:0.01, relMargin:-0.01, rank:4, relAbs:0.88, relTop:0.01, revRule:0.86, revGap:0.03, revPolarity:0, revRel:0.86, revRelGap:0.02, date:0.88, dateMargin:0.02, near:0.9, nearMargin:0.03, joke:0.035, jokeRule:0.05, story:0.02, q:0.85, qMargin:0.02, qGap:0, qRev:0.88, qRevGap:0.02},
  types:null,         /* 答えの種類の見本のベクトル {joke:[v], story:[v], plain:[v]} */
  dates:null,         /* デートの誘いの見本のベクトル {invite:[v], not:[v]}（フリー会話） */
  force:null,         /* 自動テスト用：'rule'・'related'（辞書に当たったときは 'drop' も）なら、基準に関係なくそう決める */
  qForce:false,       /* 自動テスト用：true なら、質問はいちばん近い種類に必ず決める */
  ready(id){ return this.on && !!this.embed && !!this.index[id || CURRENT_CHARACTER]; },
  /* 文の配列をベクトルにする（vcache にあるものは使い回す） */
  async vectors(texts){
    const need = [...new Set(texts.filter(t => !this.vcache.has(t)))];
    if(need.length){ const vs = await this.embed(need); need.forEach((t, i) => this.vcache.set(t, vs[i])); }
    return texts.map(t => this.vcache.get(t));
  },
  /* 質問の見本：共通の種類と、そのヒロインだけの種類のうち、そのヒロインの QUESTIONS にある種類だけを使う */
  async buildQuestions(id){
    const Q = SEM_QUESTION_EXAMPLES;
    if(!Q || !this.embed || typeof characterData !== 'function') return null;
    const have = new Set((characterData(id).QUESTIONS || []).map(q => q.id));
    const src = Object.assign({}, Q.common || {}, Q[id] || {});
    const texts = [], at = [];
    Object.entries(src).forEach(([qid, list]) => { if(have.has(qid)) list.forEach(t => { texts.push(this.normalize(t)); at.push(qid); }); });
    (Q.none || []).forEach(t => { texts.push(this.normalize(t)); at.push(null); });
    const vecs = await this.vectors(texts), ids = {}, none = [];
    vecs.forEach((v, i) => { if(at[i]) (ids[at[i]] = ids[at[i]] || []).push(v); else none.push(v); });
    return {ids, none};
  },
  /* 比べる前の文：ヒロインの名前を「君」に置きかえる */
  normalize(t){ return String(t || '').normalize('NFKC').trim().replace(/(花芽|瑞希|四宮|美也子|橘|麗華)(さん|ちゃん|先輩)?/g, '君'); },
  /* キャラの見本の文（3人共通の見本も合わせる）を、まとめてベクトルにしておく */
  async build(id){
    if(!this.embed || typeof characterData !== 'function') return false;
    const own = SEM_EXAMPLES[id] || {}, com = SEM_EXAMPLES.common || {};
    const texts = [], at = new Map(), pos = t => { const n = this.normalize(t); if(!at.has(n)){ at.set(n, texts.length); texts.push(n); } return at.get(n); };
    const ix = {}, groups = {};
    semContexts(id).forEach(c => {
      const e = {rules:{}, related:[], own:[], group:c.group};
      const negOf = t => semNeg(this.normalize(t));
      c.srcs.forEach(({s}) => {
        Object.entries(s.rules || {}).forEach(([rid, list]) => {
          /* 「*と同じ」のように * で始まる id は、その終わり方のルール（瑞希と同じ・美也子と同じ…）に当てる。
             「雨宿り|待つ」のように | で区切った id は、この場面にある最初のルールに当てる（キャラによってルールの名前が違うとき）。
             この場面にないルールの見本は「関係ある」の見本にする */
          const one = x => x.startsWith('*') ? c.rules.find(y => y.id.endsWith(x.slice(1))) : c.rules.find(y => y.id === x);
          const r = rid.split('|').map(one).find(Boolean);
          list.forEach(t => {
            const i = pos(t);
            if(r) (e.rules[r.id] = e.rules[r.id] || []).push({i, neg:negOf(t)});
            else e.related.push(i);
            e.own.push(i);
          });
        });
        (s.related || []).forEach(t => { const i = pos(t); e.related.push(i); e.own.push(i); });
      });
      if(!e.own.length) return;
      ix[c.key] = e;
      if(!groups[c.group]) groups[c.group] = e.own;
    });
    const others = [].concat(com.others || [], own.others || []).map(pos);
    const vecs = await this.vectors(texts);
    this.index[id] = {vecs, ctx:ix, groups, others, q:await this.buildQuestions(id)};
    const group = async src => {
      const ks = Object.keys(src), tt = [], tw = [];
      ks.forEach(k => src[k].forEach(t => { tt.push(this.normalize(t)); tw.push(k); }));
      const tv = await this.vectors(tt), out = {};
      ks.forEach(k => { out[k] = []; });
      tv.forEach((v, i) => out[tw[i]].push(v));
      return out;
    };
    if(!this.types) this.types = await group(SEM_TYPES);
    if(!this.dates) this.dates = await group(SEM_DATES);
    return true;
  },
  /* 判定の前に、プレイヤーの文のベクトルを作る */
  async prepare(text){
    this.cur = null;
    if(!this.ready()) return;
    const t = String(text || '').trim();
    if(!t) return;
    const n = this.normalize(t);
    const [vec] = await this.embed([n]);
    this.cur = {text:t, vec, neg:semNeg(n), sims:{}, gmax:{}};
  }
};
/* キャラの会話の場面と、見本の出どころ。返り値 [{key:'topic:話題のid' か 'askback:質問のid', rules, srcs:[{name, s:見本のデータ}], group}]
   見本は、キャラの見本（characters/mizuki-examples.js など）と3人共通の見本（characters/common-examples.js）の両方から、同じ鍵のものを使う。
   ・組み合わせ話題（c_fav_movie など）は 'combo:題材'（movie など）と 'combo:型'（fav・share など）の見本も使う
   ・①②③の話題（g_help_umbrella_trouble など）は 'gen:①'（help など）と 'gensub:②'（umbrella など）の見本を使う
   group：見本の出どころの組み合わせ（同じ見本の場面は、順位を数えるときに1つとして数える） */
function semContexts(id){
  /* 鍵を | で並べた見本（'topic:f_busy_good|topic:f_shift_good' など）は、並べたどの話題にも使う */
  const spread = d => { const m = {}; Object.entries(d || {}).forEach(([k, v]) => { if(k.includes(':')) k.split('|').forEach(x => { (m[x] = m[x] || []).push(v); }); }); return m; };
  const cd = characterData(id), own = spread(SEM_EXAMPLES[id]), com = spread(id === 'common' ? {} : SEM_EXAMPLES.common);
  const out = [];
  const add = (key, rules, extra) => {
    const srcs = [];
    [key].concat(extra || []).forEach(name => [].concat(com[name] || [], own[name] || []).forEach(s => srcs.push({name, s})));
    if(srcs.length) out.push({key, rules:rules || [], srcs, group:[...new Set(srcs.map(x => x.name))].join('+')});
  };
  (cd.TOPICS || []).forEach(t => add('topic:' + t.id, t.rules, t.combo ? ['combo:' + t.combo.sub, 'combo:' + t.combo.tpl] : null));
  Object.entries(cd.GEN_SUBJECTS || {}).forEach(([sub, sb]) => (sb.needs || []).forEach(need => Object.keys(cd.GEN_MOODS || {}).forEach(mood => {
    const nd = (cd.GEN_NEEDS || {})[need];
    if(nd) add(`topic:g_${need}_${sub}_${mood}`, nd.rules.concat(sb.rule ? [sb.rule] : []), ['gen:' + need, 'gensub:' + sub]);
  })));
  (cd.QUESTIONS || []).forEach(q => { if(q.rules && q.rules.length) add('askback:' + q.id, q.rules); });
  return out;
}
function semCos(a, b){ let s = 0; for(let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; }
function semMax(v, list){ let m = -1; for(const x of list){ const s = semCos(v, x); if(s > m) m = s; } return m; }
/* プレイヤーの文と、このキャラの見本の文すべての近さ（1回だけ計算して使い回す） */
function semSims(id){
  const c = SEM.cur, all = SEM.index[id];
  if(!c.sims[id]){ const s = new Float32Array(all.vecs.length); all.vecs.forEach((v, i) => { s[i] = semCos(c.vec, v); }); c.sims[id] = s; }
  return c.sims[id];
}
function semMaxAt(sims, list){ let m = -1; for(const i of list){ if(sims[i] > m) m = sims[i]; } return m; }
/* 否定の言い方か（「観てない」「好きじゃない」「行かない」） */
const SEM_NEG_RE = /(ない|なかった|なくて|ません|ず[、。]|ずに|ねー|ねえ|しねー)/;
/* 誘い・問いかけの「〜しないか」「〜しない？」「〜ないの？」は否定の言い方として数えない（「一緒に回らないか」は誘い） */
function semNeg(t){ return SEM_NEG_RE.test(String(t || '').replace(/(ない|ません)(か|の)?[?？]+$|(ない|ません)か$/, '')); }
/* プレイヤーの文と、この話題の見本の近さ。返り値：
   {best:{rid, s}・second:{rid, s}（近いルールの1番目・2番目）, relEx:「関係ある」の見本との近さ, rel:この場面の見本全体との近さ,
    rank:この場面が全部の場面の中で何番目に近いか（1が一番。同じ見本の場面は1つとして数える）, top:ほかの場面でいちばん近い場面の近さ,
    neg:関係ない文の見本との近さ}
   SEM.prepare で同じ文を用意していないとき、AIが使えないとき、この話題の見本がないときは null */
function semScores(text, ctx){
  if(!SEM.ready() || !SEM.cur || !ctx) return null;
  if(SEM.cur.text !== String(text || '').trim()) return null;
  const id = CURRENT_CHARACTER, all = SEM.index[id], key = `${ctx.kind}:${ctx.id}`, ix = all.ctx[key];
  if(!ix) return null;
  const sims = semSims(id), mx = list => semMaxAt(sims, list);
  const ranked = [], any = {};
  for(const [rid, list] of Object.entries(ix.rules)){
    if(!(ctx.rules || []).some(x => x.id === rid)) continue;
    any[rid] = mx(list.map(x => x.i));
    /* 否定の言い方かどうかが同じ見本とだけ比べる */
    const same = list.filter(x => x.neg === SEM.cur.neg).map(x => x.i);
    if(!same.length) continue;
    ranked.push({rid, s:mx(same)});
  }
  ranked.sort((a, b) => b.s - a.s);
  const rel = mx(ix.own);
  if(!SEM.cur.gmax[id]){ const g = {}; Object.entries(all.groups).forEach(([k, list]) => { g[k] = mx(list); }); SEM.cur.gmax[id] = g; }
  const gm = SEM.cur.gmax[id];
  const rank = 1 + Object.keys(gm).filter(k => k !== ix.group && gm[k] > rel).length;
  const top = Math.max(-1, ...Object.keys(gm).filter(k => k !== ix.group).map(k => gm[k]));
  return {best:ranked[0] || null, second:ranked[1] || null, ranked, any, exRules:Object.keys(ix.rules), relEx:mx(ix.related), rel, rank, top, neg:mx(all.others)};
}
/* 話題に関係あるか：この場面が th.rank 番目以内に近い、またはこの場面の見本に th.relAbs 以上近い、またはほかの場面でいちばん近い場面との差が
   th.relTop 以内（場面が多いと、似た場面に順位で負けやすいため）。そのうえで、関係ない文の見本より th.relMargin 以上近い */
function semRelated(sc, th){
  return (sc.rank <= th.rank || sc.rel >= th.relAbs || sc.rel >= sc.top - th.relTop) && sc.rel - sc.neg >= th.relMargin;
}
/* 近さから決める：ルールに当てるか（rule）、話題に関係ある返事か（related） */
function semDecide(sc, th){
  const b = sc.best, gap = b ? b.s - (sc.second ? sc.second.s : -1) : 0;
  const related = semRelated(sc, th);
  const ruleOk = related && !!b && b.s >= th.rule && gap >= th.gap && b.s >= sc.relEx;
  return {rule: ruleOk ? b.rid : null, related};
}
/* 辞書のルール（kwRid）に当たったときの見直し：{keep:true}＝辞書のまま／{keep:false, rule, related}＝使いかえる
   kwIds：辞書で当たったルールすべて。いちばん近いルールも辞書で当たっているときは、辞書の順番（先に書いたルール）のままにする
   「関係ある」の見本の方が、辞書のルールの見本よりはっきり近い（th.revRel 以上・差 th.revRelGap 以上）ときは、ルールを使わずに「関係ある返事」にする
   （「ラテアートって、どうやって描いてるんだ？」が「描いて」で「見たい」のルールに当たるようなとき） */
function semDecideReview(sc, kwRid, kwPositive, th, kwIds){
  if(!sc.exRules.includes(kwRid)) return {keep:true};
  const kw = sc.ranked.find(x => x.rid === kwRid), b = sc.best;
  const related = semRelated(sc, th);
  if(b && b.rid !== kwRid && (kwIds || []).includes(b.rid)) return {keep:true};
  if(b && b.rid !== kwRid && b.s >= th.revRule && b.s - (kw ? kw.s : -1) >= th.revGap) return {keep:false, rule:b.rid, related:true};
  if(sc.relEx >= th.revRel && sc.relEx - (sc.any[kwRid] ?? -1) >= th.revRelGap && sc.relEx >= (b ? b.s : -1)) return {keep:false, rule:null, related:true};
  if(!kw && kwPositive && (sc.any[kwRid] ?? 1) < th.revPolarity) return {keep:false, rule:null, related};
  return {keep:true};
}
/* プレイヤーの文が、この話題のどのルールの見本に近いか。返り値：
   {rule:ルールのid または null, related:話題に関係あるか, why:記録用の説明}
   kwRule（辞書で当たったルール）があるときは見直し：{review:true, keep, rule, related, why}
   SEM.force（自動テスト用）が 'rule'・'related' のときは、基準に関係なくそう決める */
function semMatch(text, ctx, kwRule, kwIds){
  const sc = semScores(text, ctx);
  if(!sc) return null;
  const f = x => x.toFixed(3);
  if(kwRule){
    const r = SEM.force === 'rule' ? (sc.best && sc.best.rid !== kwRule.id && !(kwIds || []).includes(sc.best.rid) ? {keep:false, rule:sc.best.rid, related:true} : {keep:true})
      : SEM.force === 'related' ? {keep:false, rule:null, related:true}
      : SEM.force === 'drop' ? {keep:false, rule:null, related:false}
      : semDecideReview(sc, kwRule.id, pick(kwRule.delta, heroLv()) > 0, SEM.th, kwIds);
    if(r.keep) return {review:true, keep:true, rule:null, related:false, why:null};
    const kw = sc.ranked.find(x => x.rid === kwRule.id);
    return {review:true, keep:false, rule:r.rule || null, related:!!r.related,
      why:`意味で見直す：辞書のルール「${kwRule.id}」${kw ? f(kw.s) : '（否定の向きが合わない）'}${sc.best ? `／いちばん近いルール「${sc.best.rid}」${f(sc.best.s)}` : ''}／この場面 ${f(sc.rel)}（${sc.rank}番目）`};
  }
  const d = SEM.force === 'rule' ? {rule:sc.best ? sc.best.rid : null, related:true} : SEM.force === 'related' ? {rule:null, related:true} : semDecide(sc, SEM.th);
  return {rule:d.rule, related:d.related,
    why:`意味の近さ：${sc.best ? `ルール「${sc.best.rid}」${f(sc.best.s)}${sc.second ? `（2番目「${sc.second.rid}」${f(sc.second.s)}）` : ''}／` : ''}この場面 ${f(sc.rel)}（${sc.rank}番目）／関係ない文 ${f(sc.neg)}`};
}
/* 答えの種類の見本（どのヒロインでも同じ。プレイヤーの文の見本なので、主人公の口調で書く） */
const SEM_TYPES = {
  joke:['俺の本気はまだ封印されてるからな', '前世が忍者だったからな', '趣味は呼吸することだ', '空気をおかずにご飯三杯いける', '宇宙人と交信してる',
    '伝説の帰宅部員と呼ばれてる', '地球が回ってるから仕方ない', '俺は風になる', 'カップ麺の三分も待てない男だ', '実は王子様なんだ',
    '布団と結婚した', '光の速さで帰ってる', '秘密の特訓をしてるとだけ言っておこう', '毎日がエイプリルフールだ',
    '俺が本気出したら地球が割れる', 'カレーは飲み物だからな', '冷蔵庫と結婚しようか迷ってる', '特技は三秒で寝ることだ', '昨日ドラゴンを倒してきた',
    '俺に勝てるのは布団だけだ', '毎朝ハトと会議してる', 'サボりのプロとして名が知れてる', '影分身できたら全部解決なんだけどな', '俺のライバルは目覚まし時計だ',
    '代わりに俺が全部食べてやろうか', '主食はポテチだ', '前世は多分カブトムシだった', 'もう少しで空を飛べる気がする', '家の猫のほうが俺より賢い',
    '朝起きたら異世界にいないかなって毎日思ってる', 'ダイエットは明日からって毎日言ってる', '雨が降ったら俺のせいにしていいぞ', '財布の中身は小銭と夢だけだ', '俺の青春は布団の中にある',
    '俺が代わりに怒られといてやるよ', '代わりに俺がテスト受けてやろうか', '宿題なら俺の代わりに猫がやってる'],
  story:['昔、それで大失敗したことがある', 'この前、それで先生に怒られた', '小さい頃によく家族で行ってた', '去年の夏にやってみたら意外と楽しかった',
    '中学のとき、友達と毎日それをしてた', '一回だけやったことがあるんだけど、ひどい目にあった', '前にばあちゃんに教えてもらった', 'この間、駅でばったり知り合いに会ってさ'],
  plain:['普通に家にいることが多いかな', 'それなりに好きだよ', '最近はそういう感じ', 'まあ、いろいろあるけど', 'たまにやるくらい', '人並みには', '気分によるかな', 'それはそれでいいと思う',
    '毎朝ジョギングしてる', 'ラーメンが好きだよ', '家でゲームしてることが多い', '母さんの料理が一番うまい', '話を聞いてあげるのがいいと思う', 'カフェで本を読むのが好き',
    '最近新しいことを始めた', '昨日は早めに寝た', '部活には入ってない', '音楽は作業中によく聴く', 'ペットボトルのお茶をよく飲む', '休みの日は友達と出かける',
    '体育以外はあんまり運動しない', '甘いものはそれなりに食べる', '映画はたまに観る', 'バイトは週に三回くらい',
    /* 冗談の見本と同じ話題の、ふつうの言い方（話題ではなく、言い方の違いで冗談を見分けるため） */
    '本気でやればもう少しできると思う', '昔から身のこなしは軽いほうだな', '趣味は特にないかな', 'ご飯は三杯くらい食べられる', '宇宙の動画を見るのが好き',
    '帰宅部で、毎日まっすぐ帰ってる', '帰宅部だよ', 'そういう日もあるから仕方ない', '自転車で走るのが好きだ', 'カップ麺はよく食べる', '実は兄が一人いるんだ',
    '布団でゴロゴロするのが好き', '授業が終わったらすぐ帰ってる', '毎日少しずつ練習してる', '毎日けっこう楽しくやってる', '本気出したらけっこう速く走れる',
    'カレーが好きだからよく食べる', '学食でカレーを食べた', '冷蔵庫のプリンが楽しみなんだ', 'どこでもすぐ寝られるタイプだ', '昨日ゲームでボスを倒した', '朝は布団から出るのがつらい',
    '毎朝公園を通って学校に来てる', 'たまに授業中に寝ちゃう', 'やることが多くて手が足りない', '目覚ましを三つかけてる', '残すなら俺が食べようか', 'ポテチをよく食べる',
    '小さい頃は虫取りが好きだった', '最近ジャンプ力がついてきた', '家で猫を飼ってる', '異世界もののアニメが好き', 'ダイエットしようか迷ってる', '雨の日はあんまり外に出ない',
    '今月はお金がピンチなんだ', '休みの日は家でゆっくりしてる', '先生には俺から言っておくよ', 'テスト勉強、手伝おうか', '宿題はいつも夜にやってる', '何でも食べるよ',
    '今度一緒に食べに行こうよ', '分からないところがあったら教えようか']
};
/* フリー会話：デートの誘いの見本（invite）と、誘いではない文の見本（not）。プレイヤーの文なので主人公の口調で書く */
const SEM_DATES = {
  invite:['今度二人でどこか行かない？', '土曜日、空いてたら遊ぼうよ', 'デートしようよ', '週末、一緒に出かけないか', '今度の休み、付き合ってくれないか', '二人で出かけたいな',
    'どこか遊びに行こうぜ', '君と出かけたいんだけど、どうかな', '休みの日に会えないかな', '土曜、ちょっと時間もらえる？', '一緒に行きたいところがあるんだ', '今度、二人で出かけてみない？'],
  not:['昨日デートに行った', '週末は家で寝てた', '土曜はバイトがある', 'デートって何するんだろうな', '映画観た？', '休みの日は何してる？', '友達と遊びに行った',
    '今度テストあるよな', '土曜日は雨らしいぞ', '週末、拓海と出かけてきた', '一緒に勉強しないか', 'この前の休み、何してた？']
};
/* フリー会話：プレイヤーの文がデートの誘いか。誘いの見本に th.date 以上近く、誘いではない文・関係ない文の見本より th.dateMargin 以上近いとき。
   返り値 {invite, why} または null（AIが使えないとき） */
function semDateInvite(text){
  if(!SEM.ready() || !SEM.cur || !SEM.dates || SEM.cur.text !== String(text || '').trim()) return null;
  const v = SEM.cur.vec, s = semMax(v, SEM.dates.invite), all = SEM.index[CURRENT_CHARACTER];
  const n = Math.max(semMax(v, SEM.dates.not), semMaxAt(semSims(CURRENT_CHARACTER), all.others));
  const f = x => x.toFixed(3);
  return {invite:s >= SEM.th.date && s - n >= SEM.th.dateMargin, why:`意味の近さ（デートの誘い）：誘いの見本 ${f(s)}／誘いではない文 ${f(n)}`};
}
/* フリー会話：プレイヤーの話（質問ではない文）が、どのヒロインの聞き返しの答えにいちばん近いか（「最近ギター始めたんだ」は趣味の答え）。
   いちばん近い聞き返しの見本に th.near 以上近く、関係ない文の見本より th.nearMargin 以上近いとき {id:質問のid, why}。なければ null */
function semNearestAskback(text){
  if(!SEM.ready() || !SEM.cur || SEM.cur.text !== String(text || '').trim()) return null;
  const id = CURRENT_CHARACTER, all = SEM.index[id], sims = semSims(id);
  let best = null;
  for(const [key, ix] of Object.entries(all.ctx)){
    if(!key.startsWith('askback:')) continue;
    const s = semMaxAt(sims, ix.own);
    if(!best || s > best.s) best = {key, s};
  }
  const neg = semMaxAt(sims, all.others);
  if(!best || best.s < SEM.th.near || best.s - neg < SEM.th.nearMargin) return null;
  return {id:best.key.slice('askback:'.length), why:`意味の近さ（フリー会話）：聞き返し「${best.key.slice(8)}」の答えに近い ${best.s.toFixed(3)}／関係ない文 ${neg.toFixed(3)}`};
}
/* 冗談か：大げさな言い方（JOKE_WORDS）があるか、冗談の見本との近さから、ふつうの見本・思い出話の見本との近さを引いた差が th.joke 以上
   （辞書のルールに当たったとき＝strict は th.jokeRule 以上）。ふつうの見本には、冗談の見本と同じ話題のふつうの言い方を入れてある（話題ではなく言い方で見分ける）。
   返り値 {joke, why} または null（AIが使えないとき） */
function semJoke(text, strict){
  if(!SEM.ready() || !SEM.cur || !SEM.types || SEM.cur.text !== String(text || '').trim()) return null;
  const s = k => semMax(SEM.cur.vec, SEM.types[k]), m = s('joke') - Math.max(s('story'), s('plain'));
  const word = typeof JOKE_WORDS !== 'undefined' && JOKE_WORDS.test(String(text || '').normalize('NFKC'));
  return {joke:word || m >= (strict ? SEM.th.jokeRule : SEM.th.joke), why:`意味の近さ（冗談）：冗談の見本との差 ${m.toFixed(3)}${word ? '（大げさな言い方あり）' : ''}`};
}
/* 「関係ある返事」として受け止めたときのセリフを選ぶ。info：{pos, neg（汎用の良い・悪い言葉）, detail（答えから取り出した名前）}
   返り値 {line, label} または null（このキャラの受け止めのセリフがないとき） */
function semReact(text, info){
  const R = (SEM_EXAMPLES[CURRENT_CHARACTER] || {}).reacts;
  if(!R || !SEM.cur) return null;
  const t = String(text || '').normalize('NFKC');
  let type = null;
  if(typeof NAME_RE !== 'undefined' && NAME_RE.own && NAME_RE.own.test(t)) type = 'her';
  else if((info.neg || []).length > (info.pos || []).length) type = 'down';
  else if(/[?？]$/.test(t.trim()) && R.ask) type = 'ask';
  else if(SEM.types){
    const s = k => semMax(SEM.cur.vec, SEM.types[k]), j = s('joke'), st = s('story'), pl = s('plain'), jk = semJoke(text, false);
    if(jk && jk.joke) type = 'joke';
    else if(st - Math.max(j, pl) >= SEM.th.story) type = 'story';
  }
  /* 名前を拾うのは、拾った言葉が名前らしいとき（ひらがなが混じらない）だけ */
  if(!type) type = info.detail && R.detail && !/[ぁ-ゖ]/.test(info.detail) ? 'detail' : 'plain';
  if(!R[type]) return null;
  return {line:R[type], label:{her:'ヒロインのこと', down:'困っている話', ask:'ヒロインへの質問', joke:'冗談', story:'思い出話', detail:'名前を拾う', plain:'ふつうの受け止め'}[type]};
}
/* プレイヤーの質問と、質問の見本の近さ。返り値 {ranked:[{id, s}]（近い順）, none:答えられない質問・関係ない文の見本との近さ} または null */
function semQScores(text){
  if(!SEM.ready() || !SEM.cur || SEM.cur.text !== String(text || '').trim()) return null;
  const all = SEM.index[CURRENT_CHARACTER], qi = all.q;
  if(!qi) return null;
  const v = SEM.cur.vec;
  const ranked = Object.entries(qi.ids).map(([id, vecs]) => ({id, s:semMax(v, vecs)})).sort((a, b) => b.s - a.s);
  return {ranked, none:Math.max(semMax(v, qi.none), semMaxAt(semSims(CURRENT_CHARACTER), all.others))};
}
/* 質問の種類を決める：いちばん近い種類が th.q 以上、答えられない質問より th.qMargin 以上、2番目より th.qGap 以上近い */
function semQDecide(sc, th){
  const b = sc.ranked[0], g = b ? b.s - (sc.ranked[1] ? sc.ranked[1].s : -1) : 0;
  return b && b.s >= th.q && b.s - sc.none >= th.qMargin && g >= th.qGap ? b.id : null;
}
/* 辞書で決まった質問の種類（kwId）の見直し：別の種類の見本の方がはっきり近い（th.qRev 以上・差 th.qRevGap 以上）ときは、その種類にする。
   返り値 {id, why}（使いかえるとき）または null */
function semQuestionReview(text, kwId){
  const sc = semQScores(text);
  if(!sc || !sc.ranked.length) return null;
  const kw = sc.ranked.find(x => x.id === kwId), b = sc.ranked[0];
  if(!kw || b.id === kwId) return null;
  if(!SEM.qForce && !(b.s >= SEM.th.qRev && b.s - kw.s >= SEM.th.qRevGap)) return null;
  const f = x => x.toFixed(3);
  return {id:b.id, why:`意味で見直す（質問）：辞書の種類「${kwId}」${f(kw.s)}／いちばん近い種類「${b.id}」${f(b.s)}`};
}
/* 辞書で種類が決まらなかった質問の種類（QUESTIONS の id）。返り値 {id（決まらなければ null）, why} または null */
function semQuestion(text){
  const sc = semQScores(text);
  if(!sc || !sc.ranked.length) return null;
  const id = SEM.qForce ? sc.ranked[0].id : semQDecide(sc, SEM.th);
  const f = x => x.toFixed(3), b = sc.ranked[0], s2 = sc.ranked[1];
  return {id, why:`意味の近さ（質問）：「${b.id}」${f(b.s)}${s2 ? `（2番目「${s2.id}」${f(s2.s)}）` : ''}／答えられない質問 ${f(sc.none)}`};
}

;
/* ===== characters/mizuki.js ===== */
/* =========================================================
   キャラクター：ヒロインのセリフ・話題・質問・性格・好み
   セリフの書式は "表情|セリフ"。{name} は主人公の名前。
   レベル別のセリフは {1:"...", 3:"..."} のように書き、そのレベル以下で一番近いものが使われる。配列はランダム。
   ========================================================= */
registerCharacter('mizuki', () => {
  /* 名前：呼びかけ・名前呼び・名前の間違いの判定に使う */
  const HERO = {
    full:'花芽 瑞希', given:'瑞希', family:'花芽', givenKana:'みずき', familyKana:'かが',
    /* 下の名前と名字の書き方（漢字・ひらがな）。呼びかけの判定に使う。「みづき」は書き間違えやすいので同じ名前として扱う */
    givenAlias:['瑞希','みずき','みづき'], familyAlias:['花芽','かが'],
    /* 間違えやすい名前（言われたら「名前が違う」と反応する）。前の名前（花芽 瑞希）も含める */
    wrongNames:['はなめ','花目','加賀','瑞樹','瑞貴','水木','水樹','美月','みつきさん','みつきちゃん','みつきって','みつき、','桜庭','さくらば'],
    /* 主人公の呼び方（画面の案内などに使う） */
    callsPlayer:'{name}くん',
    /* テスト画面の紹介・キャラ設定・試しやすい例文 */
    meta:'2年A組・生徒会副会長・テニス部エース',
    notes:[
      '2年A組。生徒会副会長でテニス部のエース。成績は学年トップ',
      '明るく優しく、誰にでも平等。仲良くなると冗談やイジりが増える',
      '本音は「完璧」扱いが少し苦手。自然体で接してくれる人に惹かれる',
      '好き：いちご大福などの甘いもの、映画、テニス',
      '苦手：辛いもの、ホラー。料理が壊滅的に下手なのは秘密',
      '一人っ子。誕生日は3月3日。小さい頃ピアノを習っていた。将来は先生になりたい（「特別な人」になる3択「先生になりたい夢」で打ち明ける）',
      '喜ぶ：気遣い、努力を認める、冗談に乗って返す',
      '嫌がる：持ち上げすぎ、仲良くなる前の名前呼びや見た目の話、失礼な発言',
      '単語だけの返事や聞き方は冷たく感じる。文で話して、話を広げてくれるとうれしい'
    ],
    examples:['瑞希さんの趣味は？','好きな映画ってある？','誕生日っていつ？','兄弟とかいるの？','無理しないでね','傘、入っていく？','ラーメン好きだよ、特に味噌が一番！','バットマンとか好きかも！','瑞希ちゃんかわいいね','偶然だよ、たぶんね']
  };
  /* デートの誘いへの返事（好感度80以上で成功） */
  const DATE_REACT = {ok:"shy|…ほんと？やった。じゃあ土曜の11時、駅前ね。…遅刻したらパフェおごりだから", hold:"surprised|え、{name}くんが？…ふふ、考えとく。もうちょっと仲良くなったらね"};
  /* NGの質問のあと、話を変えるひとこと */
  const NG_AFTER = "troubled|…えっと。話、変えるね";

  const GREET = {
    1:["smile|あ、こんにちは。えっと…{name}くん、だよね？同じ学年の","smile|こんにちは。{name}くん…で合ってるよね？","smile|あ、こんにちは。{name}くん、だよね？たまに廊下ですれ違う"],
    2:["smile|あ、{name}くん。こんにちは！","smile|{name}くん、こんにちは。今日もおつかれさま","happy|あ、{name}くん！ちょうどよかった"],
    3:["happy|{name}くんだ。やっほー","tease|お、{name}くん発見。…なに、その顔。私に会えてうれしい？ふふ、冗談だよ","smile|{name}くん、おつかれ。今ちょっと時間ある？"],
    4:["tease|あ、また会ったね。…{name}くん、もしかして私のスケジュール把握してる？","shy|{name}くん。…ちょうど、誰かと話したいなって思ってたとこ","happy|{name}くん見っけ。…なんてね、探してたわけじゃないよ？"]
  };
  /* 前に会ったことがあるとき（2回目以降の会話）の挨拶と質問のうながし。「悠斗くん、だよね？」と名前を確かめない */
  const GREET_MET = {1:["smile|あ、{name}くん。こんにちは","smile|{name}くん、こんにちは","smile|あ、この前の…{name}くん。こんにちは","smile|こんにちは、{name}くん。今日も会ったね"]};
  const QPROMPT_MET = {1:["smile|…何か用だった？","smile|…あ、何か用事？"],2:["smile|ねえ、{name}くんは何か聞きたいことある？","smile|{name}くん、何か話したいこととかある？"]};
  const QPROMPT = {
    1:["smile|…あ、もしかして何か用だった？","smile|…えっと、私に何か聞きたいこととか、ある？"],
    2:["smile|そういえば、{name}くんとちゃんと話したことあんまりないかも。何か聞きたいことある？","smile|…あ、今日は{name}くんの話も聞きたいな。何か聞きたいこととか、ある？","smile|せっかくだし、{name}くんからも何か聞いてみて？"],
    3:["happy|ねえ、{name}くんからも何か話振ってよ。いつも私ばっかり話してる気がする","smile|今日は{name}くんから話してほしいな。…何か聞きたいことある？","tease|ねえ、たまには{name}くんから話振ってよ。待ってるんだけど？"],
    4:["tease|今日は{name}くんのターンね。はい、何でも聞いていいよ？…何でもは言いすぎたかな","shy|…ねえ、{name}くんの聞きたいこと、聞かせて？","tease|はい、質問タイム。今日は特別に、なんでも答えてあげる。…たぶん"]
  };
  /* ---------- 話題に関係ある言葉（点数は付けず、「関係ない返事」かどうかの判定に使う） ---------- */
  const TOPIC_VOCAB = {
    today:['今日','授業','購買','メロンパン','テスト','朝練','サーブ','生徒会','資料','寝ぐせ','バスケ','プリント','クッキー','おばちゃん','先生','大変','疲れ','いいな','ラッキー','悔し','すごい','面白','笑','お疲れ','腕'],
    busy:['忙し','大変','疲れ','生徒会','部活','両立','休','寝','体','無理','頑張','がんば','手伝','バタバタ','しんど','つら','辛い','ストレス','息抜き','リフレッシュ','甘いもの','ため息','副会長'],
    sports:['スポーツ','運動','部','試合','練習','やってる','やってた','してる','してた','体育','走','泳','筋肉','苦手','得意','見る','観る','応援'],
    sweets:['甘','お菓子','デザート','食べ','おいし','美味','和菓子','洋菓子','好き','苦手','太','カロリー','あんこ','いちご','大福'],
    exam:['テスト','勉強','点','自信','数学','英語','国語','理科','社会','範囲','ノート','赤点','成績','頑張','やば','徹夜','一夜漬け','中間'],
    tease:['会','偶然','探','運命','たまたま','よく','気のせい','待ち伏せ','ストーカー','そっちこそ','好き'],
    cooking:['料理','卵焼き','炭','焦げ','練習','レシピ','作って','作れ','苦手','キッチン','包丁','味見','お弁当','弁当','意外','誰にも','秘密','自炊'],
    cafe:['カフェ','パフェ','いちご','週末','駅前','行','甘','一緒','予定','土曜','日曜'],
    rain:['雨','傘','濡れ','帰','天気','予報','困','止','降','走','風邪','寒','送','入','折りたたみ','コンビニ','タオル','ハンカチ','忘れ'],
    movie:['映画','泣','恋愛','観','見','映画館','感動','ラスト','最後','ハンカチ','涙','タイトル','続編','おすすめ','号泣'],
    kouhai:['後輩','先輩','練習','上手','うまく','泣','声','励','アドバイス','焦','比べ','気持ち','自信','才能','努力','応援','頑張','レギュラー'],
    festival:['文化祭','出し物','クラス','喫茶','劇','展示','屋台','お化け','準備','当日','回','案','いいと思う','提案','ホームルーム','決まら'],
    photo:['写真','体育祭','リレー','顔','保存','消','恥ずかし','見せ','撮','変'],
    nickname:['呼','名前','瑞希','さん','呼び捨て','ちゃん','恥ずかし','照れ'],
    promise:['約束','覚え','楽しみ','いつ','予定','行','忘れ'],
    memory:['覚え','好き','言った','前に','まだ','最近']
  };
  const QUESTION_VOCAB = {
    today:['今日','授業','テスト','体育','購買','部活','先生','いいこと','何も','特に','楽しかった','疲れ','大変'],
    type:['人','タイプ','優し','好き','性格','明る','一緒','笑顔','年上','年下','面白','真面目','頭'],
    food:['食べ','好き','料理','おいし','美味','ご飯','好物','味','甘','辛','麺','肉','魚','野菜'],
    hobby:['趣味','好き','ハマ','はま','やってる','してる','休み','ゲーム','読','見','観','聴','作','集め'],
    club:['部','帰宅','入って','やってる','運動','文化','マネージャー'],
    council:['要望','学校','校則','自販機','購買','トイレ','制服','お疲れ','頑張','大変','ほしい','増やし','変え','学食','エアコン'],
    study:['得意','苦手','教科','科目','勉強','好き','数学','英語','国語','理科','社会','全部'],
    weekend:['休み','寝','出かけ','遊','家','ゲーム','買い物','友達','バイト','部活','ゴロゴロ','ダラダラ','散歩','勉強'],
    testResult:['テスト','点','できた','だめ','ミス','難し','簡単','自信','勉強','まあまあ','1問','一問'],
    movieQ:['映画','好き','観','見','ジャンル','アクション','恋愛','ホラー','アニメ','邦画','洋画','シリーズ'],
    music:['曲','音楽','歌','聴','聞','バンド','好き','歌手','アーティスト','ピアノ'],
    gameQ:['ゲーム','やって','プレイ','好き','ハマ','面白'], bookQ:['本','読','漫画','マンガ','小説','好き','ハマ','面白'], animeQ:['アニメ','観','見','好き','ハマ','面白'],
    family:['兄','姉','弟','妹','一人っ子','家族','いる','いない','兄弟','姉妹'],
    birthday:['月','日','誕生日','生まれ','夏','冬','春','秋'],
    dream:['夢','将来','なりたい','仕事','大学','進路','決まって','やりたい','先生']
  };
  /* 「〜をやってる」「〜が好き」の形から答えを拾う話題と、その動詞 */
  const ANSWER_VERBS = {
    sports:['やって','して','習って','部','ハマって','はまって','好き','すき'], club:['部','会','サークル','やって','入って'],
    hobby:['やって','して','ハマって','はまって','好き','すき','集めて','出てる','撮る','撮って','聴く','通って','趣味','かな','だよ','です'], movieQ:['好き','すき','観','見','ハマって','かな'],
    music:['好き','すき','聴','聞','ハマって','かな'], gameQ:['やって','して','やる','プレイ','好き','すき','かな','ハマって'],
    bookQ:['読ん','読む','好き','すき','かな','ハマって'], animeQ:['観','見','好き','すき','かな','ハマって'], weekend:['して','行って','やって','見て','観て'], food:['好き','すき','食べ','かな','だよ']
  };
  /* 点数の付く言葉はないが、話題に関係ある返事をされたときの反応 */
  const RELATED_REACT = {
    today:{1:"smile|うん、そうなの。ちょっとしたことなんだけどね",3:"smile|でしょ？…ふふ、聞いてくれてありがと"},
    busy:{1:"smile|…うん。ちょっと、ね",3:"smile|…うん。話聞いてもらえるだけで、ちょっと楽になるかも"},
    sports:"smile|へえ、そうなんだ。ちょっと意外かも",
    sweets:"smile|ふふ、そっか。甘いもの、いいよね",
    exam:"smile|そっか。…お互い、がんばろうね",
    tease:"tease|ふーん？…まあ、そういうことにしといてあげる",
    cooking:"shy|…うん。ちょっと恥ずかしいんだけどね",
    cafe:"smile|うん、すっごく気になってて…",
    rain:"troubled|そうなんだよね…。どうしようかなあ",
    movie:"smile|うん、すっごくいい話だったんだ",
    kouhai:"smile|…そうだよね。なんて言ってあげるのがいいんだろ",
    festival:"smile|なるほどね…。うーん、悩むなあ",
    photo:"tease|ふふ、ちゃんと保存したからね？",
    nickname:"shy|…別に、無理にとは言わないけど",
    promise:"smile|うん、約束ね"
  };
  const RELATED_DEFAULT = {1:"smile|うん、そうなんだよね",3:"smile|うん、そうなの"};
  const ASKBACK_ACK = {1:["smile|へえ、そうなんだ。教えてくれてありがと","smile|そうなんだ。…ふふ、ちょっと意外かも","smile|へえ…。{name}くんのこと、ひとつ知れた"],3:["smile|へえ〜、そうなんだ。覚えとこ","happy|ふふ、いいこと聞いた。覚えとくね","smile|そうなんだ。…ふふ、{name}くんらしいかも"]};
  const NICHE_CAT_REACT = {1:"surprised|{niche}って{cat}？…初めて聞いた！{name}くん、詳しいんだね",3:"happy|{niche}って{cat}なんだ！…ふふ、そういうの好きなんだね。今度くわしく教えてよ"};
  const NICHE_PLACE_REACT = {1:"surprised|{place}の{niche}？…すごい、そんなところまで知ってるんだ。いつか行ってみたいな",3:"happy|{place}の{niche}！？…ふふ、詳しいんだね。今度連れてってよ。なんてね"};
  const NICHE_REACT = {1:"surprised|{niche}？…初めて聞いたかも。{name}くん、詳しいんだね",3:"happy|{niche}！？…ふふ、{name}くんってそういうの詳しいんだ。今度くわしく教えてよ"};
  const RELISTEN_REACT = {1:"smile|あ、ごめんね、急に話しちゃって。えっと…",3:"tease|もー、ちゃんと聞いててよ。…だからね"};
  const RELISTEN_ASK = {1:"smile|あ、えっと…",3:"tease|もー、ちゃんと聞いててよ。"};
  const RELISTEN_IGNORED = {1:"troubled|あ、うん…ごめんね、急に話しちゃって",3:"tease|もー、ちゃんと聞いててよ"};
  const OPINION_REACT = {1:"smile|私？…うーん、それを{name}くんに聞きたかったんだけどな",3:"tease|え、私？…それを聞いてるのに、ずるいなあ"};
  const OPINION_BACK = {1:"smile|…で、{name}くんは？",3:"tease|…はい、次は{name}くんの番"};
  const WHY_REACT = {1:"smile|え、なんでって…うーん、なんとなく？",3:"smile|なんでって…ふふ、なんとなく{name}くんに話したくなったから、かな"};
  /* 瑞希が質問したのに、答えになっていない返事（相づち・「がんばれ」など）だったとき */
  /* 聞き直せないまま話が終わるときのひとこと */
  const GIVEUP_REACT = {1:["smile|…ふふ、じゃあその話は、また今度聞かせてね","smile|…あ、ごめんね、急に聞いちゃって。また今度ね","smile|…うん、言いたくなったらでいいからね"],3:["tease|…もー、ちゃんと答えてくれないんだから。また今度ね","tease|…はぐらかされちゃった。次は教えてよね","smile|…ふふ、まあいっか。また今度聞くからね"]};
  const NOT_ANSWER_REACT = {1:["smile|…あ、うん。えっと、それで…","smile|…うん。えっと、それでね…"],3:["tease|…ふふ、それで？","tease|…うんうん。で、{name}くんは？","smile|…ふふ、聞いてくれてるのはうれしいけど、それで？"]};
  /* ---------- 話題に沿わない返事への反応（話題の種類・返事の内容で変える） ---------- */
  const OFFTALK = {
    /* 笑っているだけ（草、w、😂） */
    laugh:{
      consult:{1:"troubled|…えっと、笑うところじゃないんだけどな",3:"sad|…ちょっと。私、けっこう真剣なんだけど"},
      other:[{1:"surprised|え、なんで笑ってるの？…私、変なこと言った？",3:"tease|ちょっと、何笑ってるの？…もう"}, {1:"troubled|…え、今の、笑うとこだった？",3:"tease|なに、急に笑って。…思い出し笑い？"}]
    },
    /* 眠い */
    sleepy:{
      consult:{1:"troubled|…眠いの？ごめんね、こんな話されても困っちゃうよね",3:"sad|…眠いの？私、けっこう真剣に話してたんだけどな"},
      other:{1:"troubled|眠いの？…あ、ごめんね、私の話つまんなかったかな",3:"tease|眠いの？…ちょっと、私の話そんなに退屈？"}
    },
    /* お腹すいた */
    hungry:{
      consult:{1:"troubled|…お腹すいたの？今それ？…私の話、聞いてた？",3:"troubled|…今それ？私、結構まじめに話してたんだけど"},
      other:{1:"smile|お腹すいたの？…ふふ、もうすぐお昼だもんね",3:"tease|お腹すいたの？…もう、私の話より食べ物なんだ"}
    },
    /* 関係ない物の名前が入っている（「メロンパン食べたいな」など） */
    word:{
      consult:[{1:"troubled|え、{offword}…？なんで今それなの？",3:"troubled|…{offword}？ねえ、なんで今それなの？私、真剣に話してたんだけど"}, {1:"troubled|…{offword}？えっと、私の話、聞いてた…？",3:"sad|…{offword}の話はあとで聞くから。今は私の話、聞いてほしいな"}],
      asks:[{1:"troubled|え、{offword}…？えっと、それって答え…なのかな",3:"tease|{offword}？…それ、私の質問の答えになってる？"}, {1:"surprised|{offword}…？ごめん、どういうことかな",3:"tease|なんで急に{offword}？…私の質問、聞いてた？"}],
      tease:{3:"tease|{offword}？…あ、今話そらしたでしょ"},
      chat:[{1:"surprised|え、{offword}？…急にどうしたの？",3:"tease|え、{offword}？なんで急に？…ふふ、{name}くんって自由だね"}, {1:"surprised|{offword}…？あ、うん。…えっと、なんの話だっけ",3:"tease|{offword}って。…ふふ、今それ言う？"}]
    },
    /* その他の関係ない話 */
    general:{
      consult:[{1:"troubled|…え？なんで今その話なの？",3:"troubled|…ねえ、なんで今それなの？私、けっこう真剣に話してたんだけど"}, {1:"troubled|…あれ、私の話、聞いてなかった…？",3:"sad|…ちょっと。今、わりと大事な話してたんだけどな"}],
      asks:[{1:"troubled|…えっと、それ答えになってるかな？",3:"tease|…ちょっと、それ私の質問の答えになってないでしょ"}, {1:"surprised|…あれ？私、何か聞いたよね？",3:"tease|…あのー、私の質問、どこいったの？"}],
      tease:{3:"tease|…あ、今話そらしたでしょ"},
      chat:[{1:"surprised|え、急にどうしたの？",3:"tease|え、急にどうしたの？…ふふ、{name}くんって自由だね"}, {1:"surprised|…え？あ、うん。…話、飛んだね",3:"tease|今の話からそれ？…ふふ、どういう頭の中してるの"}]
    },
    /* 関係ない返事が何度も続いたとき */
    again:{1:"troubled|…ねえ、さっきから私の話、ちゃんと聞いてる？",3:"cold|…{name}くん、さっきから全然話かみ合ってないんだけど"}
  };
  /* 組み合わせの話題で、別の題材の答えをされたとき */
  const CROSS_REACT = {1:"smile|{cross}？…ふふ、それって{crossword}の話じゃない？私が聞いたのは{word}なんだけど",3:"tease|{cross}って、それ{crossword}でしょ。…もう、{word}の話だってば"};
  const SPECIAL_REACT = {
    /* 2026-10-26 追加：ネットの言葉で笑った（laugh）・気まずい別れのあとの謝罪（sorryRepair）・前のことの謝罪（sorryPast）・図星のいじり（bluff）・頼みごと（request） */
    laugh:{1:"smile|ふふ、今笑ってる？…そんなに面白かった？",3:"happy|あはは、ウケてる。…{name}くんが笑ってると、私もうれしいな"},
    sorryRepair:{1:"troubled|……ううん。ちゃんと謝ってくれたから、もういいよ。…次は、なしだからね？",3:"smile|……うん、わかってる。{name}くんがそういう人じゃないって。…仲直り、ね"},
    sorryPast:{1:"surprised|え、気にしてくれてたの？…ふふ、大丈夫だよ",3:"smile|もう、そんなの気にしてないってば。…でも、ありがと"},
    bluff:{1:"shy|え、ち、違うよ！？…もう、そういうのは気づいても言わないの！",3:"shy|も、もう！…{name}くんって、そういうとこだけ鋭いんだから"},
    offer:{1:"smile|ほんと？…ありがとう。その気持ちだけで、ちょっと元気出たかも",3:"happy|いいの？…じゃあ、お願いしちゃおうかな。ふふ、頼りにしてるね"},
    walkHome:{1:"smile|ごめんね、今日は生徒会の仕事が残ってて…。また今度、誘ってくれる？",3:"happy|いいよ！…あ、でも生徒会の仕事、あと少しだけ待っててくれる？"},
    request:{1:"troubled|え、私が？…うーん、それはちょっと恥ずかしいかも。ごめんね",3:"smile|もう、しょうがないなあ。…{name}くんの頼みなら、考えとくね"},
    bye:{1:"surprised|え、もう行っちゃうの？…そっか",3:"sad|えー、もう行っちゃうの？…しょうがないなあ"},
    quit:{1:"troubled|…あ、ごめんね、つまらなかった…？うん、またね",3:"sad|…え、もうやめちゃうの？私と話すの、つまらなかった？"},
    meta:{1:"surprised|え、{offword}？…なにそれ、ゲームの話？",3:"tease|{offword}って…ふふ、{name}くん、ときどき変なこと言うよね"},
    wrongName:{1:"troubled|…あの、花芽です。花芽 瑞希（かが みずき）",3:"cold|…{name}くん。私の名前、花芽 瑞希なんだけど。覚えてないの？"},
    proposal:{1:"shy|えっ！？…きゅ、急に何言ってるの、もう。…からかってるでしょ",3:"shy|ちょ、ちょっと…！急にそういうこと言わないでよ。…びっくりした",4:"shy|…もう、ばか。そういうのは、もっとちゃんとしたときに言ってよ"},
    sarcasm:{1:"troubled|…なんか、適当に返事してない？",3:"cold|…ねえ、今の、絶対適当に言ったでしょ"},
    curtQ:{1:"troubled|…え、えっと。…ごめん、つまんなかった？",3:"cold|…「で？」って。ちょっと冷たくない？"},
    forgot:{1:"smile|ふふ、思い出したら教えてね",3:"tease|ど忘れ？…ふふ、思い出したら教えてね"},
    whyQ:{1:"surprised|え、なんでって…何が？",3:"tease|なんでって、何が？…ふふ、ちゃんと言ってよ"},
    kaoSmile:{1:"smile|…ふふ、なにその顔",3:"tease|ふふ、なにその顔。…ごまかしてない？"},
    kaoSad:{1:"surprised|え、どうしたの？そんな顔して",3:"tease|なに、その顔。…しょんぼりしちゃって"},
    symbols:{1:"troubled|…え、えっと？それ、なんて読むの…？",3:"tease|…なにそれ、呪文？ちゃんと文章で言ってよ"},
    english:{1:"troubled|え、えっと…？ごめん、日本語でお願いしてもいい？",3:"tease|…急にどうしたの？ふふ、かっこつけてないで日本語で言ってよ"},
    greet:{1:"smile|え？…ふふ、こんにちは。って、もう話してるのに",3:"tease|こんにちはって、今さら？…ふふ、変なの"},
    thanks:{1:"smile|え？…ど、どういたしまして？",3:"tease|ふふ、なんでお礼？…どういたしまして"},
    sorry:{1:"smile|え、ううん、謝らなくていいよ",3:"smile|ううん、気にしないで"},
    wait:{1:"smile|うん、待ってるね",3:"tease|はーい、待ってまーす"},
    listen:{1:"surprised|え？うん、聞いてるよ。…{name}くんこそ、私の話聞いてた？",3:"tease|聞いてるよ。…それ、こっちのセリフなんだけど"},
    listenQ:{1:"smile|うん、聞いてるよ。どうしたの？",3:"smile|聞いてるよ。…なあに？"}
  };
  const NONCOMMIT_REACT = {consult:{1:"troubled|…そう、かな。なんか、ちょっと他人事っぽく聞こえるよ",3:"sad|…もー、なんか適当。私、けっこう真剣に話してるんだけどな"},
    chat:{1:"smile|…ふふ、ゆるいなあ",3:"tease|…ふふ、ゆるいなあ。ちゃんと聞いてる？"}};
  /* 定番のボケ：ツッコミを入れて、答えを聞きたい場面ではもう一度聞く。相談の途中では使わない */
  const BOKE = [
    {re:/カレーは飲み物/, line:{1:"surprised|カレーは飲み物じゃないよ！？…ふふ、ちゃんと噛んでね",3:"tease|飲み物じゃないってば！…ふふ、ちゃんと噛んで食べてね"}, ask:true},
    {re:/(趣味は)?息をすること|呼吸すること/, line:{1:"surprised|それ、趣味じゃなくて生きてるだけでしょ！",3:"tease|それ趣味じゃなくて生きてるだけ！…もう、ちゃんと答えてよ"}, ask:true},
    {re:/(好きな)?食べ物は空気|空気が好き/, line:{1:"surprised|空気じゃおなかいっぱいにならないよ！？",3:"tease|空気じゃおなかすくでしょ！…で、本当は？"}, ask:true},
    {re:/(俺|僕|私|自分)(実は)?、?(実は)?宇宙人/, line:{1:"surprised|え、宇宙人…！？…ふふ、地球へようこそ",3:"tease|…地球へようこそ。…って、何言わせるの"}},
    {re:/ペンギンになりたい|鳥になりたい|猫になりたい/, line:{1:"smile|ふふ、なにそれ。…ちょっと想像しちゃった",3:"tease|ふふ、ちょっと似合うかも。よちよち歩くとこ想像しちゃった"}},
    {re:/^(にゃー+ん?|にゃん|わん+|ワン+|ガオー|ぴよ+)[!？?]*$/i, line:{1:"surprised|…え、猫？ふふ、かわいいけど、ちゃんとお話しして",3:"tease|ふふ、なにそれ。…かわいいけど、ちゃんと人間の言葉で話して"}, ask:true},
    {re:/前世は/, line:{1:"surprised|前世…！？ほんとに？",3:"tease|ふふ、だから姿勢いいんだ。…って、本当？"}},
    {re:/UFO(を)?見た|ユーフォー(を)?見た/i, line:{1:"surprised|えっ、UFO！？どこで？…ほんとに？",3:"tease|UFO？…ふふ、寝ぼけてたんじゃない？"}},
    {re:/(猫|ネコ|犬|イヌ)と(会話|話)(が)?できる/, line:{1:"surprised|え、ほんと！？じゃあ中庭の猫に、私のこと嫌いか聞いてみて",3:"happy|ほんと！？じゃあ中庭の猫に、なんで私から逃げるのか聞いてきて"}},
    {re:/^[0-9]+$/, line:{1:"surprised|…え、数字？なにかの暗号？",3:"tease|…なにその数字。暗号？"}, ask:true},
    {re:/^よろしくお願いしま/, line:{1:"surprised|え、なにが始まるの？…ふふ、よろしくね",3:"tease|ふふ、なにが始まるの？…こちらこそ、よろしく"}, ask:true}
  ];
  const VAGUE_ANS_REACT = {1:"smile|そっか。…たとえば、どんなの？",3:"tease|もー、ふわっとしてるなあ。…たとえば？"};
  const OPEN_REACT = {
    named:{1:["smile|へえ、{detail}かあ。…ふふ、{name}くんらしいね","smile|{detail}なんだ。…ちょっと意外かも"],3:["happy|{detail}！…ふふ、{name}くんっぽい。なんか想像できちゃった","tease|{detail}？…ふふ、そうくると思った","happy|{detail}かあ。いいね、それ"]},
    plain:{1:["smile|へえ、そうなんだ。…ふふ、{name}くんらしいね","smile|そっか。…ふふ、なんか{name}くんっぽい"],3:["happy|ふふ、{name}くんっぽい。なんか想像できちゃった","tease|ふふ、そうくると思った","happy|いいね、それ。…ちょっと想像しちゃった"]},
    her:{1:"shy|えっ、私！？…も、もう、そういうこと急に言わないでよ",3:"shy|…わ、私？…もう。ちょっとうれしいとか、思ってないからね"}
  };
  const EMPTY_LIKE_REACT = {1:"smile|ふふ、そんなに？…えっと、それで、何が好きなの？",3:"tease|ふふ、そんなに？…で、肝心の何が好きなのかな？"};
  const CONTRA_REACT = {1:"surprised|え、好きなのに嫌い…？どっちなんだろ",3:"tease|え、どっちなの？…ふふ、複雑なんだ"};


  /* ---------- 有名な固有名詞の辞書 ----------
     「名前|別名|別名:ジャンル:呼び方」。グループのキーは種類（movie/anime/book/game/music/food、「/」で複数）。
     ジャンルが瑞希の好きなもの（HERO_LIKES）なら喜び、苦手なもの（HERO_SCARED）なら怖がる。
     呼び方を省くと、グループごとの呼び方（FAMOUS_CATWORD）を使う */
  const FAMOUS_REACT = {
    like:{1:"happy|{fam}！私も好き！…{genre}、いいよね",3:"happy|{fam}！？私も大好き。…ふふ、{name}くんとは気が合うね"},
    known:{1:"smile|{fam}！知ってる、{genreof}{catword}だよね。…{name}くん、ああいうの好きなんだ",3:"smile|{fam}かあ、{genreof}{catword}だよね。…ふふ、{name}くんっぽいかも"},
    scared:{1:"troubled|{fam}って…怖いやつだよね？{name}くん、平気なんだ",3:"troubled|{fam}…！？あれ怖いんでしょ？…よく平気だね"}
  };
  /* 主人公の質問の番に有名な名前が出た（「トトロ観た？」「ポケモン好き？」） */
  const FAMOUS_Q = {
    like:{1:"happy|{fam}？大好き！…{genre}って、ほんとにいいよね",3:"happy|{fam}！？大好き。…ふふ、{name}くんから{fam}の話が出るとは思わなかった"},
    known:{1:"smile|{fam}？名前は知ってるよ。{genreof}{catword}だよね。…ちゃんと{tried}ことはないんだけど、面白いのかな",3:"smile|{fam}かあ。{genreof}{catword}だよね。…私はちゃんと{tried}ことないんだ。今度教えてよ"},
    scared:{1:"troubled|{fam}って…怖いやつでしょ？…わ、私はちょっと無理かも",3:"troubled|{fam}…！？む、無理無理。怖いのは本当にだめなの"}
  };
  /* ---------- 深掘り：知らない名前が出てきたら「それってなあに？」と聞いて、説明から種類を覚える ----------
     1回の会話で1回まで。教えてもらった言葉はメモ帳に残り、次からは「前に教えてくれた〜だよね」と分かる */
  /* 種類が分かっているときに聞くこと */
  const PROBE_KNOWN_Q = {sport:'どんなスポーツ？', movie:'どんなお話？', anime:'どんなお話？', book:'どんなお話？', music:'どんな曲？', game:'どんなゲーム？', food:'どんな食べ物？'};
  /* 瑞希の好きなもの・苦手なもの（説明に出てきたら反応が変わる） */
  const HERO_LIKES = ['ジブリ','恋愛','ラブストーリー','ピアノ','クラシック','いちご大福','甘いもの','スイーツ','パズル','ミステリー','推理','テニス','猫','ディズニー'];
  const HERO_SCARED = ['ホラー','ゾンビ','心霊','怖い'];
  const PROBE_ASK_KNOWN = {1:"surprised|{detail}？…ごめん、知らないかも。{probeq}",3:"surprised|{detail}？…ごめん、それ知らないや。{probeq}"};
  const PROBE_ASK_UNKNOWN = {1:"surprised|{detail}？…それって、なあに？",3:"surprised|{detail}？…ごめん、それってなあに？"};
  const PROBE_RETRY = {1:"smile|…えっと、{detail}って、なあに？",3:"tease|…で、{detail}って結局なあに？"};
  const PROBE_REACT = {
    like:{1:"happy|え、{genre}なんだ！私、{genre}大好きなの。…{name}くん、いいの知ってるね。今度{tryit}ね",3:"happy|{genre}なの！？私、{genre}大好き。…ふふ、{name}くんとは趣味が合うなあ。今度{tryit}ね"},
    scared:{1:"troubled|{genre}…！？こ、怖いやつなんだ…。{name}くん、そういうの平気なんだね",3:"troubled|え、{genre}…？む、無理無理。…{name}くん、よく平気だね"},
    genre:{1:"smile|へえ、{genre}の{catword}なんだ。…{name}くんが好きなら、今度{tryit}ね",3:"smile|{genre}の{catword}かあ。…ふふ、{name}くんのおすすめなら、今度{tryit}"},
    cat:{1:"smile|へえ、そんな{catword}があるんだね。…ふふ、教えてくれてありがと",3:"smile|そういう{catword}なんだ。…ふふ、覚えとく。教えてくれてありがと"},
    desc:{1:"smile|へえ…なんか面白そう。教えてくれてありがと。覚えとくね",3:"smile|へえ〜、面白そう。…ふふ、{name}くんの説明、けっこう分かりやすいね"},
    short:{1:"smile|あ、{catword}なんだ。…そっか、教えてくれてありがと",3:"smile|{catword}なんだ。…ふふ、もうちょっと教えてくれてもいいのに"},
    dodge:{1:"smile|え、私？…ふふ、今は{detail}の話でしょ。まあいいや、今度ちゃんと教えてね",3:"tease|…あ、はぐらかした。{detail}のこと、今度ちゃんと教えてよ"},
    vague:{1:"smile|…あれって言われても。ふふ、今度ちゃんと教えてね",3:"tease|もー、全然伝わってこないよ。…{detail}、今度ちゃんと教えてね"},
    rude:{1:"troubled|ご、ごめん…そんなに有名なの？",3:"sad|…知らなくて悪かったね。そんなに有名なの？"},
    giveup:{1:"smile|ふーん…？ごめん、まだよく分からないかも。今度調べてみるね",3:"tease|…ふふ、全然分かんない。今度調べてみるね"}
  };
  /* 前に教えてもらった言葉が出てきたとき */
  const LEARNED_REACT = {1:"smile|{detail}って、{name}くんが前に教えてくれた{genreof}{catword}だよね。ちゃんと覚えてるよ",3:"tease|{detail}でしょ？{name}くんが教えてくれた{genreof}{catword}。…ふふ、ちゃんと覚えてるんだから"};
  const LEARNED_ASK = {1:"smile|あ、{detail}！{name}くんが教えてくれた{genreof}{catword}だよね。まだなんだけど、ずっと気になってるんだ",3:"happy|{detail}って、{name}くんが教えてくれた{genreof}{catword}でしょ？…ふふ、実はちょっと気になってるんだ"};
  const UNRELATED_REACT = {1:"troubled|…えっと？",3:"troubled|…ん？今それ関係ある？"};

  /* ---------- 覚えていることを使った聞き返し ----------
     主人公の質問のあと、瑞希が聞き返そうとした内容をもう知っているときは、
     「〇〇だったよね」と覚えていることを話して、もう一歩踏み込んだ質問をする */
  const KNOWN_ASKBACK = {
    food:{memo:'food', label:'好きな食べ物（もう知っている）',
      talk:{1:"smile|…あ、{name}くんは{memo}が好きなんだったよね。ちゃんと覚えてるよ。…{memo}って、どんなところが好きなの？",3:"tease|…あ、{name}くんは{memo}でしょ？ちゃんと覚えてるんだから。…{memo}の、どこが好きなの？"},
      kw:['ジューシー','サクサク','味','食感','おいし','美味','ボリューム','肉汁','香り','甘','辛','安い','お店','家の','お母さん','手作り','毎日','いくらでも'],
      react:"happy|わかる気がする！…ふふ、聞いてたらお腹すいてきちゃった"},
    hobby:{memo:'hobby', label:'趣味（もう知っている）',
      talk:{1:"smile|…{name}くんの趣味は{memo}だったよね。…{memo}って、どんなところが面白いの？",3:"smile|…{name}くんは{memo}だよね。覚えてるよ。…{memo}の、どこが好きなの？"},
      kw:['楽し','面白','夢中','達成感','友達と','時間を忘れ','ストーリー','キャラ','上達','落ち着','癒','ハマ','好き'],
      react:"smile|へえ…。{name}くん、話してるとき楽しそう"},
    sport:{memo:'sport', label:'部活・スポーツ（もう知っている）',
      talk:{1:"smile|…{name}くんは{memo}やってるんだったよね。…{memo}って、どんなところが楽しい？",3:"smile|…{name}くんは{memo}でしょ？覚えてるよ。…{memo}の、どこが楽しいの？"},
      kw:['楽し','気持ちいい','汗','勝','仲間','記録','走','上達','達成感','試合','練習','好き'],
      react:"smile|いいなあ、そういうの。…今度、見に行ってもいい？"}
  };
  const TOPIC_SUBJECT = {today:'today', busy:'busy', sports:'sport', sweets:'food', exam:'study', tease:'tease', cooking:'cooking', cafe:'cafe',
    rain:'rain', movie:'movie', kouhai:'kouhai', festival:'festival', photo:'photo', nickname:'nickname', memory:'memory', promise:'promise',
    lunch:'food', morning:'morning', weekendPlan:'weekend', seat:'class', studyPlace:'study'};
  /* 瑞希が自分のことを話す話題（話したことを覚えておく） */
  const TOPIC_REVEALS = {cooking:'cookQ', sweets:'food', movie:'movieQ', c_share_movie:'movieQ', c_share_music:'music', c_share_food:'food'};
  /* ルール2・6：もう話した自分のことを聞かれたとき（{when} は「さっき」か「前に」） */
  const AGAIN_ANSWER = {
    food:"smile|{when}も言ったけど、いちご大福だよ。…ふふ、覚えててほしいな",
    hobby:"smile|{when}も言ったけど、映画を観ることかな",
    music:"smile|{when}も言ったけど、ピアノの曲が多いかな",
    movieQ:"smile|{when}も言ったけど、恋愛ものが一番好き",
    gameQ:"smile|{when}も言ったけど、パズルゲームならちょっと得意だよ",
    bookQ:"smile|{when}も言ったけど、ミステリーが多いかな",
    animeQ:"smile|{when}も言ったけど、ジブリくらいかな",
    club:"smile|{when}も言ったけど、テニス部だよ",
    family:"smile|{when}も言ったけど、一人っ子だよ",
    birthday:"tease|{when}も言ったけど、3月3日だよ。…忘れないでね？",
    type:"tease|…それ、{when}も聞いたよね？そんなに気になる？",
    dream:{1:"smile|{when}も言ったけど、まだちゃんとは決めてないかな",3:"smile|{when}も言ったけど…将来のことは、まだ内緒",5:"shy|{when}も言ったけど…先生になりたいんだ"}
  };
  const AGAIN_DEFAULT = {1:"smile|…それ、{when}話したよね？",3:"tease|…それ、{when}も聞いたよね？ちゃんと聞いてた？"};
  /* ルール1：この会話でもう答えてもらったことは聞き返さない */
  const ALREADY_ANSWERED_FACT = {1:"smile|…{name}くんは{memo}だったよね。さっき聞いたもん",3:"tease|…{name}くんは{memo}でしょ？さっき聞いたから知ってるよ。ふふ"};
  const ALREADY_ANSWERED = {1:["smile|…あ、{name}くんのは、さっき聞いたもんね","smile|…{name}くんのは、さっき教えてもらったよね"],3:["smile|…{name}くんのは、さっき聞いたから知ってるよ。ふふ","tease|…{name}くんのは聞かなくても知ってるもんね。さっき聞いたし"]};
  /* ルール4：傷ついたあとの話の切り出し */
  const HURT_LEAD = {1:"troubled|…えっと、あの",3:"troubled|…さっきのは、ちょっと傷ついたんだけど。…まあいいや"};
  const QPROMPT_HURT = {1:["troubled|…何か、聞きたいことある？","troubled|…えっと。何か、話したいことある？"],3:["troubled|…で、何か聞きたいことあるの？","troubled|…何か言いたいことでもあるの？"]};
  /* ルール5：話題をつなぐ（前の題材 → つながる題材と、つなぎのひとこと） */
  const SUBJECT_LINKS = {
    food:{to:['cafe','cooking'], lead:"smile|食べ物の話で思い出したんだけど…"},
    movie:{to:['anime','music'], lead:"smile|映画といえば…"},
    hobby:{to:['movie','music','game','book','anime'], lead:"smile|趣味の話で思い出したんだけど…"},
    study:{to:['busy'], lead:"troubled|勉強といえば…"},
    sport:{to:['kouhai','photo'], lead:"smile|部活の話で思い出したんだけど…"},
    busy:{to:['kouhai','festival','study'], lead:"troubled|生徒会といえば…"},
    rain:{to:['cat'], lead:"smile|そういえば…"},
    cooking:{to:['food'], lead:"smile|料理といえば…"}
  };
  /* メモ帳を使った挨拶（人柄） */
  const TRAIT_GREET = {
    care:"smile|あ、{name}くん。…この前も気にかけてくれたよね。ありがと",
    listen:"happy|あ、聞き上手の{name}くんだ。ふふ、今日も話聞いてくれる？",
    joke:"tease|お、{name}くん。今日も何かおもしろいこと言ってくれる？",
    cold:"troubled|…あ、{name}くん。こんにちは",
    curt:"smile|あ、{name}くん。…今日は、たくさんお話ししようね？"
  };
  /* 会話以外の場面（偶然会う）：メモ帳の中身から一番合う誘い方を選ぶ */
  function outsideScene(){
    const lv = heroLv();
    const pr = (S.promises || []).find(p => !p.used);
    const food = latestFact('food'), hobby = latestFact('hobby'), sport = latestFact('sport'), club = latestFact('club');
    /* 使える記憶を優先度の高い順に並べる（デートに誘うのは好感度Lv3以上） */
    const cands = [];
    if(pr && lv >= 3) cands.push({key:'promise', use:`約束「${PROMISES[pr.id]}」`, date:`約束を果たすデート（${PROMISES[pr.id]}）`,
      lines:["smile|あ、{name}くん。偶然だね", `shy|…ねえ、${PROMISES[pr.id]}って約束、覚えてる？…そろそろ、どうかな`]});
    if(food && lv >= 3) cands.push({key:'food', use:`好きな食べ物＝${food}`, date:`食事デート（${food}のお店）`,
      lines:["happy|あ、{name}くん！ちょうどよかった", `smile|駅前に、${food}のおいしいお店ができたんだって。…今度、一緒に行かない？`]});
    const movie = latestFact('movie');
    if(movie && lv >= 3) cands.push({key:'movie', use:`好きな映画＝${movie}`, date:`映画デート（${movie}）`, lines:["smile|あ、{name}くん", `shy|${movie}好きって言ってたよね。…今度、一緒に観に行かない？`]});
    if(hobby && /映画/.test(hobby) && lv >= 3) cands.push({key:'hobby', use:`趣味＝${hobby}`, date:'映画デート', lines:["smile|あ、{name}くん", "shy|今度の土曜、観たい映画があるんだけど…一緒に行かない？"]});
    else if(hobby && lv >= 3) cands.push({key:'hobby', use:`趣味＝${hobby}`, date:`${hobby}を一緒に楽しむデート`,
      lines:["smile|あ、{name}くん", `shy|前に${hobby}が好きって言ってたでしょ？…今度、私にも教えてくれない？二人で`]});
    if(sport && lv >= 3) cands.push({key:'sport', use:`スポーツ＝${sport}`, date:`一緒に${sport}`, lines:["happy|あ、{name}くん", `smile|今度、${sport}やってるところ見せてよ。…私も一緒にやってみたいな`]});
    if(club === '帰宅部' && lv >= 2) cands.push({key:'club', use:'部活＝帰宅部', date:null, lines:["smile|あ、{name}くん。今帰り？", "smile|帰宅部って言ってたもんね。…駅まで、一緒に帰ろっか"]});
    if(food) cands.push({key:'food_soft', use:`好きな食べ物＝${food}（好感度Lv3未満なので誘わない）`, date:null, lines:["smile|あ、{name}くん。偶然だね", `smile|そういえば${food}好きなんだよね。おいしいお店、今度教えてあげる`]});
    if(hobby) cands.push({key:'hobby_soft', use:`趣味＝${hobby}（好感度Lv3未満なので誘わない）`, date:null, lines:["smile|あ、{name}くん。偶然だね", `smile|${hobby}の話、また今度聞かせてね`]});
    if(traitOn('care')) cands.push({key:'trait_care', use:'人柄＝気遣いができる', date:null, lines:["smile|あ、{name}くん。この前はありがとね", "smile|…ふふ、なんでもない。またね"]});
    if(traitOn('cold') || traitOn('curt')) cands.push({key:'trait_cold', use:`人柄＝${traitOn('cold') ? 'ちょっと冷たい' : '返事がそっけない'}`, date:null, lines:["troubled|…あ、{name}くん", "troubled|…えっと、じゃあ、また"]});
    /* 教えてもらった言葉：「ちょっと調べてみたよ」 */
    Object.entries(S.book.learned || {}).filter(([, v]) => v.cat).slice(-2).reverse().forEach(([w, v]) => {
      const lvars = learnedVars(w, v);
      cands.push({key:'learned_' + w, use:`教えてもらった言葉＝${w}（${lvars.genreof}${lvars.catword}）`, date:null,
        lines:["smile|あ、{name}くん。偶然だね", `happy|この前教えてくれた${w}、ちょっと調べてみたよ。${lvars.genreof}${lvars.catword}なんだね。…ふふ、今度もっと教えて`]});
    });
    const sc = cands.find(c => bookReady('outside_' + c.key));
    if(sc){ S.book.used['outside_' + sc.key] = S.book.loops; return sc; }
    /* 使える記憶が最近使ったものだけ、またはまだ何もない：世間話（会うたびに変える） */
    const small = OUTSIDE_SMALLTALK[S.book.loops % OUTSIDE_SMALLTALK.length];
    return {use: cands.length ? '最近使った記憶しかないので、記憶は使わずに世間話' : 'なし（メモ帳にまだ何もない）', date:null, lines:small};
  }

  /* 会話以外の場面の最初の挨拶 */
  const OUTSIDE_HELLO_SAME = ["smile|あ、{name}くん。偶然だね", "smile|あ、{name}くん", "happy|あ、{name}くん"];
  const OUTSIDE_HELLO = ["smile|あ、{name}くん。偶然だね", "surprised|あれ、{name}くん？", "smile|あ、{name}くんだ", "happy|{name}くん、やっほー。こんなところで会うなんて", "smile|…あ、{name}くん。今帰り？"];
  /* 記憶を使わない、会話以外の場面の世間話 */
  const OUTSIDE_SMALLTALK = [
    ["smile|あ、{name}くん。偶然だね", "smile|…じゃあ、また学校でね"],
    ["surprised|あれ、{name}くん？こんなところで会うなんて", "smile|私、これから本屋さん寄って帰るんだ。…また明日ね"],
    ["smile|あ、{name}くんだ。今帰り？", "smile|今日、ちょっと寒いね。…風邪ひかないようにね。じゃあね"],
    ["happy|{name}くん！ちょうど今、{name}くんのこと考えてた。…なんてね", "tease|ふふ、びっくりした？…じゃあ、また明日"],
    ["smile|あ、{name}くん。部活帰り？", "smile|私は生徒会の仕事、やっと終わったところ。…ふう。じゃあね、また明日"],
    ["surprised|わ、{name}くん。…見て、あそこの猫。中庭の子に似てない？", "smile|…ふふ、逃げちゃった。じゃあね"],
    ["smile|あ、{name}くん。コンビニ寄るとこ？", "tease|私はアイス買いに来たの。…内緒ね、生徒会副会長の買い食い。じゃあね"],
    ["smile|{name}くん、偶然だね。…夕焼け、きれいだね", "smile|…なんか、得した気分。また明日ね"]
  ];
  /* ---------- 出来事の記憶の設定 ---------- */
  /* 記録する6話題：結果ごとの説明と、プレイヤーが「この前の〜」と触れたときに探す言葉 */
  const EPISODES = {
    rain:{labels:{good:'雨の日に傘のことで助けてくれた', bad:'雨の日に冷たくされた', none:'雨の日の話が、あまりかみ合わなかった'}, keys:['雨','傘']},
    busy:{labels:{good:'忙しいときに気遣ってくれた', bad:'忙しい話をしたら突き放された', none:'忙しい話をした'}, keys:['忙し','生徒会','疲れ','バタバタ']},
    cooking:{labels:{good:'料理が苦手な秘密を受け止めてくれた', bad:'料理が苦手な秘密を笑われた', none:'料理が苦手な秘密を話した'}, keys:['料理','卵焼き']},
    kouhai:{labels:{good:'後輩の相談に一緒に乗ってくれた', bad:'後輩の相談で厳しいことを言われた', none:'後輩の相談をした'}, keys:['後輩']},
    festival:{labels:{good:'文化祭の出し物を一緒に考えてくれた', bad:'文化祭の相談に興味がなさそうだった', none:'文化祭の出し物の話をした'}, keys:['文化祭','出し物']},
    movie:{labels:{good:'映画の話で盛り上がった', bad:'映画の話をからかわれた', none:'映画の話をした'}, keys:['映画']}
  };
  const PROMISES = {meal:'おいしいもの食べに行く', hobby:'好きなことを教える', movie:'一緒に映画観に行く', festival:'文化祭を一緒に回る', study:'一緒に勉強する', cooking:'料理の練習に付き合う', sweets:'甘いもの食べに行く'};
  const PAST_ANSWER = {
    rain:{good:"smile|うん、{name}くんのおかげで全然濡れなかったよ。ほんとにありがとね", bad:"troubled|…びしょ濡れだったよ。でも、気にしてくれてたならいいや", none:"smile|うん、結局走って帰ったけど、風邪はひかなかったよ"},
    busy:{good:"smile|うん、あのとき話聞いてもらえてよかった。今はだいぶ落ち着いたよ", bad:"troubled|…うん、なんとかなったよ。今こうして聞いてくれるなら、いいや", none:"smile|うん、今はだいぶ落ち着いたよ。心配してくれてありがと"},
    cooking:{good:"shy|…あれから練習してるよ。まだ内緒ね", bad:"troubled|…その話は、ちょっと恥ずかしいからやめとこ", none:"smile|うん、ちょっとずつ練習してるよ。…まだ内緒ね"},
    kouhai:{good:"happy|うん、元気になってくれたよ！{name}くんのおかげ", bad:"smile|うん、あのあとちゃんと話を聞いてあげたら、元気になったよ", none:"smile|うん、今は前向きに練習してるよ"},
    festival:{good:"happy|うん、{name}くんの案で決まりそうだよ", bad:"troubled|結局くじ引きになっちゃった…", none:"smile|まだ話し合い中なんだ。決まったら教えるね"},
    movie:{good:"happy|あの映画ね！実はもう1回観ちゃった", bad:"troubled|…あの映画ね。からかわないなら、また話してあげる", none:"smile|あの映画ね。続編やるらしいよ"}
  };
  const PAST_UNKNOWN = "smile|この前の…？あ、うん、大丈夫だったよ。ありがとね";
  /* 話題に関係ない返事をされたとき、1回だけ話を戻すセリフ */
  const TOPIC_RETRY = {
    rain:"troubled|…えっと、傘どうしようかなって話なんだけど",
    busy:"troubled|…あ、えっと。ちょっと疲れてるって話だったんだけど…",
    cooking:"shy|…あの、料理の話なんだけど…引いた？",
    kouhai:"troubled|…えっと、後輩になんて言えばいいかなって話なんだけど",
    festival:"smile|…えっと、文化祭の出し物、何がいいと思う？",
    sports:"smile|…あ、えっと、スポーツ何かやってるか聞きたかったんだけど",
    sweets:"smile|…えっと、甘いもの好き？って話なんだけど",
    movie:"smile|…えっと、最近映画観たかなって話なんだけど",
    exam:"smile|…えっと、テストの自信あるか聞きたかったんだけど",
    today:"smile|…えっと、今日ちょっとあったことの話なんだけど…聞いてた？",
    tease:"tease|…ねえ、無視しないでよ。私のこと探してたの？って聞いたんだけど",
    cafe:"shy|…えっと、駅前のカフェの話なんだけど…",
    photo:"tease|…ちょっと、写真の話そらさないでよ",
    nickname:"shy|…ねえ、呼び方の話なんだけど",
    memory:"smile|…えっと、前に言ってたこと、覚えてるでしょ？って話なんだけど"
  };
  const TOPIC_RETRY_DEFAULT = {1:["smile|…あ、えっと。今の話なんだけど、{name}くんはどう思う？","smile|…えっと、それでね。今の話、{name}くんだったらどうする？"],3:["tease|…ねえ、ちゃんと聞いてた？今の話の続きなんだけど","smile|…で、話戻すけど。今の、{name}くんはどう思う？"]};
  /* 質問の番に、直前の話題への返事をされたとき、質問の番に戻すセリフ */
  const LATE_BACK = {1:["smile|…あ、それで、{name}くんは何か聞きたいことあった？","smile|…あ、ごめん。{name}くん、何か聞きたいことあったんだよね？"],3:["smile|…って、話戻しちゃったね。{name}くんのターンだったのに。何か聞きたいことある？","tease|…ふふ、話戻っちゃった。で、{name}くんは何か聞きたいことある？"]};

  /* 話題を振る前のひとこと（話題ごと。ないときは共通のもの） */
  const TOPIC_LEADS = {
    today:{1:["smile|あ、そうそう。聞いてくれる？","smile|そういえば、ちょっと聞いてほしいんだけど"],3:["happy|ねえねえ、聞いて聞いて","smile|あ、そうそう。今日さ、ちょっとあったんだけど"]},
    busy:{1:"troubled|…あ、ごめんね。ちょっとだけ弱音吐いてもいい？",3:"troubled|ねえ、ちょっとだけ愚痴っていい？"},
    sports:{1:"smile|そういえば、前から聞いてみたかったんだけど",3:"smile|そういえばさ"},
    sweets:{2:"happy|ねえねえ、ちょっと聞きたいことあるんだけど"},
    exam:{2:"troubled|あ、そういえば…"},
    tease:{3:"tease|…ふふっ"},
    cooking:{3:"shy|…あのね。ちょっと打ち明け話なんだけど"},
    cafe:{4:"shy|あ、そうだ。…えっと"},
    memory:{2:"smile|…ふふ"},
    rain:{1:"surprised|…あれ？",3:"surprised|…ん？"},
    movie:{2:"smile|そういえばさ",3:"shy|あ、そうだ。ちょっと聞いてよ"},
    kouhai:{2:"troubled|ねえ、ちょっと相談に乗ってくれる？"},
    festival:{3:"smile|あ、そうだ。ちょっと意見聞きたいんだけど"},
    photo:{3:"tease|…ふふっ。ねえ、{name}くん"},
    nickname:{4:"shy|…ねえ"}
  };
  const TOPIC_LEAD_DEFAULT = {1:["smile|あ、そういえば","smile|あ、そうだ","smile|あの、ちょっといい？"],3:["smile|そういえばさ","smile|あ、そうそう","happy|ねえねえ","smile|あ、聞いて聞いて"]};
  /* 2つ目の会話で、主人公に質問をうながすとき（「何か用？」はおかしいので別の言い方） */
  const QPROMPT_MID = {
    1:["smile|あ、ごめんね、私ばっかり話しちゃって。{name}くんは何か聞きたいことある？","smile|…あ、私ばっかりだね。{name}くんからも、何か聞いてみて？"],
    3:["happy|…って、私ばっかり話してるね。{name}くんからも何か話振ってよ","smile|…ふふ、しゃべりすぎちゃった。次は{name}くんの番ね。何か聞きたいことある？","tease|はい、私の話はおしまい。{name}くん、何か聞きたいことは？"],
    4:["tease|はい、次は{name}くんの番。何でも聞いていいよ？…何でもは言いすぎたかな","shy|…ねえ、今度は{name}くんの話も聞かせて？何か聞きたいことでもいいよ"]
  };
  /* 別れ際の前のひとこと（場面ごと） */
  const FAREWELL_LEADS = {
    lunch:["smile|あ、予鈴鳴っちゃった","smile|あ、そろそろ昼休み終わっちゃう","surprised|え、もうこんな時間！？次、移動教室だった","smile|あ、チャイム…。昼休みって短いよね"],
    /* after：学校の放課後①　evening：学校の放課後②（下校の放送）　town：町の場所　holiday：土曜日 */
    after:["smile|あ、もうこんな時間","smile|…あ、そろそろ部活に戻らなきゃ","smile|あ、生徒会の仕事、まだ残ってたんだった"],
    evening:["smile|あ、外暗くなってきたね","smile|…あ、そろそろ帰らなきゃ","surprised|わ、もう下校の放送鳴ってる"],
    town:["smile|あ、もうこんな時間","smile|…あ、そろそろ帰らなきゃ","surprised|あ、電車の時間！"],
    holiday:["smile|あ、もうこんな時間","smile|…あ、そろそろ行かなきゃ。夏祭りの準備があるんだ","surprised|あ、生徒会の集合時間！"]
  };
  const FAREWELL = {
    /* 最後の日（土曜）：「明日」を言わない別れ際 */
    lastDay:{good:{1:["smile|今日は会えてよかった。じゃあ、またね、{name}くん"],3:["happy|ふふ、今日も楽しかった。またね、{name}くん","shy|…もうちょっと話してたかったな。…またね"]},
      normal:{1:["smile|じゃあ、またね"],3:["smile|それじゃ、またね、{name}くん"]},
      bad:{1:["troubled|…じゃあ、私行くね"],3:["troubled|…うん。それじゃ"]}},
    good:{1:["smile|{name}くん、話せて楽しかった。またね","smile|ありがと、{name}くん。楽しかった。またお話ししようね"],
      3:["happy|あー、楽しかった。{name}くんと話してると時間すぐ経っちゃう。また明日ね","happy|ふふ、今日も楽しかった。また明日ね、{name}くん","smile|{name}くんと話すと元気出るなあ。…じゃあ、またね"],
      4:["tease|もう行かなきゃ。…明日も会えるよね？会えなかったら{name}くんのせいだからね","shy|…もうちょっと話してたかったな。また明日ね、{name}くん","shy|じゃあね。…明日も、話しかけてくれる？"]},
    normal:{1:["smile|じゃあ、私そろそろ行くね。またね","smile|それじゃ、またね","smile|じゃあ、またね。話しかけてくれてありがと"],
      3:["smile|じゃ、そろそろ行くね。またね、{name}くん","smile|じゃあね、{name}くん。また話そ","smile|それじゃ、また明日ね"]},
    bad:{1:["troubled|…あ、ごめん。私、用事あるから。それじゃ","troubled|…えっと、そろそろ行かなきゃ。じゃあ","troubled|…あ、友達待たせてるんだった。それじゃ"],
      3:["troubled|…うん。じゃあ、またね","troubled|…じゃあ、私行くね","sad|…なんか、今日はかみ合わなかったね。またね"]}
  };
  const NG_REACT = {1:"cold|…ごめん、そういうのはちょっと。",3:"cold|…{name}くん。それ、本気で言ってる？今のはさすがに引いたよ"};
  const FALLBACK = {
    1:["troubled|えっと…ごめん、ちょっとよく分からなかったかも。…あ、そうだ","smile|あはは、ごめん。なんて返せばいいか迷っちゃった。…それよりさ","troubled|…えっと、どういう意味だろ。…あ、ごめん、話変えるね"],
    3:["tease|ん？今のどういう意味〜？…ま、いっか。それよりさ","smile|ふふ、{name}くんってたまに不思議なこと言うよね。…あ、そうそう","tease|…今の、なぞなぞ？ふふ、降参。…それよりさ"]
  };
  const STATEMENT = {
    good:{1:"smile|ふふ、ありがと。…あ、そうだ",3:"happy|なになに、今日は褒めてくれる日？…あ、そういえばさ"},
    bad:{1:"troubled|…え、あ、うん。…そういえば",3:"troubled|えー、なにそれ。…まあいいや。それよりさ"}
  };
  const GENERIC_REACT = {
    great:{1:"happy|へえ！{name}くんのこと、ちょっと分かった気がする",3:"happy|ふふ、いいね。{name}くんのそういうとこ、好きだよ。…あ、人としてね？"},
    good:{1:"smile|へえ、そうなんだ。教えてくれてありがと",3:"smile|なるほどね〜。覚えとこ"},
    normal:{1:"smile|…そっか。うん",3:"smile|ふーん？そっか"},
    bad:{1:"troubled|…あ、うん。そっか",3:"troubled|えー、ちょっと冷たくない？"}
  };

  /* 差し込み用の中身（{event}） */
  const EVENTS = [
    "smile|購買で最後のメロンパン買えたんだ。ちょっとだけ得した気分",
    "troubled|数学の小テスト、1問ケアレスミスしちゃって…悔しい",
    "happy|朝練でサーブの調子がすごく良くて。今日はいい日になりそう",
    "troubled|生徒会で夏祭りの資料作ってたら、気づいたら昼休み終わりそうで",
    "shy|朝、寝ぐせが全然直らなくて。…実は今もちょっと跳ねてるの",
    "happy|体育でバスケやったら、3ポイント決めちゃった。ちょっと自慢",
    "troubled|先生に頼まれて、プリント40人分運んだの。腕がパンパン",
    "smile|購買のおばちゃんに『いつもありがとね』って、おまけのクッキーもらっちゃった"
  ];

  /* ---------- 瑞希から振る話題 ---------- */
  const TOPICS = [
    { id:'today', label:'今日あったこと', min:1, max:5, slot:'event',
      talk:"smile|今日ね、{event}",
      rules:[
        {id:'つまらない扱い', kw:['どうでもいい','興味ない','だから何','知らんけど'], delta:-6, react:"troubled|あ…ごめん、つまらない話だったよね"},
        {id:'続きを聞く', kw:['それで','どうなった','どうだった','なんで','どんな','詳しく','へえ','まじ','本当','ほんと'], delta:4,
          react:{1:"smile|え、聞いてくれるの？…うん、それでね、ちょっと続きがあって",3:"happy|でしょ？{name}くん、聞き上手だよね。話してて楽しい"}},
        {id:'共感', kw:['わかる','分かる','あるある','あるよね','ある日','日もある','そういう日','それな','よかった','良かった','ラッキー','いいな','いいね','悔しい','ドンマイ','どんまい','大変','えらい','偉い','見たい'], delta:4,
          react:{1:"smile|ふふ、ありがと。{name}くんって話しやすいね",3:"happy|{name}くんにそう言ってもらえると、なんか元気出る"}}
      ],
      react:{normal:{1:"smile|…あはは、ごめんね急に。なんとなく話したくなっちゃって",3:"smile|…え、反応それだけ？まあいっか"}}
    },
    { id:'busy', ask:"troubled|夏祭りの準備と、大会前の練習が重なっちゃって。…テントの当番表、まだ半分しかできてないの", label:'忙しくて疲れ気味', type:'consult', min:1, max:5,
      talk:{1:"troubled|最近ちょっとバタバタしてて…生徒会と部活の両立って、思ったより大変なんだよね",3:"troubled|はぁ…。あ、ごめん、ため息聞こえた？最近生徒会も部活も忙しくて、ちょっと疲れ気味かも"},
      rules:[
        {id:'突き放す', kw:['知らない','知らん','関係ない','辞めれば','やめれば'], delta:-6, react:"sad|…そっか。うん、そうだよね"},
        {id:'完璧扱い', kw:['余裕','楽勝','簡単','瑞希さんなら','花芽さんなら','できるでしょ','平気でしょ'], delta:-4, react:"troubled|…あはは。みんなそう言うんだよね。私だって、普通に疲れるんだけどな"},
        {id:'気遣う', kw:['無理しないで','無理しない','無理せず','むりしないで','大変だった','休んだほう','休憩','休ん','休ませ','むりしない','むりせず','だいじょうぶ?','しんぱい','たいへんそう','休んで','休み','寝て','体調','大丈夫?','心配','大変そう','大変だね','大変だよね','しんどそう','疲れてそう','疲れてない'], delta:6,
          react:{1:"surprised|…え。あ、ありがとう。そんなふうに言ってもらえるの、ちょっと新鮮かも",3:"shy|…{name}くんって、たまにそういうこと真顔で言うよね。…ありがと"}},
        {id:'手伝う', kw:['手伝','てつだ','できることある','できること','力になれ','やるよ','任せて','まかせて','何かできる','力になる'], delta:6,
          react:{1:"surprised|え、いいの？…じゃあ今度、資料のホチキス留めお願いしちゃおうかな。なんてね",3:"tease|言ったね？じゃあ明日の放課後、生徒会室に集合ね。逃げちゃだめだよ？"}},
        {id:'励ます', kw:['がんばれ','頑張れ','ファイト','頑張って','頑張ってる','元気出して','元気出','元気だして','がんばって','がんばってる','すごい','偉い','えらい','尊敬','お疲れ','おつかれ'], delta:4,
          react:{1:"smile|ありがと。そう言ってもらえると、もうちょっと頑張れる気がする",3:"happy|ふふ、{name}くんに褒められたから、今日も頑張ろっかな"}}
      ]
    },
    { id:'sports', label:'スポーツやってる？', min:1, max:5,
      reactName:"surprised|{detail}！？ちょっと意外。今度どんなのか教えて",
      talk:"smile|{name}くんって、何かスポーツやってる？",
      rules:[
        {id:'テニス', kw:['テニス'], delta:6, react:"surprised|え、テニス！？仲間だ！今度一緒に打とうよ。手加減しないけど"},
        {id:'前はやってた', kw:['やってたけど','昔は','前は','中学のとき','中学まで','小学生のとき'], delta:4, react:"smile|前はやってたんだ！また始めてみたら？…なんて、私が言うことじゃないか"},
        {id:'スポーツ名', kw:SPORTS, delta:4, memo:'sport',
          react:{1:"smile|へえ、{picked}やってるんだ！ちょっと意外かも",3:"happy|{picked}！いいね、今度見せてよ。…あ、私も負けないからね？"}},
        {id:'見る派', kw:['見る','観る','観戦','ゲーム'], delta:2, react:"smile|見る派なんだ。応援するのも楽しいよね"},
        {id:'やってない', kw:['やってない','してない','特にない','何も','帰宅部'], delta:0, react:"smile|そっか。じゃあ今度、軽くテニスでもやってみる？…なんて、勧誘しちゃった"},
        {id:'苦手', kw:['運動嫌い','運動は嫌い','スポーツ嫌い','運動苦手','運動は苦手','運動音痴','だるい'], delta:0,
          react:{1:"smile|そっか、苦手な人もいるよね。…でも体動かすと気持ちいいよ？",3:"tease|えー、もったいない。今度テニス教えてあげよっか？スパルタだけど"}}
      ]
    },
    { id:'sweets', label:'甘いもの好き？', min:2, max:5, reactName:"happy|{detail}！いいよね、おいしそう。今度食べてみたいな",
      talk:"happy|ねえ、{name}くんって甘いもの好き？私、実はすっごく好きで。特にいちご大福には目がないの",
      rules:[
        {id:'失礼', kw:['太る','太るよ','ブタ','豚','カロリー'], delta:-8, react:"cold|…{name}くん、それ女の子に言っちゃだめなやつだよ"},
        {id:'誘う', kw:['一緒に','行こう','食べに行','連れて','おごる','奢る','今度'], delta:6, promise:'sweets',
          react:{2:"surprised|え、ほんと？…ふふ、じゃあ甘いもの巡り、付き合ってもらおうかな",4:"tease|それってデートのお誘い？…なーんて。でも、楽しみにしとくね"}},
        {id:'大福に乗る', kw:['いちご大福','大福','和菓子'], delta:6, react:"happy|わかる！？いちごの酸っぱさとあんこの甘さがね…あ、ごめん。熱く語っちゃった"},
        {id:'苦手', kw:['苦手','嫌い','食べない'], delta:0, react:"smile|そっか、苦手なんだ。じゃあ私が{name}くんの分まで食べてあげる"},
        {id:'好きな甘いもの', kw:SWEETS, delta:4, memo:'food', react:"happy|{picked}！いいよね〜。{name}くんとは話が合いそう"},
        {id:'好き', kw:['好き','大好き','よく食べ'], delta:4, react:"smile|ほんと？よかった、甘いもの仲間だね"}
      ]
    },
    { id:'exam', label:'テストの自信', min:2, max:5,
      talk:{2:"troubled|もうすぐ期末テストが返ってくるね。{name}くんは自信ある？",3:"tease|テスト返し、{name}くんは余裕？…その顔は、余裕じゃない顔だ"},
      rules:[
        {id:'天才扱い', kw:['天才','頭いい','瑞希さんは余裕','花芽さんは余裕','学年トップ','一位','1位'], delta:-4, react:"troubled|…あはは。私も毎日普通に勉強してるだけだよ？天才とかじゃないってば"},
        {id:'教えてほしい', kw:['教えて','勉強教え','一緒に勉強','勉強会'], delta:6, promise:'study',
          react:{2:"smile|いいよ、私でよければ。図書室でやろっか",4:"tease|いいけど…私、教えるの厳しいよ？泣いても知らないからね"}},
        {id:'頑張る', kw:['頑張る','がんばる','勉強してる','やってる'], delta:4, react:"happy|えらい！そういうの、ちゃんと結果に出るよ"},
        {id:'範囲を聞く', kw:['範囲','どこまで','どこから'], delta:2, react:"smile|数学は教科書の3章まで、英語は単語テストもあるよ。…ちゃんとメモしてね？"},
        {id:'自信ある', kw:['自信ある','あるかも','あるよ','あると思','まあまあ','そこそこ','余裕','ばっちり','完璧'], delta:2, react:"surprised|おお、頼もしい。じゃあ点数勝負する？負けたらジュースおごりね"},
        {id:'自信ない', kw:['自信ない','ないかも','ないよ','微妙','びみょう','やばい','無理','赤点','全然','まずい'], delta:2,
          react:{2:"smile|正直でよろしい。…一緒にがんばろ？",3:"tease|ふふ、正直すぎ。しょうがないなあ、ノート見せてあげよっか？"}}
      ]
    },
    { id:'tease', label:'【イジり】私のこと探してた？', min:3, max:5,
      talk:{3:"tease|最近よく会うね。…もしかして{name}くん、私のこと探してた？なーんて",4:"tease|また会った。これで今週何回目？…{name}くん、私のこと好きすぎじゃない？ふふ、冗談だよ"},
      rules:[
        {id:'冗談で返す', kw:['運命','偶然','たまたま','ぐうぜん','うんめい','そっちこそ','瑞希さんこそ','花芽さんこそ','ストーカー','GPS','どうかな','さあね','ご想像','バレてた'], delta:6,
          react:{3:"happy|あはは！そう返してくる？{name}くん、結構言うね",4:"tease|ふーん、そういうこと言うんだ。…ちょっとドキッとしたじゃん、ばか"}},
        {id:'素直に認める', kw:['会いたかった','探してた','そうだよ','バレた','ばれた','正解'], delta:6,
          react:{3:"surprised|えっ…。そ、そこは否定するとこでしょ。…もう、調子狂うなあ",4:"shy|…っ。ず、ずるい。そういうの急に言うの禁止"}},
        {id:'軽く否定', kw:['そんなことない','ないない','そんなことないよ'], delta:0, react:"tease|ふーん？…ほんとかなあ"},
        {id:'全力で否定', kw:['違う','ちがう','ちげー','自意識過剰','うぬぼれ','自惚れ','勘違い','そんなわけ','ありえない'], delta:-4, react:"troubled|…え、そんな全力で否定しなくても。冗談だったのに…"}
      ],
      react:{normal:"smile|…あれ、反応薄い。スベっちゃった？"}
    },
    { id:'cooking', label:'【秘密】料理が苦手', type:'consult', min:3, max:5,
      talk:"shy|…ねえ、誰にも言わないって約束できる？実は私…料理が壊滅的に苦手なの。この前、卵焼きが炭になった",
      rules:[
        {id:'性別で決めつけ', kw:['女子なのに','女の子なのに','女なのに','嫁に行け','お嫁'], delta:-8, react:"sad|…そういうの、ちょっと嫌だな"},
        {id:'言いふらす', kw:['言いふらす','みんなに言','バラす','ばらす','拡散'], delta:-6, react:"troubled|ちょっと！絶対だめだからね！？…冗談、だよね？"},
        {id:'一緒に練習', kw:['教える','教えよう','教えてあげ','一緒に作','練習','手伝','付き合う'], delta:8, promise:'cooking',
          react:{3:"surprised|え、{name}くん料理できるの？…じゃあ、先生お願いしてもいい？",4:"shy|…じゃあ今度、調理室借りて練習しよっか。…二人で。なんて、だめ？"}},
        {id:'ギャップを肯定', kw:['かわいい','可愛い','意外','ギャップ','親近感','安心'], delta:6, react:"shy|か、かわいいって…。もう、からかわないでよ。…でも、ちょっと安心した"},
        {id:'秘密を守る', kw:['言わない','秘密','内緒','約束','黙って'], delta:4, react:"smile|ありがと。{name}くんなら大丈夫って思ったんだ"},
        {id:'仲間', kw:['俺も','僕も','私も','自分も','仲間'], delta:4, react:"happy|え、ほんと？…なんだ、仲間じゃん。ちょっと安心した"},
        {id:'気にしない', kw:['気にしない','大丈夫','誰にでも','苦手なこと','完璧じゃなくて'], delta:4, react:"smile|…うん。そう言ってもらえると、なんか気が楽になる"},
        {id:'笑う', kw:['笑','ウケる','うける','ダサ','だっさ','炭って','www'], delta:-2, react:"troubled|もー、笑わないでよ。本気で悩んでるんだから"}
      ]
    },
    { id:'cafe', label:'【デートのきっかけ】新しいカフェ', min:4, max:5,
      talk:"shy|今週末、駅前に新しいカフェができるんだって。いちごのパフェが有名らしくて…。誰か一緒に行ってくれる人、いないかなー",
      rules:[
        {id:'他の人に振る', kw:['誰か誘','誘ってみたら','誰かと','友達と','友達誘','一人で','ひとりで','行けば','行ってくれば','興味ない'], delta:-6, react:"sad|…そっか。うん、友達誘ってみる"},
        {id:'誘う', kw:['一緒に','行こう','行きたい','行ってみたい','行ってみよう','空いてる','俺が','僕が','私が','行く','連れて','付き合う','立候補','誘って'], delta:8, special:'date'}
      ],
      react:{normal:"troubled|…もう、鈍いなあ"}
    },
    /* ---- 序盤（Lv1〜2）から出る、学校の日常の話題 ---- */
    { id:'lunch', label:'お昼ごはん', min:1, max:5, reactName:"smile|{detail}？おいしそう。今度食べてみたいな",
      talk:{1:"smile|{name}くん、今日のお昼なに食べた？私は購買のパン。…争奪戦、すごかった",3:"smile|ねえ、今日のお昼なに食べた？私は購買のメロンパン。…最後の1個、取れたんだ"},
      retry:"smile|…えっと、お昼なに食べたのかなって話なんだけど", answerVerbs:['食べ','食べた','ハマって','はまって','かな','だよ','にした'],
      vocab:['昼','お昼','ご飯','ごはん','食べ','おなか','お腹','腹','購買','弁当'], relatedReact:"smile|ふふ、お昼ってなんか楽しみだよね",
      rules:[
        {id:'食べてない', kw:['食べてない','抜いた','食べ忘れ','食べる暇','まだ食べて'], delta:2,
          react:{1:"troubled|え、食べてないの？ちゃんと食べなきゃだめだよ",3:"troubled|えー、食べてないの？…はい、これ。飴あげる"}},
        {id:'お弁当', kw:['弁当'], delta:4, react:{1:"smile|お弁当なんだ！自分で作ってるの？",3:"tease|お弁当！？…まさか、自分で作ってるの？私より料理うまかったらどうしよう"}},
        {id:'購買仲間', kw:['購買','メロンパン','焼きそばパン','パン'], delta:4, react:"happy|購買仲間だ！…あそこ、昼休みすぐ行かないと売り切れちゃうよね"},
        {id:'学食', kw:['学食','食堂'], delta:4, react:"smile|学食派なんだ。あそこのカレー、おいしいよね"},
        {id:'コンビニ', kw:['コンビニ'], delta:2, react:"smile|コンビニ派なんだ。新作のお菓子とか、つい買っちゃうよね"},
        {id:'食べ物名', kw:FOODS, delta:4, react:{1:"smile|{picked}かあ、いいなあ。おいしそう",3:"happy|{picked}！いいなあ…聞いたらお腹すいてきちゃった"}}
      ]
    },
    { id:'morning', ask:"troubled|目覚まし、三つかけてるんだけど…全部止めちゃうの。…無意識に", label:'朝が苦手', min:1, max:5,
      talk:{1:"troubled|…ふぁ。ごめん、あくび出ちゃった。朝ちょっと苦手で…{name}くんは朝強い？",3:"troubled|…ふぁ。今日も目覚まし3回止めちゃった。{name}くんって朝強いほう？"},
      retry:"troubled|…えっと、朝起きるの苦手って話なんだけど",
      vocab:['朝','起き','眠','寝','目覚まし','アラーム','あくび','夜'], relatedReact:"smile|ふふ、朝ってほんと眠いよね",
      rules:[
        {id:'目覚まし', kw:['目覚まし','アラーム','スヌーズ'], delta:4, react:"tease|目覚まし何個かけてる？…私は3個。それでも起きれないの"},
        /* 瑞希が朝に弱いことへの感想（「瑞希でも朝弱いんだ」）。「朝が弱い」（主人公も弱い）より先に見る */
        {id:'意外', kw:['意外','副会長なのに','完璧じゃない','瑞希でも','瑞希も朝','瑞希にも','でも朝弱','でも朝苦手'], delta:2, alone:true, react:{1:"troubled|…い、意外でしょ。内緒ね",3:"shy|…意外でしょ。みんなには内緒だよ"}},
        {id:'気遣う', kw:['無理しない','無理せず','無理すんな','むりしない','体に気をつけ','体壊','からだに気をつけ'], delta:3,
          react:{1:"shy|…ありがと。ふふ、明日はちゃんと起きられるように頑張るね",3:"shy|…うん、ありがと。{name}くんにそう言われると、がんばれそう"}},
        {id:'朝が弱い', kw:['強くない','得意じゃない','弱い','苦手','起きれない','起きられない','眠い','ギリギリ','二度寝','遅刻','ねむい'], delta:4,
          react:{1:"smile|仲間だ…！ふふ、ちょっと安心した",3:"happy|やっぱり？仲間だね。…朝の授業、眠いよね"}},
        {id:'朝が強い', kw:['強い','早起き','得意','すぐ起き','余裕','平気'], delta:4,
          react:{1:"surprised|え、すごい…！何かコツとかある？",3:"surprised|えー、いいなあ。…今度モーニングコールしてよ。なんて"}},
        {id:'コツ', kw:['早く寝','夜更かし','カーテン','朝日','コーヒー','光'], delta:4, react:"smile|なるほど…。今日からやってみる。…たぶん"}
      ]
    },
    { id:'weekendPlan', label:'週末の予定', min:1, max:5, noPromise:true,
      talk:{1:"smile|もうすぐ週末だね。{name}くんは何か予定ある？私は日曜日に、部活の練習試合なんだ",3:"smile|ねえ、週末なにするの？私は日曜日に練習試合。…勝てるかなあ"},
      retry:"smile|…えっと、週末の予定の話なんだけど",
      vocab:['週末','土曜','日曜','休み','予定','試合','練習'], relatedReact:"smile|ふふ、週末って楽しみだよね",
      rules:[
        {id:'応援に行く', kw:['応援に行','見に行','観に行','見に行っても','応援しに','見たい'], delta:8,
          react:{1:"surprised|え、来てくれるの？…ふふ、ちょっと緊張するかも",3:"shy|え、見に来てくれるの？…じゃあ、絶対勝たなきゃ"}},
        {id:'励ます', kw:['頑張','がんば','勝てる','勝てるよ','ファイト','応援してる'], delta:4, react:"happy|ありがと！…ふふ、{name}くんに言われると頑張れそう"},
        {id:'バイト', kw:['バイト'], delta:4, react:"surprised|バイトしてるの？えらい…！何のバイト？"},
        {id:'部活', kw:['部活','練習','試合','大会'], delta:4, react:"smile|{name}くんも部活なんだ。お互い頑張ろうね"},
        {id:'勉強', kw:['勉強','塾','宿題'], delta:4, react:"smile|えらい…。私も練習のあと、ちょっとはやらなきゃ"},
        {id:'出かける', kw:['遊び','出かけ','買い物','映画','カラオケ','旅行','友達と'], delta:4, react:"smile|いいなあ、楽しんできてね。…どこ行ったか、今度教えてよ"},
        {id:'のんびり', kw:['家','ゴロゴロ','寝る','ダラダラ','のんびり','特にない','何もない','予定ない','予定はない'], delta:2,
          react:{1:"smile|それも大事だよね。ゆっくり休んで",3:"tease|ふふ、のんびりかあ。…ちょっとうらやましいかも"}}
      ]
    },
    { id:'seat', ask:"smile|窓際の、後ろから二番目！…外がよく見えて、ちょっと眠くなっちゃうのが困りものだけど", label:'席替え', min:1, max:5,
      talk:{1:"happy|今日ね、席替えだったんだ。窓際の席になれたの！{name}くんのクラスは、席替えまだ？",3:"happy|聞いて、席替えで窓際ゲットしたの！…{name}くんは今どのへんの席？"},
      retry:"smile|…えっと、席替えの話なんだけど",
      vocab:['席','窓','前','後ろ','隣','席替え','クラス','教室'], relatedReact:"smile|ふふ、席替えってちょっとドキドキするよね",
      rules:[
        {id:'一番前', kw:['一番前','前の席','教卓','先生の前','最前列'], delta:4, react:{1:"smile|一番前かあ…。先生と目が合っちゃうやつだ",3:"tease|一番前！？…ふふ、居眠りできないね"}},
        {id:'席の場所', kw:['一番後ろ','後ろの席','廊下側','真ん中','後ろ','窓際の席になった','俺も窓際','僕も窓際'], delta:4, react:"smile|{picked}なんだ。…いい席だね"},
        {id:'隣の席', kw:['隣の席','隣','近くの席'], delta:4, react:{1:"smile|隣の人と仲良くなれるといいね",3:"tease|…隣の席だったら、毎日話せたのにね。なんて"}},
        {id:'よかったね', kw:['よかった','いいな','いいね','うらやま','羨ま','最高'], delta:4, react:"happy|でしょ？授業中、外見ちゃいそう。…あ、ちゃんと聞くけどね"},
        {id:'まだ', kw:['まだ','してない','やってない','ずっと同じ'], delta:2, react:"smile|そうなんだ。いい席になれるといいね"}
      ]
    },
    { id:'studyPlace', label:'勉強する場所', min:2, max:5,
      talk:{2:"smile|テスト前って、図書室すごく混むんだよね。{name}くんは、勉強どこでする派？",3:"smile|ねえ、{name}くんって勉強どこでする派？私は図書室なんだけど、最近混んでて"},
      retry:"smile|…えっと、勉強どこでする派かなって話なんだけど",
      vocab:['勉強','図書','家','テスト','カフェ','教室','集中'], relatedReact:"smile|ふふ、勉強場所って大事だよね",
      rules:[
        {id:'一緒に', kw:['一緒に','教えて','隣で'], delta:6, promise:'study',
          react:{2:"smile|一緒に？…いいよ、図書室でやろっか",3:"happy|一緒に勉強する？…ふふ、サボったら怒るからね"}},
        {id:'図書室', kw:['図書室','図書館'], delta:6, react:{2:"smile|図書室派なんだ！じゃあ、どこかで会ってるかもね",3:"happy|図書室派なんだ。…じゃあ今度、席取っといてあげる"}},
        {id:'しない', kw:['しない','してない','やらない','一夜漬け','直前'], delta:0,
          react:{2:"surprised|え、しないの！？…それで点取れてたらずるいなあ",3:"tease|えー、一夜漬け派？…今度一緒にやる？見張っててあげる"}},
        {id:'家', kw:['家','自分の部屋','部屋'], delta:4, react:"smile|家派なんだ。…私、家だとすぐ寝ちゃうから、すごいなあ"},
        {id:'カフェ', kw:['カフェ','ファミレス','マック','スタバ'], delta:4, react:"smile|{picked}かあ。ちょっと大人っぽいね"},
        {id:'学校', kw:['教室','学校','自習室'], delta:4, react:"smile|学校で済ませちゃう派なんだ。えらい"}
      ]
    },
    { id:'rain', label:'雨で傘がない', min:1, max:5, rain:true,
      talk:{1:"troubled|あ…雨、降ってきちゃった。今日に限って傘忘れちゃったんだよね",3:"troubled|うわ、雨だ…。傘持ってきてないのに。{name}くん、天気予報見てた？"},
      rules:[
        {id:'突き放す', kw:['自業自得','知らない','知らん','濡れて帰','走れば','走って帰れば'], delta:-4, react:"sad|…だよね。うん、走って帰る"},
        {id:'傘に入れる', kw:['傘貸','貸そうか','貸そっか','貸してあげ','貸すよ','使って','使う','入れてあげ','一緒に入','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ'], delta:8,
          react:{1:"surprised|え、いいの？…じゃあ、お言葉に甘えちゃおうかな。ありがとう",3:"shy|…じゃあ、駅まで入れてもらおうかな。{name}くん、肩濡れてない？…ちゃんとこっち寄って"}},
        {id:'雨宿り', kw:['止むまで','やむまで','待とう','待つ','雨宿り','通り雨'], delta:4, react:"smile|そうだね、ちょっと待ってみよっか。…それまで話し相手になってね"},
        {id:'コンビニ', kw:['コンビニ','買う','買いに','買えば'], delta:4, react:"smile|あ、そっか。コンビニで買えばいいんだ。…一緒に来てくれる？"},
        {id:'心配', kw:['大丈夫?','風邪','冷える','濡れちゃう','寒く'], delta:4, react:"smile|心配してくれるの？ありがと。風邪ひかないようにしなきゃ"}
      ]
    },
    { id:'movie', ask:"shy|遠距離恋愛の話なんだけど…最後に駅で再会するシーンで、もうだめだった", label:'最近観た映画', min:2, max:5,
      talk:{2:"smile|{name}くんって、最近映画とか観た？私、週末に恋愛映画観たんだけど、最後に泣いちゃって",3:"shy|ねえ聞いて。週末に恋愛映画観たんだけど…最後、映画館で号泣しちゃった。ちょっと恥ずかしい"},
      rules:[
        {id:'からかう', kw:['泣き虫','ウケる','子供か','子どもか'], delta:-2, react:"troubled|もー、笑わないでよ。ほんとにいい話だったんだから"},
        {id:'一緒に観たい', kw:['一緒に','観に行','見に行','今度','連れて'], delta:6, promise:'movie',
          react:{2:"surprised|え、一緒に？…ふふ、じゃあ次は泣かないように気をつけなきゃ",4:"shy|…いいよ。でも隣で泣いても、笑わないって約束してね"}},
        {id:'観た', kw:['観た','見た','観てる','見てる','観に行った','見に行った'], delta:4,
          react:"smile|観たんだ！何観たの？今度感想聞かせて",
          reactDetail:"happy|{detail}観たんだ！どうだった？…あとでゆっくり感想聞かせてね"},
        {id:'共感', kw:['わかる','分かる','泣ける','感動','いい話','泣いちゃう','泣く','素敵'], delta:4,
          react:{2:"happy|でしょ？ああいうの弱いんだよね",3:"happy|わかってくれる？{name}くん、実は涙もろいタイプでしょ"}},
        {id:'タイトルを聞く', kw:['なんて映画','何の映画','タイトル','なんていう','何観た','何見た','どんな映画','どんな話'], delta:4, react:"smile|『きみと見た夏の空』っていうの。ラストがほんとに泣けるんだよ"},
        {id:'観てない', kw:['観てない','見てない','観ない','見ない','行ってない'], delta:0, react:"smile|そっか。じゃあ今度おすすめ教えてあげる。ハンカチ必須だけど"}
      ]
    },
    { id:'kouhai', ask:"smile|テニス部の一年生の子なんだ。…試合で緊張しちゃって、うまく打てないって", label:'後輩からの相談', type:'consult', min:2, max:5,
      talk:"troubled|部活の後輩にね、『先輩みたいにうまくなれない』って泣かれちゃって…。{name}くんなら、なんて声かける？",
      rules:[
        {id:'突き放す', kw:['知らない','知らん','才能','向いてない','辞め','やめれば','諦め'], delta:-4, react:"troubled|…うーん、それはちょっと厳しすぎるかも"},
        {id:'完璧扱い', kw:['瑞希さんが教えれば','瑞希さんなら','花芽さんなら','天才だから'], delta:-2, react:"troubled|私だって最初は全然だったんだけどな…"},
        {id:'寄り添う', kw:['話を聞','聞いてあげ','そばに','一緒に練習','付き合ってあげ','見てる人','気持ち'], delta:6,
          react:"surprised|…そっか。答えを言うより、まず話を聞いてあげるのが大事だよね。{name}くんに聞いてよかった"},
        {id:'努力を認める', kw:['努力','頑張ってる','がんばってる','続け','練習してる','上手くなってる','うまくなってる','成長'], delta:6,
          react:"happy|うん、それ！ちゃんと頑張ってるの、私知ってるもん。明日そう言ってみる"},
        {id:'経験を話す', kw:['最初は','下手だった','先輩も','昔は'], delta:6, react:"surprised|…あ、それいいかも。私も最初は全然サーブ入らなかったもん。その話、してみる"},
        {id:'厳しくする', kw:['厳しく','甘やかさ','ビシッと'], delta:0, react:"troubled|うーん…厳しくするのも大事かもだけど、今は泣いちゃってるからなあ"},
        {id:'励ます', kw:['大丈夫','焦らなくて','ゆっくり','自分のペース','比べなくて','いつか'], delta:4, react:"smile|自分のペースでいい、か。…うん、いい言葉。借りちゃおっと"}
      ]
    },
    { id:'festival', label:'文化祭の出し物', min:3, max:5,
      talk:"smile|二学期の文化祭の出し物、夏休み前に決めなきゃいけないのに、うちのクラスまだ決まらなくて。{name}くんなら何がいいと思う？",
      rules:[
        {id:'どうでもいい', kw:['どうでもいい','なんでもいい','何でもいい','興味ない','めんどくさ'], delta:-4, react:"troubled|えー、一緒に考えてよ。副会長、結構困ってるんだから"},
        {id:'お化け屋敷', kw:['お化け屋敷','おばけ屋敷','ホラー','肝試し'], delta:2, react:"surprised|お、お化け屋敷…？い、いいと思うよ。私は受付やるから。…中には絶対入らないけど"},
        {id:'一緒に回る', kw:['一緒に回','一緒に見','案内','当日'], delta:6, promise:'festival',
          react:{3:"happy|いいね、当日一緒に回ろうよ。生徒会の見回りってことにしちゃえばサボれるし",4:"shy|…じゃあ、当日の午後、空けとくね。約束だよ？"}},
        {id:'決め方', kw:['多数決','アンケート','みんなで','話し合'], delta:2, react:"smile|多数決かあ。それが一番もめないかもね"},
        {id:'出し物の案', kw:['喫茶','カフェ','劇','演劇','展示','屋台','クレープ','たこ焼き','焼きそば','縁日','謎解き','脱出','メイド','執事','ダンス','バンド','映画'], delta:4,
          react:"smile|{picked}か…いいかも！明日のホームルームで提案してみるね"}
      ]
    },
    { id:'photo', label:'【イジり】体育祭の写真', min:3, max:5,
      talk:"tease|この前の体育祭の写真、見ちゃった。{name}くん、リレーのときすっごい顔してたよ？…ふふ、保存しちゃった",
      rules:[
        {id:'本気で怒る', kw:['最低','うざ','ムカつく','むかつく','ふざけ'], delta:-4, react:"troubled|ご、ごめん…。そんなに嫌だった？すぐ消すね"},
        {id:'写真のこと聞く', kw:['写ってた','瑞希さんも','瑞希さんの写真'], delta:4, react:"tease|私？…私はちゃんと可愛く写ってたよ。{name}くんと違って"},
        {id:'冗談で返す', kw:['消して','送って','ちょうだい','俺にも','見せて','ひどい','恥ずかし','やめて','瑞希さんこそ','花芽さんこそ','そっちこそ','肖像権','交換','お返し'], delta:6,
          react:{3:"happy|あはは、やだ。これは私のお気に入りフォルダ行きだから",4:"tease|だーめ。…代わりに、今度ちゃんとした写真一緒に撮ってくれたら消してあげてもいいよ？"}},
        {id:'開き直る', kw:['かっこいい','イケメン','ベストショット','いい顔','全力'], delta:4, react:"tease|ふーん、自信あるんだ？…まあ、全力なのはちょっとかっこよかったけど"}
      ]
    },
    /* 呼び方の話題：2026-10-22 に外した（主人公とヒロインは、はじめから名前で呼び合う。off の話題は会話に出ない） */
    { id:'nickname', label:'【距離】呼び方', off:true, min:4, max:5,
      talk:"shy|ねえ、{name}くん。…いつまで『瑞希さん』って呼ぶの？別に、名前だけで呼んでくれてもいいんだけど",
      rules:[
        {id:'照れて断る', kw:['恥ずかし','無理','まだ','さん付け','さんのまま','このまま'], delta:2, react:"tease|ふーん、照れてるんだ？…じゃあ、呼べるようになるまで待っててあげる"},
        {id:'名前で呼ぶ', kw:['瑞希って','みずきって','じゃあ瑞希','わかった瑞希','わかった、瑞希','瑞希ちゃん','瑞希、','瑞希!'], delta:8,
          react:"shy|…っ。じ、自分で言っといてなんだけど、ちょっと照れるね。…うん、それでいい"},
        {id:'呼び方を返す', kw:['じゃあ俺も','僕のことも','俺のことも','呼び捨て','名前で呼んで'], delta:6,
          react:"shy|…えっと。じゃあ…{name}。…わ、やっぱり慣れない。しばらく練習させて"}
      ]
    },
    /* ---- 出来事の記憶の続き（前の会話の結果：good 良い／bad 悪い／none 特になし） ---- */
    { id:'f_rain_good', label:'【続き】雨の日（良い）', followOf:'rain', result:'good', min:1, max:5, lead:"smile|あ、そういえば…",
      talk:{1:"smile|この前の雨の日、傘のことありがとね。すごく助かっちゃった",3:"shy|この前、傘のことありがとね。…実はあのとき、ちょっとドキドキしてた。なんてね"},
      rules:[
        {id:'冷たい', kw:['あったっけ','別に','覚えてない','忘れた'], delta:-4, react:"troubled|…あ、そっか。覚えてないよね"},
        {id:'また頼って', kw:['また','次も','いつでも言って','頼って','送る'], delta:6, react:{1:"happy|ほんと？じゃあ、雨の日は{name}くんを頼りにしちゃおうかな",3:"shy|…じゃあ、次の雨の日も期待しちゃうからね？"}},
        {id:'照れ返し', kw:['ドキドキ','俺も','僕も','こっちこそ'], delta:6, react:"shy|…っ。そ、そういうこと言う？…もう"},
        {id:'気にしないで', kw:['気にしないで','当然','どういたしまして','大したこと','いつでも','よかった','良かった'], delta:4, react:"smile|ふふ、{name}くんってそういうとこ優しいよね"}
      ]},
    { id:'f_rain_bad', label:'【続き】雨の日（悪い）', followOf:'rain', result:'bad', min:1, max:5, lead:"troubled|…ねえ",
      talk:"sad|この前の雨の日、結局びしょ濡れで帰ったんだよね。…ちょっと寂しかったな",
      rules:[
        {id:'開き直る', kw:['知らない','自業自得','しょうがない','仕方ない'], delta:-6, react:"cold|…そっか。うん、わかった"},
        {id:'謝る', kw:['ごめん','悪かった','すまん','申し訳'], delta:6, react:"smile|…ううん、いいよ。ちゃんと謝ってくれたから、許してあげる"},
        {id:'次は助ける', kw:['次は','今度は','貸す','送る','入れて'], delta:4, react:"smile|…ほんと？じゃあ、次は期待してるからね"},
        {id:'心配', kw:['風邪','大丈夫','平気'], delta:4, react:"smile|うん、風邪はひかなかったよ。心配してくれるならいいや"}
      ]},
    { id:'f_rain_none', label:'【続き】雨の日（特になし）', followOf:'rain', result:'none', min:1, max:5, lead:"smile|あ、そういえば",
      talk:"smile|この前の雨の日、{name}くんはちゃんと帰れた？私、結局走って帰っちゃった",
      rules:[
        {id:'心配', kw:['大丈夫だった','風邪','濡れ','平気だった'], delta:6, react:"smile|うん、なんとか平気だった。心配してくれてありがと"},
        {id:'次は助ける', kw:['次は','今度','貸す','送る','入れて'], delta:6, react:"happy|え、ほんと？じゃあ次の雨の日は頼っちゃおうかな"},
        {id:'覚えてない', kw:['覚えてない','あったっけ','忘れ'], delta:-2, react:"troubled|えー、覚えてないの？…まあいいけど"},
        {id:'答える', kw:['帰れた','帰った','走って','大丈夫','傘あった','濡れた','濡れちゃった','びしょびしょ','びしょ濡れ','コンビニ','買った'], delta:2, react:"smile|そっか、{name}くんも大変だったんだね。…次の雨の日は、お互い気をつけようね"}
      ]},
    { id:'f_busy_good', label:'【続き】忙しい話（良い）', followOf:'busy', result:'good', min:1, max:5, lead:"smile|あ、そうだ",
      talk:{1:"smile|この前、忙しいって話したとき、気にかけてくれてありがと。あのあと、ちょっと頑張れたんだ",3:"smile|この前は愚痴聞いてくれてありがとね。{name}くんに話したら、なんか元気出たんだ"},
      rules:[
        {id:'冷たい', kw:['別に','覚えてない'], delta:-4, react:"troubled|…そっか"},
        {id:'喜ぶ', kw:['よかった','良かった','嬉しい','うれしい','また','いつでも'], delta:6, react:"happy|ふふ、じゃあまた疲れたら、{name}くんに話聞いてもらおっと"},
        {id:'気遣う', kw:['無理しないで','休んで','体調','大丈夫?'], delta:4, react:"smile|うん、ちゃんと休むようにする。ありがと"}
      ]},
    { id:'f_busy_bad', label:'【続き】忙しい話（悪い）', followOf:'busy', result:'bad', min:1, max:5, lead:"troubled|…あのさ",
      talk:"troubled|この前、忙しいって話したでしょ。…ちょっとだけ、冷たいなって思っちゃった",
      rules:[
        {id:'開き直る', kw:['知らない','関係ない','別に'], delta:-6, react:"cold|…うん。そうだよね"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"smile|…ううん。今こうして話してくれてるから、いいよ"},
        {id:'気遣う', kw:['無理しないで','大丈夫?','休んで','手伝'], delta:6, react:"surprised|…え。今度はちゃんと心配してくれるんだ。…ありがと"}
      ]},
    { id:'f_busy_none', label:'【続き】忙しい話（特になし）', followOf:'busy', result:'none', min:1, max:5, lead:"smile|そういえば",
      talk:"smile|最近ね、生徒会の仕事がやっと落ち着いてきたんだ。この前はバタバタしてたけど",
      rules:[
        {id:'ねぎらう', kw:['よかった','良かった','お疲れ','おつかれ','頑張った','えらい'], delta:6, react:"happy|ありがと。…ふふ、{name}くんに言われると頑張った甲斐あったかも"},
        {id:'気遣う', kw:['無理しないで','休んで','ゆっくり'], delta:4, react:"smile|うん、今週はちょっとのんびりするね"}
      ]},
    { id:'f_cooking_good', label:'【続き】料理の秘密（良い）', followOf:'cooking', result:'good', min:3, max:5, lead:"shy|…ねえ、ちょっといい？",
      talk:"smile|この前の料理の話…誰にも言ってないよね？実はあれから、ちょっとだけ練習してるんだ",
      rules:[
        {id:'からかう', kw:['炭','ウケる'], delta:-2, react:"troubled|もー、また笑う…"},
        {id:'食べたい', kw:['食べたい','味見','作って'], delta:6, react:{3:"shy|え、{name}くんが食べるの？…じゃあ、もうちょっと上手になったらね",4:"shy|…じゃあ、今度お弁当作ってこようかな。失敗しても文句言わないでね？"}},
        {id:'応援', kw:['すごい','えらい','頑張','応援','偉い'], delta:6, react:"happy|えへへ。…卵焼き、炭じゃなくなったよ。まだちょっと焦げるけど"},
        {id:'秘密を守る', kw:['言ってない','秘密','内緒','言わない'], delta:4, react:"smile|ふふ、ありがと。{name}くんに話してよかった"}
      ]},
    { id:'f_cooking_bad', label:'【続き】料理の秘密（悪い）', followOf:'cooking', result:'bad', min:3, max:5, lead:"troubled|…あのね",
      talk:"troubled|この前の料理の話…やっぱり、言わなきゃよかったかなって",
      rules:[
        {id:'追い打ち', kw:['炭','女子なのに','ウケる'], delta:-6, react:"sad|…もういい"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"smile|…ううん。謝ってくれたから、もういいよ"},
        {id:'受け止める', kw:['気にしない','大丈夫','かわいい','意外','練習'], delta:6, react:"surprised|…そう言ってくれるなら、よかった。ちょっと安心した"}
      ]},
    { id:'f_cooking_none', label:'【続き】料理の秘密（特になし）', followOf:'cooking', result:'none', min:3, max:5, lead:"smile|あ、そうそう",
      talk:"smile|この前話した料理のこと。昨日、目玉焼きに挑戦したんだ",
      rules:[
        {id:'結果を聞く', kw:['どうだった','できた','成功','どうなった','それで'], delta:6, react:"tease|聞いて驚かないでね…黄身が2つとも割れました。…でも焦げなかったよ！"},
        {id:'応援', kw:['すごい','えらい','頑張','いいね'], delta:4, react:"happy|えへへ、ありがと。ちょっとずつ頑張る"}
      ]},
    { id:'f_kouhai_good', label:'【続き】後輩の相談（良い）', followOf:'kouhai', result:'good', min:2, max:5, lead:"happy|ねえ、聞いて",
      talk:"happy|この前の後輩の話、覚えてる？{name}くんのアドバイス通りにしたら、元気になってくれたんだ",
      rules:[
        {id:'冷たい', kw:['別に','覚えてない'], delta:-4, react:"troubled|…あ、そっか。覚えてないか"},
        {id:'瑞希をほめる', kw:['瑞希さんのおかげ','瑞希さんが','先輩が','優しい先輩'], delta:6, react:"shy|え、私？…そ、そうかな。でも言葉をくれたのは{name}くんだから"},
        {id:'喜ぶ', kw:['よかった','良かった','嬉しい','うれしい'], delta:6, react:"happy|うん！ありがとね。{name}くんのおかげだよ"}
      ]},
    { id:'f_kouhai_bad', label:'【続き】後輩の相談（悪い）', followOf:'kouhai', result:'bad', min:2, max:5, lead:"troubled|…あのさ",
      talk:"troubled|この前の後輩の話…厳しいこと言うのもありなのかなって、ちょっと考えちゃった",
      rules:[
        {id:'押し通す', kw:['甘い','厳しく','才能','諦め'], delta:-4, react:"troubled|…うーん。私はやっぱり、そうは思えないかな"},
        {id:'考え直す', kw:['ごめん','言いすぎ','言い過ぎ','やっぱり','話を聞','寄り添'], delta:6, react:"smile|…うん、やっぱりそうだよね。聞いてあげるのが一番かなって、私も思う"},
        {id:'励ます', kw:['大丈夫','頑張'], delta:2, react:"smile|…ありがと。もうちょっと考えてみる"}
      ]},
    { id:'f_kouhai_none', label:'【続き】後輩の相談（特になし）', followOf:'kouhai', result:'none', min:2, max:5, lead:"happy|あ、そうそう",
      talk:"smile|この前話した後輩ね、今日の練習試合で1点取ったんだよ",
      rules:[
        {id:'瑞希をほめる', kw:['瑞希さんが','教えた','先輩の','指導'], delta:6, react:"shy|え、そんなことないよ。本人が頑張ったからだよ…でも、ちょっとうれしい"},
        {id:'喜ぶ', kw:['すごい','よかった','良かった','やった','おめでとう','えらい'], delta:6, react:"happy|でしょ！？もう自分のことみたいにうれしくて"}
      ]},
    { id:'f_festival_good', label:'【続き】文化祭（良い）', followOf:'festival', result:'good', min:3, max:5, lead:"happy|ねえねえ",
      talk:"happy|この前の文化祭の出し物の話、{name}くんの案、クラスで通ったよ！",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい'], delta:-6, react:"sad|…あ、そっか"},
        {id:'手伝う', kw:['手伝','準備','一緒に','やる'], delta:6, react:{3:"happy|ほんと？じゃあ買い出し一緒に行こ",4:"shy|…じゃあ、準備の日も当日も、ずっと一緒だね。…なんてね"}},
        {id:'喜ぶ', kw:['やった','よかった','良かった','嬉しい','すごい'], delta:6, react:"happy|ふふ、提案者として当日はちゃんと手伝ってもらうからね？"}
      ]},
    { id:'f_festival_bad', label:'【続き】文化祭（悪い）', followOf:'festival', result:'bad', min:3, max:5, lead:"troubled|…そういえばさ",
      talk:"troubled|文化祭の出し物、結局くじ引きで決まっちゃった。…この前、もうちょっと一緒に考えてほしかったな",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい','知らない'], delta:-6, react:"cold|…そっか。うん"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"smile|…ううん。当日、手伝ってくれたら許してあげる"},
        {id:'手伝う', kw:['手伝','準備','一緒に'], delta:6, react:"surprised|え、手伝ってくれるの？…じゃあ、この前のは帳消しにしてあげる"}
      ]},
    { id:'f_festival_none', label:'【続き】文化祭（特になし）', followOf:'festival', result:'none', min:3, max:5, lead:"smile|あ、そうだ",
      talk:"smile|文化祭の出し物、カフェに決まったんだ。…{name}くん、当日来てくれる？",
      rules:[
        {id:'行かない', kw:['行かない','行けない','忙しい','無理'], delta:-4, react:"sad|…そっか。残念"},
        {id:'行く', kw:['行く','来る','行きたい','絶対','もちろん'], delta:6, react:{3:"happy|ほんと？じゃあ、とびきりのおすすめ出してあげる",4:"shy|…待ってるね。私のシフトの時間、あとで教える"}},
        {id:'手伝う', kw:['手伝','準備'], delta:6, react:"happy|え、手伝ってくれるの？助かる！"}
      ]},
    { id:'f_movie_good', label:'【続き】映画（良い）', followOf:'movie', result:'good', min:2, max:5, lead:"smile|そういえばさ",
      talk:"smile|この前話してた映画、覚えてる？私、あれからもう1回観ちゃった",
      rules:[
        {id:'からかう', kw:['泣き虫','子供'], delta:-2, react:"troubled|もー、言うと思った"},
        {id:'誘う', kw:['一緒に','今度','観に行','見に行','連れて'], delta:6, promise:'movie', react:{2:"surprised|え、次は一緒に？…ふふ、考えとく",4:"shy|…うん、次は一緒に観よ。約束ね"}},
        {id:'感想を聞く', kw:['どうだった','泣いた','また泣','泣けた','よかった'], delta:4, react:"tease|…また泣いた。2回目なのに。笑わないでよ？"}
      ]},
    { id:'f_movie_bad', label:'【続き】映画（悪い）', followOf:'movie', result:'bad', min:2, max:5, lead:"troubled|…ねえ",
      talk:"troubled|この前映画の話したとき、ちょっとからかわれた気がしたんだけど…",
      rules:[
        {id:'追い打ち', kw:['泣き虫','子供','ウケる'], delta:-6, react:"cold|…もう映画の話しない"},
        {id:'謝る', kw:['ごめん','悪かった','冗談'], delta:6, react:"smile|…冗談ならいいよ。でも、本当にいい映画なんだからね？"},
        {id:'興味を持つ', kw:['観てみる','見てみる','教えて','おすすめ','タイトル'], delta:6, react:"happy|ほんと？じゃあタイトル教えるね。観たら感想聞かせて"}
      ]},
    { id:'f_movie_none', label:'【続き】映画（特になし）', followOf:'movie', result:'none', min:2, max:5, lead:"smile|あ、そうそう",
      talk:"smile|この前、映画の話したでしょ。実は今度、続編やるんだって",
      rules:[
        {id:'誘う', kw:['一緒に','観に行','見に行','連れて','今度'], delta:6, promise:'movie', react:{2:"surprised|え、一緒に？…ふふ、じゃあ公開日調べとくね",4:"shy|…うん、一緒に行こ。楽しみにしてる"}},
        {id:'興味を持つ', kw:['観たい','見たい','気になる','楽しみ','いいね'], delta:4, react:"happy|でしょ？絶対観なきゃ"}
      ]},
    { id:'promise', label:'【約束】約束の確認', promiseCheck:true, min:1, max:5, lead:"smile|あ、そうだ",
      talk:"smile|{name}くん、{promise}って約束…覚えてる？",
      rules:[
        {id:'忘れていた', kw:['忘れ','なんだっけ','覚えてない','そんな約束','したっけ'], delta:-4, react:"troubled|…えー、忘れてたの？ちょっとショックなんだけど"},
        {id:'行けない', kw:['行けなく','行けない','無理になった','無理','やめ','キャンセル'], delta:-6, react:"sad|…そっか。残念"},
        {id:'覚えている', kw:['覚えてる','もちろん','楽しみ','行こう','いつにする','いつ','空いてる','約束'], delta:6, react:{1:"happy|よかった、覚えててくれて。…ふふ、楽しみにしてるね",4:"shy|…覚えててくれたんだ。じゃあ、ちゃんと予定立てよ？"}}
      ]},
    /* ---- 瑞希のメモ帳を使った話題（前の会話で覚えたことから） ---- */
    { id:'mf_food', label:'【メモ帳】好きな食べ物のお店', factKey:'food', min:2, max:5, lead:"smile|あ、そうだ",
      talk:"smile|この前{name}くん、{fact}が好きって言ってたでしょ？駅前に{fact}のおいしいお店があるんだって",
      rules:[
        {id:'興味ない', kw:['興味ない','別に','どうでもいい'], delta:-2, react:"troubled|…あ、そっか。今はそんな気分じゃないか"},
        {id:'誘う', kw:['一緒に','行こう','行かない','今度','連れて'], delta:6, promise:'meal', react:{2:"surprised|え、一緒に？…ふふ、いいよ。約束ね",4:"shy|…うん、行きたい。{name}くんの好きなもの、一緒に食べたいな"}},
        {id:'行きたい', kw:['行きたい','どこ','気になる','知らなかった','いいね','覚えて'], delta:4, react:"happy|でしょ？ちゃんと覚えてたんだから。…場所、あとで教えるね"}
      ]},
    { id:'mf_hobby', label:'【メモ帳】趣味を教えて', factKey:'hobby', min:2, max:5, lead:"smile|そういえば",
      talk:"smile|{name}くんの好きな{fact}、私もちょっと気になってきたんだ。…今度、教えてくれる？",
      rules:[
        {id:'断る', kw:['嫌','やだ','めんどくさ','無理'], delta:-2, react:"troubled|…あ、そっか。ごめんね"},
        {id:'教える', kw:['教える','いいよ','もちろん','一緒に','今度','おすすめ'], delta:6, promise:'hobby', react:"happy|ほんと？やった。…{name}くんの好きなもの、知りたかったんだ"}
      ]},
    { id:'mf_birthday', label:'【メモ帳】誕生日のプレゼント', factKey:'birthday', min:3, max:5, lead:"shy|…ねえ",
      talk:"shy|{name}くん、誕生日{fact}だったよね。…何か欲しいものとかある？",
      rules:[
        {id:'瑞希から', kw:['瑞希さんから','なんでも嬉しい','気持ちだけ','瑞希さんが選','一緒に'], delta:6, react:"shy|…もう、そういうのずるい。…ちゃんと考えとくね"},
        {id:'答える', kw:['ゲーム','本','お菓子','服','漫画','イヤホン','靴','財布','なんでも','欲しい'], delta:4, react:"smile|ふふ、メモしとく。…楽しみにしててね"}
      ]},
    { id:'memory', label:'【記憶】前に言ってたこと', min:2, max:5, needsMemo:true,
      talk:"smile|そういえば{name}くん、前に{memo}が好きって言ってたよね。…ちゃんと覚えてるでしょ？",
      rules:[
        {id:'忘れてる', kw:['言ったっけ','覚えてない','忘れた'], delta:0, react:"tease|えー、自分で言ったのに忘れてる。…じゃあ私だけ覚えてたってこと？なんか悔しい"},
        {id:'覚えていて喜ぶ', kw:['覚えて','うれし','嬉し','よく覚え','びっくり'], delta:6, react:"happy|ふふ、{name}くんの話は結構ちゃんと聞いてるんだよ？"},
        {id:'肯定', kw:['そうそう','うん','好き','まだ','そうだよ'], delta:4, react:"smile|やっぱり。今度おすすめ教えてね"}
      ]
    }
  ];

  /* ---------- 組み合わせ式の話題：「好きな〇〇ある？」のような質問系の話題を、型 × 題材で作る ---------- */
  /* 題材：言葉、答えの例（辞書）、答えを拾う動詞、瑞希自身の好み、一緒にすること、試すこと、「しない」の言い方 */
  const COMBO_SUBJECTS = {
    movie:{memoKey:'movie', favItem:'恋愛', reactName:"smile|{detail}？まだ観たことないかも。今度観てみるね", vocab:['映画','観','見','おすすめ','ハマ'], word:'映画', memo:'hobby',
      items:['アクション','恋愛','ホラー','SF','アニメ','コメディ','ミステリー','ジブリ','ディズニー','洋画','邦画','ヒーロー'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'最近、何か映画観た？',
      fav:"smile|私は恋愛ものかな。ベタだけど、最後に泣けるやつが好き", together:'観に行こうよ', tryIt:'観てみる',
      none:['観ない','見ない','観てない','見てない']},
    music:{memoKey:'music', favItem:'ピアノ', reactName:"smile|{detail}？今度聴いてみるね。どの曲がおすすめ？", vocab:['音楽','曲','歌','聴','聞','おすすめ','ハマ'], word:'音楽', memo:'hobby',
      items:['ロック','ポップ','J-POP','アニソン','ボカロ','クラシック','ピアノ','K-POP','洋楽','邦楽','バンド','アイドル','ヒップホップ','ジャズ'],
      verbs:['聴','聞','好き','すき','かな','ハマって'], recent:'最近、何かいい曲見つけた？',
      fav:"smile|私は最近ピアノの曲ばっかり聴いてる。勉強中に流すと集中できるんだ", together:'カラオケ行こうよ', tryIt:'聴いてみる',
      none:['聴かない','聞かない','聴いてない','聞いてない']},
    food:{favItem:'いちご大福', reactName:"smile|{detail}かあ。おいしいよね。今度食べてみようかな", vocab:['食べ','おいし','美味','料理','おすすめ'], word:'食べ物', memo:'food',
      items:FOODS.concat(SWEETS),
      verbs:['食べ','好き','すき','かな'], recent:'最近、何かおいしいもの食べた？',
      fav:"happy|私はやっぱりいちご大福！もちもちの中に、甘酸っぱいいちご。…最高だよね", together:'食べに行こうよ', tryIt:'食べてみる',
      none:['食べてない','特にない']},
    game:{memoKey:'game', favItem:'パズル', reactName:"smile|{detail}？やったことないかも。今度教えてね", vocab:['ゲーム','やって','プレイ','おすすめ','ハマ'], word:'ゲーム', memo:'hobby',
      items:['RPG','アクション','パズル','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','ストラテジー','カードゲーム','モンハン','マイクラ','スプラ','ドラクエ','ホラーゲーム','ボードゲーム'],
      verbs:['やって','して','やる','プレイ','好き','すき','かな','ハマって'], recent:'最近、何かゲームやってる？',
      fav:"shy|実は私、パズルゲームならちょっとだけ得意なんだ。…内緒ね", together:'一緒にやろうよ', tryIt:'やってみる',
      none:['やらない','しない','やってない']},
    book:{memoKey:'book', favItem:'ミステリー', reactName:"smile|{detail}？今度読んでみるね", vocab:['本','読','小説','作家','おすすめ','ハマ'], word:'本', memo:'hobby',
      items:['小説','漫画','マンガ','ミステリー','ラノベ','エッセイ','推理','ファンタジー','恋愛小説','図鑑','SF','純文学','ホラー','作家','少年漫画','少女漫画','ジャンプ','歴史小説','青春小説'],
      verbs:['読ん','読む','好き','すき','かな','ハマって'], recent:'最近、何か本読んだ？',
      fav:"smile|私はミステリーが好き。犯人を当てながら読むのが楽しいの", together:'本屋さん行こうよ', tryIt:'読んでみる',
      none:['読まない','読んでない']},
    anime:{memoKey:'anime', favItem:'ジブリ', reactName:"smile|{detail}？まだ観たことないかも。今度観てみるね", vocab:['アニメ','観','見','おすすめ','ハマ'], word:'アニメ', memo:'hobby',
      items:['ジブリ','ディズニー','ロボット','日常系','バトル','恋愛','異世界','スポーツ','ラブコメ','ガンダム','深夜アニメ','アニメ映画'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'最近、何かアニメ観てる？',
      fav:"smile|私、アニメはあんまり詳しくないんだけど…ジブリは全部観たよ", together:'一緒に観ようよ', tryIt:'観てみる',
      none:['観ない','見ない','観てない','見てない']}
  };
  /* 型：瑞希のセリフと、答えの言葉に当たったときの反応 */
  const COMBO_TEMPLATES = {
    fav:{label:'好きな{word}ある？', min:1, talk:"smile|{name}くんって、好きな{word}とかある？",
      item:{1:"smile|{picked}！いいね。{name}くんっぽいかも",3:"happy|{picked}かあ。…ふふ、なんか{name}くんのこと、ちょっと分かった気がする"}},
    recent:{label:'最近{word}した？', min:1, talk:"smile|{recent}",
      item:"smile|{picked}！いいなあ。…今度くわしく聞かせて"},
    recommend:{label:'おすすめの{word}は？', min:2, talk:"smile|ねえ、{name}くんのおすすめの{word}ってある？最近ちょっと探してて",
      item:"happy|{picked}か…メモしとく！今度{tryIt}ね"},
    share:{label:'瑞希の好きな{word}の話', min:2, talk:"{fav}。…{name}くんは？",
      item:"happy|{picked}！…ふふ、私とはちょっと違うけど、それもいいね"}
  };
  /* 手書きの話題と重なる組み合わせは作らない（「最近映画観た？」は「最近観た映画」の話題がある） */
  const COMBO_SKIP = ['recent_movie'];
  /* 主人公の質問と題材の関係（この質問をされたら、その題材の組み合わせ話題はその会話で出さない） */
  const COMBO_BLOCK_BY_QUESTION = {gameQ:['game'], bookQ:['book'], animeQ:['anime'], movieQ:['movie'], music:['music'], food:['food'], hobby:['game','book','anime'], weekend:['game','book']};
  const COMBO_TOPICS = [];
  Object.entries(COMBO_TEMPLATES).forEach(([tk, tp]) => Object.entries(COMBO_SUBJECTS).forEach(([sk, sb]) => {
    if(COMBO_SKIP.includes(`${tk}_${sk}`)) return;
    const fillC = x => typeof x === 'string' ? x.replace(/\{(word|recent|tryIt|together)\}/g, (_, k) => sb[k]).replace('{fav}', sb.fav.replace(/^[a-z]+\|/, '')) : x;
    const talk = tk === 'share' ? sb.fav.match(/^[a-z]+\|/)[0] + fillC(tp.talk) : fillC(tp.talk);
    COMBO_TOPICS.push({
      id:`c_${tk}_${sk}`, comboSub:sk, label:`【組み合わせ】${tk === 'recent' ? sb.recent : fillC(tp.label)}`, combo:{tpl:tk, sub:sk}, min:tp.min, max:5, talk,
      comboVars:{word:sb.word, tryIt:sb.tryIt, together:sb.together},
      reactName:sb.reactName,
      retry:`smile|…えっと、${sb.word}の話なんだけど`,
      vocab:sb.vocab,
      answerVerbs:sb.verbs,
      rules:[
        {id:'あまりしない', kw:sb.none.concat(['苦手','興味ない','あんまり','特にない','ないかな','特には','ないよ','わからない']), delta:0, react:"smile|そっか、{word}はあんまりなんだ。じゃあ今度、{name}くんの好きなもの教えてよ"},
        {id:'誘う', kw:['一緒に','今度','行こう','連れて','貸して','貸そうか'], delta:6, react:{2:"surprised|え、一緒に？…ふふ、いいね。約束だよ？",4:"shy|…うん、行きたい。{name}くんと一緒なら、楽しそう"}},
        tk === 'share'
          ? {id:'瑞希と同じ', kw:[sb.favItem, '意外', '得意なんだ', '知らなかった'], delta:6, react:"happy|でしょ？…ふふ、{name}くんにそう言われると、ちょっとうれしい"}
          : {id:'瑞希と同じ', kw:[sb.favItem], delta:6, memo:sb.memoKey || sb.memo, react:"happy|え、{picked}！？私も好きなの。…なんか、うれしいな"},
        {id:'答え', kw:sb.items, delta:4, memo:sb.memoKey || sb.memo, react:tp.item,
          reactDetail:"happy|{detail}！今度{tryIt}ね。…{name}くんのおすすめなら間違いなさそう",
          reactAsked:sb.fav}
      ]
    });
  }));

  /* ---------- ①②③の組み立て式の話題 ----------
     ①求めていること × ②題材（なぜ①なのか）× ③気持ち・温度感 を組み合わせて、話題をその場で作る。
     瑞希のセリフ ＝ ③の話し出し ＋ ②の言い回し ＋ ①の締め（③で変わる）
     判定ルール   ＝ ②の題材ならではのルール ＋ ①の共通ルール ＋ ③の点数の調整 */
  const GEN_NEEDS = {
    help:{label:'助けてほしい', type:'consult', retry:"troubled|…えっと、{short}のことなんだけど…",
      closers:{trouble:'…どうしよう', down:'…今日ほんとについてないな', joke:'…誰か優しい人、助けてくれないかなー', shy:'…ちょっと困ってて'},
      related:"troubled|そうなんだよね…。どうしようかなあ", vocab:['困','大変','どうしよう','助け'],
      rules:[
        {id:'①突き放す', kw:['知らない','知らん','自業自得','自分で','関係ない'], delta:-4, react:"sad|…そっか。うん、自分でなんとかする"},
        {id:'①助けを申し出る', kw:['手伝','てつだ','何かできる','力になる','任せて','まかせて','やるよ','貸そうか','貸すよ','一緒に'], delta:6, react:{1:"surprised|え、いいの？…ありがとう、すごく助かる",3:"happy|ほんと？…ふふ、{name}くんがいてくれてよかった"}},
        {id:'①気遣う', kw:['大丈夫?','無理しないで','心配','落ち着いて'], delta:4, react:"smile|…うん、ありがと。ちょっと落ち着いた"},
        {id:'①共感する', kw:['大変だね','大変そう','困ったね','困るよね','それは困る','つらい','災難'], delta:2, react:"smile|でしょ？…ほんと、どうしよう"}
      ]},
    empathy:{label:'共感してほしい', type:'chat', retry:"smile|…えっと、{short}のことなんだけど…",
      closers:{trouble:'…もう、ほんとに困っちゃう', down:'…ちょっと落ち込んでる', joke:'…私ってば、ドジすぎない？', shy:'…なんか恥ずかしいんだけど'},
      related:{1:"smile|うん、そうなの",3:"smile|でしょ？"}, vocab:['わかる','大変'],
      rules:[
        {id:'①否定する', kw:['どうでもいい','興味ない','大げさ','だから何','気にしすぎ'], delta:-4, react:"troubled|…そっか。大げさだったかな"},
        {id:'①共感する', kw:['わかる','分かる','あるよね','あるある','それな','ひどい','大変だったね','悔しい','残念','ドンマイ','どんまい','かわいそう','災難'], delta:6, react:{1:"smile|…うん。わかってもらえると、ちょっとうれしい",3:"happy|でしょ？…ふふ、{name}くんならわかってくれると思った"}},
        {id:'①続きを聞く', kw:['それで','どうなった','どうして','なんで','詳しく','へえ','まじ'], delta:4, react:"smile|聞いてくれるの？…えっとね、それでね"}
      ]},
    consult:{label:'相談に乗ってほしい', type:'consult', retry:"smile|…えっと、{name}くんならどうするかなって",
      notAnswer:"smile|…うん。それで、{name}くんならどうする？",
      closers:{trouble:'…{name}くんなら、どうする？', down:'…ねえ、どうしたらいいと思う？', joke:'…ねえねえ、どうしたらいいと思う？', shy:'…{name}くんの意見、聞きたいな'},
      related:"smile|うーん、そうなんだよね…。悩むなあ", vocab:['どうする','悩','迷'],
      rules:[
        {id:'①突き放す', kw:['知らない','好きにすれば','どっちでもいい','関係ない','なんでもいい'], delta:-4, react:"troubled|…そっか。もうちょっと自分で考えてみる"},
        {id:'①提案する', kw:['したら','してみたら','いいと思う','どうかな','おすすめ','方がいい','ほうがいい','がいいよ','とか','喜ぶ','喜んで','うれしいと思','嬉しいと思'], delta:6, react:"smile|なるほど…。うん、そうしてみようかな。ありがと"},
        {id:'①話を聞く', kw:['話聞く','聞くよ','どうしたの','何で迷って','なんで迷って'], delta:4, react:"smile|聞いてくれるの？…ありがと"},
        {id:'①一緒に考える', kw:['一緒に','悩む','難しい','迷う'], delta:2, react:"smile|だよね…。一緒に考えてくれるとうれしいな"}
      ]},
    accept:{label:'受け止めてほしい', type:'consult', retry:"shy|…で、どう思う？…変、かな",
      notAnswer:"troubled|…えっと、それって、どっち…？",
      closers:{trouble:'…変だと思う？', down:'…変だよね', joke:'…笑わないでよ？', shy:'…引いた？'},
      related:"shy|…うん", vocab:['変','引'],
      rules:[
        {id:'①言いふらす', kw:['言いふらす','みんなに言','バラす','ばらす'], delta:-6, react:"troubled|ちょ、ちょっと！絶対だめだからね！？"},
        {id:'①からかう', kw:['笑','ウケる','うける','ダサ','ありえない','変なの'], delta:-4, react:"troubled|もー、笑わないでって言ったのに"},
        {id:'①受け止める', kw:['大丈夫','気にしない','意外','かわいい','いいと思う','そのままで','誰にでも','変じゃない','引かない','引いてない'], delta:6, react:{1:"shy|…よかった。そう言ってもらえて、安心した",3:"shy|…よかった。{name}くんならそう言ってくれると思った"}},
        {id:'①秘密を守る', kw:['言わない','秘密','内緒'], delta:4, react:"smile|ありがと。…{name}くんにだけ、だからね"}
      ]}
  };
  const GEN_MOODS = {
    trouble:{label:'本気で困っている', min:1, lead:"troubled|あ…{name}くん、ちょっといい？",
      mods:[{kw:['すぐ','今から'], delta:2, label:'すぐ動いてくれる'}]},
    down:{label:'落ち込んでいる', min:1, lead:"sad|…はぁ",
      mods:[{kw:['元気出して','元気だして','大丈夫','ドンマイ','どんまい','気にしない'], delta:2, label:'励ましてくれる'}, {kw:['笑','ウケる','www'], delta:-2, label:'落ち込んでいるのに笑う'}]},
    joke:{label:'冗談っぽく', min:1, lead:"tease|ねえねえ、聞いてよ",
      mods:[{kw:['しょうがない','仕方ない','ドジ','おっちょこちょい','www'], delta:2, label:'ノリよく返してくれる'}]},
    shy:{label:'照れながら', min:2, lead:"shy|…あのね、ちょっと恥ずかしいんだけど",
      mods:[{kw:['笑','ウケる','ダサ'], delta:-2, label:'照れているのに笑う'}, {kw:['かわいい','いいと思う','大丈夫'], delta:2, label:'優しく受け止めてくれる'}]}
  };
  const MOOD_EXPR = {trouble:'troubled', down:'sad', joke:'tease', shy:'shy'};
  const GEN_SUBJECTS = {
    umbrella:{rain:true, ask:"troubled|朝は晴れてたから、油断しちゃって。…天気予報、ちゃんと見ればよかった", short:'傘', phrase:'傘忘れちゃって', needs:['help','empathy'], vocab:['雨','傘','濡れ','帰','天気'],
      rule:{id:'②傘を貸す', kw:['傘貸','貸すよ','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ','使って','使う','コンビニ'], delta:8,
        react:{1:"surprised|え、いいの？…じゃあ、お言葉に甘えちゃおうかな",3:"shy|…じゃあ、入れてもらおうかな。…ちゃんとこっち寄ってね"}}},
    busywork:{ask:"troubled|夏祭りのテントの割り当てと、見回りの当番表と…落とし物の係の準備も。…書き出すと多いよね", short:'生徒会の仕事', phrase:'夏祭りの準備で、生徒会の仕事が山積みで', needs:['help','empathy'],
      closers:{empathy:{joke:'…副会長、もう限界かも'}}, vocab:['生徒会','仕事','資料','忙し','終わら'],
      rule:{id:'②仕事を手伝う', kw:['手伝','ホチキス','資料','一緒にやる','残る','やっとく'], delta:8, react:"happy|ほんと！？…じゃあ、ホチキス留めだけお願いしてもいい？"}},
    homework:{ask:"troubled|数学のプリント。…机の上に置いたまま、出てきちゃったの", short:'宿題', phrase:'数学の宿題、家に忘れてきちゃって', needs:['help','empathy'], vocab:['宿題','数学','ノート','先生','忘れ'],
      rule:{id:'②宿題を助ける', kw:['教える','一緒にやろう','ノート','先生に','今からやれば','手伝'], delta:8, react:"surprised|え、一緒にやってくれるの？…{name}くん、優しいね"}},
    eraser:{ask:"troubled|白い、普通の消しゴムなんだけど…。名前、書いておけばよかったな", short:'消しゴム', phrase:'消しゴムなくしちゃって。さっきまであったのに', needs:['help','empathy'], vocab:['消しゴム','なく','探','落と','筆箱'],
      rule:{id:'②消しゴムを貸す', kw:['貸す','貸そうか','使って','半分','あげる','一緒に探','探そう','探す'], delta:8, react:"happy|え、いいの？ありがとう！…ちゃんと返すね"}},
    quiz:{ask:"troubled|数学。…計算ミスばっかりで。ちゃんと見直せばよかったんだけど", short:'小テスト', phrase:'小テスト、思ったより点数悪くて', needs:['empathy','help','consult'],
      closers:{empathy:{joke:'…ショックすぎない？'}}, vocab:['テスト','点','勉強','悔し','次'],
      rule:{id:'②勉強を手伝う', kw:['教える','一緒に勉強','勉強会','ノート','次は','次がある','復習'], delta:8, react:"smile|…うん、次がんばる。{name}くんがそう言うなら、ちょっと元気出た"}},
    cat:{ask:"smile|三毛猫なんだ。中庭のベンチの下によくいるの。…おやつ持っていっても、近くまでしか来てくれなくて", short:'猫', phrase:'中庭の猫に、また逃げられちゃって', needs:['empathy'],
      closers:{empathy:{joke:'…ひどくない？', trouble:'…私、嫌われてるのかな'}}, vocab:['猫','ねこ','中庭','逃げ'],
      rule:{id:'②猫の話に乗る', kw:['猫','ねこ','次は','おやつ','慣れ','そのうち','懐','なつ'], delta:6, react:"happy|そうだよね、そのうち懐いてくれるよね。…ふふ、今度一緒に見に行く？"}},
    present:{ask:"troubled|テニス部の友達なんだ。かわいいものが好きなんだけど、去年はタオルをあげちゃったから、かぶらないものがいいなって", short:'友達へのプレゼント', phrase:'友達の誕生日プレゼント、何がいいか決まらなくて', needs:['consult'], vocab:['友達','プレゼント','誕生日','欲し'],
      rule:{id:'②プレゼントを提案', kw:['ゲーム','本','服','お菓子','文房具','靴','財布','漫画','スニーカー','イヤホン','一緒に選','買いに'], delta:8, react:"happy|{picked}！それいいかも。…今度、一緒に選んでくれる？"}},
    haircut:{ask:"shy|肩くらいまで、ばっさり…とか。…テニスのとき、ちょっと邪魔で", short:'髪', phrase:'髪、ちょっと切ろうか迷ってて', needs:['consult','accept'], vocab:['髪','切','長さ','美容院'],
      closers:{accept:{trouble:'…変だと思う？', down:'…似合わなかったらどうしよう', joke:'…笑わないでよ？', shy:'…短いの、似合うと思う？'}},
      rule:{id:'②髪の意見', kw:['短い','長い','そのまま','切って','似合う','どっちも','ショート','ロング'], delta:8, react:"shy|…{name}くんがそう言うなら、そうしてみようかな"}},
    scary:{ask:"troubled|夜中に、誰もいない音楽室からピアノが聞こえるって話…。…思い出させないで", short:'怖い話', phrase:'実は私、怖い話が全然だめで…昨日も友達の話で眠れなくなっちゃった', needs:['accept','empathy'],
      closers:{empathy:{joke:'…子どもみたいでしょ？'}}, vocab:['怖','ホラー','お化け','眠れ','苦手'],
      rule:{id:'②怖がりを受け止める', kw:['怖いよね','俺も','僕も','無理しなくて','苦手でも'], delta:6, react:"shy|…ほんと？よかった、私だけじゃないんだ"}},
    nosleep:{ask:"smile|ミステリーなの。犯人が気になって、気づいたら朝の四時で…", short:'寝不足', phrase:'昨日、本読んでたら止まらなくて…ほとんど寝てないの', needs:['empathy'],
      closers:{empathy:{joke:'…ダメな子でしょ？', trouble:'…授業中、寝ちゃいそう'}}, vocab:['寝','本','眠','止まらな','夜'],
      rule:{id:'②寝不足を気遣う', kw:['寝て','休んで','何の本','面白い本','昼寝','早く寝'], delta:6, react:"smile|ふふ、ありがと。今日は早く寝る。…本はね、ミステリーだよ"}},
    bento:{ask:"shy|卵焼きと、ウインナーと、ご飯。…卵焼きだけ、なぜか真っ黒になっちゃって", short:'お弁当', phrase:'今日、自分でお弁当作ってみたんだけど…卵焼き焦げちゃった', needs:['accept','empathy'],
      closers:{accept:{trouble:'…見た目ひどいけど、食べられるよね？', down:'…やっぱり料理、向いてないのかな', joke:'…笑わないでよ？', shy:'…こんなの、恥ずかしいよね'}}, vocab:['弁当','卵焼き','焦げ','作','料理'],
      rule:{id:'②お弁当をほめる', kw:['すごい','えらい','作ったの','焦げても','おいしそう','食べてみたい','食べさせて','一口','味見','頑張った'], delta:6, react:"shy|…えへへ。焦げてても、そう言ってもらえるとうれしい"}}
  };
  /* 奇抜な質問の聞き返し（言い方を変える） */
  const FUN_ASKBACK = {1:["smile|{name}くんは？","smile|…{name}くんだったら？"],3:["smile|{name}くんは？","tease|はい、次は{name}くんの番","smile|{name}くんはどうなの？"]};
  const QUESTIONS = [
    { id:'confess', label:'告白', match:[['結婚して','結婚しよう','デートしよう','デートして','愛してる','付き合って','付き合おう','好きになった','惚れた','瑞希さんが好き','花芽さんが好き','君が好き','あなたが好き','瑞希が好き']],
      askDelta:{1:-2,5:6},
      answer:{1:"surprised|えっ…！？ちょ、ちょっと待って。急すぎて…。{name}くんのこと、まだよく知らないし…",5:"shy|…ばか。そういうのは、ちゃんとデートの時に言ってよ"},
      noAskback:true },
    { id:'today', label:'今日したこと', broad:true, blocks:['today'], match:[['今日','きょう'],['何','なに','どう','過ごし','して','あった']],
      answer:{1:"smile|今日？朝は部活の朝練で、授業のあとは生徒会。…いつも通りかな",3:"smile|今日はね、朝練して、授業受けて、昼休みに生徒会の仕事して…あれ、私ずっと働いてない？"},
      short:"smile|今日？朝練して、授業受けて、生徒会。いつも通りだったよ",
      askback:{1:"smile|{name}くんは？今日、何かいいことあった？",3:"tease|{name}くんは？…まさか授業中ずっと寝てた、とか言わないよね？"},
      rules:[
        {id:'会えたこと', kw:['会えた','瑞希さんに会','花芽さんに会','君に会','話せた','今この'], delta:{1:2,3:6},
          react:{1:"surprised|え？…あはは、上手だね。そういうの誰にでも言ってるでしょ",3:"shy|…ふーん。そういうこと、さらっと言うんだ。…悪くないけど"}},
        {id:'寝てた', kw:['寝てた','居眠り','ねてた','寝て'], delta:2, react:{1:"smile|あはは、正直だね",3:"tease|やっぱり！今度起こしてあげよっか。消しゴム投げて"}},
        {id:'特にない', kw:['特にない','特に何も','特になにも','何もない','なにもない','別に','べつに'], delta:0, react:"smile|そっか。…じゃあ今日のいいことは、これから私と話したこと、にしとく？"},
        {id:'今日の出来事', kw:['寝坊','遅刻','忘れ物','怒られ','テスト','授業','体育','購買','先生','宿題','部活','練習','昼休み','大変だった','楽しかった','疲れた','つかれた','ラッキー','いいことあった','褒められ','当てられ'], delta:4,
          react:{1:"smile|そうなんだ。{name}くんの今日の話、聞けてよかった",3:"smile|へえ、そんなことあったんだ。…ふふ、{name}くんの一日、ちょっと想像しちゃった"}}
      ]},
    { id:'type', label:'好きなタイプ', match:[['タイプ','好きな人','彼氏','恋人','恋愛','好きな男','付き合ってる人']],
      askDelta:{1:-2,3:0},
      answer:{1:"troubled|えっ、いきなりその質問？…うーん、内緒。もうちょっと仲良くなったら教えてあげる",3:"smile|好きなタイプ？うーん…一緒にいて、自然体でいられる人かな。完璧じゃなくていいの。私もそうだから"},
      askback:{1:"tease|…で、そういう{name}くんはどうなの？",3:"tease|{name}くんは？どんな子がタイプ？"},
      rules:[
        {id:'見た目重視', kw:['胸','スタイル','顔','かわいい子','美人'], delta:-4, react:"troubled|…ふーん。見た目なんだ"},
        {id:'あなたです', kw:['瑞希さん','花芽さん','君みたいな','あなた','目の前','瑞希'], delta:{1:-2,3:8},
          react:{1:"troubled|あはは…うん、ありがと。そういうの、よく言われるんだ",3:"shy|…っ。そ、そういうのは冗談でも言っちゃだめなやつだよ。…冗談、だよね？"}},
        {id:'内面重視', kw:['優しい','明るい','笑顔','一緒にいて楽','話しやすい','自然体','面白い','頑張ってる'], delta:4, react:"smile|へえ…。ふふ、{name}くんらしい答えだね"},
        {id:'はぐらかす', kw:['いない','わからない','分からない','特にない','内緒','秘密'], delta:0, react:"tease|ずるい、私には聞いといて"}
      ]},
    { id:'food', label:'好きな食べ物', reactName:"smile|{detail}かあ。おいしいよね。今度食べてみようかな", blocks:['sweets'], match:[['食べ物','おかず','たべもの','好物','好きな食べ','甘いもの','甘い物','スイーツ','ご飯','ごはん','食べるの']],
      answer:"happy|いちご大福！…即答しちゃった。甘いものなら全部好きだけど、いちご大福は別格なの",
      askback:"smile|{name}くんの好きな食べ物は？",
      rules:[
        {id:'甘いもの', kw:SWEETS.concat(['大福']), delta:6, memo:'food', react:"happy|え、{picked}好きなの！？今度一緒に食べに行こうよ、絶対楽しい"},
        {id:'激辛', kw:['激辛','辛いもの','辛いの','キムチ','麻婆'], delta:2, react:"troubled|辛いの好きなんだ…。私、辛いのだけはほんとにだめで。尊敬する"},
        {id:'なんでも', kw:['なんでも','何でも','好き嫌いはない','好き嫌いない','嫌いなものはない'], delta:4, react:"smile|なんでも食べられるの、いいなあ。私、辛いのだけはだめだから"},
        {id:'食べ物名', kw:FOODS, delta:4, memo:'food', react:"smile|{picked}！いいね、おいしいよね。…なんかお腹すいてきちゃった",
          reactAsked:"smile|{picked}！いいね。私はやっぱりいちご大福かな。…って、さっき言ったばっかりだね"}
      ]},
    { id:'hobby', label:'趣味', reactName:"smile|{detail}なんだ！ちょっと意外。今度くわしく教えて", match:[['趣味','しゅみ','ハマって','はまって','好きなこと','マイブーム']],
      answer:"smile|趣味かあ。テニス以外だと…映画を観ることかな。恋愛ものでもアクションでも、なんでも観るよ",
      askback:"smile|{name}くんの趣味は？",
      rules:[
        {id:'映画', kw:['映画'], delta:6, memo:'hobby', react:"happy|映画！仲間だ。最近何観た？…あ、今度一緒に観に行く？なんてね",
          reactAsked:"happy|映画！仲間だ。私はこの前、恋愛映画観て泣いちゃった。…今度一緒に観に行く？なんてね",
          reactDetail:"happy|映画！仲間だ。{detail}いいよね、私も気になってた。…今度一緒に観に行く？なんてね"},
        {id:'寝ること', kw:['寝る','寝ること','ゴロゴロ','ごろごろ','だらだら','昼寝'], delta:2, react:"tease|あはは、それ趣味って言っていいのかな？…でも、わかる"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby',
          react:{1:"smile|{picked}なんだ！今度おすすめ教えてよ",3:"happy|{picked}かあ。ちょっと{name}くんっぽいかも。今度、私にも教えて？"},
          reactDetail:"happy|{picked}なんだ！{detail}って名前、覚えとくね。今度くわしく教えて？"},
        {id:'趣味なし', kw:['趣味はない','特にない','無趣味','ないかな','ないよ'], delta:0, react:"smile|そっか。じゃあこれから探そっか、{name}くんの趣味"}
      ]},
    { id:'club', label:'部活', reactName:"surprised|{detail}？そんな部活あったんだ…！今度見学させて", blocks:['sports'], match:[['部活','ぶかつ','何部','なに部','テニス','エース','練習']],
      /* テニスコートで聞かれたら（2026-10-26） */
      answerAt:{'テニスコート':{1:"smile|見ての通り、テニス部だよ。…エースって言われるけど、毎朝練習してるだけなんだけどな",3:"tease|見ての通り、テニス部。…ふふ、今さら聞く？"}},
      answer:{1:"smile|テニス部だよ。エースって言われるけど、毎朝練習してるだけなんだけどな",3:"smile|テニス部。…エースって呼ばれるの、ちょっとプレッシャーなんだよね。ここだけの話"},
      askback:"smile|{name}くんは部活入ってる？",
      rules:[
        {id:'応援したい', kw:['応援','見に行','試合'], delta:6, react:"shy|え、応援来てくれるの？…じゃあ、かっこ悪いとこ見せられないな"},
        {id:'マネージャー', kw:['マネージャー'], delta:4, react:"surprised|マネージャーなんだ！みんなを支える側ってかっこいいね"},
        {id:'帰宅部', kw:['帰宅部','入ってない','やってない'], delta:0, memo:'club', react:"tease|帰宅部かあ。じゃあ放課後ヒマだよね？…いや、別に深い意味はないけど"},
        {id:'運動部', kw:SPORTS.concat(['テニス']), delta:4, memo:'sport', react:"happy|{picked}部なんだ！お互い頑張ろうね"},
        {id:'文化部', kw:['文化部','吹奏楽','美術','写真','パソコン','科学','茶道','演劇','軽音','文芸','放送'], delta:4, memo:'club', react:"smile|へえ、{picked}！なんか意外。今度活動見に行ってもいい？"}
      ]},
    { id:'council', label:'生徒会', match:[['生徒会','副会長','会長','忙し']],
      answerAt:{'生徒会室':"smile|見ての通り、生徒会の仕事中。…行事の準備とか、みんなの要望をまとめたりとか。大変だけど、喜んでもらえるとうれしいんだ"},
      answer:"smile|生徒会は、行事の準備とか、みんなの要望をまとめたりとか。大変だけど、喜んでもらえるとうれしいんだ",
      askback:{1:"smile|{name}くんは、何か学校に要望とかある？",3:"tease|{name}くんは何か要望ある？今なら副会長が特別に聞いてあげる"},
      rules:[
        {id:'口説く', kw:['瑞希さんに会','花芽さんに会','もっと話','会える時間','一緒にいる時間'], delta:{1:0,3:6},
          react:{1:"troubled|あはは…それは要望箱には入れられないかな",3:"shy|…それ、要望っていうか、ただの口説き文句じゃない？…却下はしないけど"}},
        {id:'ねぎらう', kw:['お疲れ','頑張って','偉い','すごい','ありがとう','いつも'], delta:4, react:"happy|ふふ、ありがと。そう言ってもらえるのが一番のご褒美かも"},
        {id:'要望', kw:['自販機','購買','メロンパン','エアコン','冷房','宿題','テスト','制服','学食','昼休み','校則','トイレ','部費'], delta:4, react:"smile|{picked}か…。うん、今度の会議で話してみるね。ちゃんとメモしとく"},
        {id:'特にない', kw:['特にない','ないかな','別に'], delta:0, react:"smile|そっか。何か思いついたら、いつでも言ってね"}
      ]},
    { id:'testResult', label:'テストの出来', covers:['study'], blocks:['exam'], match:[['テスト','小テスト','試験'],['どう','でき','結果','点','難し','むず','手応え']],
      answer:{1:"troubled|テスト？うーん…1問ケアレスミスしちゃって。見直したのに、悔しい",3:"troubled|聞いちゃう？…1問だけケアレスミス。しかも一番簡単な問題で。ほんと悔しい"},
      askback:{1:"smile|{name}くんはどうだった？",3:"tease|で、{name}くんは？…その顔、聞かないほうがいいやつ？"},
      rules:[
        {id:'まあまあ', kw:['まあまあ','普通','そこそこ'], delta:2, react:"smile|まあまあかあ。…私より良かったりして"},
        {id:'忘れてた', kw:['あったっけ','忘れて','知らなかった'], delta:0, react:"tease|え、あったよ！？…もう、しっかりしてよ"},
        {id:'できた', kw:['できた','出来た','よかった','良かった','ばっちり','自信ある','満点','いけた'], delta:4,
          react:{1:"surprised|え、すごい！次は負けないように頑張ろ",3:"tease|おー、やるじゃん。…次は私が勝つからね？"}},
        {id:'ダメだった', kw:['だめ','ダメ','やばい','赤点','全然','最悪','死んだ','無理','わからな','分からな'], delta:2,
          react:{1:"smile|そっか…。じゃあ今度、一緒に復習する？",3:"tease|ふふ、正直でよろしい。しょうがないなあ、復習付き合ってあげる"}},
        {id:'ミスを励ます', kw:['1問なら','一問なら','ドンマイ','どんまい','十分','じゅうぶん','すごい','さすがに','惜しい'], delta:4,
          react:{1:"smile|ありがと。…うん、次は見直しもっとちゃんとする",3:"happy|ふふ、{name}くんに言われると、まあいっかって思えてくる"}},
        {id:'寝てた', kw:['寝てた','寝て','ねてた'], delta:2, react:"tease|テスト中に寝てたの！？…ある意味すごいかも"}
      ]},
    { id:'study', label:'勉強・成績', blocks:['exam'], match:[['勉強','成績','テスト','頭','教科','宿題']],
      answer:{1:"smile|成績？うーん、毎日ちょっとずつやってるだけだよ。コツコツ型なの",3:"tease|成績の話？…学年一位の秘訣、知りたい？毎日、寝る前に30分。それだけ。地味でしょ"},
      askback:"smile|{name}くんは得意な教科ある？",
      rules:[
        {id:'教科じゃない', kw:['昼休み','休み時間','放課後','給食','睡眠','昼寝'], delta:{1:2,3:4}, react:{1:"smile|あはは、それは教科じゃないよ",3:"tease|それは教科じゃないでしょ。…ふふ、でも気持ちはわかる"}},
        {id:'体育', kw:['体育'], delta:4, react:"happy|体育かあ、{name}くんっぽい！今度バドミントンで勝負しよ"},
        {id:'教科名', kw:['数学','国語','英語','理科','社会','歴史','物理','化学','生物','地理','体育','美術','音楽','古文','世界史','日本史','現代文','家庭科'], delta:4, react:"smile|{picked}得意なんだ！今度{picked}の勉強法、聞いてもいい？"},
        {id:'得意なし', kw:['得意なのはない','ないかな','全部苦手','どれも苦手','全部無理'], delta:0, react:"smile|じゃあ、一緒に得意科目つくろ？私、教えるの結構好きなんだ"}
      ]},
    { id:'movieQ', label:'好きな映画', reactName:"smile|{detail}？まだ観たことないかも。今度どんな話か教えて", blocks:['movie'], match:[['映画','ドラマ']],
      answer:"happy|映画？恋愛ものが一番好き！…でもアクションも結構観るよ。ホラーだけは絶対無理だけど",
      askback:"smile|{name}くんはどんな映画が好き？",
      rules:[
        {id:'ホラー', kw:['ホラー','ゾンビ','心霊'], delta:2,
          react:"troubled|ホ、ホラー…？すごいね。私、予告編だけで夜眠れなくなるタイプなの",
          reactDetail:"troubled|{detail}って、怖いやつだよね…？観られるのすごい。私は絶対無理"},
        {id:'恋愛', kw:['恋愛','ラブストーリー','ラブコメ','泣ける','感動'], delta:6,
          react:"happy|え、恋愛もの好きなの？意外！今度おすすめ交換しよ",
          reactDetail:"happy|{detail}！それ気になってたやつ。今度一緒に観ようよ"},
        {id:'ジャンル', kw:['アクション','SF','アニメ','コメディ','ミステリー','ファンタジー','ヒーロー','洋画','邦画','ジブリ','ディズニー'], delta:4,
          react:"smile|{picked}かあ、いいね。{name}くんっぽいかも",
          reactDetail:"happy|{detail}！名前は聞いたことある。そんなに面白いなら、今度観てみようかな"}
      ]},
    { id:'music', label:'音楽', reactName:"smile|{detail}？今度聴いてみるね。どの曲がおすすめ？", match:[['音楽','曲','歌','聴く','聞いてる','バンド','アーティスト','歌手']],
      answer:{1:"smile|音楽？ピアノの曲をよく聴くかな。小さい頃ちょっと習ってたんだ",3:"smile|ピアノの曲が多いかな。…実は小さい頃ピアノ習ってて。今はもう全然弾けないけどね"},
      askback:"smile|{name}くんは？どんな曲聴くの？",
      rules:[
        {id:'なんでも聴く', kw:['なんでも','何でも','いろいろ','色々'], delta:2, react:"smile|なんでも聴くんだ。じゃあ今度、私のおすすめも聴いてみて"},
        {id:'ピアノ', kw:['ピアノ','クラシック'], delta:6, react:"surprised|え、{picked}聴くの？仲間だ。今度おすすめの曲教えるね"},
        {id:'弾いてほしい', kw:['弾いて','聴きたい','聞きたい','聴かせて'], delta:6, react:"shy|む、無理だよ。もう全然弾けないもん。…ちょっとだけなら、考えとく"},
        {id:'ジャンル', kw:['ロック','ポップ','J-POP','Jポップ','アニソン','ボカロ','ヒップホップ','K-POP','洋楽','邦楽','ゲーム音楽','サントラ','アイドル','バンド'], delta:4,
          react:"smile|{picked}かあ。今度{name}くんのおすすめ聴いてみたい",
          reactDetail:"happy|{detail}！今度聴いてみるね。どの曲から聴けばいい？"}
      ]},
    { id:'gameQ', label:'ゲーム', reactName:"smile|{detail}？やったことないかも。今度教えてね", match:[['ゲーム','ゲーマー']],
      answer:{1:"shy|ゲーム？…実は私、パズルゲームならちょっとだけ得意なんだ。…内緒ね",3:"shy|パズルゲームなら、けっこう得意だよ。…家族の誰にも負けたことないんだから"},
      short:"smile|ゲームは、パズルならちょっとやるよ",
      askback:"smile|{name}くんは？どんなゲームやるの？",
      rules:[
        {id:'パズル', kw:['パズル','テトリス','ぷよぷよ'], delta:6, memo:'game', react:"happy|え、{picked}やるの？じゃあ今度勝負しようよ。…負けないからね"},
        {id:'ジャンル', kw:['RPG','アクション','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','ストラテジー','カードゲーム','モンハン','マイクラ','スプラ','ドラクエ','ホラーゲーム','ボードゲーム'], delta:4, memo:'game',
          react:"smile|{picked}かあ。{name}くんっぽいかも。今度やってるとこ見せてよ",
          reactDetail:"smile|{detail}！名前は聞いたことあるかも。そんなに面白いの？"},
        {id:'やらない', kw:['やらない','しない','やってない','あんまり'], delta:0, react:"smile|そっか。じゃあ今度、パズルゲームから始めてみる？"}
      ]},
    { id:'bookQ', label:'本・漫画', reactName:"smile|{detail}？今度読んでみるね", match:[['好きな本','どんな本','何の本','なんの本','本読','本を読','漫画','マンガ','まんが','小説','読書','ラノベ']],
      answer:{1:"smile|本？ミステリーが好き。犯人を当てながら読むのが楽しいの。漫画もたまに読むよ",3:"smile|ミステリーが多いかな。犯人当てるの、けっこう得意なんだよ。…漫画は友達に借りて読んでる"},
      short:"smile|本はミステリーが多いかな",
      askback:"smile|{name}くんは？どんなの読むの？",
      rules:[
        {id:'ミステリー', kw:['ミステリー','推理','探偵','コナン'], delta:6, memo:'book', react:"happy|{picked}！？仲間だ。今度おすすめ交換しようよ"},
        {id:'ジャンル', kw:['小説','漫画','マンガ','ラノベ','エッセイ','ファンタジー','恋愛小説','図鑑','SF','純文学','ホラー','少年漫画','少女漫画','ジャンプ','歴史小説','青春小説'], delta:4, memo:'book',
          react:"smile|{picked}かあ。今度{name}くんのおすすめ貸してよ",
          reactDetail:"smile|{detail}！聞いたことある。今度貸してくれる？"},
        {id:'読まない', kw:['読まない','読んでない','あんまり'], delta:0, react:"smile|そっか。じゃあ私のおすすめ、今度貸してあげる"}
      ]},
    { id:'animeQ', label:'アニメ', reactName:"smile|{detail}？まだ観たことないかも。今度観てみるね", match:[['アニメ']],
      answer:{1:"smile|アニメ？あんまり詳しくないんだけど…ジブリは全部観たよ",3:"smile|アニメはあんまり詳しくないの。…でもジブリは全部観た。何回も"},
      short:"smile|アニメは、ジブリくらいかな",
      askback:"smile|{name}くんは？どんなアニメ観るの？",
      rules:[
        {id:'ジブリ', kw:['ジブリ','トトロ','ナウシカ','ラピュタ','千と千尋'], delta:6, memo:'anime', react:"happy|{picked}！いいよね。今度一緒に観ようよ"},
        {id:'ジャンル', kw:['ディズニー','ロボット','日常系','バトル','恋愛','異世界','スポーツ','ラブコメ','ガンダム','深夜アニメ','アニメ映画'], delta:4, memo:'anime',
          react:"smile|{picked}かあ。今度おすすめ教えてよ",
          reactDetail:"smile|{detail}！名前は聞いたことある。今度観てみようかな"},
        {id:'観ない', kw:['観ない','見ない','観てない','見てない','あんまり'], delta:0, react:"smile|そっか。私もあんまり詳しくないから、仲間だね"}
      ]},
    { id:'recent', label:'最近どう？', broad:true, noAskback:false, match:[['最近どう','元気？','元気だった','調子どう','最近はどう','最近どんな感じ','元気してる']],
      answer:{1:"smile|最近？うーん、生徒会と部活でちょっとばたばたしてるけど、元気だよ",3:"smile|最近はね、生徒会がちょっと忙しいかな。…でも元気！今、{name}くんと話してるしね。なんてね"},
      askback:"smile|{name}くんは？最近どう？",
      rules:[
        {id:'元気', kw:['元気','いい感じ','楽しい','まあまあ','普通','いつも通り'], delta:2, react:"smile|そっか、よかった。…ふふ、なんか安心した"},
        {id:'疲れ', kw:['疲れ','忙し','大変','眠','だるい'], delta:2, react:"troubled|そっか…お互い、無理しないようにしようね"}
      ]},
    /* ---- 奇抜な質問：もしも話・不思議な話・二択・プロフィール・遊び ---- */
    { id:'worldEnd', label:'もし世界が終わるなら', match:[['世界が終わ','地球が滅','人類滅亡','最後の日']],
      answer:{1:"surprised|えー、急に重い…。うーん、家族とおいしいもの食べたいかな",3:"shy|うーん…家族とおいしいもの食べて、あとは…好きな人と一緒にいたい、かな。…なに言わせるの"}, askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'island', label:'無人島に持っていくもの', match:[['無人島']],
      answer:{1:"smile|無人島？…うーん、ナイフかな。…あ、でも本も捨てがたい",3:"tease|うーん、ナイフ？…でも{name}くんがいたら、なんとかしてくれそうだよね。ふふ"}, askback:"smile|{name}くんは何持っていく？", rules:[], fallbackDelta:2, openAnswer:true},
    { id:'reborn', label:'生まれ変わったら', covers:['birthday','dream'], match:[['生まれ変わ']],
      answer:"smile|生まれ変わったら？…猫かな。一日中ひなたぼっこしてたい", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'superpower', label:'超能力', match:[['超能力','魔法が使え','能力が使え','特殊能力']],
      answer:"happy|瞬間移動！朝、あと10分寝られるもん", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'money', label:'大金があったら', match:[['万円','宝くじ','お金があったら','大金','億円']],
      answer:"smile|うーん…半分は貯金して、残りで家族に何かプレゼントしたいかな。…真面目すぎる？", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'timeMachine', label:'タイムマシン', match:[['タイムマシン','過去に戻','未来に行','タイムスリップ','頃に戻れ','時に戻れ','ときに戻れ','昔に戻れ']],
      answer:"smile|未来かな。10年後の自分がどうしてるか、ちょっとだけ見てみたい", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zombie', label:'ゾンビ', match:[['ゾンビ']],
      answer:{1:"troubled|ゾ、ゾンビ！？む、無理無理。ホラーは本当にだめなの…",3:"troubled|無理無理！ホラーは本当にだめなの…。…{name}くん、守ってくれる？"}, noAskback:true},
    { id:'alien', label:'宇宙人・UFO', match:[['宇宙人','UFO','ユーフォー','未確認']],
      answer:"smile|宇宙人？…いたら面白いよね。でも急に会ったら、たぶん気絶しちゃう", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'pastLife', label:'前世', match:[['前世']],
      answer:"smile|前世？…なんだろ、猫だったりして。だから日向が好きなのかも", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'ghost', label:'幽霊', match:[['幽霊','お化け','おばけ','心霊']],
      answer:"troubled|や、やめてよ…！見たことないし、見たくない。…この話、おしまい！", noAskback:true},
    { id:'robot', label:'ロボット？', match:[['ロボット','アンドロイド','人造人間']],
      answer:"tease|ロボット？…ふふ、充電が切れたら動かなくなるかもね。…なんて、普通に人間です", noAskback:true},
    { id:'lifeMeaning', label:'人生の意味', match:[['人生の意味','生きる意味','人生とは','幸せって何']],
      answer:"smile|急に哲学…！うーん、楽しいって思える時間を増やすこと、かな。…ちょっとかっこつけた", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'kinoko', label:'きのこ派？たけのこ派？', match:[['きのこ','たけのこ']],
      answer:"happy|たけのこ派！…あ、これって戦争になるやつ？", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'たけのこ派', kw:['たけのこ'], delta:4, react:"happy|たけのこ派！？仲間だ。…ふふ、なんかうれしい"},
        {id:'どっちも', kw:['どっちも','両方','どちらも'], delta:2, react:"tease|どっちも？…ずるい答え。ふふ"},
        {id:'きのこ派', kw:['きのこ'], delta:2, react:"tease|きのこ派なの！？…じゃあ私たち、ライバルだね。ふふ"}]},
    { id:'dogcat', label:'犬派？猫派？', match:[['犬派','猫派','犬と猫','犬か猫','猫か犬']],
      answer:"smile|猫派！…中庭の猫、全然なついてくれないけどね", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'猫派', kw:['猫','ねこ','ネコ'], delta:4, react:"happy|猫派なんだ！仲間だね。今度、中庭の猫に一緒に会いに行こうよ"},
        {id:'犬派', kw:['犬','いぬ','イヌ'], delta:2, react:"smile|犬派かあ。犬もかわいいよね。…しっぽ振ってくれるの、ちょっとうらやましい"}]},
    { id:'medamayaki', label:'目玉焼きに何かける', match:[['目玉焼き']],
      answer:"smile|目玉焼きは、お醤油かな。…え、まさかソース派？", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'curryDrink', label:'カレーは飲み物？', match:[['カレーは飲み物','カレーって飲み物']],
      answer:"tease|飲み物じゃないよ！？…ちゃんと噛んで食べてね", noAskback:true},
    { id:'number', label:'好きな数字', match:[['好きな数字','ラッキーナンバー','好きな数']],
      answer:"smile|3かな。誕生日が3月3日だから", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'color', label:'好きな色', match:[['好きな色','何色が好き']],
      answer:"smile|水色かな。見てると落ち着くの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'age', label:'年齢', match:[['何歳','歳いくつ','年齢','何才']],
      answer:"tease|同い年だよ？…もう、知ってるくせに", noAskback:true},
    { id:'height', label:'身長', match:[['身長','背の高さ','何センチ']],
      answer:"smile|身長？158センチ。…なんで急に？", noAskback:true},
    { id:'blood', label:'血液型', match:[['血液型']],
      answer:"smile|A型。…几帳面っぽいでしょ？", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zodiac', label:'星座', match:[['星座']],
      answer:"smile|うお座だよ。3月3日生まれだから", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'myName', label:'名前覚えてる？', match:[['俺の名前','僕の名前','私の名前','名前覚えて','名前知って']],
      answer:{1:"smile|{name}くんでしょ？ちゃんと覚えてるよ",3:"tease|{name}くんでしょ？…忘れるわけないじゃん"}, noAskback:true},
    { id:'moteru', label:'モテる？', match:[['モテる','モテそう','告白された','モテモテ']],
      answer:{1:"surprised|え、モテないよ！？…たまに手紙もらうくらい。…あ、今のなし",3:"tease|モテないってば。…なに、気になるの？"}, noAskback:true},
    { id:'boyfriend', label:'彼氏・好きな人', covers:['type'], match:[['彼氏','好きな人いる','好きな人とか','付き合ってる人','好きな人は']],
      answer:{1:"surprised|彼氏？いないよ。…なんで？",3:"shy|いないよ。…好きな人は…ないしょ",4:"shy|…いない、けど。…気になってる人なら、いる。…これ以上は言わない"}, noAskback:true},
    { id:'janken', label:'じゃんけん', match:[['じゃんけん']],
      answer:"happy|いいよ！じゃーんけーん…ぽん！私はパー。…ふふ、{name}くんは何出したの？", noAskback:true},
    { id:'shiritori', label:'しりとり', match:[['しりとり']],
      answer:"smile|しりとり？いいよ。じゃあ…りんご！…って、休み時間終わっちゃうから、続きはまた今度ね", noAskback:true},
    { id:'riddle', label:'なぞなぞ', match:[['なぞなぞ','クイズ出して','問題出して']],
      answer:"tease|じゃあ…パンはパンでも、食べられないパンは？…ふふ、簡単すぎた？", noAskback:true},
    { id:'sing', label:'歌って', covers:['music'], match:[['歌って','歌ってよ','歌える','歌聞かせて']],
      answer:"shy|えっ、ここで！？…む、無理！カラオケなら…ちょっとだけ考えてもいいけど", noAskback:true},
    { id:'secret', label:'秘密', match:[['秘密','ひみつ','内緒の話']],
      answer:{1:"smile|秘密？…うーん、実は炭酸が飲めないの。…みんなには内緒ね",3:"shy|…実は、まだ自転車に乗れないの。…誰にも言わないでよ？"}, noAskback:true},
    { id:'aboutMe', label:'俺のことどう思う？', match:[['俺のことどう','僕のことどう','私のことどう','俺ってどう','僕ってどう','俺のこと好き','僕のこと好き']],
      answer:{1:"surprised|え？…うーん、まだよく知らないけど、悪い人じゃなさそう",3:"smile|…話しやすい人、かな。一緒にいると楽しいよ",4:"shy|…それ、今聞く？…ふふ、内緒"}, noAskback:true},
    { id:'math', label:'計算', match:[['1+1','2+2','いちたすいち','九九']],
      answer:"tease|2…だよね？なにかの引っかけ？…私、これでも学年一位なんだけど", noAskback:true},
    { id:'kiss', label:'キスしたことある？', askDelta:{1:-2,4:0}, match:[['キス','ちゅー','チュー']],
      answer:{1:"troubled|な、なに聞いてるの…！？そ、そういうのはノーコメント！",4:"shy|…な、ないよ。…なんでそんなこと聞くの、もう"}, noAskback:true},
    { id:'contact', label:'連絡先', match:[['LINE','ライン教えて','連絡先','電話番号','インスタ']],
      answer:{1:"smile|連絡先？…うーん、もうちょっと仲良くなったらね",3:"smile|いいよ。…変なスタンプ送ってこないでね？"}, noAskback:true},
    { id:'ifDating', label:'付き合ったら何したい？', match:[['付き合ったら']],
      answer:{1:"surprised|えっ…！？そ、そんなの考えたことないよ",3:"shy|え…！？…一緒に帰ったり、とか…？もう、言わせないでよ"}, noAskback:true},
    { id:'family', label:'兄弟・家族', match:[['兄弟','姉妹','きょうだい','家族','一人っ子','ひとりっ子','お姉さん','お兄さん','妹','弟']],
      answer:{1:"smile|私は一人っ子なんだ。だから、兄弟がいる人ってちょっとうらやましい",3:"smile|一人っ子だよ。…小さい頃は、お姉ちゃんが欲しいってよく言ってたなあ"},
      askback:"smile|{name}くんは兄弟いる？",
      rules:[
        {id:'一人っ子', kw:['一人っ子','ひとりっ子','いないよ','いない'], delta:4, memo:'family', react:"happy|一人っ子なんだ！私も。…ふふ、なんか仲間だね"},
        {id:'兄弟がいる', kw:['兄','姉','弟','妹','いるよ','いる'], delta:4, memo:'family', react:"smile|そうなんだ！いいなあ。…今度、兄弟の話いろいろ聞かせてよ"}
      ]},
    { id:'birthday', label:'誕生日', match:[['誕生日','生まれ','何月']],
      answer:"smile|3月3日。ひな祭りの日なんだ。覚えやすいでしょ？",
      askback:"smile|{name}くんの誕生日はいつ？",
      rules:[
        {id:'秘密', kw:['秘密','内緒'], delta:0, react:"tease|えー、ずるい。私は教えたのに"},
        {id:'3月', kw:['3月','三月'], delta:6, memo:'birthday', react:"surprised|え、3月！？近いじゃん。…じゃあ、お祝い一緒にやっちゃう？"},
        {id:'月を答える', memo:'birthday', kw:['1月','2月','4月','5月','6月','7月','8月','9月','10月','11月','12月','一月','二月','四月','五月','六月','七月','八月','九月','十月','十一月','十二月'], delta:4, react:"smile|{picked}なんだ。ちゃんと覚えとくね"},
        {id:'覚えた', kw:['覚えた','覚えて','覚えと','ひな祭り','覚えやすい','お祝い','プレゼント'], delta:4, react:"happy|ふふ、覚えててくれたらうれしいな"}
      ]},
    { id:'dream', label:'将来の夢', match:[['将来','夢','なりたい','進路']],
      answer:{1:"smile|将来かあ…。まだちゃんとは決めてないかな",3:"smile|人に教えるのは、けっこう好きなんだ。…将来のことは、もうちょっと仲良くなったら話すね",5:"shy|…先生になりたいんだ。{name}くんが話を聞いてくれたから、もう迷ってないよ"},
      askback:"smile|{name}くんは、将来の夢ってある？",
      rules:[
        {id:'応援', kw:['応援','向いてる','なれる','いい先生','似合う','ぴったり'], delta:6, react:"shy|…ありがと。{name}くんに言われると、ちょっと自信出るかも"},
        {id:'夢を語る', kw:['なりたい','目指','やりたい','仕事','働き','大学','専門'], delta:4, react:"happy|そうなんだ！{name}くんならきっとできるよ。私も応援する"},
        {id:'まだ決まってない', kw:['決まってない','わからない','分からない','まだ','ないかな'], delta:0, react:"smile|まだ決まってなくても大丈夫だよ。一緒に悩も？"}
      ]},
    { id:'weekend', label:'休みの日', reactName:"smile|{detail}？へえ、今度くわしく聞かせて", broad:true, match:[['休み','休日','週末','土日','日曜','土曜','放課後']],
      answer:"smile|部活がない日は、カフェで本読んだり、映画観たり。…意外と普通でしょ？",
      short:"smile|休みの日は、だいたいカフェか映画かな",
      askback:"smile|{name}くんは休みの日、何してるの？",
      rules:[
        {id:'友達と', kw:['友達','遊んで','遊び','出かけ','買い物'], delta:4, react:"smile|へえ、友達と遊んでるんだ。いいなあ、楽しそう"},
        {id:'同じ過ごし方', kw:['カフェ','映画'], delta:6, memo:'hobby', react:"happy|え、一緒じゃん！今度おすすめのカフェ教えてあげる",
          reactDetail:"happy|え、一緒じゃん！{detail}、今度私も行ってみたい"},
        {id:'ゴロゴロ', kw:['寝て','ゴロゴロ','ごろごろ','だらだら','ダラダラ'], delta:2, react:"tease|あはは、想像できる。休みの日の{name}くん、絶対パジャマのままでしょ"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby', react:"smile|へえ、{picked}が好きなんだ。今度その話もっと聞かせて"}
      ]}
  ];

  /* ---------- 瑞希の性格ルール（どの会話にも共通でかかる補正） ---------- */
  const PERSONALITY = [
    {id:'持ち上げすぎ', kw:['女神','天使','完璧美少女','完璧超人','完璧すぎ','完璧だから','完璧な人','高嶺の花','マドンナ','さすが','天才','住む世界','非の打ち所','瑞希様','花芽様','崇拝'], except:{'さすが':['に']},
      delta:-3, hint:"（…また「完璧な瑞希さん」扱いかあ）"},
    {id:'見た目を褒める', kw:['かわいい','可愛い','綺麗','きれい','美人','美少女','スタイル','顔がいい','美しい'],
      delta:{1:-2,3:3}, hint:{1:"（見た目のこと、よく言われるんだよね…）",3:"（…急に言われると、ちょっと照れる）"}},
    {id:'気遣い', kw:['無理しないで','無理しない','無理せず','むりしないで','むりしない','むりせず','休んで','体調','疲れてない','大丈夫?','心配','お疲れ','おつかれ','大変そう','しんどそう','疲れてそう'],
      delta:3, hint:"（…気にかけてくれてるんだ）"},
    {id:'努力を認める', kw:['頑張ってる','がんばってる','頑張ってて','努力','コツコツ','練習してる','積み重ね'],
      delta:3, hint:"（ちゃんと努力を見てくれてる…うれしいな）"},
    {id:'卑屈', kw:['俺なんか','僕なんか','私なんか','俺なんて','僕なんて','どうせ俺','どうせ僕','釣り合わ'],
      delta:-2, hint:"（そんなふうに言わないでほしいな…）"}
  ];
  /* 主人公はもともと「瑞希」と呼び捨てにする（ゲーム本編の呼び方）ので、最初の段階では点数を動かさない */
  const FAMILIAR = {id:'名前呼び', delta:{1:0,3:1}, hint:{1:'',3:"（名前で呼ばれるの、ちょっとうれしいかも）"}};
  const MANNER_HINT = {
    word:{1:"（…単語だけ？ちょっとそっけないかも）",3:"（…え、それだけ？もうちょっと話してくれてもいいのに）"},
    /* 同じ心の声が会うたびに出ないように、何通りかから選ぶ */
    expand:{1:["（ちゃんと話してくれてる。なんかうれしい）","（{name}くんの話、もっと聞きたいな）","（こういう話ができるの、楽しいな）"],3:["（{name}くんと話してると、時間がすぐ過ぎちゃう）","（もっといろんな話、してみたいな）","（ちゃんと聞いてくれるの、うれしい）"]}
  };
  /* 話をそらされたとき（そらされた質問に答えたあとに言う） */
  const OFF_CONSULT = {1:"troubled|…あ、ごめんね。愚痴っぽくなっちゃった",3:"sad|…あ、うん。…ごめん、なんか愚痴聞かせちゃったね"};
  const OFF_ASKBACK = {1:"smile|…あれ、私の質問は？…ふふ、まあいっか",3:"tease|…って、私の質問スルーしたでしょ。もう"};
  /* 単語の羅列や、同じ言葉の連打への反応 */
  const PARROT_REACT = {1:"troubled|…えっと、それ、私が今言ったことだよね？",3:"tease|…ちょっと、それ私のセリフそのままじゃん。ちゃんと聞いてた？"};
  /* 同じ（似た）文を繰り返したとき：1回目と、2回以上続いたとき */
  const REPEAT_REACT = {1:["troubled|…えっと、それ、さっきも言ってたよね？","troubled|…あれ、さっきも同じこと言ってなかった？"],3:["tease|…それ、さっきも言ったよね？もしかして私の話、聞いてない？","tease|…またそれ？さっきも聞いたよ"]};
  const REPEAT_REACT2 = {1:["cold|…ねえ。さっきから同じことばっかり言ってない？","cold|…同じ返事ばっかり。…ちょっと、さみしいな"],3:["cold|…{name}くん、ちゃんと私と話す気ある？","cold|…ねえ、さっきからずっと同じだよ。からかってる？"]};
  /* 話題と関係ない質問をされたときの反応（話をそらした判定にも当たらないもの） */
  const CONFUSED_REACT = {1:"troubled|え？…えっと、どういう意味かな",3:"troubled|ん？どういうこと？…{name}くんって、たまに不思議なこと言うよね"};
  const LIST_REACT = {1:"troubled|…え、えっと？言葉がいっぱい並んでるけど…どういう意味かな",3:"tease|…なにそれ、呪文？ちゃんと文章で言ってよ"};
  /* 話題のルールには当たらないけれど、話に関係ある質問をしてくれたときの反応 */
  const ASKED_REACT = {1:"smile|うん、ちょっとね。…聞いてくれてありがと",3:"smile|うん、まあね。…もしかして心配してくれてる？ふふ、ありがと"};
  const COLD_HINT = {
    1:["troubled|…あの、{name}くん。さっきから返事が一言だけだけど…もしかして、話すの面倒だった？","troubled|…えっと、{name}くん、もしかして今忙しい？返事が短いから、ちょっと気になって"],
    2:["troubled|…ねえ、{name}くん。さっきから返事が短くない？…なんか、ちょっと冷たいね","troubled|…{name}くん、今日はあんまり話したくない気分？"],
    3:["tease|…ちょっと、さっきから単語しか返ってこないんだけど。なんか冷たくない？もっとちゃんとお話ししようよ","sad|…ねえ、一言ばっかりだと、私だけ話してるみたいでさみしいよ"]
  };
  const SPEECH_ACTS = [
    {id:'thanks', label:'お礼', delta:2, kw:['ありがと','助かる','感謝'],
      react:{1:"smile|ううん、こちらこそ。…ふふ",3:"smile|ふふ、どういたしまして。…こちらこそ、ありがとね"}},
    {id:'offer', label:'手伝いを申し出る', delta:2, kw:['手伝','力になる','手を貸','任せて','代わりにやる','やっとく','やっておく'],
      react:{1:"surprised|え、いいの？…ありがと、助かる",3:"happy|ほんと？…ふふ、{name}くんがいると心強いな"}},
    {id:'care', label:'気遣い', delta:2, kw:['無理しない','無理せず','休んで','休みなよ','体に気をつけ','体調','大丈夫？','心配','お疲れ','ゆっくりして','早く寝'],
      react:{consult:{1:"shy|…ありがと。そう言ってもらえると、ちょっと楽になる",3:"shy|…ありがと。{name}くんって、ほんと優しいよね"},
        chat:{1:"smile|ふふ、心配してくれてありがと",3:"shy|ふふ、ありがと。…{name}くんに心配されるの、ちょっとうれしいかも"}}},
    {id:'encourage', label:'励まし', delta:2, kw:['頑張','応援','大丈夫だよ','大丈夫だって','きっとできる','できるよ','いけるよ','負けないで','味方だ','なんとかなるよ'],
      react:{consult:{1:"smile|…うん、ありがと。もうちょっと頑張ってみる",3:"happy|…うん！{name}くんに言われると、なんか頑張れそう"},
        chat:{1:"smile|ふふ、ありがと。頑張るね",3:"happy|ふふ、応援されちゃった。頑張るね"}}},
    {id:'suggest', label:'提案', delta:2, kw:['してみたら','やってみたら','してみれば','したらいい','すればいい','したほうがいい','した方がいい','がいいと思','とかどう','してみよう','やってみよう','がおすすめ'],
      react:{consult:{1:"smile|なるほど…。うん、それいいかも。やってみる",3:"happy|なるほど、その手があったか…！ありがと、やってみる"},
        chat:{1:"smile|なるほど、それいいかも",3:"smile|へえ、それいいね。今度やってみようかな"}}},
    {id:'invite', label:'誘う', delta:2, kw:['一緒に','行こう','行かない','やろう','しようよ','付き合うよ'],
      react:{consult:{1:"surprised|え、一緒にやってくれるの？…ほんとに？",3:"happy|一緒に？…ふふ、心強いな。ありがと"},
        chat:{1:"surprised|え、一緒に？…ふふ、考えとく",3:"happy|一緒に？…ふふ、いいね。約束ね"}}},
    {id:'selfTalk', label:'自分の話', delta:2, kw:['俺も','僕も','私も','自分も','俺の場合','僕の場合','実は俺','実は僕','俺なんか','僕なんか','俺だったら','僕だったら'],
      react:{1:"surprised|え、{name}くんも？…ふふ、ちょっと親近感",3:"smile|{name}くんもなんだ。…ふふ、なんかうれしい"}},
    {id:'empathy', label:'共感', delta:2, kw:['わかる','確かに','たしかに','だよね','そうだよね','大変だね','大変だった','大変そう','つらいね','つらかった','しんどいよね','気持ち','あるある','そういうこと'],
      react:{consult:{1:"smile|…うん。わかってもらえるだけで、ちょっと楽になる",3:"smile|…でしょ？{name}くんがわかってくれて、ちょっとほっとした"},
        chat:{1:"smile|でしょ？…ふふ、わかってくれてうれしい",3:"happy|でしょでしょ？…ふふ、{name}くんとは気が合うなあ"}}},
    {id:'praise', label:'褒め', kw:['すごい','えらい','偉い','さすが','かっこいい','素敵','尊敬','天才','かわいい','可愛い','綺麗','きれい','最高'],
      react:{consult:{1:"troubled|え、すごくなんかないよ…。…でも、ありがと",3:"shy|…そんなことないってば。でも、ありがと"},
        chat:{1:"shy|え、そ、そうかな…？ありがと",3:"shy|も、もう、急に褒めないでよ…。…ありがと"}}},
    {id:'curious', label:'続きを聞く', delta:2, kw:['それで','どうなった','どうだった','もっと聞かせて','もっと教えて','詳しく','くわしく','聞かせて'],
      react:{1:"smile|ふふ、聞いてくれるの？えっとね…",3:"happy|ふふ、気になる？…えっとね"}},
    /* 悪い発言 */
    {id:'rude', label:'乱暴な言い方', neg:true, kw:['うるさ','うざ','黙れ','知るか','勝手にすれば','消えろ','友達いなさそう','友達少なそう','友達いなそう','性格悪','性格わる','モテなさそう','嫌われてそう','感じ悪い','根暗','変なやつ','変な奴','ムカつく','むかつく'],
      react:{1:"troubled|…え。…ごめん、なんか怒らせちゃった？",3:"sad|…そういう言い方、ちょっと傷つくな"}},
    {id:'dismiss', label:'突き放す', neg:true, kw:['向いてない','やめたほう','諦めたほう','無駄','意味ない','よくない','無理だよ','無理でしょ'],
      react:{1:"sad|…そう、かな。…ちょっと落ち込むかも",3:"sad|…そんなにはっきり言わなくても。…ちょっとへこむ"}},
    {id:'complain', label:'つまらなそう', neg:true, kw:['つまらな','つまんな','めんどくさ','面倒','だる','飽きた','くだらな','眠くなる'],
      react:{1:"troubled|…あ、ごめん。つまらなかったかな",3:"troubled|…えー、そんな顔しないでよ。…ちょっと傷つく"}},
    {id:'indifferent', label:'無関心', neg:true, kw:['別に','べつに','どうでもいい','興味ない','ふーん','知らない','どっちでもいい','関係ない','はいはい'],
      react:{consult:{1:"sad|…そっか。ごめんね、変な話して",3:"sad|…そっか。…ちょっと、さみしいな"},
        chat:{1:"troubled|…あ、そっか。興味なかったよね",3:"troubled|…ふーんって。ちょっと冷たくない？"}}}
  ];
  /* 瑞希の話題への返事で、専用の反応がないときの汎用反応 */
  const TOPIC_REACT = {
    great:{1:"happy|ふふ、ありがと。{name}くんと話してると、なんか楽しいな",3:"happy|ふふ、{name}くんのそういうとこ、いいなって思う"},
    good:{1:"smile|うん、ありがと",3:"smile|ふふ、だよね"},
    normal:{1:"smile|…うん",3:"smile|…そっか"},
    bad:{1:"troubled|…あ、うん。そっか",3:"troubled|えー、ちょっと冷たくない？"}
  };
  const INVITE_CTX_REACT = {1:"surprised|え、{word}？…うん、いいよ。私あんまり詳しくないけど、それでもいいなら",3:"happy|ふふ、いいよ。…{word}、ちゃんと教えてね。約束だよ"};
  const INVITE_NOCTX_REACT = {1:"surprised|え、一緒に？…えっと、何を？",3:"tease|一緒に？…いいけど、何を？ちゃんと言ってよ"};
  const SORE_CTX_REACT = {1:"surprised|え、それって…さっきの{word}の話？えっと、どういうこと？",3:"tease|さっきの{word}の話？…ふふ、何が聞きたいの？"};
  const VAGUE_NOCTX = {1:["surprised|え、私？…えっと、何のことかな？","surprised|…えっと、何の話？ごめん、もう一回いい？"],3:["tease|私？…何が？ちゃんと言ってくれないと分かんないよ","tease|え、なにが？主語がないよ、{name}くん"]};
  /* 最初の好感度：3人とも知り合い（25）から始まる */
  const START_AFF = 25;
  /* ---------- キャラごとの特別なルール ---------- */
  const QUIRKS = {
    /* 会話で好感度が上がる量の倍率（ゲーム本編の仕様のときだけ）。ゲーム全体を自動で遊ばせた試算（話題の深掘りが入ったあと、2026-10-11）で決めた */
    gainRate:0.45
  };
  /* ---------- 1つの話題を深く掘る（答えについて、もう一度聞く）---------- {thing} は答えに出てきた言葉 */
  const DEEP = {
    /* 答えに名前などがないときの、話題ごとの深掘り（ask）と、その答えへの受け止め（react）。ここにない話題では、名前のない答えは掘らない */
    topic:{
      morning:{ask:{1:"smile|ねえ、朝っていつもどうやって起きてるの？",3:"smile|ちなみに…{name}くんは、毎朝どうやって起きてるの？参考にしたいな"},
        react:{1:"smile|そうなんだ…！ふふ、私も今度まねしてみようかな",3:"happy|なるほど…！明日から私もやってみる。…起きられたら報告するね"}},
      exam:{ask:{1:"smile|テスト勉強って、いつもどんなふうにやってる？",3:"tease|{name}くんって、テスト前はどうやって勉強してるの？…ちょっと気になる"},
        react:{1:"smile|へえ、そうなんだ。人によってやり方って違うんだね",3:"smile|なるほどね。…ふふ、今度一緒に勉強するときの参考にしよ"}},
      weekendPlan:{ask:{1:"smile|{name}くんって、休みの日はいつも何してるの？",3:"smile|ねえ、{name}くんの休みの日って、どんな感じ？"},
        react:{1:"smile|そうなんだ。…ふふ、{name}くんの休みの日、ちょっと想像できたかも",3:"happy|へえ…！なんか楽しそう。今度、私も混ぜてほしいな"}},
      seat:{ask:{1:"smile|今の席って、どのへん？窓際？",3:"tease|{name}くんの席って、授業中に寝やすい場所？…なんてね"},
        react:{1:"smile|そっか。…席って、けっこう大事だよね",3:"tease|ふふ、そうなんだ。…居眠りしてたら、私が起こしに行こうかな"}},
      lunch:{ask:{1:"smile|{name}くんって、お昼はいつもそんな感じ？",3:"smile|ねえ、{name}くんはお昼っていつもどうしてるの？"},
        react:{1:"smile|そうなんだ。…ふふ、お昼って毎日の楽しみだよね",3:"happy|へえ…！今度、お昼一緒に食べようよ"}},
      studyPlace:{ask:{1:"smile|勉強するとき、音楽とか聴く派？",3:"smile|ねえ、勉強するとき、{name}くんは静かなほうが集中できる？"},
        react:{1:"smile|そっか。集中のしかたって、人それぞれだよね",3:"smile|なるほどね。…ふふ、{name}くんの勉強してるとこ、ちょっと見てみたいかも"}},
      today:{ask:{1:"smile|{name}くんは？今日、何かあった？",3:"smile|ねえ、{name}くんの今日も聞かせて。何かあった？"},
        react:{1:"smile|そうなんだ。…ふふ、話してくれてありがと",3:"happy|へえ…！{name}くんの話、聞いてると楽しいな"}}
    },
    ask:{
      why:{1:["smile|{thing}かあ。…どうして{thing}なの？何かきっかけとかあった？","smile|へえ、{thing}。…それって、なんで好きになったの？","smile|{thing}なんだ！…好きになったきっかけ、聞いてもいい？"],3:["smile|{thing}、いいね。…ねえ、どうして{thing}なの？きっかけ、聞いてもいい？","happy|{thing}かあ。{name}くんが好きになった理由、知りたいな"]},
      since:{1:["smile|へえ、{thing}。いつごろから好きなの？","smile|{thing}って、昔から？それとも最近？"],3:["happy|{thing}かあ。それって、いつから？…ふふ、{name}くんの昔の話も聞きたいな","smile|{thing}は、いつから？…小さいころの{name}くん、ちょっと想像しちゃった"]},
      how:{1:["smile|{thing}って、どんなところがいいの？","smile|{thing}のいいところ、私にも教えて？"],3:["smile|{thing}の、どんなところが好き？…私、{name}くんの好きなもの、もっと知りたいな","happy|{thing}の魅力、教えてほしいな。…ふふ、ちゃんと聞くから"]},
    },
    react:{
      reason:{1:["smile|そういうきっかけだったんだ。…なんか、{name}くんらしいね","smile|なるほど…！そういう理由があったんだ"],3:["happy|そっかあ。…ふふ、話してくれてうれしいな"]},
      feel:{1:["smile|わかる気がする。好きなものの話をしてる{name}くん、楽しそう","happy|いいなあ、そういうの。{name}くん、楽しそうに話すね"],3:["happy|ふふ、聞いてるだけで、こっちまで楽しくなっちゃう"]},
      detail:{1:["surprised|へえ、そうなんだ！…{name}くんのこと、ひとつ知れた","smile|そうなんだ！…ふふ、覚えとくね"],3:["smile|そうなんだ。…ふふ、覚えておくね"]},
      ack:{1:["smile|そっか。教えてくれてありがと"],3:["smile|そっかあ。…ふふ、ありがと"]},
      /* 理由・気持ち・くわしい話がたっぷり入った答え */
      moved:{1:["happy|…そっか。{name}くん、ちゃんと考えてるんだね。…なんか、ぐっときちゃった"],3:["shy|…そういうの、話してくれてうれしい。{name}くんのこと、もっと知りたくなっちゃった"]}
    }
  };
  /* ---------- 出会いの会話（会ったときに流れる台本の掛け合い） ----------
     place：場所（'*' はどこでも）、band：1＝他人・知り合い／2＝友達／3＝気になる人・特別な人、next：会話フェーズで最初に振る話題
     行の書き方：「p|」は主人公、「n|」は地の文、それ以外は瑞希（"表情|セリフ"） */
  const MEETINGS = [
    /* テニスコート */
    {id:'tennis_1a', place:'テニスコート', band:1, next:'sports', lines:[
      "p|あ、瑞希が居る", "smile|こんにちは、{name}くん", "p|よお、部活に精が出るなぁ",
      "smile|今度、夏季大会があるからね。それに向けて頑張ってるんだ", "smile|{name}くんは何してるの？たしか部活は入ってなかったよね？",
      "p|まぁ、テニス部の活動を見守りに来た…って感じかな？", "tease|え〜、何それ", "p|ははは"]},
    {id:'tennis_1b', place:'テニスコート', band:1, lines:[
      "n|テニスコートの横を通ると、ボールを打つ音が響いていた", "surprised|あ、{name}くん。ボール、そっちに飛んでいかなかった？",
      "p|大丈夫、どこにも来てないよ", "smile|よかった。今のサーブ、ちょっと力が入りすぎちゃって", "p|すごい音してたな",
      "troubled|あはは、聞こえてた？…練習中だから、少しだけね"]},
    {id:'tennis_2a', place:'テニスコート', band:2, lines:[
      "happy|あ、{name}くん！ちょうど休憩なんだ", "p|お疲れ。この暑いのに、よくやるな",
      "tease|暑いのはみんな一緒だよ。…{name}くんも打ってく？ラケット貸すよ", "p|いや、見てるだけにしとく",
      "tease|えー、残念。じゃあ休憩の間、話し相手になってよ"]},
    {id:'tennis_2b', place:'テニスコート', band:2, lines:[
      "smile|{name}くん、また見に来てくれたの？", "p|通りかかっただけだって", "tease|ふーん？最近よく『通りかかる』んだね",
      "p|…この道、帰り道なんだよ", "happy|ふふ、そういうことにしといてあげる"]},
    {id:'tennis_3a', place:'テニスコート', band:3, lines:[
      "shy|…あ。{name}くん", "p|よ。練習、終わったのか？", "smile|うん、今ちょうど。…{name}くんの顔見たら、疲れ飛んじゃった",
      "p|え？", "shy|な、なんでもない！今のは、その…汗拭いてくるね！", "n|少しして、タオルを首にかけた瑞希が戻ってきた"]},
    {id:'tennis_3b', place:'テニスコート', band:3, lines:[
      "happy|{name}くん！見てた？今のスマッシュ", "p|見てた見てた。すごかったな",
      "shy|…{name}くんが見てると思ったら、いつもより力入っちゃった", "p|それは…どういう意味だ？", "tease|ふふ、内緒。…ねえ、少し話そ？"]},
    /* 生徒会室 */
    {id:'council_1a', place:'生徒会室', band:1, next:'busy', lines:[
      "n|生徒会室の前を通ると、ドアが開いていた", "surprised|あ、{name}くん。どうしたの？生徒会に何か用？",
      "p|いや、通りかかっただけ。忙しそうだな", "troubled|ちょっとね。夏休み前で、書類が山みたいになってて",
      "smile|…でも、ちょうど休憩しようと思ってたところ。少し話していく？"]},
    {id:'council_1b', place:'生徒会室', band:1, lines:[
      "smile|あ、{name}くん。こんにちは", "p|副会長、お疲れさま", "troubled|副会長はやめてよ、なんか堅苦しいし",
      "p|じゃあ…瑞希、お疲れさま", "smile|うん、それでよし。ふふ"]},
    {id:'council_2a', place:'生徒会室', band:2, lines:[
      "happy|{name}くん、いいところに！", "p|嫌な予感がするんだけど",
      "tease|そんなことないよ。このプリントの束を、ちょっと持っててくれるだけでいいから", "p|やっぱりな…",
      "smile|ふふ、ありがと。お礼に、ちょっとだけおしゃべりしてあげる"]},
    {id:'council_2b', place:'生徒会室', band:2, lines:[
      "smile|あれ、{name}くん。また来てくれたの？", "p|今日は、手伝えることあるかと思って",
      "surprised|え、ほんとに？…じゃあ、ホチキスの芯、一緒に探してくれる？どこかに消えちゃって", "p|そこの引き出しの中じゃないか？",
      "happy|あ、あった！…{name}くん、生徒会に入らない？けっこう本気で"]},
    {id:'council_3a', place:'生徒会室', band:3, lines:[
      "shy|…{name}くん。来てくれたんだ", "p|一人で残ってるって聞いたからさ",
      "smile|ふふ、誰に聞いたの？…でも、うれしい。一人だと、ちょっとさみしかったんだ", "p|手伝うよ。何すればいい？",
      "shy|…じゃあ、隣に座ってて。それだけで、はかどる気がする"]},
    {id:'council_3b', place:'生徒会室', band:3, lines:[
      "happy|あ、{name}くん！今ちょうど、終わったところ", "p|お疲れ。今日は早いな",
      "tease|{name}くんが来る気がしたから、急いで終わらせたの。…なんてね", "p|本当か？", "shy|…半分くらい、本当"]},
    /* 図書室 */
    {id:'library_1a', place:'図書室', band:1, next:'c_fav_book', lines:[
      "n|図書室の奥の席で、瑞希が本を読んでいた", "surprised|…あ、{name}くん。びっくりした", "p|ごめん、邪魔したか？",
      "smile|ううん。ちょうど区切りがいいところだったから", "smile|図書室で会うの、初めてかもね"]},
    {id:'library_1b', place:'図書室', band:1, next:'studyPlace', lines:[
      "smile|あ、{name}くん。こんにちは", "p|勉強か？", "smile|うん、ちょっとだけ。…図書室って、静かで集中できるんだ",
      "p|わかる。家だとすぐ寝そうになる", "tease|ふふ、それはわかるかも"]},
    {id:'library_2a', place:'図書室', band:2, lines:[
      "tease|{name}くん、しーっ。…図書室では静かにね", "p|まだ何も言ってないって",
      "smile|ふふ、ごめんごめん。言ってみたかっただけ", "smile|…この推理小説ね、犯人もうわかっちゃったの。…あ、ネタバレはしないから安心して"]},
    {id:'library_2b', place:'図書室', band:2, lines:[
      "smile|あ、{name}くん。ちょうどよかった、上の棚の本、取ってくれる？", "p|これか？…はい",
      "happy|ありがと！…背が高いの、ちょっとうらやましい", "p|そんなに変わらないだろ", "tease|変わるよー。…お礼に、少しおしゃべりしよ"]},
    {id:'library_3a', place:'図書室', band:3, lines:[
      "shy|…あ、{name}くん", "p|また会ったな", "smile|うん。…実はね、{name}くんが来るかなって思って、ここで待ってたの",
      "p|え？", "shy|…なんて。本を読んでたのは本当だよ。…半分くらいは、待ってたけど"]},
    {id:'library_3b', place:'図書室', band:3, lines:[
      "smile|{name}くん、隣、空いてるよ", "p|じゃあ、遠慮なく", "shy|…ふふ。並んで座ると、なんだか照れるね",
      "p|自分で誘っておいて？", "tease|それとこれとは別なの。…小さい声で、お話しよ？"]},
    /* 中庭 */
    {id:'garden_1a', place:'中庭', band:1, lines:[
      "n|中庭のベンチで、瑞希が空を見上げていた", "surprised|あ、{name}くん。こんにちは", "p|何見てたんだ？",
      "smile|雲。…あの雲、猫に見えない？", "p|…言われてみれば、見えなくもないな", "happy|でしょ？ふふ"]},
    {id:'garden_1b', place:'中庭', band:1, lines:[
      "troubled|あ、{name}くん。…ねえ、中庭の猫、見なかった？", "p|猫？見てないけど",
      "troubled|そっか…。おやつ持ってきたのに、また逃げられちゃった", "p|そのうち懐いてくれるって", "smile|…そうだといいな"]},
    {id:'garden_2a', place:'中庭', band:2, lines:[
      "happy|{name}くん、こっちこっち。日陰、涼しいよ", "p|お、ほんとだ。生き返る",
      "smile|でしょ。ここ、私のお気に入りの場所なんだ", "tease|…あ、みんなには内緒ね。混んだら困るから"]},
    {id:'garden_2b', place:'中庭', band:2, next:'lunch', lines:[
      "smile|あ、{name}くん。…はあ、おなか空いたなあ", "p|まだ夕飯には早いぞ",
      "tease|わかってるけど…。お昼、もうちょっと食べとけばよかったなあ", "p|食べ盛りだな", "happy|ふふ、育ち盛りって言って？"]},
    {id:'garden_3a', place:'中庭', band:3, lines:[
      "shy|…{name}くん。ここ、座る？", "p|ああ、ありがとう",
      "smile|…なんかね、{name}くんと中庭で話すの、好きなんだ。落ち着くっていうか", "p|俺も、わりと好きだよ", "shy|…そっか。…よかった"]},
    {id:'garden_3b', place:'中庭', band:3, lines:[
      "happy|あ、{name}くん！ちょうど会いたいなって思ってたの", "p|何かあったのか？",
      "smile|ううん、何も。…ただ、会いたかっただけ", "p|…そうか", "shy|…今の、忘れて。ちょっと恥ずかしいこと言った"]},
    /* どこでも（いつもと違う場所で会ったとき） */
    {id:'any_1', place:'*', band:1, lines:[
      "surprised|あれ、{name}くん？こんなところで会うなんて", "p|瑞希こそ。どうしたんだ？",
      "smile|ちょっと用事があってね。…せっかくだし、少し話そっか"]},
    {id:'any_2', place:'*', band:2, lines:[
      "happy|{name}くん、偶然だね。…ふふ、最近よく会うね", "p|そうだな",
      "smile|ちょうど誰かと話したかったんだ。少しだけ付き合って？"]},
    {id:'any_3', place:'*', band:3, lines:[
      "shy|…{name}くん。会えてよかった", "p|どうした？", "smile|ううん、なんでもない。…ただ、顔見たらほっとしただけ"]},
    /* after:'bad'：前の会話が気まずく終わっていたとき（どの段階でも。謝ると仲直りの返し sorryRepair） */
    {id:'after_bad_1', place:'*', after:'bad', lines:[
      "troubled|あ……{name}くん", "p|よ、よう",
      "troubled|……この前のこと、ちょっと気にしてたんだ。私、何か変なこと言っちゃったかなって", "p|（……あのときの別れ方、気まずかったもんな）",
      "smile|……ううん、なんでもない。今日は、普通にお話ししよ？"]},
    {id:'after_bad_2', place:'*', after:'bad', lines:[
      "normal|……あ。こんにちは、{name}くん", "n|瑞希はいつもどおり笑ったが、少しだけ、こちらの様子をうかがっているようだった",
      "p|（この前、気まずい感じで別れたからな……）", "smile|えっと……今、ちょっとだけ時間ある？"]}
  ];
  /* ---------- 3択の会話モード（仲良し度が上がる前の選択式の会話） ----------
     キーは上がった先の段階（3＝友達、4＝気になる人、5＝特別な人。瑞希も知り合いから始まるので、知り合いへの場面はない）。問題は4問から3問を選んで出し、2問以上正解で合格。
     正解の考え方：「完璧な花芽さん」扱いをせず、自然体で気遣う答え */
  const BOND_SCENES = {
    3:{title:'生徒会の仕事を手伝う', place:'生徒会室',
      move:["n|{from}に、瑞希の姿は見当たらなかった。", "n|帰りがけに生徒会室の前を通ると、ドアが少し開いていた。"],
      moveHoliday:[
        "n|{from}で、生徒会の腕章をつけた瑞希を見かけた。……学校に戻るところらしい。",
        "n|気になってついていくと、土曜日の生徒会室には明かりがついていた。"
      ],
      intro:[
        "n|生徒会室をのぞくと、長机の上にプリントの山がいくつも並んでいた。",
        "n|その真ん中で、瑞希がホチキスを片手に、小さくため息をついている。",
        "p|……すごい量だな。",
        "surprised|わっ……{name}くん！？",
        "troubled|……あはは、見られちゃった。ため息ついてるとこ。",
        "p|何してるんだ、これ。",
        "troubled|夏休み前のお知らせ。全クラス分、三枚ずつホチキスで留めなきゃいけないの。",
        "troubled|本当は役員みんなでやるはずだったんだけど……今日は大会とか塾とかで、私しか来られなくて。",
        "n|机の端には、「本日中」と赤ペンで書かれた付せんが貼ってあった。",
        "smile|でも、大丈夫。こういうの、慣れてるから。",
        "n|そう言って笑う瑞希の手元には、まだ手をつけていない山が、四つも残っていた。"
      ],
      questions:[
        {lines:["troubled|……って言っても、さすがにこれ、一人だと終わらないよね。"], choices:[
          {text:"手伝うよ。どこから始めればいい？", ok:true, react:[
            "surprised|え……いいの？　{name}くん、用事があったんじゃ……",
            "p|通りかかっただけだって。ほら、どの山から？",
            "smile|……ありがとう。じゃあ、こっちの山をお願いしてもいい？　左上を、ななめに一か所ね。"
          ]},
          {text:"瑞希なら、一人でも余裕だろ", react:[
            "troubled|……余裕じゃないから、ため息ついてたんだけどな。",
            "n|瑞希は笑ったが、その笑顔は少しだけ困っているように見えた。",
            "p|……悪い。手伝うよ。",
            "smile|……うん。ありがとう。"
          ]},
          {text:"大変だな。頑張って", react:[
            "sad|……うん。……頑張る。",
            "n|そのまま帰ろうとしたが、ホチキスの音がやけに寂しく響いて、足が止まった。",
            "p|……やっぱり、少しだけ手伝う。",
            "surprised|え……あ、ありがとう。"
          ]}]},
        {lines:[
          "n|しばらく、ホチキスの音だけが部屋に響いた。",
          "smile|……ねえ、{name}くん。留めるの、すごく早くない？　もしかして、こういうの慣れてる？"
        ], choices:[
          {text:"家で内職の手伝いをしてた……なんてな。適当だよ", ok:true, react:[
            "happy|あはは、なにそれ。……一瞬、本気にしちゃった。",
            "smile|でも、ほんとに助かってる。私、さっきから二回も針を詰まらせちゃって。",
            "p|副会長でも、ホチキスには勝てないんだな。",
            "shy|……それ、みんなには内緒ね。"
          ]},
          {text:"瑞希が遅いんじゃないか", react:[
            "troubled|……う。……それは言わないでほしかったな。",
            "troubled|さっきから、二回も針を詰まらせちゃったの。……生徒会の人なのにね。"
          ]},
          {text:"別に、普通だろ", react:["smile|……そっか。……うん。", "n|会話はそこで途切れて、またホチキスの音だけが続いた。"]}]},
        {lines:[
          "n|窓の外から、運動部のかけ声が聞こえてくる。瑞希が、ふと手を止めた。",
          "troubled|……ごめんね。本当は{name}くん、用事あったんじゃない？"
        ], choices:[
          {text:"特にないよ。それに、二人の方が早いだろ", ok:true, react:[
            "shy|……うん。ありがと。",
            "smile|……一人でやってるとね、終わらなかったら私のせいだって思っちゃうの。……今は、ちょっとだけ楽しいかも。",
            "p|ホチキス留めが？",
            "happy|ふふ。……二人でやる、ホチキス留めが。"
          ]},
          {text:"実はあったけど、まあいいよ", react:[
            "surprised|え……！　ご、ごめん。今からでも行って？　ここは私がやっておくから。",
            "p|冗談だって。",
            "troubled|……もう。そういう冗談、心臓に悪いよ。"
          ]},
          {text:"副会長に恩を売っとこうと思って", react:[
            "troubled|……あはは。正直だね……",
            "troubled|じゃあ、ちゃんと返さないとだね。……何がいいかな。",
            "n|瑞希は真面目な顔で考えこんでしまった。……冗談のつもりだったんだけどな。"
          ]}]},
        {lines:["n|気づけば、残りの山はあと一つになっていた。", "smile|……よし、あと少し。……ねえ、{name}くん。なんで手伝ってくれたの？"], choices:[
          {text:"困ってるように見えたから", ok:true, react:[
            "surprised|……え。",
            "smile|……そっか。ちゃんと、見ててくれたんだ。",
            "shy|私、大丈夫って顔するの、けっこう得意なんだけどな。……{name}くんには、ばれちゃった。"
          ]},
          {text:"ヒマだったから", react:[
            "smile|……あはは、そっか。ヒマつぶしになったならよかった。",
            "n|瑞希はそう言って笑ったが、少しだけ、何かを期待していたような顔にも見えた。"
          ]},
          {text:"生徒会の仕事くらい楽勝だし", react:["troubled|……楽勝、かあ。", "troubled|私は、けっこう大変なんだけどな。……やっぱり、もっと要領よくやらなきゃだめだね。"]}]}
      ],
      pass:[
        "@cg bond_mizuki_3",
        "n|最後の一部を留め終えた瞬間、瑞希が両手を上げて、大きく伸びをした。",
        "happy|終わったー！　……{name}くんのおかげで、今日中に終わっちゃった。",
        "p|お疲れ。",
        "smile|お疲れさま。……ふふ、見て。こんなにきれいに積めた。",
        "n|机の上には、角をそろえたプリントの山が、ずらりと並んでいた。",
        "smile|……ねえ、今度、ちゃんとお礼させて。駅前の和菓子屋さんのいちご大福、すっごくおいしいんだよ。",
        "p|いちご大福でお礼か。",
        "tease|……あ、今、子どもっぽいって思ったでしょ。",
        "smile|……なんかね。{name}くんとは、友達になれそうな気がする。",
        "p|もう友達だろ。",
        "happy|……ふふ、そっか。そうだね。",
        "n|窓から差しこむ光の中で、瑞希は今日いちばんの笑顔を見せた。"
      ],
      fail:[
        "troubled|……あ、もう下校時間。",
        "n|校内放送のチャイムが鳴った。プリントの山は、まだ一つ残っている。",
        "smile|残りは明日の朝、早く来てやるね。……今日は、ありがと。",
        "n|瑞希はいつもの笑顔で手を振った。……その笑顔が、少しだけ疲れて見えた。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "今日はほんとにありがとう！\nプリント、先生に届けたら「もう終わったの？」ってびっくりされちゃった。\nいちご大福の約束、忘れないでね。",
        "今日、{name}くんが来てくれなかったら、たぶんまだ生徒会室にいたと思う。\n……友達、だもんね。ふふ。また明日！"
      ]},
    4:{title:'料理が苦手な秘密', place:'中庭',
      move:["n|{from}に向かう途中、中庭のベンチに見覚えのある後ろ姿があった。"],
      moveHoliday:["n|{from}で瑞希を見かけた。土曜日なのに、夏祭りの準備で学校に行くらしい。", "n|あとで差し入れを持って、学校の中庭に寄ってみた。"],
      intro:[
        "n|中庭のベンチで、瑞希がひざの上のお弁当箱をじっと見つめていた。",
        "n|声をかけようと近づくと、瑞希はびくっと肩をふるわせて、お弁当箱を胸に抱えこんだ。",
        "surprised|わっ、{name}くん！？　……み、見た？",
        "p|何を？",
        "shy|……見てないなら、いいの。うん。なんでもない。",
        "n|そう言いながら、お弁当箱を抱える腕に、ぎゅっと力が入っている。",
        "n|ふたのすき間から、ほんのりと焦げたにおいがした。",
        "p|……なんか、焦げくさくないか？",
        "troubled|……う。",
        "shy|……あのね。今朝、早起きして、自分でお弁当を作ってみたの。……そしたら、卵焼きが、また炭になっちゃって。",
        "troubled|お昼に教室で開けられなくて……こっそり持って帰るところだったの。"
      ],
      questions:[
        {lines:["shy|……笑わない？"], choices:[
          {text:"笑わないよ。見せて", ok:true, react:[
            "shy|……じゃあ。……ちょっとだけね。",
            "n|瑞希がそっとふたを開けた。ごはんとミニトマトの横に、あちこちが真っ黒に焦げた卵焼きが、二切れ並んでいる。",
            "troubled|……これが、卵焼き。……のつもりだったもの。",
            "p|……形は、ちゃんと卵焼きだな。",
            "shy|……それ、なぐさめてる？"
          ]},
          {text:"炭って……ウケる", react:["troubled|もー、笑わないでって言ったのに。", "n|瑞希はほおをふくらませて、お弁当箱をさらに強く抱えこんだ。"]},
          {text:"料理くらいできないと、まずくない？", react:["sad|……だよね。", "sad|……女の子なのに、とか思った？　……ううん、なんでもない。"]}]},
        {lines:[
          "troubled|……私ね、何でもできるって思われてるでしょ。勉強も、部活も、生徒会も。",
          "troubled|だから、こういうの、誰にも言えなくて。……「瑞希でも苦手なことあるんだ」って、がっかりされそうで。"
        ], choices:[
          {text:"苦手なことがあるほうが、なんか安心するよ", ok:true, react:[
            "surprised|……安心？",
            "p|完璧なやつの隣って、ちょっと緊張するだろ。焦げた卵焼きの話を聞いたら、なんか、ほっとした。",
            "smile|……ふふ。なにそれ。",
            "shy|……でも、そう言ってもらえると、ちょっと楽になる。"
          ]},
          {text:"瑞希なら、練習すればすぐできるって", react:["troubled|……「瑞希なら」、かあ。", "n|瑞希は笑ったが、その声は少し小さくなった。", "troubled|……うん。がんばるね。"]},
          {text:"誰にも言わなきゃいいだけだろ", react:["troubled|……うん。そうだよね。", "troubled|今までも、そうしてきたし。……これからも、そうする。"]}]},
        {lines:["n|瑞希は、焦げた卵焼きをはしでつまんで、じっと見つめた。", "smile|……あの。この卵焼き。……ちょっとだけ、食べてみる？"], choices:[
          {text:"じゃあ、一口もらう", ok:true, react:[
            "surprised|え、ほんとに食べた！？",
            "n|口の中に、苦みと、ほんのりした甘さが広がった。……焦げてはいるが、砂糖はちゃんと入っている。",
            "p|……苦い。けど、甘い。",
            "troubled|ど、どっち……？",
            "p|味付けは、うまいってことだよ。",
            "shy|……ほんと？　……ありがと。焼くのだけ、ちょっと失敗しちゃったんだ。"
          ]},
          {text:"いや、遠慮しとく", react:["troubled|……だよね。……見た目、ひどいもんね。", "n|瑞希は卵焼きを、そっとお弁当箱に戻した。"]},
          {text:"それ、食べ物なのか？", react:["sad|……ひどい。", "troubled|……でも、反論できない。"]}]},
        {lines:["smile|……ねえ。私、ちゃんと料理の練習しようと思うんだ。……どう思う？"], choices:[
          {text:"いいと思う。味見役なら任せて", ok:true, react:[
            "happy|ほんと？",
            "smile|じゃあ、上手になったら、一番に食べてもらうね。……下手なうちも、食べてもらうけど。",
            "p|そっちが本命だろ。",
            "tease|……ばれた？"
          ]},
          {text:"無理しなくても、買えばいいじゃん", react:["smile|……まあ、そうなんだけどね。", "troubled|……でも、自分で作れるようになりたかったんだ。"]},
          {text:"家庭科の授業で十分だろ", react:["troubled|……そっか。……うん。", "troubled|……調理実習、いつも洗い物係に立候補してるの。……理由、わかるでしょ。"]}]}
      ],
      pass:[
        "@cg bond_mizuki_4",
        "shy|……{name}くんに話して、よかった。",
        "shy|……このこと、二人だけの秘密ね。",
        "n|瑞希は人差し指をくちびるに当てて、いたずらっぽく笑った。お弁当箱は、まだ大事そうに胸に抱えたままだ。",
        "p|ああ、約束する。",
        "smile|……ふふ。なんか不思議。ずっと隠してたのに、言っちゃったら、すっきりした。",
        "smile|{name}くんには、何でも話せちゃう気がする。……かっこ悪いところも。",
        "p|卵焼きより、すごい秘密もあるのか？",
        "tease|……どうかな。それは、また今度ね。"
      ],
      fail:[
        "troubled|……あ、もうこんな時間。",
        "shy|……今の話、忘れて？　ね？",
        "n|瑞希はお弁当箱を鞄にしまうと、いつもの笑顔に戻って、小さく手を振った。",
        "smile|……じゃあね、{name}くん。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "今日はありがとう。\n……卵焼き、ほんとに食べてくれるとは思わなかった。\n明日から、こっそり練習するね。",
        "二人だけの秘密、ちゃんと守ってね？\n……次は、焦げてない卵焼きを持っていくから。たぶん。"
      ]},
    5:{title:'先生になりたい夢', place:'図書室',
      move:["n|{from}に行く前に、借りていた本を返しに図書室へ寄った。"],
      moveHoliday:["n|{from}で瑞希に会った。土曜日も開いている学校の図書室に、本を返しに行くところらしい。", "n|一緒に、学校の図書室へ向かった。"],
      intro:[
        "n|図書室は静かだった。窓際のいちばん奥の席に、見慣れた後ろ姿がある。",
        "n|瑞希は、一冊のパンフレットを広げたまま、ぼんやりと窓の外を見ていた。",
        "p|……瑞希？",
        "surprised|……あ、{name}くん。",
        "n|瑞希はあわててパンフレットを閉じようとして、手をすべらせた。床に落ちた表紙には、「教育学部」の文字が見えた。",
        "n|拾って渡すと、瑞希はそれを胸に抱えて、しばらく黙っていた。",
        "shy|……見られちゃったね。",
        "shy|……あのね。私、先生になりたいんだ。小学校の先生。",
        "troubled|まだ、誰にも言ってないの。家族にも、友達にも。"
      ],
      questions:[
        {lines:["shy|……変、かな。"], choices:[
          {text:"変じゃない。瑞希らしいと思う", ok:true, react:[
            "surprised|……私らしい？",
            "p|いつも人の話、ちゃんと聞いてるだろ。生徒会でも、教室でも。先生、向いてると思う。",
            "shy|……うれしい。そんなふうに言われたの、初めて。"
          ]},
          {text:"生徒会長とか、もっと上を目指すのかと思ってた", react:["troubled|……上、かあ。", "troubled|……みんな、そういうの期待するよね。"]},
          {text:"先生って大変そうだけどな", react:[
            "troubled|……うん。お母さんを見てるから、わかってる。",
            "troubled|毎日遅くまで残って、休みの日もテストの丸つけして。……わかってる、けど。"
          ]}]},
        {lines:[
          "troubled|……でもね。担任の先生には、「瑞希ならもっと上の大学を目指せる」って言われてるの。",
          "troubled|みんなが期待してくれてるのに、それと違う道を選ぶのって……わがままなのかなって。"
        ], choices:[
          {text:"瑞希がやりたいことなら、それが一番だと思う", ok:true, react:["surprised|……。", "smile|……そっか。そうだよね。", "shy|……{name}くんって、背中を押すの、うまいね。"]},
          {text:"先生の言うとおりにした方が安全だよ", react:["sad|……そう、かな。", "troubled|……うん。そうかもしれないね。"]},
          {text:"成績いいんだし、もったいないかもな", react:["troubled|……もったいない、か。", "troubled|……みんな、そう言うんだろうな。"]}]},
        {lines:["smile|……どうして先生になりたいか、聞いてくれる？"], choices:[
          {text:"聞かせてほしい", ok:true, react:[
            "smile|……お母さんがね、小学校の先生なの。毎日、帰ってくると、楽しそうに学校の話をしてくれて。",
            "smile|それと、前に、テニス部の後輩にサーブを教えたことがあってね。何回やってもできなかった子が、ある日できるようになって。",
            "happy|「わかった！」って顔したの。……その顔が、すっごくうれしくて。……ああ、これだ、って思ったんだ。"
          ]},
          {text:"理由とかいいよ、なんとなくでも", react:["troubled|……そっか。……うん。", "n|瑞希は何か言いかけて、口を閉じた。"]},
          {text:"給料がいいからとか？", react:["troubled|……ちがうよ、もう。", "troubled|……そういうのじゃ、ないんだけどな。"]}]},
        {lines:["n|瑞希はパンフレットの表紙を、指でそっとなぞった。", "shy|……ねえ。もし私が先生になったら、{name}くんはどう思う？"], choices:[
          {text:"いい先生になると思う。俺が生徒だったら、毎日学校行くよ", ok:true, react:["surprised|……なにそれ。", "smile|……ふふ。今でも毎日来てるでしょ。", "shy|……でも、ありがと。すごく、うれしい。"]},
          {text:"瑞希なら完璧にこなすだろうな", react:["troubled|……完璧、か。", "troubled|……そうじゃなくて、いいんだけどな。"]},
          {text:"そのころには、もう会ってないかもな", react:["sad|……そんなこと、言わないでよ。", "n|瑞希は、パンフレットを抱える手に、ぎゅっと力を込めた。"]}]}
      ],
      pass:[
        "@cg bond_mizuki_5",
        "shy|……{name}くんに一番に話せて、よかった。",
        "n|瑞希は、パンフレットを本にはさむと、その上に両手を重ねて、まっすぐこちらを見た。窓から差しこむ光が、瑞希の髪をやわらかくふちどっている。",
        "shy|……ねえ。これからも、私の一番近くで、応援してくれる？",
        "p|もちろん。",
        "happy|……約束だよ。",
        "smile|……ふふ。なんだか、急に勇気が出てきた。今日、帰ったらお母さんに話してみる。",
        "p|がんばれよ。",
        "shy|うん。……{name}くんが、いちばん最初の味方だね。"
      ],
      fail:[
        "troubled|……あ、もうこんな時間。",
        "smile|……今日は、ここまでだね。聞いてくれて、ありがと。",
        "n|瑞希はパンフレットを鞄のいちばん奥にしまった。……まるで、もう一度隠すみたいに。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "お母さんに話したよ。\n「やっと言ってくれた」って笑われちゃった。……気づいてたんだって。\n{name}くんが背中を押してくれたおかげだよ。ありがとう。",
        "今日は、話を聞いてくれてありがとう。\n……一番近くで、って言ったの、本気だからね。\nおやすみ、{name}くん。"
      ]}
  };
  /* ---------- 深掘りの言いかえ（直前の反応でもう答えの言葉を言ったとき）と、答えの中身を拾う反応 ---------- */
  DEEP.askShort = {
    why:{1:["smile|…どうして好きになったの？何かきっかけとかあった？","smile|…好きになったきっかけ、聞いてもいい？"],3:["happy|…ねえ、好きになった理由、知りたいな"]},
    since:{1:["smile|それって、いつごろから好きなの？","smile|昔から？それとも最近？"],3:["happy|いつから好きなの？…ふふ、昔の{name}くんの話も聞きたいな"]},
    how:{1:["smile|どんなところがいいの？","smile|そのいいところ、私にも教えて？"],3:["smile|どんなところが好き？…私、{name}くんの好きなもの、もっと知りたいな"]}
  };
  Object.assign(DEEP.react, {
    movedThing:{1:["happy|…{thing}のこと、ほんとに好きなんだね。聞いてたら、私までうれしくなっちゃった","smile|{thing}の話になると、{name}くん、声が明るくなるね。…ふふ、いいなあ","happy|そっかあ…！　{thing}のこと話してる{name}くん、なんだか楽しそう"],
      3:["shy|…{thing}の話をしてる{name}くん、すごくいい顔してる。…もっと聞かせてほしいな","happy|ふふ、{thing}のことになると止まらないね。…そういうところ、いいなって思う","smile|…{name}くんが{thing}を好きな理由、ちゃんと伝わったよ。ありがと"]},
    reasonEcho:{1:["smile|{reason}がきっかけなんだ！…ふふ、そういうの、なんかいいね"],3:["happy|{reason}がきっかけかあ。…今度、私にもくわしく教えてほしいな"]},
    movedEcho:{1:["happy|{reason}がきっかけだったんだ。…話してくれてありがと。{name}くんのこと、ちょっとわかった気がする"],3:["shy|{reason}がきっかけかあ…。そういう話、聞けてうれしい。{name}くんのこと、もっと知りたくなっちゃった"]},
    sinceEcho:{1:["smile|そうなんだ。けっこう前からなんだね","smile|へえ、そんなに前から！…ふふ、長く続いてるんだ"],3:["smile|そっか、そんなに前から。…{name}くんの昔の話、もっと聞きたいな"]},
    detailEcho:{1:["smile|{detail}かあ！…ふふ、{name}くん、楽しそうに話すね"],3:["happy|{detail}、いいね！…今度、私にも教えてほしいな"]}
  });
  /* ---------- 瑞希自身のことを聞かれたとき（なんで好き？いつから？強いの？） ---------- */
  QUESTIONS.push(
    { id:'tennisQ', label:'瑞希のテニス', covers:['club','hobby','study','testResult'], noAskback:true,
      match:[['テニス'],['なんで','何で','どうして','きっかけ','いつから','好き','楽しい','強い','成績','大会','勝','上手','すごい','エース','どのくらい','どれくらい']],
      answer:{1:"smile|小学生のときに、友達に誘われて始めたの。打ち返せた瞬間が気持ちよくて、それからずっと。…県大会はベスト8までいったよ",3:"happy|負けず嫌いだから、かな。勝てなかった試合ほど、次こそって思っちゃうの。…県大会ベスト8の壁、今年こそ越えたいんだ"}},
    /* お祭り・花火が好きか（夏祭りに行くか・誘うのは FREE_TALK.festival） */
    { id:'matsuriQ', label:'夏祭り', noAskback:true, match:[['祭り','まつり','花火','浴衣','屋台']],
      answer:{1:"smile|お祭り、大好き！今年も行くよ。生徒会の見回りがあるから、だいたいテントのあたりにいると思う。…りんご飴だけは絶対買うんだ",3:"happy|大好き！今年も行くよ。…見回りの合間に、ちょっとだけでも誰かと回れたらいいなって思ってるんだ"}},
    /* 出会いの会話で瑞希が自分から言う「夏季大会」について聞かれたとき */
    { id:'taikaiQ', label:'瑞希の大会', covers:['club'], noAskback:true,
      match:[['大会','試合']],
      answer:{1:"smile|夏季大会？来週の土曜日だよ。夏祭りの次の週なんだ。…今年こそ、県でベスト4に入りたいの",3:"happy|来週の土曜日！…{name}くんが応援に来てくれたら、いつもより頑張れちゃうかも。…なんてね"}},
    { id:'pianoQ', label:'瑞希のピアノ', covers:['music','hobby'], noAskback:true,
      match:[['ピアノ'],['弾け','弾いて','いつから','やめ','なんで','どうして','習','上手','聴かせ','好き']],
      answer:{1:"smile|小さい頃に、少しだけ習ってたんだ。テニスを始めてから時間がなくて、やめちゃった",3:"shy|…今はもう全然弾けないよ。でも、たまに無性に弾きたくなるんだ。…{name}くんになら、いつか聴かせてもいいかな"}},
    { id:'daifukuQ', label:'瑞希のいちご大福', covers:['food','hobby'], noAskback:true,
      match:[['大福','和菓子'],['なんで','どうして','好き','いつから','どこ','おすすめ','何個','おいしい']],
      answer:{1:"happy|いちごの酸っぱさと、あんこの甘さがね…！駅前の和菓子屋さんのが一番なの",3:"happy|小さい頃、おばあちゃんがよく買ってくれたんだ。…だから、食べるとほっとするの"}},
    { id:'teacherQ', label:'瑞希の夢（先生）', covers:['dream'], noAskback:true,
      match:[['先生','教師'],['なりたい','なんで','どうして','夢','向いて','目指']],
      answer:{1:"smile|先生？…ふふ、どうしてそう思ったの？…それは、まだ内緒",3:"shy|人に教えるのが好きなんだ。後輩ができるようになったときの顔が見たくて。…まだ、誰にも言ってないけど"}}
  );
  /* ---------- つなぎの一言：題材ごとに、瑞希が自分の話をしてから問い返す（share → ask）。
     答えが「はい」なら yes、「いいえ」なら no、言葉（名前）を拾えたら open（{detail}）、どれでもなければ ack。min：その仲良し度から ---------- */
  const BEATS = {
    sport:[
      {id:'sport1', share:"smile|私はね、小学生のころからずっとテニスなんだ。…気づいたら、もう8年くらい", ask:"smile|{name}くんは、何か長く続けてることってある？",
        yes:"happy|あるんだ！…続けられるのって、それだけで才能だと思うな", no:"smile|そっか。…でも、これから見つかるかもしれないよ", open:"happy|{detail}かあ！続けてるの、すごいね。…私も、もっと頑張らなきゃ", ack:"smile|そっかあ。…ふふ、話してくれてありがと"},
      {id:'sport2', min:3, share:"shy|…実はね、試合の前はすごく緊張するんだ。エースなのにって思われそうで、誰にも言えなくて", ask:"smile|{name}くんは、緊張しやすいほう？",
        yes:"smile|そっか、仲間だね。…なんか、ちょっと安心した", no:"surprised|え、いいなあ。…今度、緊張しないコツ教えてよ", ack:"smile|…ふふ、聞いてくれてありがと"}
    ],
    food:[
      {id:'food1', share:"happy|私ね、甘いものに目がなくて。…特にいちご大福は、毎週買っちゃうくらい", ask:"smile|{name}くんも、甘いもの食べたりする？",
        yes:"happy|ほんと？じゃあ今度、おすすめのお店教えてあげる", no:"smile|そっか。…じゃあ、しょっぱい系のおいしいお店、探しとくね", ack:"smile|ふふ、そっか"},
      {id:'food2', share:"smile|お昼はいつも購買のパンなんだけど、争奪戦がすごくて…。最近、ちょっと強くなってきたんだ", ask:"smile|{name}くんは、お弁当派？購買派？",
        open:"smile|{detail}派なんだ。…ふふ、なんか{name}くんっぽい", ack:"smile|なるほどね。…ふふ、覚えとく"}
    ],
    movie:[
      {id:'movie1', share:"shy|私、恋愛映画を観ると、すぐ泣いちゃうんだ。…映画館で、隣の人に心配されたこともあって", ask:"smile|{name}くんは、映画で泣いたことある？",
        yes:"happy|あるんだ！…ふふ、なんか親近感", no:"tease|ないの？…じゃあ今度、絶対泣ける映画、一緒に観よっか", ack:"smile|そっかあ"},
      {id:'movie2', share:"smile|映画館の、始まる前に暗くなる瞬間が好きなの。…ちょっとドキドキしない？", ask:"smile|{name}くんは、映画館で観る派？家で観る派？",
        open:"smile|{detail}派かあ。…ふふ、今度どっちも試してみよ", ack:"smile|なるほどね。…ふふ、{name}くんらしい"}
    ],
    music:[
      {id:'music1', share:"smile|小さい頃、ピアノを習ってたんだ。今はもう弾けないけど、ピアノの曲を聴くと落ち着くの", ask:"smile|{name}くんは、何か楽器できる？",
        yes:"surprised|え、できるんだ！…今度聴かせてほしいな", no:"smile|そっか、私も今はもう全然。…仲間だね", open:"surprised|{detail}！？すごい…今度聴かせてほしいな", ack:"smile|そっか"}
    ],
    game:[
      {id:'game1', share:"smile|私、パズルゲームだけは得意なんだ。…負けず嫌いだから、気づいたら朝になってたこともあって", ask:"smile|{name}くんは、徹夜でゲームしたことある？",
        yes:"tease|やっぱり。…ふふ、でも寝坊しちゃだめだよ", no:"smile|えらい。…私も見習わなきゃ", ack:"smile|ふふ、そっか"}
    ],
    book:[
      {id:'book1', share:"smile|私、ミステリーが好きでね。最後まで犯人がわからないと、うれしくなっちゃうの", ask:"smile|{name}くんは、犯人当てられるほう？",
        yes:"happy|ほんと？じゃあ今度勝負しよ。私のおすすめ貸すから", no:"smile|ふふ、私もなかなか当たらないよ。だから楽しいんだけどね", ack:"smile|そっかあ"}
    ],
    anime:[
      {id:'anime1', share:"smile|アニメはあんまり詳しくないんだけど、ジブリは全部観てるんだ。…何回観ても泣いちゃう", ask:"smile|{name}くんの一番好きなジブリって、どれ？",
        open:"happy|{detail}！いいよね…。今度、一緒に観ようよ", no:"smile|そっか、あんまり観ないんだ。…じゃあ今度、私のおすすめ教えるね", ack:"smile|ふふ、そうなんだ"}
    ],
    study:[
      {id:'study1', share:"smile|私、テスト前はいつも図書室なんだ。家だと、すぐベッドに吸い込まれちゃって", ask:"smile|{name}くんは、夜型？朝型？",
        open:"smile|{detail}なんだ。…ふふ、私は完全に夜型。朝は苦手だから", ack:"smile|そうなんだ。…ふふ、覚えとくね"}
    ],
    weekend:[
      {id:'weekend1', share:"smile|休みの日はね、部活がなければカフェで本を読んだりしてるよ。…意外と地味でしょ？", ask:"smile|{name}くんは、休みの日は出かけるほう？",
        open:"happy|{detail}とか行くんだ！…ふふ、今度おすすめのところ教えてね", openIf:"(屋|店|館|園|場|駅|前|センター|モール|カフェ|山|海|川|街|町|ショップ)$",
        yes:"smile|そうなんだ。…ふふ、どこに行ってるのか、ちょっと気になるな", no:"smile|おうちでのんびり派なんだ。…それも大事だよね", ack:"smile|なるほどね"}
    ],
    hobby:[
      {id:'hobby1', share:"smile|私、映画を観たあとに、感想をノートに書くのが好きなんだ。…ちょっと恥ずかしいけど", ask:"smile|{name}くんは、そういう、こっそり続けてることってある？",
        yes:"happy|あるんだ！…今度、こっそり教えてね", no:"smile|そっか。…じゃあ、私の秘密だけ知られちゃったね", open:"happy|{detail}かあ！…ふふ、教えてくれてありがと", ack:"smile|そっかあ"}
    ],
    cafe:[
      {id:'cafe1', share:"happy|私ね、新しいカフェができると、つい行きたくなっちゃうの。…いちごのメニューがあると、なおさら", ask:"smile|{name}くんは、カフェとか行く？",
        open:"happy|{detail}、行くんだ！…今度、私も行ってみようかな", openIf:"(カフェ|店|屋|珈琲|コーヒー|喫茶)",
        yes:"happy|行くんだ！じゃあ今度、おすすめ教え合おうよ", no:"smile|そっか。…じゃあ、私が最初に連れてってあげようかな", ack:"smile|ふふ、そっか"}
    ],
    family:[
      {id:'family1', share:"smile|私、一人っ子なんだ。だから、にぎやかな家にちょっと憧れてて", ask:"smile|{name}くんの家は、にぎやかなほう？",
        yes:"happy|いいなあ。…今度、{name}くんの家の話、もっと聞かせて", no:"smile|そっか、静かなほうなんだ。…私の家と同じだね", ack:"smile|そっか"}
    ],
    birthday:[
      {id:'birthday1', share:"smile|私、3月生まれだから、ひな祭りと一緒にお祝いされることが多くて。…ちょっとお得な気分", ask:"smile|{name}くんは、誕生日に何か思い出ある？",
        yes:"happy|あるんだ！…今度、聞かせてね", no:"smile|そっか。…じゃあ、今年はいい思い出になるといいね", open:"smile|{detail}かあ。…ふふ、いい思い出だね", ack:"smile|そっかあ"}
    ],
    dream:[
      {id:'dream1', min:3, share:"shy|…私、人に教えるのが好きなんだ。後輩ができるようになると、自分のことみたいにうれしくて", ask:"smile|{name}くんは、誰かに何か教えたことある？",
        yes:"happy|あるんだ！…教えるのって、自分も勉強になるよね", no:"smile|そっか。…じゃあ今度、私に何か教えてよ。練習台になってあげる", ack:"smile|そうなんだ"}
    ]
  };
  /* ---------- 言い方の候補を足す（よく出る反応と答え。engine.js の mergeVariants が足す）。同じ答えでも毎回同じセリフにならないように ----------
     'topic:話題のid'・'askback:質問のid' → {ルールのid:候補}、'answer:質問のid' → 候補。候補は配列か {仲良し度:[…]}。{picked} がある反応は、候補にも入れる */
  const VARIANTS = {
    'topic:sports':{
      'テニス':["happy|テニス！？ほんとに？…ふふ、今度コートで会えたら、ラリーしようね"],
      '前はやってた':["smile|へえ、昔やってたんだ。…やめちゃったの、ちょっともったいないかも"],
      'スポーツ名':{1:["surprised|{picked}なんだ！体動かすの、好きなんだね"],3:["happy|{picked}かあ。…やってるとこ、ちょっと見てみたいな"]},
      '見る派':["smile|応援する派なんだ。…試合観てると、こっちまで力入っちゃうよね"],
      'やってない':["smile|そっか、何もやってないんだ。…じゃあ、運動したくなったら声かけてね"]
    },
    'askback:food':{
      '甘いもの':["happy|{picked}！？わかる、おいしいよね…！甘いもの仲間がいるの、うれしいな"],
      'なんでも':["smile|好き嫌いないんだ、えらい。…私、辛いのだけはどうしても無理で"],
      '食べ物名':["happy|{picked}かあ！いいなあ…今日の帰りに食べたくなっちゃった", "smile|{picked}なんだ。…ふふ、覚えとくね"]
    },
    'askback:movieQ':{
      '恋愛':["happy|恋愛もの！？…仲間だ。泣けるのがあったら、教えてね"],
      'ジャンル':["smile|{picked}が好きなんだ。…ふふ、今度おすすめ教えてね"]
    },
    'askback:hobby':{
      '寝ること':["tease|ふふ、寝るのが趣味かあ。…でも、気持ちはすごくわかる"],
      '趣味名':["smile|{picked}なんだ！…ふふ、{name}くんのこと、ひとつ知れた"],
      '趣味なし':["smile|そっか。…じゃあ今度、私の好きなもの、一緒にやってみようよ"]
    },
    'askback:music':{
      'なんでも聴く':["smile|いろいろ聴くんだ。…じゃあ今度、プレイリスト交換しよっか"],
      'ジャンル':["smile|{picked}なんだ！…ふふ、ちょっと意外。今度聴いてみるね"]
    },
    'askback:weekend':{
      '友達と':["smile|友達と遊んでるんだ。…ふふ、にぎやかそうでいいね"],
      'ゴロゴロ':["tease|ふふ、家でのんびり派なんだ。…たまにはそういう日も大事だよね"],
      '趣味名':["smile|休みの日は{picked}なんだ。…ふふ、なんか想像できる"]
    },
    'askback:birthday':{
      '月を答える':["smile|{picked}生まれなんだ。…ふふ、忘れないようにメモしとく"],
      '覚えた':["shy|…覚えててくれるの？…ふふ、ちょっとうれしい"]
    },
    'askback:club':{
      '帰宅部':["smile|帰宅部なんだ。…放課後、何してるのかな。…なんて、ちょっと気になっただけ"],
      '運動部':["happy|{picked}部！…ふふ、運動部同士だね"],
      '文化部':["smile|{picked}なんだ！…どんな活動してるのか、今度教えてね"]
    },
    'topic:lunch':{
      '購買仲間':["happy|購買派なんだ！…ふふ、今度パンの争奪戦、一緒に戦おうね"],
      '学食':["smile|学食なんだ。…私、まだ学食の日替わり、食べたことないんだよね"],
      'お弁当':{1:["smile|お弁当なんだ。…いいなあ、おいしそう"],3:["tease|お弁当かあ。…ちょっとだけ、おかず見せてほしいな"]}
    },
    'topic:sweets':{
      '好き':["happy|ほんと？…ふふ、じゃあ今度、甘いもの巡りしようよ"],
      '好きな甘いもの':["happy|{picked}かあ！…わかる、あれはずるいよね"]
    },
    'topic:movie':{
      '観た':["smile|観たんだ！…泣いた？…ふふ、なんてね"],
      '共感':["happy|でしょ？…泣ける映画って、観たあと心がすっきりするんだよね"],
      '観てない':["smile|そっか。…今度、ハンカチ持って観てみて。絶対泣くから"]
    },
    'topic:busy':{
      '気遣う':["smile|…ありがと。{name}くんにそう言われると、ちょっと肩の力が抜けるかも"],
      '励ます':["smile|ありがと。…うん、もうひと頑張りしてみる"]
    },
    'answer:food':["happy|いちご大福！…あと、甘いものなら大体好き。辛いのだけは、ほんとにだめなの"],
    'answer:hobby':["smile|テニス以外だと、映画を観ることかな。…観たあとに感想を書くのも好きなんだ"],
    'answer:weekend':["smile|部活がない日は、カフェでのんびりしたり、映画を観に行ったり。…けっこう普通でしょ？"],
    'answer:movieQ':["happy|恋愛もの！…最後に泣けるやつが好きなの。ホラーだけは、予告編でも無理"],
    'answer:birthday':["smile|3月3日、ひな祭りの日。…お祝いとひな祭りが一緒になっちゃうんだよね"]
  };
  /* 話題をつなぐひとこと（3人共通のつながりで使う。{word}：前の題材） */
  const LINK_LEAD = "smile|{word}の話で思い出したんだけど…";
  /* 「今の話って？」ボタンの主人公の心の声（engine/conversation.js の heroHint）。call：主人公の呼び方、topics：基本の話題ごとの心の声（話の方向だけ。正解の言葉は言わない）。
     ここにない場面（組み合わせの話題・聞き返し・深掘りなど）は、場面の種類と話題の名前から作る */
  const HINTS = {call:"瑞希", topics:{
      today:"瑞希が今日あったことを話してくれてる。ちゃんと聞いてるって伝わるように返してやるか",
      busy:"瑞希、生徒会と部活で疲れてるみたいだ。気づかう言葉でもかけてやるか",
      sports:"俺が何かスポーツをやってるか、聞かれてるんだよな",
      sweets:"瑞希は甘いものが好きらしい。俺は甘いものが好きか、聞かれてる",
      exam:"もうすぐ期末テストが返ってくる。俺に自信があるか、聞かれてる",
      tease:"最近よく会うから、からかわれてる。…うまく返してやるか",
      cooking:"瑞希が、料理が苦手って秘密を打ち明けてくれた。ちゃんと受け止めてやらないとな",
      cafe:"駅前に新しいカフェができるらしい。…これって、誘ってほしいってことか？",
      lunch:"今日のお昼に何を食べたか、聞かれてる",
      morning:"瑞希は朝が苦手らしい。で、俺は朝に強いかって聞かれてるんだよな",
      weekendPlan:"週末の予定を聞かれてる。瑞希は日曜日に練習試合らしい",
      seat:"瑞希は席替えで窓際になったらしい。俺のクラスの席のことを聞かれてる",
      studyPlace:"テスト勉強をどこでするか、聞かれてる",
      rain:"雨が降ってきたのに、瑞希は傘を忘れたらしい。…どうしてやろうか",
      movie:"瑞希は恋愛映画で泣いたらしい。俺が最近映画を観たか、聞かれてる",
      kouhai:"瑞希の後輩が落ち込んでるらしい。俺ならなんて声をかけるか、聞かれてる",
      festival:"文化祭の出し物が決まらないらしい。何がいいか、俺の考えを聞かれてる",
      photo:"体育祭の写真で、からかわれてる。…うまく返してやるか",
      nickname:"呼び方のことを聞かれてる。…これから、どう呼ぶかな"
  }};
  /* プロフィール帳（Claude Docs「ヒロインのプロフィール帳」の瑞希のページと同じ内容）。質問の答えのもと（engine.js の mergeProfile）。
     answers：{質問のid:{1:はじめ（他人・知り合い）, 3:仲良くなったら（友達〜）}}、secret：仲良し度ごとに打ち明けること */
  const PROFILE = {
    answers:{
      birthday:{1:"smile|3月3日。ひな祭りの日なんだ。覚えやすいでしょ？", 3:"shy|…お祝いとひな祭りが一緒になっちゃうんだよね。{name}くんは、覚えててくれる？"},
      blood:{1:"smile|A型。…几帳面っぽいでしょ？", 3:"tease|A型。…でも部屋は、ちょっと散らかってる。内緒ね"},
      height:{1:"smile|158センチ。…なんで急に？", 3:"shy|158。…{name}くんと並ぶと、ちょっと見上げるくらいかな"},
      family:{1:"smile|一人っ子なんだ。だから、兄弟がいる人ってちょっとうらやましい", 3:"smile|お母さんが小学校の先生なの。いつも楽しそうに、学校の話をしてくれるんだ", 5:"smile|お母さんが小学校の先生なの。…私が先生になりたいのも、たぶんその影響"},
      pet:{1:"smile|ペットはいないんだ。猫、飼いたいんだけどね", 3:"troubled|お父さんが猫アレルギーで飼えないの。…だから中庭の猫に会いに行くんだ。全然なついてくれないけど"},
      home:{1:"troubled|家は歩いて15分くらい。…毎朝ぎりぎりで走ってる", 3:"shy|歩いて通ってるの。…自転車に乗れないから、っていうのは内緒ね"},
      food:{1:"happy|いちご大福！…即答しちゃった。甘いものなら全部好きだけど、いちご大福は別格なの", 3:"smile|小さい頃、おばあちゃんがよく買ってくれたんだ。…だから、食べるとほっとするの"},
      dislikeFood:{1:"troubled|辛いのは、ほんとにだめなの。カレーも甘口派", 3:"shy|…この前、激辛チャレンジに誘われて、一口で泣いちゃった。…笑わないでよ？"},
      drink:{1:"smile|ミルクティーが好き。…炭酸は、ちょっと苦手", 3:"shy|炭酸、飲めないの。シュワってするのが痛くて。…子どもっぽいでしょ"},
      color:{1:"smile|水色かな。見てると落ち着くの", 3:"smile|水色。…ラケットのグリップも、実は水色なんだ"},
      season:{1:"smile|春かな。あったかいし、桜もきれいだし", 3:"happy|春。…新しいクラスになるときのドキドキ、けっこう好きなんだ"},
      animal:{1:"smile|猫派！…中庭の猫、全然なついてくれないけどね", 3:"smile|生まれ変わったら、猫になりたいくらい。…一日中ひなたぼっこしてたい"},
      favPlace:{1:"smile|図書室の窓際の席。静かで落ち着くの", 3:"smile|駅前の和菓子屋さん。…おばあちゃんとよく行った、思い出のお店なんだ"},
      cafeGo:{1:"smile|カフェ、好き！新しいお店ができると、つい行っちゃうんだ。いちごのメニューがあると、なおさら", 3:"happy|うん、よく行くよ。駅前に新しくできたお店、パンケーキがすっごくおいしいの。…今度、一緒に行く？"},
      scared:{1:"troubled|ホラーだけは絶対無理。…予告編でもだめなの", 3:"troubled|お化け屋敷とか、絶対入らないからね。…{name}くんが一緒でも。…たぶん"},
      hobby:{1:"smile|テニス以外だと…映画を観ることかな。恋愛ものでもアクションでも観るよ", 3:"shy|観たあとに、感想をノートに書くのが好きなんだ。…もう三冊目。恥ずかしいから見せないけど"},
      music:{1:"smile|ピアノの曲をよく聴くかな。小さい頃ちょっと習ってたんだ", 3:"smile|ショパンの『ノクターン』が一番好き。…昔、発表会で弾いた曲なの"},
      movieQ:{1:"happy|恋愛ものが一番好き！…でもアクションも結構観るよ", 3:"shy|映画館で号泣して、隣の人に心配されたことあるの。…{name}くんと観るときは、気をつけるね"},
      bookQ:{1:"smile|ミステリーが好き。犯人を当てながら読むのが楽しいの", 3:"tease|犯人当て、けっこう得意なんだよ。…漫画は友達に借りて、一気に読んじゃう"},
      animeQ:{1:"smile|あんまり詳しくないんだけど…ジブリは全部観たよ", 3:"shy|ジブリは何回も観てる。…何回観ても、同じところで泣いちゃうの"},
      gameQ:{1:"smile|実は私、パズルゲームならちょっとだけ得意なんだ。…内緒ね", 3:"tease|負けず嫌いだから、気づいたら朝になってたこともあるの。…{name}くん、勝負する？"},
      video:{1:"smile|猫の動画ばっかり見てる。…止まらなくなるの", 3:"shy|寝る前に猫の動画を見始めたら、勉強の30分がなくなっちゃう。…内緒ね"},
      talent:{1:"smile|人の名前、一回で覚えられるの。…生徒会でけっこう役に立つんだよ", 3:"tease|{name}くんの名前も、初めて聞いた日に覚えたよ。…ふふ、覚えてないでしょ"},
      club:{1:"smile|テニス部だよ。エースって言われるけど、毎朝練習してるだけなんだけどな", 3:"troubled|エースって呼ばれるの、ちょっとプレッシャーなんだよね。ここだけの話"},
      council:{1:"smile|行事の準備とか、みんなの要望をまとめたりとか。大変だけど、喜んでもらえるとうれしいんだ", 3:"smile|最初は書記だったんだよ。…先輩に誘われて、断れなかったのが始まり"},
      study:{1:"smile|毎日ちょっとずつやってるだけだよ。コツコツ型なの", 3:"troubled|学年一位でいなきゃって思うのが、いちばん大変かな。…落ちたらどうしようって、たまに思うの"},
      goodSubject:{1:"smile|国語かな。物語を読むのが好きだから", 3:"smile|登場人物の気持ちを考える問題、好きなんだ。…現実の人の気持ちは、むずかしいけどね"},
      badSubject:{1:"troubled|数学の証明問題は、ちょっと苦手かも。…内緒ね", 3:"troubled|証明は、答えが合ってるのに書き方で減点されるの。…それが一番くやしい"},
      friends:{1:"smile|部活のみんなと、生徒会の会長とよく一緒にいるかな", 3:"troubled|友達は多いほうだと思う。…でも、弱音を言える人は、あんまりいないかも"},
      weekend:{1:"smile|部活がない日は、カフェで本読んだり、映画観たり。…意外と普通でしょ？", 3:"happy|新しいカフェができると、つい行きたくなっちゃうの。…いちごのメニューがあると、なおさら"},
      sleep:{1:"troubled|朝はちょっと苦手…。目覚まし、三つかけてるの", 3:"troubled|夜は11時には寝るようにしてるの。…なのに朝は起きられない。不思議だよね"},
      lunchQ:{1:"smile|購買のパンが多いかな。…争奪戦、すごいんだよ", 3:"shy|自分でお弁当を作れたらいいんだけど。…理由は、聞かないで"},
      allowance:{1:"smile|お小遣い？…月三千円。ほとんど甘いものに消えちゃう", 3:"troubled|お小遣いは、ほとんどいちご大福になってるかも。…計算したら、ちょっと怖い"},
      baito:{1:"smile|バイトはしてないの。部活と生徒会で、時間がなくて", 3:"smile|バイト、ちょっとやってみたいんだけどね。…カフェの制服とか、憧れる"},
      cookQ:{1:"troubled|料理？…えっと、その話はまた今度ね", 3:"shy|…実は壊滅的に苦手なの。この前、卵焼きが炭になった。…誰にも言わないでよ？"},
      goodPoint:{1:"shy|うーん…人の話を聞くこと、かな。自分で言うと照れるけど", 3:"shy|話を聞くのは得意なのに、自分の話をするのは苦手なんだ。…{name}くんには、話せちゃうけど"},
      badPoint:{1:"tease|負けず嫌いなところかな。…じゃんけんでも本気になっちゃう", 3:"troubled|…ちょっと見栄っ張りなところ。大丈夫じゃないのに、大丈夫って言っちゃうの"},
      worry:{1:"smile|悩み？…うーん、今は、特にないかな", 3:"sad|みんなが思ってるほど、私、完璧じゃないんだよ。…そう言っても、あんまり信じてもらえないけど"},
      stress:{1:"happy|思いきりサーブを打つこと！…あと、甘いもの", 3:"smile|本当に疲れた日は、中庭の猫を眺めに行くの。…逃げられるけど、それでもいいの"},
      childhood:{1:"smile|小さい頃は、ピアノを習ってたんだ。…テニスを始めて、やめちゃったけど", 3:"smile|おばあちゃんの家によく泊まってたの。…帰りに、いつもいちご大福を買ってくれて"},
      middleSchool:{1:"smile|中学もテニス部。…あと、なぜか毎年学級委員だった", 3:"tease|頼まれると断れないの、中学のときから変わってないな。…{name}くんは、断れる人？"},
      dream:{1:"smile|将来かあ…。まだちゃんとは決めてないかな", 3:"smile|人に教えるのは、けっこう好きなんだ。…将来のことは、もうちょっと仲良くなったら話すね", 5:"shy|…先生になりたいんだ。{name}くんが話を聞いてくれたから、もう迷ってないよ"},
      type:{1:"surprised|えっ、いきなりその質問？…うーん、内緒", 3:"smile|一緒にいて、自然体でいられる人かな。完璧じゃなくていいの。私もそうだから"},
      firstLove:{1:"tease|初恋？…幼稚園の先生。…女の人だけどね。ふふ", 3:"shy|…ちゃんとした初恋は、まだかも。…たぶん。今のところは"},
      idealDate:{1:"surprised|え、デート？…考えたことないよ", 3:"shy|映画を観て、そのあとカフェで感想を言い合うの。…いちごのパフェもあると、もっといいな"},
      loveExp:{1:"surprised|彼氏？いないよ。…なんで？", 3:"shy|彼氏は、いたことないの。…手紙をもらっても、どう返せばいいか分からなくて"}
    },
    secret:{1:"smile|秘密？…うーん、実は炭酸が飲めないの。…みんなには内緒ね", 3:"shy|…実は、まだ自転車に乗れないの。…誰にも言わないでよ？", 4:"troubled|…試合の前、すごく緊張するの。手が震えるくらい。…エースなのにって思われそうで、誰にも言えなかった", 5:"shy|…本当はね、誰かに、完璧じゃない私を見てほしかったの。…{name}くんは、最初からそうしてくれてたよね"}
  };
  /* 質問の中身（hard：何が大変／fun：楽しいこと／now：最近どう・今日の〜どうだった／if：もしも）に合わせた答え。_if：種類の分からない「もしも」の質問 */
  const ASPECT_CLUB = {
    rain:{1:"smile|雨の日は、体育館の端っこで筋トレとか、素振りとか。…ボールが打てないのは、ちょっとさみしいけどね", 3:"tease|雨の日は体育館で筋トレ。…実は、ちょっとだけ休めてうれしい日なのは内緒ね"},
    hard:{1:"troubled|朝練かな。毎朝6時に起きるの、けっこうつらいんだ。…でも、もう慣れちゃった", 3:"troubled|大変なのは…エースって呼ばれること、かな。負けられないって思うと、ちょっと苦しくなるの。…{name}くんにだけ言うね"},
    fun:{1:"happy|ボールがきれいに返った瞬間！あれは何回やっても気持ちいいんだ", 3:"happy|試合で、ずっと練習してたショットが決まったとき。…あの一瞬のために続けてるのかも"},
    now:{1:"smile|最近はね、サーブがなかなか入らなくて…。でも、今日の練習で最後の一本はちゃんと決まったよ", 3:"smile|最近はね、調子いいんだ。…{name}くんが応援してくれてるからかな、なんて"},
    if:{1:"smile|もしテニスをやってなかったら？…うーん、ピアノを続けてたかも", 3:"smile|テニスがなかったら…たぶん、もっとピアノを弾いてたかな。…でも、そしたら{name}くんとは会えてなかったかもね"},
    since:{1:"smile|テニスは、小学生のときに友達に誘われて始めたの。だから、もう8年くらいかな", 3:"smile|小学2年生から。…気づいたら、人生の半分以上テニスしてるんだよね"},
    who:{1:"smile|部活のみんな？明るくていい子ばっかりだよ。後輩もかわいいんだ", 3:"smile|後輩がね、最近『先輩みたいになりたい』って言ってくれて。…うれしいけど、ちょっとプレッシャー"}
  };
  const ASPECTS = {
    club:ASPECT_CLUB,
    tennisQ:{hard:ASPECT_CLUB.hard, now:ASPECT_CLUB.now, if:ASPECT_CLUB.if, since:ASPECT_CLUB.since},
    council:{
      hard:{1:"troubled|行事の前は、本当にバタバタ。資料作りで遅くまで残ることもあるんだ", 3:"troubled|みんなの意見をまとめるのが、いちばん大変かな。…全員に喜んでもらうのって、むずかしいね"},
      fun:{1:"happy|行事が終わって、みんなが『楽しかった』って言ってくれたとき。あれがいちばんうれしいの", 3:"happy|行事の前に、みんなで遅くまでわいわい準備するの。…ちょっと青春っぽくて好きなんだ"},
      now:{1:"smile|最近？やっと落ち着いてきたところ。この前まではバタバタだったけど", 3:"smile|最近はね、夏祭りの準備でちょっと忙しいかな。…でも、楽しみなんだ"},
      if:{1:"smile|生徒会に入ってなかったら？…放課後、もっとカフェとか行ってたかも", 3:"tease|生徒会がなかったら…放課後ひまで、{name}くんを寄り道に誘ってたかもね。…なんてね"},
      since:{1:"smile|生徒会は、1年の秋から。先輩に誘われて入ったんだ", 3:"smile|1年の秋から。…最初は書記だったんだよ。副会長になったのは、この春から"},
      who:{1:"smile|会長はすごくしっかりした人だよ。…ちょっと怖いけど", 3:"tease|会長？しっかりしてるけど、甘いものに目がないの。…私と一緒。…これ、内緒ね"}
    },
    dream:{if:{1:"smile|もし、なんでもなれるなら？…ふふ、それはまだ内緒", 3:"shy|なんでもなれるなら…やっぱり先生かな。…{name}くんにだけ言うね"}},
    study:{
      hard:{1:"troubled|数学の証明問題は、ちょっと苦手かも。…内緒ね", 3:"troubled|学年一位でいなきゃって思うのが、いちばん大変かな。…落ちたらどうしようって、たまに思うの"},
      fun:{1:"smile|分からなかった問題が解けた瞬間は、ちょっとうれしいかな", 3:"happy|勉強そのものより…誰かに教えて『分かった！』って言ってもらえるのが好きなんだ"},
      now:{1:"smile|最近？テスト前だから、いつもよりちょっとだけ多めにやってるよ", 3:"smile|最近は、寝る前の30分がちょっと延びて、1時間くらいかな。…テスト前だからね"}
    },
    hobby:{fun:{1:"happy|映画は、知らない世界に連れて行ってくれるところが好き。…2時間で旅行した気分になれるの", 3:"happy|映画のいいところ？…観終わったあと、誰かと感想を言い合う時間かな。…{name}くんとも、いつかしたいな"}},
    _if:{1:"smile|もしも、かあ…。うーん、考えたことなかったな。…{name}くんならどうする？", 3:"tease|もしもの話？…ふふ、そういうの考えるの、けっこう好き。…{name}くんは、どう思う？"}
  };
  /* 冗談・ヒロインのこと（ほめる・からかう）への返し。tease・praise：話題に答えずに瑞希のことを言ったとき（段階ごと）。
     teaseLead・praiseLead・jokeLead：話題に答えていて、反応の前に言うひとこと */
  /* ヒロインの話題の中身を聞かれたとき（2026-10-26。conversation.js の answerTopicQuestion）。any：話題に答えを書いていないとき、back：話題の問いかけをもう一度（{q}） */
  const TOPIC_ASK = {
    any:{1:["smile|えっ、そこ気になる？ふふ…えっとね、話すと長くなっちゃうから、また今度ゆっくり話すね"], 3:["happy|ふふ、そこ聞いてくれるんだ。…えっとね、また今度、ちゃんと話すね"]},
    back:{1:"smile|…それで、{q}"}
  };
  /* この会話の記録を参照するときのセリフ（2026-10-26。conversation.js の「この会話の記録」）。{word}：さっき話に出た言葉、{thing}：主人公が言った物、{old}：前の答え */
  const RECALL = {
    her:{1:["smile|{word}の話、覚えててくれたんだ。…ちゃんと聞いてくれてたんだね", "happy|あ、{word}のこと？ふふ、聞いててくれたんだ。うれしいな"],
      3:["shy|{word}の話、覚えててくれたんだ。…そういうの、すごくうれしい", "happy|ふふ、{word}のこと覚えててくれたんだ。…{name}くんって、ちゃんと聞いてくれるよね"]},
    self:{1:["smile|うん、{thing}だよね。ちゃんと覚えてるよ"], 3:["tease|ふふ、{thing}でしょ？ちゃんと覚えてるってば"]},
    selfNone:{1:["smile|うん、ちゃんと聞いてたよ"], 3:["tease|ふふ、聞いてたってば"]},
    again:{1:["smile|{thing}、さっきも言ってたね。ほんとに好きなんだ"], 3:["tease|また{thing}？ふふ、ほんとに好きなんだね"]},
    changed:{1:["surprised|あれ？さっきは{old}って言ってなかった？…ふふ、{thing}も好きなんだね"], 3:["tease|あれ、さっきは{old}って言ってたのに。…ふふ、{thing}に浮気？"]},
    combine:{1:["smile|さっきの{old}といい、{thing}といい…{name}くんの好きなもの、だんだんわかってきたかも"], 3:["happy|{old}に{thing}…ふふ、{name}くんの好み、覚えちゃった"]},
    link:{1:["smile|さっきの{thing}の話で思い出したんだけど…"], 3:["smile|そういえば、さっき{thing}って言ってたよね。…それで思い出したんだけど"]},
    beatPre:{1:["smile|{thing}、いいよね"], 3:["smile|{thing}かあ、いいね"]},
    request:{1:["smile|{word}？…うん、機会があったらね", "smile|{word}のこと？ふふ、いいよ。今度ね"], 3:["happy|{word}？うん、いいよ！今度一緒にね", "shy|ほんと？…じゃあ、{word}、今度一緒にね。約束だよ"]}
  };
  const HER_REACT = {
    tease:{1:["tease|え、そう見える？…ふふ、どうかなあ", "troubled|ちょっと、それどういう意味？…もう"], 3:["tease|…ふふ、{name}くんには、ばれちゃってるか", "tease|もう、からかわないでよ。…でも、ちょっと当たってるかも"]},
    praise:{1:["shy|え、私？…ふふ、なんだか照れちゃうな", "surprised|わ、私のこと…？…えっと、ありがと"], 3:["shy|え、私…？…もう、急にそういうこと言うんだから", "shy|ふふ、ありがと。…{name}くんに言われると、ちょっとうれしいな"]},
    teaseLead:["tease|ちょっと、それどういう意味？", "troubled|もう、からかわないでってば"], praiseLead:["shy|え、私？…あ、ありがと", "shy|…ふふ、急にほめないでよ"],
    jokeLead:["tease|ふふ、なにそれ", "happy|あはは、もう", "tease|…ふふ、{name}くんってば"]
  };
  /* フリー会話（会話フェーズのあと。好感度は動かない）のセリフ。choices は主人公の選択肢、endLine は終わるボタンを押したときの主人公のセリフ */
  const FREE_TALK = {
    offer:{1:"smile|…あ、まだちょっとだけ時間あるかも。もう少し話していく？", 3:"smile|ねえ、まだ時間あるよね？…もうちょっとだけ、話していこうよ"},
    choices:['もう少し話していこうぜ', '今日はここまでにしとく'],
    start:{1:"smile|うん、いいよ。何でも話して", 3:"happy|やった。…ふふ、何の話しよっか"},
    tired:"surprised|あ、もうこんな時間！…ごめん、そろそろ行かなきゃ",
    angry:"sad|…そういうこと言うんだ。…ごめん、今日はもう行くね",
    endLine:'じゃあ、そろそろ行くよ',
    /* 夏祭りのことを聞かれた・誘われたとき（仲良し度で言い方が変わる。エンディングの決まり方は変えない） */
    festival:{
      ask:{1:"smile|夏祭り？生徒会の見回りがあるから、行くよ。…たぶん、生徒会のテントのあたりにいると思う", 4:"shy|行くよ。…見回り、早めに抜けられたらいいな。…{name}くんは、来る？"},
      invite:{1:"troubled|え、一緒に？…ごめんね、生徒会の見回りがあって。…でも、テントのあたりにはいると思うよ", 3:"smile|見回りがあるから、ずっと一緒は無理かも。…でも、会えたらうれしいな。テントのあたりにいるね", 4:"shy|…うん。見回り、早めに抜けてくる。…ちゃんと見つけてね、{name}くん"}},
    /* 分からない質問へのやわらかい返し（意味で読み取るAIがないとき） */
    unknownQ:{1:"smile|えっと…なんて答えたらいいかな。…また今度、ゆっくり話そ？",3:"tease|ふふ、むずかしいこと聞くね。…それは、また今度のお楽しみ"}
  };
  /* 組み合わせの話題を、話題の一覧に加える */
  TOPICS.push(...COMBO_TOPICS);
  return {HERO, START_AFF, QUIRKS, DEEP, FREE_TALK, BEATS, LINK_LEAD, HER_REACT, RECALL, TOPIC_ASK, ASPECTS, PROFILE, HINTS, VARIANTS, DATE_REACT, NG_AFTER, GREET, GREET_MET, QPROMPT_MET, QPROMPT, TOPIC_VOCAB, QUESTION_VOCAB, ANSWER_VERBS, RELATED_REACT, RELATED_DEFAULT, ASKBACK_ACK, NICHE_CAT_REACT, NICHE_PLACE_REACT, NICHE_REACT, RELISTEN_REACT, RELISTEN_ASK, RELISTEN_IGNORED, OPINION_REACT, OPINION_BACK, WHY_REACT, GIVEUP_REACT, NOT_ANSWER_REACT, OFFTALK, CROSS_REACT, SPECIAL_REACT, NONCOMMIT_REACT, BOKE, VAGUE_ANS_REACT, OPEN_REACT, EMPTY_LIKE_REACT, CONTRA_REACT, FAMOUS_REACT, FAMOUS_Q, PROBE_KNOWN_Q, HERO_LIKES, HERO_SCARED, PROBE_ASK_KNOWN, PROBE_ASK_UNKNOWN, PROBE_RETRY, PROBE_REACT, LEARNED_REACT, LEARNED_ASK, UNRELATED_REACT, KNOWN_ASKBACK, TOPIC_SUBJECT, TOPIC_REVEALS, AGAIN_ANSWER, AGAIN_DEFAULT, ALREADY_ANSWERED_FACT, ALREADY_ANSWERED, HURT_LEAD, QPROMPT_HURT, SUBJECT_LINKS, TRAIT_GREET, outsideScene, OUTSIDE_HELLO_SAME, OUTSIDE_HELLO, OUTSIDE_SMALLTALK, EPISODES, PROMISES, PAST_ANSWER, PAST_UNKNOWN, TOPIC_RETRY, TOPIC_RETRY_DEFAULT, LATE_BACK, TOPIC_LEADS, TOPIC_LEAD_DEFAULT, QPROMPT_MID, FAREWELL_LEADS, FAREWELL, NG_REACT, FALLBACK, STATEMENT, GENERIC_REACT, EVENTS, TOPICS, COMBO_SUBJECTS, COMBO_TEMPLATES, COMBO_SKIP, COMBO_BLOCK_BY_QUESTION, COMBO_TOPICS, GEN_NEEDS, GEN_MOODS, MOOD_EXPR, GEN_SUBJECTS, FUN_ASKBACK, QUESTIONS, PERSONALITY, FAMILIAR, MANNER_HINT, OFF_CONSULT, OFF_ASKBACK, PARROT_REACT, REPEAT_REACT, REPEAT_REACT2, CONFUSED_REACT, LIST_REACT, ASKED_REACT, COLD_HINT, SPEECH_ACTS, TOPIC_REACT, INVITE_CTX_REACT, INVITE_NOCTX_REACT, SORE_CTX_REACT, VAGUE_NOCTX, MEETINGS, BOND_SCENES};
});

;
/* ===== characters/miyako.js ===== */
/* =========================================================
   キャラクター：四宮 美也子（しのみや みやこ）
   典型的なツンデレ。主人公のことが好きすぎて、ちょっかいをかけるのに素直になれない。主人公にだけつらく当たる。
   一人称「ウチ」、主人公は「アンタ」。最初から「知り合い」（好感度25）。
   ツンとしたセリフでも点数はプラスのことが多く、本音は「心の声」（判定のヒント）に出る。
   Lv4（気になる人）から、とてもうれしい返事のあとに本音がこぼれて「今のなし！」と戻る（QUIRKS.dereSlip）。
   Lv5（特別な人）では、二人きりのときだけ素直になる。
   セリフの書式は "表情|セリフ"。表情 pout は「ツン（むすっ）」。{name} は主人公の名前。
   レベル別のセリフは {1:"...", 3:"..."} のように書き、そのレベル以下で一番近いものが使われる。配列はランダム。
   ========================================================= */
registerCharacter('miyako', () => {
  /* 名前：呼びかけ・名前呼び・名前の間違いの判定に使う */
  const HERO = {
    full:'四宮 美也子', given:'美也子', family:'四宮', givenKana:'みやこ', familyKana:'しのみや',
    /* 下の名前と名字の書き方（漢字・ひらがな）。呼びかけの判定に使う */
    givenAlias:['美也子','みやこ'], familyAlias:['四宮','しのみや'],
    /* 間違えやすい名前（言われたら「名前が違う」と反応する）。判定はひらがなに直した文で行うので、カタカナはひらがなで書く */
    wrongNames:['しみや','よつみや','四の宮','四之宮','篠宮','宮子','都子','美弥子','美夜子','美耶子'],
    /* 主人公の呼び方（画面の案内などに使う） */
    callsPlayer:'アンタ',
    /* テスト画面の紹介・キャラ設定・試しやすい例文 */
    meta:'2年A組・帰宅部・喫茶店でアルバイト',
    notes:[
      '2年A組。帰宅部で、駅前の喫茶店「ひだまり」でアルバイトをしている',
      '典型的なツンデレ。主人公のことが好きすぎて、ちょっかいをかけるのに素直になれない。主人公にだけつらく当たる',
      '一人称は「ウチ」、主人公は「アンタ」。基本はタメ口＋ツン。素直なときは急にしおらしくなる',
      '最初から「知り合い」（好感度25）。仲良くなっても口調は同じ。Lv4から本音がこぼれて「今のなし！」と戻り、Lv5では二人きりのときだけ素直',
      'ツンとした返事でも、点数はプラスのことが多い。本音は「心の声」に出る',
      '好き：コーヒー（ラテアート練習中）、プリン・パフェなどの甘いもの、花火・夏祭り。少女漫画とぬいぐるみが好きなのは内緒',
      '苦手：お化け・ホラー・暗い所（夜道を一人で歩けないのは秘密）、ピーマン',
      '兄（大学生）が一人。誕生日は8月13日（しし座）、B型、身長157cm。将来は自分の喫茶店を持ちたい（仲良くなると打ち明ける）',
      '喜ぶ：褒められる、話に付き合ってくれる、気遣い',
      '嫌がる：断られること、他の女子の話（Lv3から）、「ツンデレ」扱い',
      'NG：強い言葉（黙れ・うるさい）、「もっと素直になったら？」など性格を否定する言葉',
      '秘密：1年のとき、バイト先で困っていたところを主人公に助けられて好きになった（主人公は覚えていない）'
    ],
    examples:['四宮さんの趣味は？','バイトって何してるの？','好きな食べ物ある？','夏祭り行く？','いつも頑張ってるよね','美也子ちゃんかわいいね','ラテアート見てみたいな','もっと素直になったら？','お化け屋敷行こうよ','美也子って呼んでいい？']
  };
  /* 最初の好感度（知り合いから始まる） */
  const START_AFF = 25;
  /* デートの誘いへの返事（好感度80以上で成功） */
  const DATE_REACT = {ok:"pout|…は？アンタと？…し、しょうがないから行ってあげる。土曜の6時、神社の鳥居の前。…遅れたら、許さないから", hold:"pout|は？なに言ってんの、バカじゃないの？…アンタと二人でとか。…もうちょっと、ちゃんとしてから言いなさいよ"};
  /* NGの質問のあと、話を変えるひとこと */
  const NG_AFTER = "pout|…最低。…話、変えるから";

  const GREET = {
    1:["pout|…何。用がないなら話しかけないで","cold|…あ、アンタか。…何か用？"],
    2:["pout|…何よ。ウチに何か用？","pout|あ、アンタ。…別に、待ってたわけじゃないから","tease|…ふーん、また来たんだ。ヒマなの？"],
    3:["pout|…遅い。…べ、別に待ってないし","tease|あ、アンタじゃん。…ちょうどヒマしてたから、話くらい聞いてあげる","pout|…何見てんの。…座れば？"],
    4:["shy|…あ。…ううん、なんでもない。…来るの、ちょっと遅かったじゃん","pout|…アンタ、ウチのこと探してた？…ふーん。…まあ、いいけど","tease|はい、捕まえた。…今日はウチの話し相手ね。拒否権ないから"]
  };
  /* 前に会ったことがあるとき（2回目以降の会話）で、関係が冷えている（Lv1）ときの挨拶と質問のうながし */
  const GREET_MET = {1:["pout|…あ、アンタか","pout|…また会った。…何？","cold|…何。今日も用？"]};
  const QPROMPT_MET = {1:["pout|…で、何か用？","pout|…何。話あるなら早くして"],2:["pout|…で？アンタから何か聞きたいことあんの？","tease|…なに黙ってんの。聞きたいことあるなら聞けば？"]};
  const QPROMPT = {
    1:["pout|…で、何の用？","pout|…何。言いたいことあるなら言えば？"],
    2:["pout|…で？何か聞きたいことでもあんの？","tease|…さっきからこっち見てるけど、なんか聞きたいわけ？","pout|…黙ってないで、なんか話しなさいよ"],
    3:["pout|…ほら、アンタも何か話しなさいよ。今日はアンタの番","tease|…で、今日はアンタから何か聞きたいことないの？…別に、期待してないけど","pout|…何か聞きたいことあるなら、今のうちだけど？"],
    4:["shy|…ねえ、アンタの聞きたいこと、聞かせて。…なんでも答える、とは言ってないけど","tease|はい、質問タイム。…今日だけ特別に答えてあげる","pout|…なんか聞いてよ。…ウチのこと、知りたくないわけ？"]
  };
  /* ---------- 話題に関係ある言葉（点数は付けず、「関係ない返事」かどうかの判定に使う） ---------- */
  const TOPIC_VOCAB = {
    today:['今日','購買','プリン','小テスト','数学','バイト','常連','アメ','兄貴','洗面所','髪','体育','バレー','ボール','プリント','ゲーセン','クレーン','キーホルダー','日直','大変','疲れ','いいな','ラッキー','悔し','すごい','面白','笑','お疲れ','最悪'],
    shift:['バイト','お皿','皿','店長','割','失敗','向いてな','向いてる','慣れ','疲れ','大変','休','無理','頑張','がんば','気にし','誰にでも','次','喫茶','お店'],
    sports:['スポーツ','運動','部','試合','練習','やってる','やってた','してる','してた','体育','走','泳','苦手','得意','見る','観る','応援'],
    sweets:['甘','プリン','新作','コンビニ','お菓子','デザート','食べ','おいし','美味','固め','好き','苦手','太','カロリー','パフェ'],
    exam:['期末','テスト','点','勉強','数学','英語','国語','理科','社会','赤点','成績','頑張','やば','補習','返ってき'],
    tease:['近く','偶然','探','運命','たまたま','よく','気のせい','ストーカー','そっちこそ','好き'],
    kowagari:['暗','夜道','怖','こわ','一人','帰','送','電話','明る','苦手','笑','秘密','内緒'],
    plush:['クレーン','ゲーセン','ぬいぐるみ','取','得意','下手','欲し','かわいい','部屋','UFO'],
    matsuri:['夏祭り','祭り','土曜','一緒','誰か','一人','浴衣','花火','屋台','神社'],
    rain:['雨','傘','濡れ','帰','天気','予報','夕立','雷','止','降','走','風邪','寒','送','入','折りたたみ','コンビニ','タオル','忘れ'],
    movie:['映画','テレビ','恋愛','泣','観','見','ラスト','最後','感動','涙','タイトル','続編','おすすめ'],
    koiConsult:['友達','好きな人','気づ','男子','鈍','素直','伝え','告白','アピール','話しかけ','相談'],
    matsuriTalk:['夏祭り','祭り','浴衣','甚平','花火','屋台','土曜','行く','着る'],
    latte:['ラテ','ラテアート','ハート','コーヒー','バイト','練習','描','上達','見たい','飲みたい'],
    nickname:['呼','名前','美也子','四宮','さん','呼び捨て','ちゃん','恥ずかし','照れ'],
    promise:['約束','覚え','楽しみ','いつ','予定','行','忘れ'],
    memory:['覚え','好き','言った','前に','まだ','最近']
  };
  const QUESTION_VOCAB = {
    today:['今日','授業','テスト','体育','購買','バイト','先生','いいこと','何も','特に','楽しかった','疲れ','大変'],
    type:['人','タイプ','優し','好き','性格','明る','一緒','笑顔','年上','年下','面白','真面目','助け'],
    food:['食べ','好き','料理','おいし','美味','ご飯','好物','味','甘','辛','麺','肉','魚','野菜','プリン'],
    hobby:['趣味','好き','ハマ','はま','やってる','してる','休み','ゲーム','読','見','観','聴','作','集め','コーヒー'],
    club:['部','帰宅','入って','やってる','運動','文化','マネージャー','バイト'],
    baito:['バイト','喫茶','お店','店長','働','注文','行く','来','お疲れ','頑張','大変'],
    study:['得意','苦手','教科','科目','勉強','好き','数学','英語','国語','理科','社会','全部'],
    weekend:['休み','寝','出かけ','遊','家','ゲーム','買い物','友達','バイト','部活','ゴロゴロ','ダラダラ','散歩','勉強'],
    testResult:['テスト','期末','点','できた','だめ','ミス','難し','簡単','自信','勉強','まあまあ','赤点'],
    movieQ:['映画','好き','観','見','ジャンル','アクション','恋愛','ホラー','アニメ','邦画','洋画','シリーズ'],
    music:['曲','音楽','歌','聴','聞','バンド','好き','歌手','アーティスト','ラブソング'],
    gameQ:['ゲーム','やって','プレイ','好き','ハマ','面白','クレーン','ゲーセン'], bookQ:['本','読','漫画','マンガ','小説','好き','ハマ','面白','少女漫画'], animeQ:['アニメ','観','見','好き','ハマ','面白'],
    family:['兄','姉','弟','妹','一人っ子','家族','いる','いない','兄弟','姉妹'],
    birthday:['月','日','誕生日','生まれ','夏','冬','春','秋'],
    dream:['夢','将来','なりたい','仕事','大学','進路','決まって','やりたい','お店','喫茶']
  };
  /* 「〜をやってる」「〜が好き」の形から答えを拾う話題と、その動詞 */
  const ANSWER_VERBS = {
    sports:['やって','して','習って','部','ハマって','はまって','好き','すき'], club:['部','会','サークル','やって','入って'],
    hobby:['やって','して','ハマって','はまって','好き','すき','集めて','出てる','撮る','撮って','聴く','通って','趣味','かな','だよ','です'], movieQ:['好き','すき','観','見','ハマって','かな'],
    music:['好き','すき','聴','聞','ハマって','かな'], gameQ:['やって','して','やる','プレイ','好き','すき','かな','ハマって'],
    bookQ:['読ん','読む','好き','すき','かな','ハマって'], animeQ:['観','見','好き','すき','かな','ハマって'], weekend:['して','行って','やって','見て','観て'], food:['好き','すき','食べ','かな','だよ']
  };
  /* 点数の付く言葉はないが、話題に関係ある返事をされたときの反応 */
  const RELATED_REACT = {
    today:{1:"pout|…そうなの。ちょっとしたことだけど",3:"pout|…でしょ？…聞いてくれて、まあ、ありがと"},
    shift:{1:"pout|…うん。ちょっとね",3:"pout|…うん。…話聞いてもらえるだけで、ちょっとマシかも"},
    sports:"pout|へえ。…ちょっと意外",
    sweets:"pout|…でしょ。甘いもの、いいよね",
    exam:"pout|ふーん。…まあ、お互い夏休みの補習は回避しよ",
    tease:"tease|ふーん？…まあ、そういうことにしといてあげる",
    kowagari:"shy|…うん。…ちょっと、恥ずかしいんだけど",
    plush:"pout|…別に、欲しいとかじゃないから",
    matsuri:"shy|…で、どうなの",
    rain:"troubled|…でしょ。…どうしよ",
    movie:"pout|…うん、まあ。いい話だった",
    koiConsult:"pout|…でしょ。…どうしたらいいんだろ。友達がね",
    matsuriTalk:"pout|…ふーん。まあ、夏祭りってそういうもんだよね",
    latte:"pout|…うん。練習中なんだって",
    nickname:"shy|…別に、無理にとは言わないけど",
    promise:"pout|…うん、約束だからね"
  };
  const RELATED_DEFAULT = {1:"pout|…まあ、そうなんだけど",3:"pout|…うん、そう"};
  const ASKBACK_ACK = {1:["pout|ふーん、そうなんだ。…一応、覚えとく","pout|へえ。…ちょっと意外","pout|ふーん。…アンタのこと、ひとつ知った"],3:["pout|へえ、そうなんだ。…覚えといてあげる","tease|いいこと聞いた。…覚えとくから","pout|ふーん。…アンタらしいじゃん"]};
  const NICHE_CAT_REACT = {1:"surprised|{niche}って{cat}？…初めて聞いた。アンタ、詳しいんだ",3:"pout|{niche}って{cat}なんだ。…そういうの好きなんだ。今度、ちょっとだけ教えなさいよ"};
  const NICHE_PLACE_REACT = {1:"surprised|{place}の{niche}？…そんなとこまで知ってんの。…ちょっと行ってみたいかも",3:"pout|{place}の{niche}？…詳しいじゃん。…今度、連れてってくれてもいいけど"};
  const NICHE_REACT = {1:"pout|{niche}？…聞いたことない。アンタ、変なこと詳しいね",3:"pout|{niche}？…アンタって、そういうの詳しいんだ。今度教えなさいよ"};
  const RELISTEN_REACT = {1:"pout|…ちゃんと聞いてなさいよ。…だから",3:"tease|もう、ちゃんと聞いててよ。…だからね"};
  const RELISTEN_ASK = {1:"pout|…だから、",3:"pout|もう、ちゃんと聞いててよ。"};
  const RELISTEN_IGNORED = {1:"pout|…もういい",3:"pout|もう、ちゃんと聞いててよ"};
  const OPINION_REACT = {1:"pout|ウチ？…それをアンタに聞いてんだけど",3:"tease|ウチ？…それを聞いてるのに、ずるい"};
  const OPINION_BACK = {1:"pout|…で、アンタは？",3:"tease|…はい、次はアンタの番"};
  const WHY_REACT = {1:"pout|なんでって…別に、なんとなく",3:"pout|なんでって…アンタに話したかったから。…なんでもない！"};
  /* 聞き直せないまま話が終わるときのひとこと */
  const GIVEUP_REACT = {1:["pout|…あっそ。じゃあ、また今度でいい","pout|…もういい。また今度聞くから","pout|…言いたくないなら、別にいいけど"],3:["pout|…ちゃんと答えないんだから。次は教えなさいよ","tease|…はぐらかした。次は逃がさないから","pout|…まあいいや。また今度聞くから"]};
  /* 美也子が質問したのに、答えになっていない返事（相づち・「がんばれ」など）だったとき */
  const NOT_ANSWER_REACT = {1:["pout|…うん。それで？","pout|…で、答えは？"],3:["tease|…で、アンタは？","pout|…聞いてくれるのはいいけど、それで？","pout|…うんうん。で、答えは？"]};
  /* ---------- 話題に沿わない返事への反応（話題の種類・返事の内容で変える） ---------- */
  const OFFTALK = {
    /* 笑っているだけ（草、w、😂） */
    laugh:{
      consult:{1:"pout|…ちょっと、笑うとこじゃないんだけど",3:"sad|…ウチ、けっこう真剣なんだけど"},
      other:[{1:"pout|…何笑ってんの？ウチ、変なこと言った？",3:"pout|…ちょっと、何笑ってんのよ"}, {1:"pout|…は？今の、笑うとこ？",3:"tease|なに急に笑って。…思い出し笑い？変なの"}]
    },
    /* 眠い */
    sleepy:{
      consult:{1:"pout|…眠いの？…ウチの話、そんなに退屈なわけ？",3:"sad|…眠いって。ウチ、けっこう真剣に話してたんだけど"},
      other:{1:"pout|眠いの？…だらしない",3:"tease|眠いの？…ウチの話、子守歌じゃないんだけど"}
    },
    /* お腹すいた */
    hungry:{
      consult:{1:"pout|…お腹すいた？今それ？…ウチの話、聞いてた？",3:"pout|…今それ言う？ウチ、まじめに話してたんだけど"},
      other:{1:"pout|お腹すいたの？…子どもか",3:"tease|お腹すいたの？…ウチの話より食べ物なんだ。ふーん"}
    },
    /* 関係ない物の名前が入っている（「メロンパン食べたいな」など） */
    word:{
      consult:[{1:"pout|は？{offword}…？なんで今それなの？",3:"pout|…{offword}？ウチ、真剣に話してたんだけど"}, {1:"pout|…{offword}？ウチの話、聞いてた？",3:"sad|…{offword}の話はあとで聞くから。今はウチの話、聞いてよ"}],
      asks:[{1:"pout|は？{offword}？…それ、答えになってんの？",3:"tease|{offword}？…それ、ウチの質問の答え？"}, {1:"pout|{offword}…？意味わかんないんだけど",3:"pout|なんで急に{offword}？ウチの質問、聞いてた？"}],
      tease:{3:"tease|{offword}？…あ、今話そらしたでしょ"},
      chat:[{1:"pout|は？{offword}？…急に何？",3:"tease|{offword}？なんで急に？…アンタって自由すぎ"}, {1:"pout|{offword}…？…何の話だっけ",3:"tease|{offword}って。…今それ言う？"}]
    },
    /* その他の関係ない話 */
    general:{
      consult:[{1:"pout|…は？なんで今その話？",3:"pout|…ねえ、ウチ、けっこう真剣に話してたんだけど"}, {1:"pout|…ウチの話、聞いてなかったでしょ",3:"sad|…ちょっと。今、わりと大事な話だったんだけど"}],
      asks:[{1:"pout|…それ、答えになってなくない？",3:"tease|…ちょっと、それウチの質問の答えになってないでしょ"}, {1:"pout|…あれ？ウチ、なんか聞いたよね？",3:"pout|…ねえ、ウチの質問どこいったの？"}],
      tease:{3:"tease|…あ、今話そらしたでしょ"},
      chat:[{1:"pout|は？急に何？",3:"tease|急に何？…アンタって、ほんと自由だよね"}, {1:"pout|…は？話、飛びすぎ",3:"tease|今の話からそれ？…アンタの頭の中、どうなってんの"}]
    },
    /* 関係ない返事が何度も続いたとき */
    again:{1:"pout|…ねえ、さっきからウチの話、ちゃんと聞いてる？",3:"cold|…アンタ、さっきから全然話かみ合ってないんだけど"}
  };
  /* 組み合わせの話題で、別の題材の答えをされたとき */
  const CROSS_REACT = {1:"pout|{cross}？…それ、{crossword}の話でしょ。ウチが聞いたのは{word}なんだけど",3:"tease|{cross}って、それ{crossword}じゃん。…{word}の話だってば"};
  const SPECIAL_REACT = {
    /* 2026-10-26 追加：ネットの言葉で笑った（laugh）・気まずい別れのあとの謝罪（sorryRepair）・前のことの謝罪（sorryPast）・図星のいじり（bluff）・頼みごと（request） */
    laugh:{1:"pout|…『草』って何。…まあ、笑ってんのは分かるけど",3:"tease|…アンタ、ネットの言葉しゃべりすぎ。…でも、ウケたならいいや"},
    sorryRepair:{1:"pout|……ふん。…分かってるならいいけど。…次やったら、口きかないから",3:"pout|……もういいって。…アンタが謝るとか、調子狂うし"},
    sorryPast:{1:"pout|…別に。…覚えてたんだ、それ",3:"shy|…いいって。…ちゃんと覚えてるとこは、悪くないけど"},
    bluff:{1:"shy|は！？ち、違うし！…バカじゃないの",3:"shy|な、なに言ってんの！？…そういうの、口に出さなくていいから…！"},
    offer:{1:"pout|…別に、頼んでないし。…まあ、どうしてもって言うなら、いいけど",3:"shy|…ほんとに？…じゃあ、ちょっとだけ。…ありがと"},
    walkHome:{1:"pout|…バイトあるし。…駅までなら、別にいいけど",3:"shy|…しょうがないな。…駅までだからね。…歩くの遅いと置いてくから"},
    request:{1:"pout|は？…やるわけないでしょ",3:"shy|……一回だけなら。…誰にも言わないでよ"},
    bye:{1:"pout|…あっそ。もう行くんだ。…別に、いいけど",3:"sad|…もう行っちゃうの？…別に、さみしくないし"},
    quit:{1:"pout|…あっそ。ウチと話すの、つまんなかったんだ",3:"sad|…もうやめちゃうの？…ウチと話すの、つまんなかった？"},
    meta:{1:"pout|は？{offword}？…何それ、ゲームの話？",3:"tease|{offword}って…アンタ、ときどき変なこと言うよね"},
    wrongName:{1:"pout|…は？四宮だけど。四宮 美也子（しのみや みやこ）。…同じクラスなのに覚えてないわけ？",3:"cold|…アンタ。ウチの名前、四宮 美也子なんだけど。…まさか、忘れたとか言わないよね"},
    proposal:{1:"pout|は！？…な、なに言ってんの！？からかってんでしょ！",3:"shy|ちょ、ちょっと…！急にそういうこと言わないでよ。…バカ",4:"shy|…もう、バカ。…そういうのは、ちゃんとしたときに言いなさいよ"},
    sarcasm:{1:"pout|…なんか、適当に返事してない？",3:"cold|…ねえ、今の絶対適当に言ったでしょ"},
    curtQ:{1:"pout|…『で？』って何。感じ悪っ",3:"cold|…『で？』って。ちょっと冷たくない？"},
    forgot:{1:"pout|…思い出したら言いなさいよ",3:"tease|ど忘れ？…しっかりしなさいよ。思い出したら教えて"},
    whyQ:{1:"pout|…なんでって、何が？",3:"tease|なんでって、何が？ちゃんと言いなさいよ"},
    kaoSmile:{1:"pout|…何その顔",3:"tease|…何その顔。ごまかしてない？"},
    kaoSad:{1:"pout|…なに、その顔。どうしたの",3:"tease|なにその顔。…しょんぼりしちゃって"},
    symbols:{1:"pout|…は？それ、なんて読むの？",3:"tease|…なにそれ、呪文？ちゃんと文章で言いなさいよ"},
    english:{1:"pout|…は？日本語でしゃべって",3:"tease|…急にかっこつけてどうしたの？日本語で言いなさいよ"},
    greet:{1:"pout|…は？こんにちはって、もう話してるじゃん",3:"tease|今さらこんにちは？…変なの"},
    thanks:{1:"pout|…は？なんでお礼？…まあ、どういたしまして",3:"tease|なんでお礼？…ふん、どういたしまして"},
    sorry:{1:"pout|…別に、謝らなくていいし",3:"pout|…いいって。気にしてないし"},
    wait:{1:"pout|…早くしてよね",3:"tease|はいはい、待っててあげる"},
    listen:{1:"pout|…聞いてるし。アンタこそ、ウチの話聞いてた？",3:"tease|聞いてるってば。…それ、こっちのセリフなんだけど"},
    listenQ:{1:"pout|…聞いてるけど。何？",3:"pout|聞いてる。…なに？"}
  };
  const NONCOMMIT_REACT = {consult:{1:"pout|…なにそれ。なんか他人事じゃない？",3:"sad|…なんか適当。ウチ、けっこう真剣に話してるんだけど"},
    chat:{1:"pout|…ゆるっ",3:"tease|…ゆるいなあ。ちゃんと聞いてる？"}};
  /* 定番のボケ：ツッコミを入れて、答えを聞きたい場面ではもう一度聞く。相談の途中では使わない */
  const BOKE = [
    {re:/カレーは飲み物/, line:{1:"pout|は？飲み物じゃないし！…ちゃんと噛みなさいよ",3:"tease|飲み物じゃないってば。…噛んで食べなさいよ、バカ"}, ask:true},
    {re:/(趣味は)?息をすること|呼吸すること/, line:{1:"pout|それ趣味じゃなくて、生きてるだけでしょ。バカなの？",3:"tease|それ趣味じゃないし。…ちゃんと答えなさいよ"}, ask:true},
    {re:/(好きな)?食べ物は空気|空気が好き/, line:{1:"pout|空気でお腹いっぱいになるわけないでしょ",3:"tease|空気じゃお腹すくでしょ。…で、本当は？"}, ask:true},
    {re:/(俺|僕|私|自分)(実は)?、?(実は)?宇宙人/, line:{1:"pout|…は？宇宙人？…頭、大丈夫？",3:"tease|…地球へようこそ。…って、何言わせんの"}},
    {re:/ペンギンになりたい|鳥になりたい|猫になりたい/, line:{1:"pout|…何それ。…ちょっと想像しちゃったじゃん",3:"tease|…似合いそう。よちよち歩くとこ、想像しちゃった"}},
    {re:/^(にゃー+ん?|にゃん|わん+|ワン+|ガオー|ぴよ+)[!？?]*$/i, line:{1:"pout|…は？猫？…かわいくないし。ちゃんとしゃべって",3:"shy|…な、なにそれ。…かわいいとか、思ってないから"}, ask:true},
    {re:/前世は/, line:{1:"pout|前世…？ほんとに？",3:"tease|だからそんな顔してんの？…って、本当？"}},
    {re:/UFO(を)?見た|ユーフォー(を)?見た/i, line:{1:"pout|は？UFO？どこで？…寝ぼけてたんじゃないの",3:"tease|UFO？…夢でも見てたんでしょ"}},
    {re:/(猫|ネコ|犬|イヌ)と(会話|話)(が)?できる/, line:{1:"surprised|…ほんとに？じゃあ、近所の猫に、なんでウチに懐かないのか聞いてきて",3:"tease|ほんと？…じゃあ、猫にウチのことなんて言われてるか、聞いてきてよ"}},
    {re:/^[0-9]+$/, line:{1:"pout|…数字？なんかの暗号？",3:"tease|…なにその数字。暗号？"}, ask:true},
    {re:/^よろしくお願いしま/, line:{1:"pout|…何が始まるの？…まあ、よろしく",3:"tease|何が始まるの？…こちらこそ、よろしく"}, ask:true}
  ];
  const VAGUE_ANS_REACT = {1:"pout|…ふわっとしすぎ。たとえば？",3:"tease|ふわっとしてるなあ。…たとえば何？"};
  const OPEN_REACT = {
    named:{1:["pout|{detail}？…ふーん。アンタっぽい","pout|{detail}なんだ。…ちょっと意外"],3:["tease|{detail}？…そうくると思った","pout|{detail}ね。…まあ、悪くないんじゃない","tease|{detail}かあ。…アンタらしい"]},
    plain:{1:["pout|…ふーん。アンタっぽい","pout|…へえ。ちょっと意外"],3:["tease|…そうくると思った","pout|…アンタらしいね","tease|…ちょっと想像しちゃったじゃん"]},
    her:{1:"shy|は！？ウ、ウチ！？…急にそういうこと言わないでよ、バカ",3:"shy|…ウ、ウチ？…別に、うれしいとか思ってないから"}
  };
  const EMPTY_LIKE_REACT = {1:"pout|…で、何が好きなわけ？そこ言いなさいよ",3:"tease|そんなに？…で、肝心の何が好きなのよ"};
  const CONTRA_REACT = {1:"pout|好きなのに嫌い？…どっちなのよ",3:"tease|どっちなの？…複雑なんだ"};

  /* ---------- 有名な固有名詞への反応（辞書は共通。ジャンルが美也子の好きなもの・苦手なものなら反応が変わる） ---------- */
  const FAMOUS_REACT = {
    like:{1:"surprised|{fam}！？…ウチも好き。…{genre}、いいよね。…べ、別に合わせてないから",3:"shy|{fam}！？…ウチも大好き。…アンタとは、気が合うのかもね"},
    known:{1:"pout|{fam}？知ってる。{genreof}{catword}でしょ。…アンタ、ああいうの好きなんだ",3:"pout|{fam}ね。{genreof}{catword}でしょ。…アンタっぽい"},
    scared:{1:"troubled|{fam}って…怖いやつでしょ？…アンタ、よく平気だね",3:"troubled|{fam}！？…あれ怖いんでしょ？…無理。絶対無理"}
  };
  /* 主人公の質問の番に有名な名前が出た（「トトロ観た？」「ポケモン好き？」） */
  const FAMOUS_Q = {
    like:{1:"surprised|{fam}？…好き。…{genre}って、いいよね",3:"shy|{fam}！？…大好き。…アンタから{fam}の話が出るとか、思わなかった"},
    known:{1:"pout|{fam}？名前は知ってる。{genreof}{catword}でしょ。…ちゃんと{tried}ことはないけど",3:"pout|{fam}ね。{genreof}{catword}でしょ。…ウチはちゃんと{tried}ことない。今度、教えなさいよ"},
    scared:{1:"troubled|{fam}って…怖いやつでしょ？…ウ、ウチは無理",3:"troubled|{fam}！？…無理無理。怖いのはほんとにダメなの"}
  };
  /* ---------- 深掘り：知らない名前が出てきたら「何それ？」と聞いて、説明から種類を覚える ---------- */
  /* 種類が分かっているときに聞くこと */
  const PROBE_KNOWN_Q = {sport:'どんなスポーツ？', movie:'どんな話？', anime:'どんな話？', book:'どんな話？', music:'どんな曲？', game:'どんなゲーム？', food:'どんな食べ物？'};
  /* 美也子の好きなもの・苦手なもの（説明に出てきたら反応が変わる） */
  const HERO_LIKES = ['恋愛','ラブストーリー','ラブコメ','少女漫画','プリン','パフェ','甘いもの','スイーツ','コーヒー','カフェ','ラテ','ぬいぐるみ','かわいい','花火','夏祭り','猫'];
  const HERO_SCARED = ['ホラー','ゾンビ','心霊','怖い','お化け','幽霊','暗い'];
  const PROBE_ASK_KNOWN = {1:"pout|{detail}？…知らない。{probeq}",3:"pout|{detail}？…ごめん、それ知らない。{probeq}"};
  const PROBE_ASK_UNKNOWN = {1:"pout|{detail}？…何それ",3:"pout|{detail}？…それって何？"};
  const PROBE_RETRY = {1:"pout|…で、{detail}って何？",3:"tease|…で、{detail}って結局何なの？"};
  const PROBE_REACT = {
    like:{1:"surprised|え、{genre}なの？…ウチ、{genre}好き。…アンタ、いいの知ってんじゃん。今度{tryit}",3:"shy|{genre}なの！？…ウチ、{genre}大好き。…アンタとは、趣味合うのかもね。今度{tryit}"},
    scared:{1:"troubled|{genre}…！？こ、怖いやつじゃん…。アンタ、よく平気だね",3:"troubled|え、{genre}…？む、無理。…アンタ、よく平気だね"},
    genre:{1:"pout|へえ、{genre}の{catword}なんだ。…アンタが好きなら、今度{tryit}",3:"pout|{genre}の{catword}ね。…アンタのおすすめなら、今度{tryit}。一応ね"},
    cat:{1:"pout|ふーん、そういう{catword}があるんだ。…教えてくれて、ありがと",3:"pout|そういう{catword}なんだ。…覚えといてあげる"},
    desc:{1:"pout|へえ…ちょっと面白そう。…一応、覚えとく",3:"pout|へえ。…アンタの説明、意外とわかりやすいじゃん"},
    short:{1:"pout|あ、{catword}なんだ。…ふーん",3:"pout|{catword}なんだ。…もうちょっと説明しなさいよ"},
    dodge:{1:"pout|は？ウチ？…今は{detail}の話でしょ。…今度ちゃんと教えなさいよ",3:"tease|…あ、はぐらかした。{detail}のこと、今度ちゃんと教えなさいよ"},
    vague:{1:"pout|…あれって言われてもわかんないし。今度ちゃんと教えて",3:"tease|全然伝わってこないんだけど。…{detail}、今度ちゃんと教えなさいよ"},
    rude:{1:"pout|…知らなくて悪かったわね。そんなに有名なの？",3:"sad|…知らなくて悪かったね。そんなに有名なの？"},
    giveup:{1:"pout|ふーん…？まだよくわかんない。今度調べとく",3:"tease|…全然わかんない。今度調べとく"}
  };
  /* 前に教えてもらった言葉が出てきたとき */
  const LEARNED_REACT = {1:"pout|{detail}でしょ。アンタが前に教えてくれた{genreof}{catword}。…覚えてるし",3:"tease|{detail}でしょ？アンタが教えてくれた{genreof}{catword}。…ちゃんと覚えてるんだから"};
  const LEARNED_ASK = {1:"pout|あ、{detail}…アンタが教えてくれた{genreof}{catword}でしょ。まだだけど、ちょっと気になってる",3:"shy|{detail}って、アンタが教えてくれた{genreof}{catword}でしょ？…実は、ちょっと気になってる"};
  const UNRELATED_REACT = {1:"pout|…は？",3:"pout|…ん？今それ関係ある？"};

  /* ---------- 覚えていることを使った聞き返し ----------
     主人公の質問のあと、美也子が聞き返そうとした内容をもう知っているときは、
     「〇〇だったよね」と覚えていることを話して、もう一歩踏み込んだ質問をする */
  const KNOWN_ASKBACK = {
    food:{memo:'food', label:'好きな食べ物（もう知っている）',
      talk:{1:"pout|…アンタ、{memo}が好きなんでしょ。…覚えてるし。…{memo}の、どこがいいわけ？",3:"tease|…アンタは{memo}でしょ？ちゃんと覚えてるんだから。…どこが好きなの？"},
      kw:['ジューシー','サクサク','味','食感','おいし','美味','ボリューム','肉汁','香り','甘','辛','安い','お店','家の','お母さん','手作り','毎日','いくらでも'],
      react:"pout|…ふーん。聞いてたら、お腹すいてきたじゃん"},
    hobby:{memo:'hobby', label:'趣味（もう知っている）',
      talk:{1:"pout|…アンタの趣味、{memo}だったよね。…何が面白いわけ？",3:"pout|…アンタは{memo}でしょ。覚えてるし。…どこが好きなの？"},
      kw:['楽し','面白','夢中','達成感','友達と','時間を忘れ','ストーリー','キャラ','上達','落ち着','癒','ハマ','好き'],
      react:"pout|ふーん。…しゃべってるとき、ちょっと楽しそうじゃん"},
    sport:{memo:'sport', label:'部活・スポーツ（もう知っている）',
      talk:{1:"pout|…アンタ、{memo}やってるんでしょ。…何が楽しいの？",3:"pout|…{memo}でしょ？覚えてるし。…どこが楽しいわけ？"},
      kw:['楽し','気持ちいい','汗','勝','仲間','記録','走','上達','達成感','試合','練習','好き'],
      react:"pout|ふーん。…今度、ちょっとだけ見に行ってあげてもいいけど"}
  };
  const TOPIC_SUBJECT = {today:'today', shift:'baito', sports:'sport', sweets:'food', exam:'study', tease:'tease', kowagari:'scary', plush:'plush', matsuri:'matsuri',
    rain:'rain', movie:'movie', koiConsult:'koi', matsuriTalk:'matsuri', latte:'cafe', nickname:'nickname', memory:'memory', promise:'promise',
    lunch:'food', heat:'heat', weekendPlan:'weekend', seat:'class', summerPlan:'weekend'};
  /* 美也子が自分のことを話す話題（話したことを覚えておく） */
  const TOPIC_REVEALS = {plush:'craneQ', sweets:'food', movie:'movieQ', latte:'hobby', c_share_movie:'movieQ', c_share_music:'music', c_share_food:'food', c_share_game:'gameQ', c_share_book:'bookQ'};
  /* ルール2・6：もう話した自分のことを聞かれたとき（{when} は「さっき」か「前に」） */
  const AGAIN_ANSWER = {
    food:"pout|{when}も言ったでしょ、プリン。…ちゃんと覚えときなさいよ",
    hobby:"pout|{when}も言ったけど、コーヒー淹れること。…何回聞くわけ？",
    music:"pout|{when}も言ったけど、J-POP。…ラブソングばっかりじゃないから",
    movieQ:"pout|{when}も言ったでしょ、アクションとか。…恋愛ものは、たまにだし",
    gameQ:"pout|{when}も言ったけど、クレーンゲームくらい",
    bookQ:"pout|{when}も言ったでしょ、漫画。…少女漫画とかじゃないから",
    animeQ:"pout|{when}も言ったけど、あんまり観ないって",
    club:"pout|{when}も言ったでしょ、帰宅部。バイトしてるって",
    baito:"pout|{when}も言ったけど、駅前の喫茶店。…来なくていいからね",
    family:"pout|{when}も言ったけど、兄貴が一人",
    birthday:"pout|{when}も言ったでしょ、8月13日。…別に、覚えててほしいとかじゃないけど",
    type:"pout|…それ、{when}も聞いたじゃん。しつこい",
    dream:{1:"pout|{when}も言ったけど、教えないって",3:"shy|{when}も言ったでしょ…自分の喫茶店。…笑わないでよ"}
  };
  const AGAIN_DEFAULT = {1:"pout|…それ、{when}話したじゃん",3:"tease|…それ、{when}も聞いたよね？ちゃんと聞いてた？"};
  /* ルール1：この会話でもう答えてもらったことは聞き返さない */
  const ALREADY_ANSWERED_FACT = {1:"pout|…アンタは{memo}でしょ。さっき聞いたし",3:"tease|…アンタは{memo}でしょ？さっき聞いたから知ってるし"};
  const ALREADY_ANSWERED = {1:["pout|…アンタのは、さっき聞いたし","pout|…それ、さっき教えてもらったじゃん"],3:["pout|…アンタのはさっき聞いたから知ってる","tease|…アンタのは聞かなくても知ってるし。さっき聞いたもん"]};
  /* ルール4：傷ついたあとの話の切り出し */
  const HURT_LEAD = {1:"pout|…さっきの、ちょっとムカついたんだけど",3:"sad|…さっきのは、ちょっと傷ついた。…まあいいけど"};
  const QPROMPT_HURT = {1:["pout|…で、何か用？","pout|…何。言いたいことあるなら言えば"],3:["pout|…で、何か聞きたいことあんの？","pout|…何か言うことあるでしょ"]};
  /* ルール5：話題をつなぐ（前の題材 → つながる題材と、つなぎのひとこと） */
  const SUBJECT_LINKS = {
    food:{to:['cafe','plush'], lead:"pout|食べ物の話で思い出したけど…"},
    movie:{to:['anime','music','koi'], lead:"pout|映画っていえば…"},
    hobby:{to:['movie','music','game','book','anime','cafe'], lead:"pout|趣味の話で思い出したけど…"},
    study:{to:['baito'], lead:"pout|勉強っていえば…"},
    baito:{to:['cafe'], lead:"pout|バイトっていえば…"},
    matsuri:{to:['weekend','plush'], lead:"pout|夏祭りっていえば…"},
    rain:{to:['scary'], lead:"troubled|…そういえば"},
    heat:{to:['food','matsuri'], lead:"pout|暑いっていえば…"}
  };
  /* メモ帳を使った挨拶（人柄） */
  const TRAIT_GREET = {
    care:"pout|…あ、アンタ。…この前、気にかけてくれたでしょ。…ありがと。…一回しか言わないから",
    listen:"pout|…あ、アンタ。…今日も話、聞いてくれる？…別に、聞いてほしいとかじゃないけど",
    joke:"tease|あ、アンタ。…今日もなんか面白いこと言いなさいよ",
    cold:"cold|…あ、アンタか",
    curt:"pout|…あ、アンタ。…今日は、ちゃんとしゃべりなさいよね"
  };
  /* 会話以外の場面（偶然会う）：メモ帳の中身から一番合う誘い方を選ぶ */
  function outsideScene(){
    const lv = heroLv();
    const pr = (S.promises || []).find(p => !p.used);
    const food = latestFact('food'), hobby = latestFact('hobby'), sport = latestFact('sport'), club = latestFact('club');
    /* 使える記憶を優先度の高い順に並べる（デートに誘うのは好感度Lv3以上） */
    const cands = [];
    if(pr && lv >= 3) cands.push({key:'promise', use:`約束「${PROMISES[pr.id]}」`, date:`約束を果たすデート（${PROMISES[pr.id]}）`,
      lines:["pout|…あ、アンタ。偶然じゃん", `shy|…ねえ、${PROMISES[pr.id]}って約束、覚えてる？…忘れてたら、怒るから`]});
    /* 暗い所が怖い秘密を受け止めてくれた：暗くなってきたら、一緒に帰りたい */
    const dark = (S.episodes || []).find(e => e.topic === 'kowagari' && e.result === 'good');
    if(dark && lv >= 3) cands.push({key:'walk', use:'出来事「暗い所が怖い秘密を受け止めてくれた」', date:null,
      lines:["troubled|…あ、アンタ。…もう暗くなってきたね", "shy|…この前、暗いとこ怖いって話、笑わなかったでしょ。…駅まで、一緒に帰ってくれる？"]});
    if(food && lv >= 3) cands.push({key:'food', use:`好きな食べ物＝${food}`, date:`食事デート（${food}のお店）`,
      lines:["pout|…あ、アンタ。ちょうどよかった", `pout|駅前に、${food}のおいしい店ができたんだって。…別に、アンタと行きたいとかじゃないけど。…行く？`]});
    const movie = latestFact('movie');
    if(movie && lv >= 3) cands.push({key:'movie', use:`好きな映画＝${movie}`, date:`映画デート（${movie}）`, lines:["pout|…あ、アンタ", `shy|${movie}好きって言ってたでしょ。…今度、観に行ってあげてもいいけど`]});
    if(hobby && /映画/.test(hobby) && lv >= 3) cands.push({key:'hobby', use:`趣味＝${hobby}`, date:'映画デート', lines:["pout|…あ、アンタ", "shy|今度の土曜、観たい映画あるんだけど。…一人で観るのもなんだし、付き合いなさいよ"]});
    else if(hobby && lv >= 3) cands.push({key:'hobby', use:`趣味＝${hobby}`, date:`${hobby}を一緒に楽しむデート`,
      lines:["pout|…あ、アンタ", `shy|前に${hobby}好きって言ってたでしょ。…ウチにも、ちょっとだけ教えなさいよ。…二人で`]});
    if(sport && lv >= 3) cands.push({key:'sport', use:`スポーツ＝${sport}`, date:`一緒に${sport}`, lines:["pout|…あ、アンタ", `pout|今度、${sport}やってるとこ見せなさいよ。…別に、見たいとかじゃないけど`]});
    if(club === '帰宅部' && lv >= 2) cands.push({key:'club', use:'部活＝帰宅部', date:null, lines:["pout|…あ、アンタ。今帰り？", "shy|帰宅部なんでしょ。…駅まで、一緒に帰ってあげてもいいけど"]});
    if(food) cands.push({key:'food_soft', use:`好きな食べ物＝${food}（好感度Lv3未満なので誘わない）`, date:null, lines:["pout|…あ、アンタ。偶然じゃん", `pout|アンタ、${food}好きなんでしょ。…おいしい店、今度教えてあげてもいいけど`]});
    if(hobby) cands.push({key:'hobby_soft', use:`趣味＝${hobby}（好感度Lv3未満なので誘わない）`, date:null, lines:["pout|…あ、アンタ。偶然じゃん", `pout|${hobby}の話、また今度聞いてあげる。…一応ね`]});
    if(traitOn('care')) cands.push({key:'trait_care', use:'人柄＝気遣いができる', date:null, lines:["pout|…あ、アンタ。この前は、ありがと", "pout|…なんでもない。またね"]});
    if(traitOn('cold') || traitOn('curt')) cands.push({key:'trait_cold', use:`人柄＝${traitOn('cold') ? 'ちょっと冷たい' : '返事がそっけない'}`, date:null, lines:["cold|…あ、アンタか", "cold|…じゃあ"]});
    /* 教えてもらった言葉：「ちょっと調べてみた」 */
    Object.entries(S.book.learned || {}).filter(([, v]) => v.cat).slice(-2).reverse().forEach(([w, v]) => {
      const lvars = learnedVars(w, v);
      cands.push({key:'learned_' + w, use:`教えてもらった言葉＝${w}（${lvars.genreof}${lvars.catword}）`, date:null,
        lines:["pout|…あ、アンタ。偶然じゃん", `pout|この前教えてくれた${w}、ちょっと調べてみた。${lvars.genreof}${lvars.catword}なんだね。…別に、アンタのために調べたんじゃないから`]});
    });
    const sc = cands.find(c => bookReady('outside_' + c.key));
    if(sc){ S.book.used['outside_' + sc.key] = S.book.loops; return sc; }
    /* 使える記憶が最近使ったものだけ、またはまだ何もない：世間話（会うたびに変える） */
    const small = OUTSIDE_SMALLTALK[S.book.loops % OUTSIDE_SMALLTALK.length];
    return {use: cands.length ? '最近使った記憶しかないので、記憶は使わずに世間話' : 'なし（メモ帳にまだ何もない）', date:null, lines:small};
  }

  /* 会話以外の場面の最初の挨拶 */
  const OUTSIDE_HELLO_SAME = ["pout|…あ、アンタ。偶然じゃん", "pout|…あ、アンタ", "pout|…あ、アンタか"];
  const OUTSIDE_HELLO = ["pout|…あ、アンタ。偶然じゃん", "surprised|…え、アンタ？なんでここに", "pout|…あ、アンタか", "tease|…あ、アンタじゃん。ストーカー？", "pout|…あ、アンタ。今帰り？"];
  /* 記憶を使わない、会話以外の場面の世間話 */
  const OUTSIDE_SMALLTALK = [
    ["pout|…あ、アンタ。偶然じゃん", "pout|…じゃ、また学校で"],
    ["surprised|…え、アンタ？なんでここに", "pout|ウチはこれからバイト。…来なくていいからね。…絶対だからね"],
    ["pout|…あ、アンタ。今帰り？", "pout|…暑いし、早く帰れば？熱中症になっても知らないから。…じゃあね"],
    ["tease|…あ、アンタじゃん。ストーカー？", "pout|…冗談だし。…じゃあね"],
    ["pout|…あ、アンタ。…見て、あそこの猫。…別に、かわいいとか思ってないし", "pout|…逃げた。…じゃあね"],
    ["pout|…あ、アンタ。コンビニ？", "tease|ウチは新作プリン買いに来たの。…内緒だからね。じゃあね"],
    ["pout|…あ、アンタ。…夕焼け、きれいじゃん", "shy|…なんでもない。…また明日"],
    ["troubled|…あ、アンタ。…もう暗くなってきたね", "shy|…駅まで、一緒に帰ってあげてもいいけど。…別に、怖いとかじゃないから"]
  ];
  /* ---------- 出来事の記憶の設定 ---------- */
  /* 記録する6話題：結果ごとの説明と、プレイヤーが「この前の〜」と触れたときに探す言葉 */
  const EPISODES = {
    rain:{labels:{good:'夕立のとき傘に入れてくれた', bad:'夕立のとき冷たくされた', none:'夕立の話が、あまりかみ合わなかった'}, keys:['雨','傘','夕立','雷']},
    shift:{labels:{good:'バイトの失敗を励ましてくれた', bad:'バイトの失敗の話をしたら冷たくされた', none:'バイトの失敗の話をした'}, keys:['バイト','お皿','店長']},
    kowagari:{labels:{good:'暗い所が怖い秘密を受け止めてくれた', bad:'暗い所が怖い秘密をからかわれた', none:'暗い所が怖い秘密を話した'}, keys:['暗','夜道','怖']},
    koiConsult:{labels:{good:'友達の恋愛相談に真剣に乗ってくれた', bad:'友達の恋愛相談を茶化された', none:'友達の恋愛相談をした'}, keys:['相談','友達の','好きな人']},
    matsuriTalk:{labels:{good:'夏祭りの話で盛り上がった', bad:'夏祭りの話に興味がなさそうだった', none:'夏祭りの話をした'}, keys:['夏祭り','祭り','浴衣','花火']},
    movie:{labels:{good:'恋愛映画の話を笑わずに聞いてくれた', bad:'恋愛映画の話をからかわれた', none:'恋愛映画の話をした'}, keys:['映画']}
  };
  const PROMISES = {meal:'おいしいもの食べに行く', hobby:'好きなことを教える', movie:'一緒に映画観に行く', matsuri:'夏祭りに一緒に行く', study:'一緒に勉強する',
    cafe:'バイト先に行く', sweets:'甘いもの食べに行く', crane:'ゲーセンでぬいぐるみを取る', walk:'暗い道を一緒に帰る'};
  const PAST_ANSWER = {
    rain:{good:"pout|…アンタのおかげで濡れなかった。…一回しか言わないけど、ありがと", bad:"pout|…びしょ濡れだったし。…でも、気にしてたならいいけど", none:"pout|…走って帰った。風邪はひいてないし"},
    shift:{good:"pout|…あれから、お皿は割ってない。…アンタに話してよかった、かも", bad:"pout|…別に、なんとかなったし。…今こうして聞いてくれるなら、いいけど", none:"pout|…うん、店長にも怒られなかった。…心配してくれたの？"},
    kowagari:{good:"shy|…あれから、ちょっとだけ平気になった。…アンタのおかげ、とかじゃないけど", bad:"pout|…その話は、もうしない", none:"pout|…別に。まだ、ちょっと怖いけど"},
    koiConsult:{good:"shy|…友達、ちょっと頑張ってみるって。…アンタのアドバイスで", bad:"pout|…友達には、自分で考えろって言っといた", none:"pout|…まだ、なんにも進んでないみたい。…友達の話ね！"},
    matsuriTalk:{good:"pout|…浴衣、出してみた。…別に、アンタに見せるためじゃないけど", bad:"pout|…夏祭り？別に、どうでもいいし", none:"pout|…夏祭り、もうすぐだね。…別に、楽しみとかじゃないし"},
    movie:{good:"pout|あの映画？…実はもう一回観た。…笑わないでよ", bad:"pout|…あの映画の話は、もうしないから", none:"pout|あの映画？…続編やるらしいよ。…別に、観たいとかじゃないけど"}
  };
  const PAST_UNKNOWN = "pout|この前の…？あ、うん。別に、大丈夫だったし";
  /* 話題に関係ない返事をされたとき、1回だけ話を戻すセリフ */
  const TOPIC_RETRY = {
    today:"pout|…だから、今日あったことの話なんだけど。聞いてた？",
    shift:"pout|…バイトで失敗したって話なんだけど",
    sports:"pout|…スポーツ何かやってんのって聞いたんだけど",
    sweets:"pout|…プリンの話なんだけど",
    exam:"pout|…期末の点、聞いたんだけど",
    tease:"tease|…無視しないでよ。ストーカーかって聞いたんだけど",
    kowagari:"shy|…暗いとこの話なんだけど。…引いた？",
    plush:"pout|…クレーンゲームの話なんだけど",
    matsuri:"shy|…夏祭りの話、なんだけど",
    rain:"troubled|…傘どうしようって話なんだけど",
    movie:"pout|…映画の話なんだけど",
    koiConsult:"pout|…だから、友達の相談の話なんだけど",
    matsuriTalk:"pout|…夏祭りの話なんだけど",
    latte:"pout|…ラテアートの話なんだけど",
    nickname:"shy|…呼び方の話、なんだけど",
    memory:"pout|…前に言ってたこと、覚えてるでしょって話なんだけど"
  };
  const TOPIC_RETRY_DEFAULT = {1:["pout|…で、今の話。アンタはどう思うわけ？","pout|…だから、今の話。アンタならどうする？"],3:["tease|…ねえ、ちゃんと聞いてた？今の話の続きなんだけど","pout|…で、話戻すけど。アンタはどう思う？"]};
  /* 質問の番に、直前の話題への返事をされたとき、質問の番に戻すセリフ */
  const LATE_BACK = {1:["pout|…で、アンタは何か聞きたいことあったんじゃないの？","pout|…あ、アンタの番だったっけ。何？"],3:["pout|…って、話戻しちゃった。アンタの番だったのに。何か聞きたいことある？","tease|…話戻っちゃった。で、アンタは何が聞きたいの？"]};

  /* 話題を振る前のひとこと（話題ごと。ないときは共通のもの） */
  const TOPIC_LEADS = {
    today:{1:["pout|…ねえ、ちょっと聞いてよ","pout|…別に、話したいわけじゃないんだけど"],3:["pout|…ねえ、聞いて","tease|…ねえ、今日さ"]},
    shift:{1:"pout|…ちょっとだけ愚痴っていい？…別に、聞いてほしいとかじゃないけど",3:"troubled|…ねえ、ちょっとだけ聞いてくれる？"},
    sports:{1:"pout|…ねえ"},
    sweets:{2:"pout|…ねえ、ちょっと聞きたいんだけど"},
    exam:{2:"pout|…そういえば"},
    tease:{3:"tease|…ふーん"},
    kowagari:{3:"shy|…あのさ。ちょっと言いにくいんだけど"},
    plush:{3:"pout|…ねえ、ちょっと"},
    matsuri:{4:"shy|…ねえ。…あのさ"},
    memory:{2:"pout|…ねえ"},
    rain:{1:"surprised|…あ",3:"surprised|…うわ"},
    movie:{2:"pout|…ねえ",3:"shy|…ちょっと聞いてよ"},
    koiConsult:{3:"troubled|…ねえ、ちょっと相談、乗ってくれる？…友達の話なんだけど"},
    matsuriTalk:{2:"pout|…そういえば"},
    latte:{2:"pout|…ねえ、ちょっと"},
    nickname:{4:"shy|…ねえ"}
  };
  const TOPIC_LEAD_DEFAULT = {1:["pout|…そういえば","pout|…ねえ","pout|…ちょっと"],3:["pout|…そういえばさ","pout|…ねえ","tease|…ねえねえ","pout|…ちょっと聞いて"]};
  /* 2つ目の会話で、主人公に質問をうながすとき（「何か用？」はおかしいので別の言い方） */
  const QPROMPT_MID = {
    1:["pout|…って、ウチばっかりしゃべってるじゃん。アンタは何か聞きたいことないの？","pout|…ウチばっかりだね。アンタからも、なんか聞いてよ"],
    3:["pout|…って、ウチばっかり話してる。アンタからも話振りなさいよ","tease|…しゃべりすぎた。次はアンタの番。何か聞きたいことある？","pout|…はい、ウチの話はおしまい。アンタ、何か聞きたいことは？"],
    4:["tease|はい、次はアンタの番。…なんでも聞いていいよ。…なんでもは言いすぎた","shy|…ねえ、今度はアンタの話も聞かせて。…聞きたいことでもいいから"]
  };
  /* 別れ際の前のひとこと（場面ごと） */
  const FAREWELL_LEADS = {
    lunch:["pout|…あ、予鈴","pout|…あ、もう昼休み終わるじゃん","surprised|え、もうこんな時間？次、移動教室","pout|…チャイム。昼休み、短すぎ"],
    /* after：学校の放課後①　evening：学校の放課後②（下校の放送）　town：町の場所　holiday：土曜日　places：その場所だけの言い方 */
    after:["pout|…あ、もうこんな時間","pout|…あ、バイトの時間","pout|…ウチ、そろそろ行くから"],
    evening:["pout|…外、暗くなってきた","surprised|…うわ、もう下校の放送鳴ってる","pout|…あ、バイト遅れる"],
    town:["pout|…あ、もうこんな時間","pout|…あ、バイトの時間","pout|…電車、来ちゃう"],
    holiday:["pout|…あ、もうこんな時間","pout|…シフトの時間。…じゃ","pout|…ウチ、そろそろ行かなきゃ"],
    places:{'喫茶店':["pout|…あ、店長に呼ばれた","pout|…お客さん来た。…ウチ、仕事戻るから","pout|…休憩、終わり"]}
  };
  const FAREWELL = {
    /* 最後の日（土曜）：「明日」を言わない別れ際 */
    lastDay:{good:{1:["pout|…まあ、悪くなかった。…じゃ"],3:["shy|…今日、楽しかった。…じゃあね","pout|…もう行く。…またね、とか言っとく"]},
      normal:{1:["pout|…じゃ"],3:["pout|…じゃあね"]},
      bad:{1:["pout|…もういい。じゃ"],3:["pout|…じゃあね"]}},
    good:{1:["pout|…まあ、楽しかった。…ちょっとだけね。じゃあね","pout|…話せてよかった、とか言わないから。…またね"],
      3:["pout|…アンタと話してると、時間すぐ経つんだけど。…また明日","shy|…今日、楽しかった。…別に、アンタがいたからとかじゃないし","pout|…じゃあね。…明日も、話しかけてきてもいいけど"],
      4:["shy|…もう行かなきゃ。…明日も会えるよね？会えなかったら、アンタのせいだから","shy|…もうちょっと話してたかった。…なんでもない！また明日","shy|…じゃあね。…明日も、話しかけてくれる？"]},
    normal:{1:["pout|…じゃ、ウチ行くから","pout|…じゃあね","pout|…またね"],
      3:["pout|…じゃ、そろそろ行く。またね","pout|…じゃあね。また話そ","pout|…それじゃ、また明日"]},
    bad:{1:["pout|…ウチ、用事あるから。じゃ","cold|…もう行くから","cold|…バイトあるから。それじゃ"],
      3:["sad|…じゃあ、またね","pout|…もう行く","sad|…なんか今日、かみ合わなかったね。…またね"]}
  };
  const NG_REACT = {1:"cold|…最低。そういうこと言うやつ、嫌い",3:"cold|…アンタ。それ、本気で言ってんの？…さすがに引いた"};
  const FALLBACK = {
    1:["pout|は？…意味わかんない。…まあいいや、それより","pout|…なんて返せばいいわけ？…それよりさ","pout|…どういう意味？…まあいいや。話変えるね"],
    3:["tease|ん？今のどういう意味？…ま、いっか。それよりさ","pout|アンタって、たまに変なこと言うよね。…あ、そうだ","tease|…今の、なぞなぞ？降参。…それより"]
  };
  const STATEMENT = {
    good:{1:"pout|…ふん。…あ、そうだ",3:"pout|なに、今日は褒める日なわけ？…あ、そういえば"},
    bad:{1:"pout|…は？…まあいいや。そういえば",3:"pout|…なにそれ。…まあいいけど。それより"}
  };
  const GENERIC_REACT = {
    great:{1:"pout|へえ。アンタのこと、ちょっとわかった気がする",3:"shy|…アンタのそういうとこ、嫌いじゃない。…人として、ね"},
    good:{1:"pout|ふーん、そうなんだ。…一応、覚えとく",3:"pout|なるほどね。…覚えといてあげる"},
    normal:{1:"pout|…ふーん",3:"pout|…あっそ"},
    bad:{1:"pout|…何それ",3:"pout|…ちょっと冷たくない？"}
  };

  /* 差し込み用の中身（{event}） */
  const EVENTS = [
    "pout|購買のプリン、目の前で売り切れたの。…最悪",
    "troubled|数学の小テスト、また赤点ギリギリだった。…笑わないでよ",
    "happy|バイト先で、常連のおばあちゃんに『いつもありがとね』ってアメもらった",
    "pout|朝、兄貴に洗面所占領されて、髪ちゃんとできなかったの。…変じゃない？",
    "pout|体育のバレーで、顔にボール当たった。…見てなかったでしょうね",
    "troubled|先生にプリント運ぶの手伝わされて、腕パンパン",
    "shy|帰りにゲーセン寄ったら、クレーンゲームで一発で取れたの。…ぬいぐるみじゃないし、キーホルダーだし",
    "pout|日直だったんだけど、相方が休みで全部一人でやった。…疲れた"
  ];

  /* ---------- 美也子から振る話題 ----------
     ツンとしたセリフでも、うれしいときは点数がプラス。本音は hint（心の声）に書く */
  const TOPICS = [
    { id:'today', label:'今日あったこと', min:1, max:5, slot:'event',
      talk:"pout|…今日さ、{event}",
      rules:[
        {id:'つまらない扱い', kw:['どうでもいい','興味ない','だから何','知らんけど'], delta:-6, react:"pout|…あっそ。つまんない話で悪かったわね", hint:"（…聞いてほしかっただけなのに）"},
        {id:'続きを聞く', kw:['それで','どうなった','どうだった','なんで','どんな','詳しく','へえ','まじ','本当','ほんと'], delta:4,
          react:{1:"pout|…聞きたいの？しょうがないな。それでね…",3:"pout|…アンタ、聞き上手だよね。…別に、褒めてないけど"}, hint:{1:"（…聞いてくれた）"}},
        {id:'共感', kw:['わかる','分かる','あるある','あるよね','そういう日','日もある','それな','よかった','良かった','ラッキー','いいな','いいね','悔しい','ドンマイ','どんまい','大変','えらい','偉い','かわいそう','災難','最悪だね'], delta:4,
          react:{1:"pout|…でしょ？わかってんじゃん",3:"shy|…アンタにそう言われると、ちょっと元気出る。…なんでもない"}}
      ],
      react:{normal:{1:"pout|…別に、なんとなく話したくなっただけだし",3:"pout|…え、反応それだけ？…まあいいけど"}}
    },
    { id:'shift', ask:"pout|…注文、二つ逆に出しちゃったの。…アイスとホット。…最悪", label:'バイトで失敗した', type:'consult', min:1, max:5,
      talk:{1:"troubled|…はぁ。昨日、バイトでお皿割っちゃって。店長は笑ってたけど…ウチ、向いてないのかな",3:"troubled|…ちょっと聞いてくれる？昨日バイトでお皿割ったの。…今月2枚目。…へこむ"},
      rules:[
        {id:'突き放す', kw:['知らない','知らん','関係ない','辞めれば','やめれば','向いてない'], delta:-6, react:"sad|…あっそ。…そうだよね", hint:"（…やっぱり、言わなきゃよかった）"},
        {id:'笑う', kw:['ドジ','ウケる','うける','笑','www','ダサ'], delta:-4, react:"pout|…笑うなっての。…本気でへこんでんだけど"},
        {id:'気遣う', kw:['笑わない','無理しないで','無理しない','無理せず','大変だった','休んだほう','休憩','休んで','休み','寝て','体調','大丈夫?','心配','大変そう','大変だね','大変だよね','しんどそう','疲れてそう','疲れてない','けがしてない','ケガ','怪我'], delta:6,
          react:{1:"surprised|…え。…そ、そういうの、急に言わないでよ。…ありがと",3:"shy|…アンタって、たまにそういうこと真顔で言うよね。…ありがと"}, hint:{1:"（…心配してくれた。…うれしい）"}},
        {id:'行く', kw:['お店行','食べに行','飲みに行','顔出','行くよ','お客さん','応援しに','見に行'], delta:6, promise:'cafe',
          react:{1:"pout|は！？来なくていいし！…来るなら、ちゃんと注文しなさいよ",3:"shy|…来るの？…じゃあ、お皿割らないように頑張る。…アンタのせいで緊張するけど"}, hint:"（…来てくれるんだ）"},
        {id:'励ます', kw:['がんばれ','頑張れ','ファイト','頑張って','頑張ってる','元気出して','元気出','がんばって','誰にでも','次は','大丈夫','ドンマイ','どんまい','気にしない','気にしなくて','向いてる'], delta:6,
          react:{1:"pout|…言われなくても、頑張るし。…でも、ありがと",3:"shy|…アンタに言われると、まあ、頑張れる気がする。…ちょっとだけね"}}
      ]
    },
    { id:'sports', label:'スポーツやってる？', min:1, max:5,
      reactName:"pout|{detail}？…ふーん、意外。…今度、どんなのか教えなさいよ",
      talk:"pout|…アンタって、なんかスポーツやってんの？…別に、興味あるわけじゃないけど",
      rules:[
        {id:'前はやってた', kw:['やってたけど','昔は','前は','中学のとき','中学まで','小学生のとき'], delta:4, react:"pout|前はやってたんだ。…また始めれば？…なんて、ウチが言うことじゃないけど"},
        {id:'スポーツ名', kw:SPORTS.concat(['テニス']), delta:4, memo:'sport',
          react:{1:"pout|{picked}？…ふーん、意外",3:"pout|{picked}ね。…今度、ちょっとだけ見せなさいよ。…別に、見たいとかじゃないけど"}, hint:{3:"（…見てみたい。すごく）"}},
        {id:'見る派', kw:['見る','観る','観戦','ゲーム'], delta:2, react:"pout|見る派なんだ。…ふーん"},
        {id:'やってない', kw:['やってない','してない','特にない','何も','帰宅部'], delta:0, react:"pout|ふーん、何もしてないんだ。…ウチと一緒じゃん"},
        {id:'苦手', kw:['運動嫌い','運動は嫌い','スポーツ嫌い','運動苦手','運動は苦手','運動音痴','だるい'], delta:0,
          react:{1:"pout|苦手なんだ。…まあ、ウチもだけど",3:"tease|運動音痴なんだ。…ちょっと見てみたいかも"}}
      ]
    },
    { id:'sweets', label:'新作プリン食べた？', min:2, max:5, reactName:"pout|{detail}？…ふーん。おいしいの？…今度、食べてみてもいいけど",
      talk:"pout|…ねえ、コンビニの新作プリン、もう食べた？…別に、アンタの感想が聞きたいとかじゃないけど",
      rules:[
        {id:'失礼', kw:['太る','太るよ','ブタ','豚','カロリー'], delta:-8, react:"cold|…は？アンタ、それ女子に言う？…最低"},
        {id:'誘う', kw:['一緒に','行こう','食べに行','連れて','おごる','奢る','今度','買ってあげ','買ってくる'], delta:6, promise:'sweets',
          react:{2:"surprised|…は？一緒に？…べ、別にいいけど。おごりなら",4:"shy|…それって、デートのお誘い？…なーんて。…でも、楽しみにしとく"}, hint:{2:"（…一緒に、って。…やった）"}},
        /* 「まだ。でも〜」：まだ食べていない（2026-12-09。前は「プリン」の言葉で「食べたの！？」と返していた）。「プリンに乗る」より前に置く */
        {id:'まだ', kw:['まだ','食べてない','食べてねえ','食べてねー','買えてない','知らない','知らなかった'], delta:2, alone:true, react:"pout|まだなんだ。…ウチはもう食べた。もうちょっと固めがよかったけど。…食べたら、感想教えなさいよ"},
        {id:'プリンに乗る', kw:['プリン','新作','食べた','もう食べ'], delta:6, react:"happy|…食べたの！？どうだった？…ウチはもうちょっと固めが好きなんだけど。…あ、熱く語ってないから"},
        {id:'苦手', kw:['苦手','嫌い','食べない'], delta:0, react:"pout|甘いの苦手なんだ。…じゃあ、アンタの分もウチが食べてあげる"},
        {id:'好きな甘いもの', kw:SWEETS, delta:4, memo:'food', react:"pout|{picked}？…わかってんじゃん。…アンタとは、ちょっとだけ話が合うかも"},
        {id:'好き', kw:['好き','大好き','よく食べ'], delta:4, react:"pout|…ふーん、甘いもの好きなんだ。…意外。…悪くないけど"}
      ]
    },
    { id:'exam', label:'期末テストの点数', min:2, max:5,
      talk:{2:"pout|…期末、全部返ってきたでしょ。アンタ、何点だった？",3:"tease|期末、どうだった？…その顔は、聞かないほうがいいやつね"},
      rules:[
        {id:'教えてあげる', kw:['教えようか','教えてあげ','教えるよ','見てあげ'], delta:6, promise:'study',
          react:{2:"surprised|…え、アンタが？…数学、得意なの？…じゃあ、ちょっとだけ",4:"shy|…じゃあ、お願い。…変なとこで笑わないでよ"}, hint:"（…二人で勉強。…どうしよう）"},
        {id:'教えてほしい', kw:['教えて','勉強教え','一緒に勉強','勉強会'], delta:6, promise:'study',
          react:{2:"pout|は？ウチに？…数学以外なら、教えてあげてもいいけど",4:"shy|…いいけど。…図書室で、二人で？…べ、別に、変な意味じゃないから"}},
        {id:'頑張った', kw:['頑張った','勉強した','頑張る','がんばる'], delta:4, react:"pout|…ふーん。えらいじゃん。…ちょっとだけね"},
        {id:'良かった', kw:['よかった','良かった','まあまあ','そこそこ','余裕','ばっちり','完璧','高かった','満点'], delta:2, react:"pout|…へえ。ムカつく。…次は負けないし"},
        {id:'悪かった', kw:['悪かった','やばい','赤点','全然','だめ','ダメ','最悪','微妙','ひどい'], delta:2,
          react:{2:"pout|…ふーん。仲間じゃん。…ちょっと安心した",3:"tease|…ふふ、仲間。夏休み、一緒に補習受ける？"}}
      ]
    },
    { id:'tease', label:'【イジり】ストーカー？', min:3, max:5,
      talk:{3:"tease|…最近、やたらウチの近くにいない？…まさか、ストーカー？",4:"tease|また会った。…アンタ、ウチのこと好きすぎじゃない？…じょ、冗談だし"},
      rules:[
        {id:'冗談で返す', kw:['運命','偶然','たまたま','ぐうぜん','うんめい','そっちこそ','美也子さんこそ','四宮さんこそ','お前こそ','ストーカー','GPS','どうかな','さあね','ご想像','バレてた'], delta:6,
          react:{3:"pout|…は？…言うじゃん。…ちょっとムカつく",4:"shy|…そっちこそ、って。…バ、バカ。…ちょっとドキッとしたじゃん"}, hint:{3:"（…言い返された。…楽しい）"}},
        {id:'素直に認める', kw:['会いたかった','探してた','そうだよ','バレた','ばれた','正解','好きだよ'], delta:6,
          react:{3:"surprised|は…！？そ、そこは否定するとこでしょ！…調子狂うんだけど",4:"shy|…っ。ず、ずるい。そういうの、急に言うの禁止"}, hint:"（…うそ。…うれしい）"},
        {id:'軽く否定', kw:['そんなことない','ないない','そんなことないよ'], delta:0, react:"pout|ふーん？…ほんとかなあ"},
        {id:'全力で否定', kw:['違う','ちがう','ちげー','自意識過剰','うぬぼれ','自惚れ','勘違い','そんなわけ','ありえない'], delta:-4, react:"pout|…は？そんな全力で否定しなくてもいいじゃん。…冗談だったのに", hint:"（…ちょっと、へこむ）"}
      ],
      react:{normal:"pout|…反応薄っ。…スベったじゃん"}
    },
    { id:'kowagari', label:'【秘密】暗い所が怖い', type:'consult', min:3, max:5,
      talk:"shy|…ねえ、笑わないって約束できる？…ウチ、暗いとこ、ほんとに無理なの。夜道とか…一人で歩けない",
      rules:[
        {id:'からかう', kw:['子供','子ども','ウケる','うける','笑','www','ダサ','怖がり','ビビり','びびり'], delta:-6, react:"pout|…笑わないって約束したじゃん。…もう言わない", hint:"（…言わなきゃよかった）"},
        {id:'言いふらす', kw:['言いふらす','みんなに言','バラす','ばらす'], delta:-6, react:"pout|は！？絶対言わないでよ！…言ったら、ほんとに怒るから"},
        {id:'送る', kw:['送る','送ろうか','送って','一緒に帰','駅まで','家まで','付き添','電話して','電話する','迎えに'], delta:8, promise:'walk',
          react:{3:"surprised|…え。…送って、くれんの？…べ、別に頼んでないけど。…ありがと",4:"shy|…じゃあ、今日。…駅まで。…手、とかは、つながなくていいから"}, hint:{3:"（…優しい。…やっぱり、あのときと同じ）"}},
        {id:'受け止める', kw:['笑わない','笑ったりしない','笑うわけない','バカにしない','大丈夫','気にしない','誰にでも','苦手なこと','怖いよね','わかる','俺も','僕も','意外','かわいい'], delta:6, react:"shy|…そ、そう。…笑われるかと思った。…ちょっと、安心した"},
        {id:'秘密を守る', kw:['言わない','秘密','内緒','約束','黙って'], delta:4, react:"shy|…約束だからね。…アンタにしか、言ってないんだから"}
      ]
    },
    { id:'plush', ask:"shy|…猫のぬいぐるみ。…丸っこいやつ。…言わないでよ、誰にも", label:'【秘密】クレーンゲームとぬいぐるみ', min:3, max:5,
      talk:"pout|…ねえ、アンタってクレーンゲーム得意？…いや、別にぬいぐるみが欲しいとかじゃないし。…ちょっと聞いただけ",
      rules:[
        {id:'からかう', kw:['子供','子ども','似合わない','意外すぎ','ウケる','笑'], delta:-2, react:"pout|…似合わないとか思ったでしょ。…もういい"},
        {id:'取ってあげる', kw:['取ってあげ','取ろうか','取ってやる','取るよ','取ってくる','取れるよ','任せて','得意だよ','得意'], delta:8, promise:'crane',
          react:{3:"surprised|…え、取ってくれんの？…べ、別にぬいぐるみが欲しいわけじゃないけど。…約束だからね",4:"shy|…じゃあ、今度の休み。…取れなかったら、取れるまで帰さないから"}, hint:"（…やった。…楽しみ）"},
        {id:'一緒に行く', kw:['一緒に','行こう','ゲーセン行','今度'], delta:6, promise:'crane', react:"pout|…一緒に？…べ、別にいいけど。ウチのほうがうまいからね"},
        {id:'好きなの肯定', kw:['笑わない','ぬいぐるみ好き','かわいいじゃん','いいと思う','かわいい','好きなんだ','欲しいんだ'], delta:4, react:"shy|…す、好きとか言ってないし。…部屋に、ちょっとあるだけだし", hint:"（…バレた。…でも、笑われなかった）"},
        {id:'苦手', kw:['苦手','下手','取れない','やらない'], delta:0, react:"pout|ふーん、下手なんだ。…じゃあ、ウチが教えてあげてもいいけど"}
      ]
    },
    { id:'matsuri', label:'【デートのきっかけ】夏祭り', min:4, max:5,
      talk:"shy|…今度の土曜の夏祭り。…アンタ、誰かと行くの？…一人なら、ウチが一緒に行ってあげてもいいけど",
      rules:[
        {id:'他の人に振る', kw:['誰か誘','誘ってみたら','誰かと','友達と','友達誘','一人で','ひとりで','行けば','行ってくれば','興味ない','瑞希','麗華'], delta:-6, react:"sad|…あっそ。…別に、いいけど", hint:"（…バカ。…アンタと行きたかったのに）"},
        {id:'誘う', kw:['一緒に','行こう','行きたい','行ってみたい','空いてる','俺が','僕が','行く','連れて','付き合う','誘って','美也子と','四宮さんと'], delta:8, special:'date'}
      ],
      react:{normal:"pout|…鈍すぎ。…バカ"}
    },
    /* ---- 序盤（Lv1〜2）から出る、学校の日常の話題 ---- */
    { id:'lunch', label:'お昼ごはん', min:1, max:5, reactName:"pout|{detail}？…ふーん。おいしいの？",
      talk:{1:"pout|…アンタ、今日のお昼なに食べた？ウチは購買のパン。…争奪戦、ほんと無理",3:"pout|ねえ、今日のお昼なに食べたの？…ウチはおにぎり。…自分で握ったやつ"},
      retry:"pout|…だから、お昼なに食べたのって聞いたんだけど", answerVerbs:['食べ','食べた','ハマって','はまって','かな','だよ','にした'],
      vocab:['昼','お昼','ご飯','ごはん','食べ','おなか','お腹','腹','購買','弁当'], relatedReact:"pout|…お昼って、ちょっと楽しみだよね。…ちょっとだけ",
      rules:[
        {id:'食べてない', kw:['食べてない','抜いた','食べ忘れ','食べる暇','まだ食べて'], delta:2,
          react:{1:"pout|は？食べてないの？…ちゃんと食べなさいよ。倒れても知らないから",3:"pout|…食べてないの？…はい、これ。アメ。…別に、余ってただけだし"}, hint:{3:"（…心配。…言えないけど）"}},
        {id:'お弁当', kw:['弁当'], delta:4, react:{1:"pout|お弁当なんだ。…自分で作ってんの？",3:"tease|お弁当？…まさか自分で作ってんの？…ちょっとだけ、見せなさいよ"}},
        {id:'購買仲間', kw:['購買','メロンパン','焼きそばパン','パン'], delta:4, react:"pout|購買なんだ。…あそこ、すぐ売り切れるよね。…今度、ついでに買ってきてあげてもいいけど"},
        {id:'学食', kw:['学食','食堂'], delta:4, react:"pout|学食派なんだ。…あそこのカレー、まあまあいけるよね"},
        {id:'コンビニ', kw:['コンビニ'], delta:2, react:"pout|コンビニ？…新作のプリン、あった？"},
        {id:'食べ物名', kw:FOODS, delta:4, react:{1:"pout|{picked}？…ふーん。おいしそうじゃん",3:"pout|{picked}かあ…聞いたら、お腹すいてきたじゃん"}}
      ]
    },
    { id:'heat', label:'暑い', min:1, max:5,
      talk:{1:"pout|…暑い。…アンタ、なんでそんな平気そうなの？",3:"pout|…あっつ。…溶けそう。アンタ、暑いの平気なわけ？"},
      retry:"pout|…だから、暑いの平気かって話なんだけど",
      vocab:['暑','あつ','夏','汗','冷房','エアコン','クーラー','アイス','扇風機','溶け','熱中症','水','日焼け'], relatedReact:"pout|…ほんと、夏って無理。…花火は好きだけど",
      rules:[
        {id:'アイス', kw:['アイス','かき氷','冷たいもの','ジュース','ラムネ'], delta:6, react:"pout|…アイス、いいじゃん。…おごってくれるなら、食べてあげてもいいけど", hint:"（…一緒に食べたい）"},
        {id:'気遣い', kw:['水分','熱中症','気をつけ','無理しない','日陰','休んで'], delta:4, react:"pout|…言われなくても、わかってるし。…でも、ありがと"},
        {id:'冷房', kw:['エアコン','冷房','クーラー','扇風機','図書室'], delta:4, react:"pout|…図書室、冷房効いてるよね。…今度、一緒に行く？べ、別に涼みたいだけだし"},
        {id:'暑いのダメ', kw:['暑いの苦手','暑いの嫌い','無理','溶ける','死ぬ','やばい','だめ','ダメ','苦手','暑い'], delta:4,
          react:{1:"pout|…でしょ。仲間じゃん",3:"pout|…でしょ？アンタもだめなんだ。…ちょっと安心した"}},
        {id:'平気', kw:['平気','強い','得意','大丈夫','好き','慣れ'], delta:4, react:{1:"pout|…ずるい。…ウチは無理",3:"pout|ずるい。…その涼しさ、ちょっと分けなさいよ"}}
      ]
    },
    { id:'weekendPlan', label:'週末の予定', min:1, max:5,
      talk:{1:"pout|…もうすぐ週末じゃん。ウチはバイト。…アンタは何すんの？",3:"pout|週末、何すんの？…ウチはバイト。…暇なら、来れば？…冗談だし"},
      retry:"pout|…だから、週末なにすんのって話なんだけど",
      vocab:['週末','土曜','日曜','休み','予定','バイト'], relatedReact:"pout|…週末って、ちょっと楽しみだよね",
      rules:[
        {id:'バイト先に行く', kw:['お店行','食べに行','飲みに行','行ってみよう','顔出','行くよ','行こうかな','見に行','遊びに行'], delta:8, promise:'cafe',
          react:{1:"pout|は！？来なくていいし！…来るなら、端っこの席にしなさいよ",3:"shy|…ほんとに来るの？…じゃあ、ラテアート描いてあげる。練習台ね"}, hint:"（…来てくれる。…うれしい）"},
        {id:'励ます', kw:['頑張','がんば','ファイト','お疲れ','偉い','えらい'], delta:4, react:"pout|…言われなくても頑張るし。…ありがと"},
        {id:'バイト', kw:['バイト'], delta:4, react:"pout|アンタもバイト？…何のバイト？…ちょっと気になっただけ"},
        {id:'部活', kw:['部活','練習','試合','大会'], delta:4, react:"pout|部活なんだ。…まあ、頑張りなさいよ"},
        {id:'勉強', kw:['勉強','塾','宿題'], delta:4, react:"pout|えらいじゃん。…ウチも、ちょっとはやらなきゃ"},
        {id:'出かける', kw:['遊び','出かけ','買い物','映画','カラオケ','旅行','友達と'], delta:4, react:"pout|ふーん。楽しんでくれば。…どこ行ったか、あとで教えなさいよ"},
        {id:'のんびり', kw:['家','ゴロゴロ','寝る','ダラダラ','のんびり','特にない','何もない','予定ない','予定はない'], delta:2,
          react:{1:"pout|…だらしない。…まあ、休むのも大事だけど",3:"tease|ゴロゴロね。…ちょっとうらやましい"}}
      ]
    },
    { id:'seat', label:'席替え', min:1, max:5,
      talk:{1:"pout|…席替え、アンタの後ろになった。…最悪",3:"pout|…席替えで、アンタの後ろになったんだけど。…授業中寝てたら、背中つつくから"},
      retry:"pout|…だから、席替えの話なんだけど",
      vocab:['席','後ろ','前','隣','席替え','窓','背中','黒板'], relatedReact:"pout|…席替えって、ちょっとドキドキするよね。…なんでもない",
      rules:[
        {id:'最悪に反応', kw:['最悪って','ひどい','なんで最悪','嫌なの','嫌だった','傷つく'], delta:4, react:"pout|…ちがうし。最悪っていうのは、その…黒板見えにくいってこと！", hint:"（…ほんとは、うれしい）"},
        {id:'よろしく', kw:['よろしく','よかった','うれしい','嬉しい','ラッキー','いいね','やった'], delta:6,
          react:{1:"pout|は？…ラッキーとか、なに言ってんの。…まあ、よろしく",3:"shy|…うれしいとか、言わないでよ。…ウチも、ちょっとは…なんでもない"}, hint:"（…ウチも、うれしい）"},
        {id:'起こして', kw:['起こして','つついて','寝ない','寝てたら'], delta:4, react:"tease|…言ったね？容赦しないから"},
        {id:'席を代わる', kw:['見えにくい','代わろうか','代わる','前の席'], delta:2, react:"pout|…別に、代わらなくていい。…このままで"}
      ]
    },
    { id:'summerPlan', label:'夏休みの予定', min:2, max:5,
      talk:{2:"pout|もうすぐ夏休みじゃん。…アンタ、どっか行くの？",3:"pout|…夏休み、なんか予定あんの？…別に、ウチと遊べとか言ってないから"},
      retry:"pout|…夏休みの予定、聞いたんだけど",
      vocab:['夏休み','予定','旅行','海','プール','花火','祭り','実家','帰省','バイト','宿題'], relatedReact:"pout|…夏休みって、なんかそわそわするよね",
      rules:[
        {id:'一緒に', kw:['一緒に','遊ぼう','行こう','誘う','空いてる'], delta:6,
          react:{2:"pout|は？一緒に？…べ、別にいいけど。バイトない日ならね",3:"shy|…一緒に？…うん。…予定、空けとく"}, hint:"（…やった。…やった）"},
        {id:'花火・祭り', kw:['花火','夏祭り','祭り','浴衣'], delta:6, react:"pout|…花火、いいよね。…ウチ、花火だけは好き。…だけ、だから"},
        {id:'海・プール', kw:['海','プール','川'], delta:4, react:"pout|海？…ふーん。…水着とか、絶対見せないから"},
        {id:'旅行', kw:['旅行','帰省','実家','おばあちゃん','キャンプ'], delta:4, react:"pout|へえ。…お土産、期待してないけど。…一応ね"},
        {id:'バイト・勉強', kw:['バイト','宿題','勉強','部活','講習'], delta:4, react:"pout|…まじめじゃん。…ウチもバイトばっかりだけど"},
        {id:'予定なし', kw:['予定ない','何もない','特にない','家','ゴロゴロ'], delta:2,
          react:{2:"pout|ないの？…さみしいやつ",3:"tease|ないの？…じゃあ、ウチが埋めてあげてもいいけど"}}
      ]
    },
    { id:'rain', label:'夕立で傘がない', min:1, max:5, rain:true,
      talk:{1:"troubled|…うわ、夕立。…傘、持ってきてないんだけど",3:"troubled|…雨、すごくない？…あと、雷鳴ってる。…べ、別に怖くないし"},
      rules:[
        {id:'突き放す', kw:['自業自得','知らない','知らん','濡れて帰','走れば','走って帰れば'], delta:-4, react:"sad|…あっそ。走って帰る", hint:"（…ちょっとくらい、心配してくれてもいいじゃん）"},
        {id:'傘に入れる', kw:['傘貸','貸そうか','貸そっか','貸してあげ','貸すよ','使って','使う','入れてあげ','一緒に入','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ'], delta:8,
          react:{1:"surprised|…え、いいの？…べ、別に入りたいとかじゃないけど。…じゃあ、駅まで",3:"shy|…じゃあ、入ってあげる。…アンタ、肩濡れてるじゃん。…もっとこっち来なさいよ"}, hint:{1:"（…相合傘。…うそ）"}},
        {id:'雨宿り', kw:['止むまで','やむまで','待とう','待つ','雨宿り','通り雨'], delta:4, react:"pout|…そうね、待つ。…それまで、話し相手になりなさいよ"},
        {id:'雷', kw:['雷','かみなり','怖い?','怖くない?','大丈夫?'], delta:4, react:"troubled|…こ、怖くないし！…ちょっとだけ、そばにいてくれてもいいけど", hint:"（…ほんとは、すごく怖い）"},
        {id:'コンビニ', kw:['コンビニ','買う','買いに','買えば'], delta:4, react:"pout|…あ、そっか。コンビニ。…一緒に来なさいよ"},
        {id:'心配', kw:['風邪','冷える','濡れちゃう','寒く'], delta:4, react:"pout|…心配しすぎ。…でも、ありがと"}
      ]
    },
    { id:'movie', ask:"pout|…幼なじみ同士の話。…最後、ずっと好きだったって言うとこで…って、なんで話させんの", label:'昨日の恋愛映画', min:2, max:5,
      talk:{2:"pout|…昨日、テレビで恋愛映画やってたの、観た？…いや、たまたまついてただけだし",3:"shy|…ねえ、昨日の恋愛映画、観た？…ラスト、ちょっと泣いた。…ちょっとだけね"},
      rules:[
        {id:'からかう', kw:['泣き虫','ウケる','子供か','子どもか','意外すぎ','似合わない'], delta:-2, react:"pout|…笑うなっての。…ほんとにいい話だったんだから"},
        {id:'一緒に観たい', kw:['一緒に','観に行','見に行','今度','連れて'], delta:6, promise:'movie',
          react:{2:"pout|…一緒に？…べ、別にいいけど。泣いても笑わないなら",4:"shy|…いいよ。…隣で泣いても、見ないでよね"}},
        {id:'観た', kw:['観た','見た','観てる','見てる'], delta:4,
          react:"pout|…観たの？…どうだった？…別に、感想聞きたいとかじゃないけど",
          reactDetail:"pout|{detail}観たんだ。…どうだった？…あとで、ちょっとだけ聞いてあげる"},
        {id:'共感', kw:['わかる','分かる','泣ける','感動','いい話','泣いちゃう','泣く','素敵'], delta:4,
          react:{2:"pout|…でしょ。ああいうの、ずるいよね",3:"shy|…わかってくれるんだ。…アンタ、実は涙もろいでしょ"}, hint:"（…恋愛映画の話、笑われなかった）"},
        {id:'タイトルを聞く', kw:['なんて映画','何の映画','タイトル','なんていう','どんな映画','どんな話'], delta:4, react:"pout|…『夏空のゆくえ』ってやつ。…ラスト、ほんとずるいから"},
        {id:'観てない', kw:['観てない','見てない','観ない','見ない'], delta:0, react:"pout|観てないんだ。…まあ、いいけど。…今度、話だけ聞かせてあげる"}
      ]
    },
    { id:'koiConsult', label:'友達の恋愛相談', type:'consult', min:3, max:5,
      talk:"troubled|…ねえ、ちょっと相談。…友達に、好きな人がいるんだって。でも、全然気づいてもらえないらしくて。…男子って、どうしたら気づくわけ？",
      rules:[
        {id:'突き放す', kw:['知らない','知らん','どうでもいい','関係ない','諦めれば','諦めたら'], delta:-6, react:"sad|…あっそ。…友達には、そう言っとく"},
        {id:'見抜く', kw:['自分のこと','美也子さんのこと','四宮さんのこと','美也子のこと','君のこと','お前のこと','本人','実は自分','本当は自分'], delta:4,
          react:"pout|は！？ち、ちがうし！友達の話だって言ってんでしょ！…バカ", hint:"（…バレてる？…バレてない、よね？）"},
        {id:'素直に', kw:['素直に','伝え','言葉に','はっきり','告白','好きって言','気持ちを'], delta:6, react:"pout|…素直に、ね。…それができたら、苦労しないんだけど。…友達がね！", hint:"（…それが一番むずかしいの）"},
        {id:'アドバイス', kw:['話しかけ','一緒に帰','誘っ','遊びに','連絡','LINE','褒め','笑顔','優しく','そばに','アピール'], delta:6, react:"pout|…ふーん。…一応、友達に言っとく。…一応ね", hint:"（…やってみよう、かな）"},
        {id:'鈍い', kw:['鈍い','鈍感','気づかない','男子は'], delta:4, react:"pout|…ほんと、鈍いよね。男子って。…アンタも含めて", hint:"（…アンタのことなんだけど）"}
      ]
    },
    { id:'matsuriTalk', label:'夏祭りの話', min:2, max:5,
      talk:{2:"pout|…もうすぐ夏祭りじゃん。アンタ、浴衣とか着る派？…別に、どうでもいいけど",3:"pout|…夏祭り、今度の土曜だっけ。…アンタ、行くの？…別に、聞いてみただけ"},
      rules:[
        {id:'興味ない', kw:['興味ない','どうでもいい','行かない','めんどくさ','人混み嫌'], delta:-4, react:"pout|…あっそ。…別に、いいけど", hint:"（…行かないんだ）"},
        {id:'浴衣が見たい', kw:['浴衣見たい','浴衣着て','浴衣似合','美也子さんの浴衣','四宮さんの浴衣','浴衣姿'], delta:6,
          react:{2:"pout|は！？…な、なんでアンタに見せなきゃいけないわけ。…考えとく",3:"shy|…見たいの？…ふーん。…じゃあ、着てってあげてもいいけど"}, hint:"（…浴衣、出しとこ）"},
        {id:'一緒に', kw:['一緒に','行こう','誘っ'], delta:6, promise:'matsuri',
          react:{2:"pout|…一緒に？…べ、別にいいけど。…考えとく",3:"shy|…一緒に？…うん。…約束だからね"}, hint:"（…約束しちゃった）"},
        {id:'花火・屋台', kw:['花火','屋台','金魚すくい','りんご飴','わたあめ','たこ焼き','焼きそば','射的','かき氷','ヨーヨー','くじ'], delta:4, react:"pout|{picked}？…わかってんじゃん。…ウチは花火。…花火だけは好き"},
        {id:'着る・着ない', kw:['着る','着ない','甚平','私服','普段着'], delta:2, react:"pout|ふーん。…まあ、アンタはなんでもいいけど"}
      ]
    },
    { id:'latte', ask:[{kw:['何回','どれくらい','どのくらい','いつから','毎日','何杯'], a:"pout|…閉店したあと、毎日ちょっとずつ。…もう百杯は描いたかも。…数えてないけど"}, {kw:[], a:"pout|…ミルクの泡の注ぎ方がむずかしいの。…最後にスッと切るとこで、いっつも崩れる"}], label:'ラテアートの練習', min:2, max:5,
      talk:{2:"pout|…バイトでラテアートの練習してんだけど。ハートがどうしてもうまく描けないの。…別に、誰かに描きたいとかじゃないし",3:"pout|…ラテアート、ちょっとだけ上達した。ハートは…まあ、7割くらい。…見たい？別に、見なくてもいいけど"},
      rules:[
        {id:'からかう', kw:['下手','へたくそ','向いてない','ウケる','笑'], delta:-2, react:"pout|…うるさいな、練習中なんだから"},
        {id:'見たい・飲みたい', kw:['見たい','飲みたい','描いて','飲ませて','見せて','飲みに行','行くよ'], delta:8, promise:'cafe',
          react:{2:"pout|は？…アンタに？…れ、練習台ならいいけど。失敗しても文句言わないでよ",3:"shy|…じゃあ、アンタのには、ハート描いてあげる。…練習だからね。練習！"}, hint:{1:"（…誰かに描きたいとか、そういうのじゃないし。…たぶん）",3:"（…アンタに描くために練習してた、なんて言えない）"}},
        {id:'応援', kw:['笑わない','すごい','頑張','上手','えらい','偉い','できるよ','いけるよ','続けて'], delta:6, react:"pout|…別に、すごくないし。…でも、ありがと。もうちょっと頑張る"},
        {id:'コーヒー好き', kw:['コーヒー','ラテ','カフェ','紅茶'], delta:4, react:"pout|アンタもコーヒー飲むんだ。…ブラックとか飲んでたら、大人ぶっちゃってって笑うけど"}
      ]
    },
    /* 呼び方の話題：2026-10-22 に外した（主人公とヒロインは、はじめから名前で呼び合う。off の話題は会話に出ない） */
    { id:'nickname', label:'【距離】呼び方', off:true, min:4, max:5,
      talk:"shy|…ねえ。いつまで『四宮』って呼ぶわけ？…別に、美也子でいいけど。…呼びたいならね",
      rules:[
        {id:'照れて断る', kw:['恥ずかし','無理','まだ','さん付け','このまま','四宮さんで'], delta:2, react:"tease|…照れてんの？…ふーん。じゃあ、呼べるようになるまで待っててあげる"},
        {id:'名前で呼ぶ', kw:['美也子って','みやこって','じゃあ美也子','わかった美也子','わかった、美也子','美也子ちゃん','美也子、','美也子!','美也子'], delta:8,
          react:"shy|…っ。…じ、自分で言っといてなんだけど、ちょっと照れる。…うん。それでいい", hint:"（…名前、呼ばれた。…どうしよう、うれしい）"},
        {id:'呼び方を返す', kw:['じゃあ俺も','僕のことも','俺のことも','名前で呼んで'], delta:6,
          react:"shy|…えっと。…じゃあ、{name}。…む、無理。やっぱりしばらくアンタで"}
      ]
    },
    /* ---- 出来事の記憶の続き（前の会話の結果：good 良い／bad 悪い／none 特になし） ---- */
    { id:'f_rain_good', label:'【続き】夕立（良い）', followOf:'rain', result:'good', min:1, max:5, lead:"pout|…あ、そういえば",
      talk:{1:"pout|…この前の夕立のとき、傘、ありがと。…一回しか言わないから",3:"shy|…この前、傘入れてくれたでしょ。…あのとき、ちょっと…なんでもない"},
      rules:[
        {id:'冷たい', kw:['あったっけ','別に','覚えてない','忘れた'], delta:-4, react:"pout|…覚えてないんだ。…別に、いいけど"},
        {id:'また頼って', kw:['また','次も','いつでも','頼って','送る'], delta:6, react:{1:"pout|…じゃあ、雨の日はアンタを使ってあげる",3:"shy|…じゃあ、次の雨の日も、期待しとく"}},
        {id:'照れ返し', kw:['ドキドキ','俺も','僕も','こっちこそ','なんでもないって'], delta:6, react:"shy|…っ。そ、そういうこと聞くな。…バカ"},
        {id:'気にしないで', kw:['気にしないで','当然','どういたしまして','大したこと','よかった','良かった'], delta:4, react:"pout|…アンタって、そういうとこ優しいよね。…別に、褒めてないけど"}
      ]},
    { id:'f_rain_bad', label:'【続き】夕立（悪い）', followOf:'rain', result:'bad', min:1, max:5, lead:"pout|…ねえ",
      talk:"sad|…この前の夕立、結局びしょ濡れで帰ったんだけど。…ちょっとくらい、心配してくれてもよかったじゃん",
      rules:[
        {id:'開き直る', kw:['知らない','自業自得','しょうがない','仕方ない'], delta:-6, react:"cold|…あっそ。わかった"},
        {id:'謝る', kw:['ごめん','悪かった','すまん','申し訳'], delta:6, react:"pout|…ふん。ちゃんと謝ったから、許してあげる"},
        {id:'次は助ける', kw:['次は','今度は','貸す','送る','入れて'], delta:4, react:"pout|…ほんと？じゃあ、次は期待してあげる"},
        {id:'心配', kw:['風邪','大丈夫','平気'], delta:4, react:"pout|…風邪はひいてない。…心配してくれるなら、いいけど"}
      ]},
    { id:'f_rain_none', label:'【続き】夕立（特になし）', followOf:'rain', result:'none', min:1, max:5, lead:"pout|…あ、そういえば",
      talk:"pout|…この前の夕立、アンタはちゃんと帰れたの？…ウチは走って帰った",
      rules:[
        {id:'心配', kw:['大丈夫だった','風邪','濡れ','平気だった'], delta:6, react:"pout|…平気。…心配してくれたんだ。…ふーん"},
        {id:'次は助ける', kw:['次は','今度','貸す','送る','入れて'], delta:6, react:"surprised|…え、次は入れてくれんの？…じゃあ、ちょっと期待しとく"},
        {id:'覚えてない', kw:['覚えてない','あったっけ','忘れ'], delta:-2, react:"pout|…覚えてないの？…まあいいけど"},
        {id:'答える', kw:['帰れた','帰った','走って','大丈夫','傘あった','濡れた','濡れちゃった','びしょびしょ','びしょ濡れ','コンビニ','買った'], delta:2, react:"pout|ふーん、アンタも大変だったんだ。…次は、お互い傘持ってこよ"}
      ]},
    { id:'f_shift_good', label:'【続き】バイトの失敗（良い）', followOf:'shift', result:'good', min:1, max:5, lead:"pout|…あ、そうだ",
      talk:{1:"pout|…この前、バイトの話聞いてくれたでしょ。…あれから、お皿割ってない。…別に、アンタのおかげとかじゃないけど",3:"pout|…この前は愚痴、聞いてくれてありがと。…アンタに話したら、なんか平気になった"},
      rules:[
        {id:'冷たい', kw:['別に','覚えてない'], delta:-4, react:"pout|…覚えてないんだ。…ふーん"},
        {id:'行く', kw:['お店行','顔出','飲みに','見に行','行くよ'], delta:6, promise:'cafe', react:"pout|…来るなら、平日の夕方。…別に、待ってないけど"},
        {id:'喜ぶ', kw:['よかった','良かった','嬉しい','うれしい','また','いつでも','すごい','えらい'], delta:6, react:"pout|…ふん。じゃあ、また愚痴りたくなったら、聞かせてあげる", hint:"（…ほめられた）"}
      ]},
    { id:'f_shift_bad', label:'【続き】バイトの失敗（悪い）', followOf:'shift', result:'bad', min:1, max:5, lead:"pout|…あのさ",
      talk:"pout|…この前、バイトの話したでしょ。…ちょっとだけ、冷たいなって思ったんだけど",
      rules:[
        {id:'開き直る', kw:['知らない','関係ない','別に'], delta:-6, react:"cold|…あっそ"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"pout|…ふん。今こうして話してくれてるから、いいけど"},
        {id:'気遣う', kw:['無理しないで','大丈夫?','休んで','頑張'], delta:6, react:"surprised|…今度はちゃんと心配するんだ。…ありがと"}
      ]},
    { id:'f_shift_none', label:'【続き】バイトの失敗（特になし）', followOf:'shift', result:'none', min:1, max:5, lead:"pout|…そういえば",
      talk:"pout|…バイト、最近ちょっとだけ慣れてきた。…お皿も、割ってないし",
      rules:[
        {id:'行く', kw:['お店行','顔出','飲みに','見に行','行くよ'], delta:6, promise:'cafe', react:"pout|は？来るの？…まあ、ちゃんと注文するならいいけど"},
        {id:'ねぎらう', kw:['よかった','良かった','お疲れ','おつかれ','頑張った','えらい','すごい'], delta:6, react:"pout|…ふん。…アンタに言われると、まあ、頑張った甲斐あったかも"}
      ]},
    { id:'f_kowagari_good', label:'【続き】暗い所の秘密（良い）', followOf:'kowagari', result:'good', min:3, max:5, lead:"shy|…ねえ",
      talk:"shy|…この前の、暗いとこの話。…笑わないでくれて、ちょっとうれしかった。…ちょっとだけね",
      rules:[
        {id:'からかう', kw:['ビビり','子ども','子供','怖がり','ウケる'], delta:-2, react:"pout|…やっぱり笑ってたんじゃん"},
        {id:'送る', kw:['送る','送ろうか','一緒に帰','駅まで','家まで','電話'], delta:8, promise:'walk',
          react:{3:"shy|…じゃあ、今日も駅まで。…べ、別に怖いからじゃないし",4:"shy|…うん。…アンタと帰るの、好き。…今のなし"}},
        {id:'受け止める', kw:['当たり前','大丈夫','いつでも','気にしない','よかった','良かった'], delta:6, react:"shy|…ふん。…アンタって、ほんとずるい"}
      ]},
    { id:'f_kowagari_bad', label:'【続き】暗い所の秘密（悪い）', followOf:'kowagari', result:'bad', min:3, max:5, lead:"pout|…あのさ",
      talk:"pout|…この前の、暗いとこの話。…やっぱり、言わなきゃよかった",
      rules:[
        {id:'追い打ち', kw:['ビビり','子ども','子供','ウケる'], delta:-6, react:"cold|…もういい"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"pout|…ふん。謝ったから、もういい"},
        {id:'受け止める', kw:['気にしない','大丈夫','誰にでも','送る','一緒に帰'], delta:6, react:"surprised|…そう言ってくれるなら、いいけど。…ちょっと、安心した"}
      ]},
    { id:'f_kowagari_none', label:'【続き】暗い所の秘密（特になし）', followOf:'kowagari', result:'none', min:3, max:5, lead:"pout|…そういえば",
      talk:"pout|…昨日、バイト帰りに暗い道通ったんだけど。…走って帰った。…怖くないし",
      rules:[
        {id:'送る', kw:['送る','送ろうか','一緒に帰','駅まで','電話','迎え'], delta:8, promise:'walk', react:"surprised|…送ってくれんの？…じゃあ、バイトの日だけ。…別に、毎日とか言ってないから"},
        {id:'心配', kw:['大丈夫','危ない','気をつけ','無理しない'], delta:6, react:"pout|…心配しすぎ。…でも、ありがと"}
      ]},
    { id:'f_koi_good', label:'【続き】友達の恋愛相談（良い）', followOf:'koiConsult', result:'good', min:3, max:5, lead:"pout|…ねえ",
      talk:"pout|…この前の相談、友達に言ったら、ちょっと頑張ってみるって。…アンタのアドバイスで",
      rules:[
        {id:'冷たい', kw:['別に','覚えてない','どうでもいい'], delta:-4, react:"pout|…あっそ"},
        {id:'見抜く', kw:['自分のこと','美也子さんのこと','四宮さんのこと','美也子のこと','本人'], delta:6, react:"pout|は！？だから友達の話だって！…しつこい", hint:"（…バレてたらどうしよう）"},
        {id:'応援', kw:['頑張','応援','うまくいく','いけるよ','よかった','良かった'], delta:6, react:"shy|…うん。…伝えとく。…友達に、ね", hint:"（…頑張ってみよう、かな）"}
      ]},
    { id:'f_koi_bad', label:'【続き】友達の恋愛相談（悪い）', followOf:'koiConsult', result:'bad', min:3, max:5, lead:"pout|…あのさ",
      talk:"pout|…この前の相談、茶化されたって友達に言ったら、ちょっとへこんでた",
      rules:[
        {id:'追い打ち', kw:['知らない','どうでもいい','ウケる'], delta:-6, react:"cold|…最低"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"pout|…ふん。…友達にも、謝ってたって言っとく"},
        {id:'ちゃんと答える', kw:['素直に','伝え','話しかけ','誘っ','一緒に帰','褒め'], delta:6, react:"pout|…最初からそう言いなさいよ。…一応、伝えとく"}
      ]},
    { id:'f_koi_none', label:'【続き】友達の恋愛相談（特になし）', followOf:'koiConsult', result:'none', min:3, max:5, lead:"pout|…そういえば",
      talk:"pout|…この前の友達の話。…まだ、なんにも進んでないみたい。…友達の話ね！",
      rules:[
        {id:'見抜く', kw:['自分のこと','美也子さんのこと','四宮さんのこと','美也子のこと','本人'], delta:4, react:"pout|は！？…ちがうし！"},
        {id:'アドバイス', kw:['素直に','伝え','話しかけ','誘っ','一緒に帰','褒め','頑張'], delta:6, react:"pout|…ふーん。…一応、伝えとく", hint:"（…ウチが、頑張らなきゃ）"}
      ]},
    { id:'f_matsuri_good', label:'【続き】夏祭り（良い）', followOf:'matsuriTalk', result:'good', min:2, max:5, lead:"pout|…あ、そうだ",
      talk:"pout|…この前の夏祭りの話。…浴衣、出してみた。…別に、アンタに見せるためじゃないけど",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい'], delta:-6, react:"sad|…あっそ"},
        {id:'一緒に', kw:['一緒に','行こう'], delta:6, promise:'matsuri', react:"shy|…うん。…約束ね"},
        {id:'見たい', kw:['見たい','楽しみ','似合う','着てきて','絶対'], delta:6,
          react:{2:"pout|…楽しみとか、言わないでよ。…プレッシャーなんだけど",4:"shy|…アンタにだけ、見せてあげる。…特別だから"}, hint:"（…楽しみにしてくれてる）"}
      ]},
    { id:'f_matsuri_bad', label:'【続き】夏祭り（悪い）', followOf:'matsuriTalk', result:'bad', min:2, max:5, lead:"pout|…そういえば",
      talk:"pout|…夏祭りの話、この前ちょっと興味なさそうだったじゃん。…別に、いいけど",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい','行かない'], delta:-6, react:"cold|…あっそ"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"pout|…ふん。…ちゃんと謝ったから、いい"},
        {id:'一緒に', kw:['一緒に','行こう','行く','楽しみ'], delta:6, promise:'matsuri', react:"surprised|…え、行くの？…じゃあ、この前のは、なしにしてあげる"}
      ]},
    { id:'f_matsuri_none', label:'【続き】夏祭り（特になし）', followOf:'matsuriTalk', result:'none', min:2, max:5, lead:"pout|…ねえ",
      talk:"pout|…夏祭りの屋台、今年は何が出るんだろ。…別に、楽しみにしてないけど",
      rules:[
        {id:'誘う', kw:['一緒に','行こう','回ろう','案内'], delta:6, promise:'matsuri', react:{2:"pout|…一緒に回るの？…べ、別にいいけど",4:"shy|…うん。…花火、一緒に見よ"}},
        {id:'屋台', kw:['屋台','金魚すくい','りんご飴','わたあめ','たこ焼き','焼きそば','射的','かき氷','ヨーヨー','くじ','花火'], delta:4, react:"pout|{picked}ね。…わかってんじゃん"},
        {id:'楽しみ', kw:['楽しみ','いいね','行きたい'], delta:4, react:"pout|…アンタも楽しみなんだ。…ふーん"}
      ]},
    { id:'f_movie_good', label:'【続き】恋愛映画（良い）', followOf:'movie', result:'good', min:2, max:5, lead:"pout|…そういえば",
      talk:"pout|…この前の映画の話。…実は、もう一回観ちゃった。…笑わないでよ",
      rules:[
        {id:'からかう', kw:['泣き虫','子供'], delta:-2, react:"pout|…言うと思った"},
        {id:'誘う', kw:['一緒に','今度','観に行','見に行','連れて'], delta:6, promise:'movie', react:{2:"pout|…次は一緒に？…考えとく",4:"shy|…うん。…次は、一緒に観よ"}},
        {id:'感想を聞く', kw:['どうだった','泣いた','また泣','泣けた','よかった'], delta:4, react:"tease|…また泣いた。2回目なのに。…アンタのせいじゃないから"}
      ]},
    { id:'f_movie_bad', label:'【続き】恋愛映画（悪い）', followOf:'movie', result:'bad', min:2, max:5, lead:"pout|…ねえ",
      talk:"pout|…この前、映画の話したとき、ちょっとからかわれた気がするんだけど",
      rules:[
        {id:'追い打ち', kw:['泣き虫','子供','ウケる'], delta:-6, react:"cold|…もう映画の話しない"},
        {id:'謝る', kw:['ごめん','悪かった','冗談'], delta:6, react:"pout|…冗談ならいいけど。…ほんとにいい映画なんだからね"},
        {id:'興味を持つ', kw:['観てみる','見てみる','教えて','おすすめ','タイトル'], delta:6, react:"pout|…観るの？…じゃあ、タイトル教えてあげる。観たら感想言いなさいよ"}
      ]},
    { id:'f_movie_none', label:'【続き】恋愛映画（特になし）', followOf:'movie', result:'none', min:2, max:5, lead:"pout|…あ、そうだ",
      talk:"pout|…この前の映画、続編やるんだって。…別に、観たいとかじゃないけど",
      rules:[
        {id:'誘う', kw:['一緒に','観に行','見に行','連れて','今度'], delta:6, promise:'movie', react:{2:"pout|…一緒に？…公開日、調べとく。…一応ね",4:"shy|…うん。…一緒に行こ"}},
        {id:'興味を持つ', kw:['観たい','見たい','気になる','楽しみ','いいね'], delta:4, react:"pout|…でしょ？…絶対観なきゃ。…一応ね"}
      ]},
    { id:'promise', label:'【約束】約束の確認', promiseCheck:true, min:1, max:5, lead:"pout|…あ、そうだ",
      talk:"pout|…ねえ、{promise}って約束、覚えてる？…忘れてたら怒るから",
      rules:[
        {id:'忘れていた', kw:['忘れ','なんだっけ','覚えてない','そんな約束','したっけ'], delta:-4, react:"pout|…は？忘れてたの？…最低", hint:"（…楽しみにしてたのに）"},
        {id:'行けない', kw:['行けなく','行けない','無理になった','無理','やめ','キャンセル'], delta:-6, react:"sad|…あっそ。…別に、いいけど", hint:"（…楽しみだったのに）"},
        {id:'覚えている', kw:['覚えてる','もちろん','楽しみ','行こう','いつにする','いつ','空いてる','約束'], delta:6,
          react:{1:"pout|…覚えてたんだ。…ふん、楽しみにしとく。…ちょっとだけ",4:"shy|…覚えててくれたんだ。…じゃあ、ちゃんと予定立てよ"}, hint:"（…覚えててくれた）"}
      ]},
    /* ---- 美也子のメモ帳を使った話題（前の会話で覚えたことから） ---- */
    { id:'mf_food', label:'【メモ帳】好きな食べ物のお店', factKey:'food', min:2, max:5, lead:"pout|…あ、そうだ",
      talk:"pout|…アンタ、{fact}好きって言ってたでしょ。駅前に{fact}のおいしい店あるんだって。…別に、調べたわけじゃないけど",
      rules:[
        {id:'興味ない', kw:['興味ない','別に','どうでもいい'], delta:-2, react:"pout|…あっそ。…せっかく調べ…なんでもない"},
        {id:'誘う', kw:['一緒に','行こう','行かない','今度','連れて'], delta:6, promise:'meal', react:{2:"pout|…一緒に？…べ、別にいいけど。約束ね",4:"shy|…うん、行きたい。…アンタの好きなもの、一緒に食べたい"}},
        {id:'行きたい', kw:['行きたい','どこ','気になる','知らなかった','いいね','覚えて'], delta:4, react:"pout|でしょ？…場所、あとで教えてあげる"}
      ]},
    { id:'mf_hobby', label:'【メモ帳】趣味を教えて', factKey:'hobby', min:2, max:5, lead:"pout|…そういえば",
      talk:"pout|…アンタの好きな{fact}、ちょっとだけ気になってきた。…今度、教えなさいよ",
      rules:[
        {id:'断る', kw:['嫌','やだ','めんどくさ','無理'], delta:-2, react:"pout|…あっそ。…もう聞かない"},
        {id:'教える', kw:['教える','いいよ','もちろん','一緒に','今度','おすすめ'], delta:6, promise:'hobby', react:"pout|…ほんと？…アンタの好きなもの、ちょっと知りたかっただけ", hint:"（…やった）"}
      ]},
    { id:'mf_birthday', label:'【メモ帳】誕生日のプレゼント', factKey:'birthday', min:3, max:5, lead:"shy|…ねえ",
      talk:"shy|…アンタ、誕生日{fact}でしょ。…欲しいものとか、あんの？…別に、あげるとか言ってないけど",
      rules:[
        {id:'美也子から', kw:['美也子さんから','四宮さんから','美也子から','なんでも嬉しい','なんでもうれしい','気持ちだけ','選んで','一緒に'], delta:6, react:"shy|…そういうの、ずるい。…ちゃんと考えとく"},
        {id:'答える', kw:['ゲーム','本','お菓子','服','漫画','イヤホン','靴','財布','なんでも','欲しい'], delta:4, react:"pout|…ふーん。一応、メモしとく。…一応ね"}
      ]},
    { id:'memory', label:'【記憶】前に言ってたこと', min:2, max:5, needsMemo:true,
      talk:"pout|…アンタ、前に{memo}が好きって言ってたよね。…別に、覚えてたわけじゃないけど",
      rules:[
        {id:'忘れてる', kw:['言ったっけ','覚えてない','忘れた'], delta:0, react:"pout|…自分で言ったのに忘れてんの？…ウチだけ覚えてたとか、なんかムカつく"},
        {id:'覚えていて喜ぶ', kw:['覚えて','うれし','嬉し','よく覚え','びっくり'], delta:6, react:"pout|…たまたま覚えてただけだし。…アンタの話、けっこう聞いてるとか、そういうのじゃないから", hint:"（…全部覚えてる）"},
        {id:'肯定', kw:['そうそう','うん','好き','まだ','そうだよ'], delta:4, react:"pout|でしょ。…今度、おすすめ教えなさいよ"}
      ]
    }
  ];

  /* ---------- 組み合わせ式の話題：「好きな〇〇ある？」のような質問系の話題を、型 × 題材で作る ---------- */
  /* 題材：言葉、答えの例（辞書）、答えを拾う動詞、美也子自身の好み、一緒にすること、試すこと、「しない」の言い方 */
  const COMBO_SUBJECTS = {
    movie:{memoKey:'movie', favItem:'恋愛', reactName:"pout|{detail}？…知らない。…どんな話か、今度教えなさいよ", vocab:['映画','観','見','おすすめ','ハマ'], word:'映画', memo:'hobby',
      items:['アクション','恋愛','ホラー','SF','アニメ','コメディ','ミステリー','ジブリ','ディズニー','洋画','邦画','ヒーロー'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'…最近、なんか映画観た？',
      fav:"pout|…別に。アクションとか？…恋愛ものとか、たまにしか観ないし", together:'観に行こ', tryIt:'観てみる',
      none:['観ない','見ない','観てない','見てない']},
    music:{memoKey:'music', favItem:'J-POP', reactName:"pout|{detail}？…今度、聴いてみる。…どの曲がおすすめ？", vocab:['音楽','曲','歌','聴','聞','おすすめ','ハマ'], word:'音楽', memo:'hobby',
      items:['ロック','ポップ','J-POP','アニソン','ボカロ','クラシック','ピアノ','K-POP','洋楽','邦楽','バンド','アイドル','ヒップホップ','ジャズ','ラブソング'],
      verbs:['聴','聞','好き','すき','かな','ハマって'], recent:'…最近、なんかいい曲見つけた？',
      fav:"pout|…普通にJ-POP。…ラブソングばっかりとか、そういうのじゃないし", together:'カラオケ行こ', tryIt:'聴いてみる',
      none:['聴かない','聞かない','聴いてない','聞いてない']},
    food:{favItem:'プリン', reactName:"pout|{detail}？…ふーん。おいしいの？", vocab:['食べ','おいし','美味','料理','おすすめ'], word:'食べ物', memo:'food',
      items:FOODS.concat(SWEETS),
      verbs:['食べ','好き','すき','かな'], recent:'…最近、なんかおいしいもの食べた？',
      fav:"happy|プリン。…固めのやつ。…って、なに言わせんの", together:'食べに行こ', tryIt:'食べてみる',
      none:['食べてない','特にない']},
    game:{memoKey:'game', favItem:'クレーンゲーム', reactName:"pout|{detail}？…知らない。面白いの？", vocab:['ゲーム','やって','プレイ','おすすめ','ハマ'], word:'ゲーム', memo:'hobby',
      items:['クレーンゲーム','UFOキャッチャー','RPG','アクション','パズル','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','ストラテジー','カードゲーム','モンハン','マイクラ','スプラ','ドラクエ','ホラーゲーム','ボードゲーム'],
      verbs:['やって','して','やる','プレイ','好き','すき','かな','ハマって'], recent:'…最近、なんかゲームやってんの？',
      fav:"pout|…ゲーセンのクレーンゲームなら、ちょっと得意。…取ったぬいぐるみ？別に、飾ってないし", together:'一緒にやろ', tryIt:'やってみる',
      none:['やらない','しない','やってない']},
    book:{memoKey:'book', favItem:'少女漫画', reactName:"pout|{detail}？…今度、読んでみる。…一応ね", vocab:['本','読','小説','作家','おすすめ','ハマ'], word:'本', memo:'hobby',
      items:['小説','漫画','マンガ','ミステリー','ラノベ','エッセイ','推理','ファンタジー','恋愛小説','図鑑','SF','純文学','ホラー','作家','少年漫画','少女漫画','ジャンプ','歴史小説','青春小説'],
      verbs:['読ん','読む','好き','すき','かな','ハマって'], recent:'…最近、なんか本とか読んだ？',
      fav:"pout|…漫画なら読むけど。少女漫画？…よ、読まないし。たまにしか", together:'本屋行こ', tryIt:'読んでみる',
      none:['読まない','読んでない']},
    anime:{memoKey:'anime', favItem:'ラブコメ', reactName:"pout|{detail}？…観たことない。…今度、観てみる", vocab:['アニメ','観','見','おすすめ','ハマ'], word:'アニメ', memo:'hobby',
      items:['ジブリ','ディズニー','ロボット','日常系','バトル','恋愛','異世界','スポーツ','ラブコメ','ガンダム','深夜アニメ','アニメ映画'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'…最近、なんかアニメ観てる？',
      fav:"pout|アニメはあんまり観ない。…ラブコメなら、ちょっとだけ", together:'一緒に観よ', tryIt:'観てみる',
      none:['観ない','見ない','観てない','見てない']}
  };
  /* 型：美也子のセリフと、答えの言葉に当たったときの反応 */
  const COMBO_TEMPLATES = {
    fav:{label:'好きな{word}ある？', min:1, talk:"pout|…アンタって、好きな{word}とかあんの？…別に、気になってるわけじゃないけど",
      item:{1:"pout|{picked}？…ふーん。アンタっぽいじゃん",3:"tease|{picked}ね。…ふーん、覚えといてあげる"}},
    recent:{label:'最近{word}した？', min:1, talk:"pout|{recent}",
      item:"pout|{picked}？…ふーん。…どうだったか、あとで聞いてあげてもいいけど"},
    recommend:{label:'おすすめの{word}は？', min:2, talk:"pout|…ねえ、アンタのおすすめの{word}ってある？…ちょうど探してただけだから",
      item:"pout|{picked}ね。…一応、メモしとく。…一応ね"},
    share:{label:'美也子の好きな{word}の話', min:2, talk:"{fav}。…アンタは？",
      item:"tease|{picked}？…ウチとは違うけど。…まあ、悪くないんじゃない"}
  };
  /* 手書きの話題と重なる組み合わせは作らない（「最近映画観た？」は「昨日の恋愛映画」の話題がある） */
  const COMBO_SKIP = ['recent_movie'];
  /* 主人公の質問と題材の関係（この質問をされたら、その題材の組み合わせ話題はその会話で出さない） */
  const COMBO_BLOCK_BY_QUESTION = {gameQ:['game'], bookQ:['book'], animeQ:['anime'], movieQ:['movie'], music:['music'], food:['food'], hobby:['game','book','anime'], weekend:['game','book']};
  const COMBO_TOPICS = [];
  Object.entries(COMBO_TEMPLATES).forEach(([tk, tp]) => Object.entries(COMBO_SUBJECTS).forEach(([sk, sb]) => {
    if(COMBO_SKIP.includes(`${tk}_${sk}`)) return;
    const fillC = x => typeof x === 'string' ? x.replace(/\{(word|recent|tryIt|together)\}/g, (_, k) => sb[k]).replace('{fav}', sb.fav.replace(/^[a-z]+\|/, '')) : x;
    const talk = tk === 'share' ? sb.fav.match(/^[a-z]+\|/)[0] + fillC(tp.talk) : fillC(tp.talk);
    COMBO_TOPICS.push({
      id:`c_${tk}_${sk}`, comboSub:sk, label:`【組み合わせ】${tk === 'recent' ? sb.recent.replace(/^…/, '') : fillC(tp.label)}`, combo:{tpl:tk, sub:sk}, min:tp.min, max:5, talk,
      comboVars:{word:sb.word, tryIt:sb.tryIt, together:sb.together},
      reactName:sb.reactName,
      retry:`pout|…だから、${sb.word}の話なんだけど`,
      vocab:sb.vocab,
      answerVerbs:sb.verbs,
      rules:[
        {id:'あまりしない', kw:sb.none.concat(['苦手','興味ない','あんまり','特にない','ないかな','特には','ないよ','わからない']), delta:0, react:"pout|ふーん、{word}はあんまりなんだ。…じゃあ、アンタは何が好きなわけ？"},
        {id:'誘う', kw:['一緒に','今度','行こう','連れて','貸して','貸そうか'], delta:6, react:{2:"pout|は？一緒に？…べ、別にいいけど。…約束だからね",4:"shy|…うん。アンタとなら、いい"}, hint:{2:"（…一緒に、って。…やった）"}},
        tk === 'share'
          ? {id:'美也子と同じ', kw:[sb.favItem, '意外', '得意なんだ', '知らなかった'], delta:6, react:"shy|…でしょ？…アンタにそう言われると、ちょっとうれしい…かも"}
          : {id:'美也子と同じ', kw:[sb.favItem], delta:6, memo:sb.memoKey || sb.memo, react:"surprised|え、{picked}！？…ウチも。…べ、別に、合わせたわけじゃないから", hint:"（…一緒だ。…うれしい）"},
        {id:'答え', kw:sb.items, delta:4, memo:sb.memoKey || sb.memo, react:tp.item,
          reactDetail:"pout|{detail}？…ふーん。今度{tryIt}。…アンタのおすすめなら、一応ね",
          reactAsked:sb.fav}
      ]
    });
  }));

  /* ---------- ①②③の組み立て式の話題 ----------
     ①求めていること × ②題材（なぜ①なのか）× ③気持ち・温度感 を組み合わせて、話題をその場で作る。
     美也子のセリフ ＝ ③の話し出し ＋ ②の言い回し ＋ ①の締め（③で変わる） */
  const GEN_NEEDS = {
    help:{label:'助けてほしい', type:'consult', retry:"troubled|…だから、{short}のことなんだけど",
      closers:{trouble:'…どうしよ', down:'…最悪', joke:'…誰か手伝ってくれる優しい人、いないかなー。…チラッ', shy:'…ちょっと困ってるっていうか'},
      related:"pout|…そうなの。…どうしよ", vocab:['困','大変','どうしよう','助け'],
      rules:[
        {id:'①突き放す', kw:['知らない','知らん','自業自得','自分で','関係ない'], delta:-4, react:"pout|…あっそ。…自分でなんとかするし", hint:"（…ちょっとくらい、助けてくれてもいいじゃん）"},
        {id:'①助けを申し出る', kw:['手伝','てつだ','何かできる','力になる','任せて','まかせて','やるよ','貸そうか','貸すよ','一緒に'], delta:6,
          react:{1:"surprised|…え、いいの？…べ、別に頼んでないけど。…ありがと",3:"shy|…アンタのそういうとこ、ずるい。…ありがと"}, hint:{1:"（…優しい）"}},
        {id:'①気遣う', kw:['大丈夫?','無理しないで','心配','落ち着いて'], delta:4, react:"pout|…別に、平気だし。…でも、ありがと"},
        {id:'①共感する', kw:['大変だね','大変そう','困ったね','困るよね','それは困る','つらい','災難'], delta:2, react:"pout|でしょ？…ほんと最悪"}
      ]},
    empathy:{label:'共感してほしい', type:'chat', retry:"pout|…だから、{short}のことなんだけど",
      closers:{trouble:'…ほんと最悪', down:'…ちょっとへこんでる', joke:'…ウチ、ドジすぎない？', shy:'…なんか恥ずかしいんだけど'},
      related:{1:"pout|…そうなの",3:"pout|…でしょ？"}, vocab:['わかる','大変'],
      rules:[
        {id:'①否定する', kw:['どうでもいい','興味ない','大げさ','だから何','気にしすぎ'], delta:-4, react:"pout|…は？大げさで悪かったわね"},
        {id:'①共感する', kw:['わかる','分かる','あるよね','あるある','それな','ひどい','大変だったね','悔しい','残念','ドンマイ','どんまい','かわいそう','災難'], delta:6,
          react:{1:"pout|…でしょ？わかってんじゃん",3:"shy|…アンタなら、わかってくれると思った。…なんでもない"}},
        {id:'①続きを聞く', kw:['それで','どうなった','どうして','なんで','詳しく','へえ','まじ'], delta:4, react:"pout|…聞きたいの？…しょうがないな。それでね"}
      ]},
    consult:{label:'相談に乗ってほしい', type:'consult', retry:"pout|…だから、アンタならどうするかって話",
      notAnswer:"pout|…で、アンタならどうすんのって聞いてんの",
      closers:{trouble:'…アンタなら、どうする？', down:'…ねえ、どうしたらいいと思う？', joke:'…ねえ、アンタならどうすんの？', shy:'…アンタの意見、聞いてあげてもいいけど'},
      related:"pout|…そうなんだよね。…悩む", vocab:['どうする','悩','迷'],
      rules:[
        {id:'①突き放す', kw:['知らない','好きにすれば','どっちでもいい','関係ない','なんでもいい'], delta:-4, react:"pout|…あっそ。…自分で考えるし"},
        {id:'①提案する', kw:['したら','してみたら','いいと思う','どうかな','おすすめ','方がいい','ほうがいい','がいいよ','とか','喜ぶ','喜んで','うれしいと思','嬉しいと思'], delta:6, react:"pout|…ふーん。…まあ、アンタにしては悪くないじゃん。そうしてみる"},
        {id:'①話を聞く', kw:['話聞く','聞くよ','どうしたの','何で迷って','なんで迷って'], delta:4, react:"pout|…聞いてくれるんだ。…別に、うれしくないけど", hint:"（…うれしい）"},
        {id:'①一緒に考える', kw:['一緒に','悩む','難しい','迷う'], delta:2, react:"pout|…でしょ。…一緒に考えてくれるなら、まあ"}
      ]},
    accept:{label:'受け止めてほしい', type:'consult', retry:"shy|…で、どう思うわけ？…変？",
      notAnswer:"pout|…で、どっちなの？変？変じゃない？",
      closers:{trouble:'…変だと思う？', down:'…変だよね', joke:'…笑ったら怒るから', shy:'…引いた？'},
      related:"shy|…うん", vocab:['変','引'],
      rules:[
        {id:'①言いふらす', kw:['言いふらす','みんなに言','バラす','ばらす'], delta:-6, react:"pout|は！？絶対言わないでよ！言ったら…ほんとに怒るから"},
        {id:'①からかう', kw:['笑','ウケる','うける','ダサ','ありえない','変なの'], delta:-4, react:"pout|…笑うなって言ったじゃん。…バカ"},
        {id:'①受け止める', kw:['笑わない','笑ったりしない','大丈夫','気にしない','意外','かわいい','いいと思う','そのままで','誰にでも','変じゃない','引かない','引いてない'], delta:6,
          react:{1:"shy|…そ、そう。…ならいいけど",3:"shy|…アンタなら、そう言ってくれると思った。…なんでもない！"}, hint:"（…よかった）"},
        {id:'①秘密を守る', kw:['言わない','秘密','内緒'], delta:4, react:"shy|…約束だからね。…アンタにだけ、だから"}
      ]}
  };
  const GEN_MOODS = {
    trouble:{label:'本気で困っている', min:1, lead:"troubled|…ねえ、ちょっといい？",
      mods:[{kw:['すぐ','今から'], delta:2, label:'すぐ動いてくれる'}]},
    down:{label:'落ち込んでいる', min:1, lead:"sad|…はぁ",
      mods:[{kw:['元気出して','元気だして','大丈夫','ドンマイ','どんまい','気にしない'], delta:2, label:'励ましてくれる'}, {kw:['笑','ウケる','www'], delta:-2, label:'落ち込んでいるのに笑う'}]},
    joke:{label:'冗談っぽく', min:1, lead:"tease|ねえ、ちょっと聞いてよ",
      mods:[{kw:['しょうがない','仕方ない','ドジ','おっちょこちょい','www'], delta:2, label:'ノリよく返してくれる'}]},
    shy:{label:'照れながら', min:2, lead:"shy|…あのさ。ちょっと、言いにくいんだけど",
      mods:[{kw:['笑','ウケる','ダサ'], delta:-2, label:'照れているのに笑う'}, {kw:['かわいい','いいと思う','大丈夫'], delta:2, label:'優しく受け止めてくれる'}]}
  };
  const MOOD_EXPR = {trouble:'troubled', down:'sad', joke:'tease', shy:'shy'};
  const GEN_SUBJECTS = {
    umbrella:{rain:true, ask:"pout|朝、晴れてたし。…天気予報なんか見ないし", short:'傘', phrase:'傘忘れちゃって', needs:['help','empathy'], vocab:['雨','傘','濡れ','帰','天気'],
      rule:{id:'②傘を貸す', kw:['傘貸','貸すよ','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ','使って','使う','コンビニ'], delta:8,
        react:{1:"surprised|…え、いいの？…じゃあ、入ってあげる",3:"shy|…じゃあ、駅まで。…アンタ、肩濡れてるじゃん。…もっとこっち来なさいよ"}}},
    baito:{ask:"pout|今週、ほぼ毎日。…店長、人が足りないからって、すぐウチに頼むの", short:'バイト', phrase:'バイトのシフト、また勝手に増やされたんだけど', needs:['help','empathy'],
      closers:{empathy:{joke:'…ウチ、働きすぎじゃない？'}}, vocab:['バイト','シフト','店長','忙し','断'],
      rule:{id:'②バイトを気遣う', kw:['無理しないで','休んで','店長に','断れば','言ってみたら','相談','お店行','顔出','飲みに行'], delta:8, react:"pout|…ふーん。…来るなら、ちゃんと注文しなさいよ。…ありがと"}},
    homework:{ask:"pout|数学のプリント。…机の上に出したまま、置いてきた", short:'課題', phrase:'数学の課題、家に忘れてきちゃって', needs:['help','empathy'], vocab:['課題','宿題','数学','ノート','先生','忘れ'],
      rule:{id:'②課題を助ける', kw:['教える','一緒にやろう','ノート','見せ','先生に','今からやれば','手伝'], delta:8, react:"surprised|…え、見せてくれんの？…べ、別に頼んでないけど。…ありがと"}},
    eraser:{ask:"pout|普通の白いやつ。…さっきまで筆箱にあったんだけど", short:'消しゴム', phrase:'消しゴムなくしちゃって。さっきまであったのに', needs:['help','empathy'], vocab:['消しゴム','なく','探','落と','筆箱'],
      rule:{id:'②消しゴムを貸す', kw:['貸す','貸そうか','使って','半分','あげる','一緒に探','探そう','探す'], delta:8, react:"shy|…ありがと。…ちゃんと返すし"}},
    quiz:{ask:"pout|…48点。…言わせないでよ。…最後の問題、時間足りなかったの", short:'期末の数学', phrase:'期末の数学、思ったより点悪くて', needs:['empathy','help','consult'],
      closers:{empathy:{joke:'…ありえなくない？'}}, vocab:['テスト','期末','点','勉強','数学','悔し','次'],
      rule:{id:'②勉強を手伝う', kw:['教える','一緒に勉強','勉強会','ノート','次は','次がある','復習'], delta:8, react:"pout|…次は勝つし。…アンタが手伝ってくれるなら、まあ"}},
    crane:{ask:"pout|猫のぬいぐるみ。…アームが弱すぎんの、あの台。…別に、欲しかったわけじゃないし", short:'クレーンゲーム', phrase:'ゲーセンのクレーンゲーム、千円使って取れなかったんだけど', needs:['empathy','help'],
      closers:{empathy:{joke:'…ありえなくない？', trouble:'…アームが弱すぎ'}}, vocab:['クレーン','ゲーセン','ぬいぐるみ','取れ','千円','アーム'],
      rule:{id:'②取ってあげる', kw:['取ってあげ','取ろうか','代わりに','一緒に行','コツ','アーム','俺が','僕が'], delta:8, react:"surprised|…え、取ってくれんの？…べ、別にぬいぐるみが欲しいわけじゃないし。…約束だからね"}},
    present:{ask:"pout|…兄貴？大学生で、ゲームばっかりしてる。…だから余計に、何あげたらいいか分かんないの", short:'兄貴へのプレゼント', phrase:'兄貴の誕生日プレゼント、何がいいかわかんなくて', needs:['consult'], vocab:['兄','プレゼント','誕生日','欲し','男'],
      rule:{id:'②プレゼントを提案', kw:['ゲーム','本','服','お菓子','財布','時計','Tシャツ','帽子','キーケース','靴','漫画','スニーカー','イヤホン','一緒に選','買いに'], delta:8, react:"pout|{picked}…ふーん、男子ってそういうのがいいんだ。…参考にしてあげる"}},
    haircut:{ask:"pout|…ちょっとだけ短く。…前髪も、なんか伸びてきたし", short:'髪', phrase:'髪、ちょっと切ろうか迷ってて', needs:['consult','accept'], vocab:['髪','切','長さ','美容院'],
      closers:{accept:{trouble:'…変だと思う？', down:'…似合わなかったらどうしよ', joke:'…笑わないでよ', shy:'…短いの、似合うと思う？'}},
      rule:{id:'②髪の意見', kw:['短い','長い','そのまま','切って','似合う','どっちも','ショート','ロング'], delta:8, react:"shy|…アンタがそう言うなら、そうしてあげてもいいけど"}},
    scary:{ask:"pout|…夜中に鏡を見たら、後ろに…ってやつ。…言わせないでよ", short:'怖い話', phrase:'昨日、友達に怖い話聞かされて…夜、電気消せなかったんだけど', needs:['accept','empathy'],
      closers:{empathy:{joke:'…子どもみたいとか言ったら怒るから'}}, vocab:['怖','ホラー','お化け','眠れ','苦手','電気','暗'],
      rule:{id:'②怖がりを受け止める', kw:['怖いよね','俺も','僕も','無理しなくて','苦手でも','電話','送る','一緒に帰'], delta:6, react:"shy|…ほんと？…よかった。…ウチだけじゃないんだ"}},
    nosleep:{ask:"pout|…少女漫画。…じゃなくて、本。…続きが気になっただけだし", short:'寝不足', phrase:'昨日、漫画…じゃなくて、本読んでたら止まらなくて。ほとんど寝てない', needs:['empathy'],
      closers:{empathy:{joke:'…ダメな子とか言わないでよ', trouble:'…授業中、寝そう'}}, vocab:['寝','本','漫画','眠','止まらな','夜'],
      rule:{id:'②寝不足を気遣う', kw:['寝て','休んで','何の本','何の漫画','昼寝','早く寝','漫画'], delta:6, react:"pout|…漫画じゃないって言ってんでしょ。…少女漫画、とかじゃないし。…ありがと"}},
    latteFail:{ask:"pout|ミルクを注ぐ角度が、なんかずれるの。…あと、手が震える。…言っとくけど、緊張とかじゃないから", short:'ラテアート', phrase:'バイトでラテアート描いたら、ハートがなんか…ひしゃげた', needs:['accept','empathy'],
      closers:{accept:{trouble:'…これ、ハートに見える？', down:'…向いてないのかな', joke:'…笑ったら怒るから', shy:'…へたくそだよね'}}, vocab:['ラテ','ハート','コーヒー','描','バイト'],
      rule:{id:'②ラテアートをほめる', kw:['すごい','見たい','飲みたい','上手','練習','頑張','ハートに見える','かわいい','描いて'], delta:6, react:"shy|…ふーん。…今度、アンタにも描いてあげよっか。…練習台としてね"}}
  };
  /* 奇抜な質問の聞き返し（言い方を変える） */
  const FUN_ASKBACK = {1:["pout|アンタは？","pout|…アンタだったら？"],3:["pout|で、アンタは？","tease|はい、アンタの番","pout|アンタはどうなのよ"]};
  const QUESTIONS = [
    { id:'confess', label:'告白', match:[['結婚して','結婚しよう','デートしよう','デートして','愛してる','付き合って','付き合おう','好きになった','惚れた','美也子さんが好き','四宮さんが好き','君が好き','あなたが好き','美也子が好き','お前が好き']],
      askDelta:{1:0,4:4,5:8},
      answer:{1:"pout|は！？な、なに言ってんの！？…バ、バカじゃないの！？…からかってんなら、怒るから",4:"shy|…っ。…きゅ、急すぎ。…返事は、もうちょっと待って。…嫌とかじゃ、ないから",5:"shy|…バカ。…ウチのほうが、ずっと前から…。…なんでもない。…うん。いいよ"},
      noAskback:true },
    { id:'today', label:'今日したこと', broad:true, blocks:['today'], match:[['今日','きょう'],['何','なに','どう','過ごし','して','あった']],
      answer:{1:"pout|今日？…別に。授業受けて、放課後はバイト。いつも通り",3:"pout|今日は…授業中、アンタがずっと寝てるの見てた。…じゃなくて！たまたま目に入っただけだし"},
      short:"pout|今日？授業受けて、バイト行くだけ",
      askback:{1:"pout|…アンタは？なんかあったの？",3:"tease|アンタは？…どうせ授業中寝てたんでしょ。知ってるし"},
      rules:[
        {id:'会えたこと', kw:['会えた','美也子さんに会','四宮さんに会','君に会','話せた','今この'], delta:{1:2,3:6},
          react:{1:"pout|は？…な、なに言ってんの。…バカじゃないの",3:"shy|…っ。…そういうこと、さらっと言うな。…悪くないけど"}, hint:{1:"（…ウチに会えたのが、いいこと…？）",3:"（…うれしい。すごく）"}},
        {id:'寝てた', kw:['寝てた','居眠り','ねてた','寝て'], delta:2, react:{1:"pout|…やっぱり。だらしない",3:"tease|知ってる。…だって、見てたもん。…あ"}},
        {id:'特にない', kw:['特にない','特に何も','特になにも','何もない','なにもない','別に','べつに'], delta:0, react:"pout|ふーん。…じゃあ、今ウチと話してるのが、今日のいいことってことにしとけば？…別に、どっちでもいいけど"},
        {id:'今日の出来事', kw:['寝坊','遅刻','忘れ物','怒られ','テスト','授業','体育','購買','先生','宿題','部活','練習','昼休み','大変だった','楽しかった','疲れた','つかれた','ラッキー','いいことあった','褒められ','当てられ','バイト'], delta:4,
          react:{1:"pout|ふーん。…まあ、聞いてあげなくもないけど",3:"pout|へえ。…アンタの一日も、それなりに大変なんだ"}}
      ]},
    { id:'type', label:'好きなタイプ', match:[['タイプ','好きな人','彼氏','恋人','恋愛','好きな男','付き合ってる人']],
      askDelta:{1:-2,3:0},
      answer:{1:"pout|は？なんでアンタに言わなきゃいけないわけ？…内緒",3:"pout|…好きなタイプ？…困ってるときに、黙って助けてくれる人。…それだけ。べ、別に誰かのことじゃないから"},
      askback:{1:"pout|…で、アンタはどうなの",3:"tease|アンタは？…どんな子がタイプなわけ？"},
      rules:[
        {id:'見た目重視', kw:['胸','スタイル','顔','かわいい子','美人'], delta:-4, react:"pout|…ふーん。見た目なんだ。…最低"},
        {id:'あなたです', kw:['美也子さん','四宮さん','君みたいな','あなた','目の前','美也子','お前'], delta:{1:0,3:8},
          react:{1:"pout|は！？…じょ、冗談でしょ。からかうのやめて",3:"shy|…っ！…ば、バカ。冗談でもそういうこと言うな。…冗談、なの？"}, hint:{1:"（…今の、本気？…なわけないか）",3:"（…心臓、うるさい）"}},
        {id:'内面重視', kw:['優しい','明るい','笑顔','一緒にいて楽','話しやすい','自然体','面白い','頑張ってる','素直'], delta:4, react:"pout|…ふーん。アンタにしては、まともな答えじゃん"},
        {id:'はぐらかす', kw:['いない','わからない','分からない','特にない','内緒','秘密'], delta:0, react:"pout|ずるい。ウチには聞いといて"}
      ]},
    { id:'food', label:'好きな食べ物', reactName:"pout|{detail}？…ふーん。知らないけど、おいしいの？", blocks:['sweets'], match:[['食べ物','おかず','たべもの','好物','好きな食べ','甘いもの','甘い物','スイーツ','ご飯','ごはん','食べるの']],
      answer:"happy|プリン。…固めのやつね。…バイト先の手作りプリンが、一番おいしいんだから",
      askback:"pout|…アンタは？好きな食べ物",
      rules:[
        {id:'甘いもの', kw:SWEETS.concat(['プリン']), delta:6, memo:'food', react:"surprised|…え、{picked}好きなの？…ふーん。…今度、一緒に食べに行ってあげてもいいけど", hint:"（…一緒だ）"},
        {id:'激辛', kw:['激辛','辛いもの','辛いの','キムチ','麻婆'], delta:2, react:"pout|辛いの好きなんだ。…ウチは無理。…別に、子どもっぽいとか言わないでよ"},
        {id:'なんでも', kw:['なんでも','何でも','好き嫌いはない','好き嫌いない','嫌いなものはない'], delta:4, react:"pout|なんでも食べるとか、ずるい。…ウチ、ピーマンだけは無理"},
        {id:'食べ物名', kw:FOODS, delta:4, memo:'food', react:"pout|{picked}？…ふーん。…なんかアンタっぽい",
          reactAsked:"pout|{picked}ね。…ウチはプリン。…さっき言ったでしょ"}
      ]},
    { id:'hobby', label:'趣味', reactName:"pout|{detail}？…なにそれ。…今度、ちゃんと教えなさいよ", match:[['趣味','しゅみ','ハマって','はまって','好きなこと','マイブーム']],
      answer:"pout|趣味？…別に。…強いて言えば、コーヒー淹れること。バイト先でラテアート練習してんの",
      askback:"pout|…アンタの趣味は？",
      rules:[
        {id:'コーヒー', kw:['コーヒー','カフェ','紅茶','ラテ'], delta:6, memo:'hobby', react:"surprised|…え、アンタもコーヒー好きなの？…ふーん。…今度、淹れてあげてもいいけど",
          reactAsked:"pout|コーヒー？…ウチと一緒じゃん。…べ、別に、うれしくないし", hint:"（…一緒。…うれしい）"},
        {id:'寝ること', kw:['寝る','寝ること','ゴロゴロ','ごろごろ','だらだら','昼寝'], delta:2, react:"pout|…それ、趣味って言わないでしょ。だらしない"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby',
          react:{1:"pout|{picked}？…ふーん。意外",3:"pout|{picked}ね。…今度、ちょっとだけ見せなさいよ"},
          reactDetail:"pout|{picked}…{detail}ね。…一応、覚えといてあげる"},
        {id:'趣味なし', kw:['趣味はない','特にない','無趣味','ないかな','ないよ'], delta:0, react:"pout|ないの？…つまんない人。…じゃあ、ウチが一緒に探してあげてもいいけど"}
      ]},
    { id:'club', label:'部活', reactName:"surprised|{detail}？…そんな部活あったんだ", blocks:['sports'], match:[['部活','ぶかつ','何部','なに部','帰宅部']],
      answer:{1:"pout|帰宅部。放課後はバイトあるし",3:"pout|帰宅部だよ。…放課後ヒマそうに見えるかもしれないけど、バイトで忙しいんだから"},
      askback:"pout|アンタは？部活入ってんの？",
      rules:[
        {id:'マネージャー', kw:['マネージャー'], delta:4, react:"pout|マネージャー？…アンタが？…ふーん"},
        {id:'帰宅部', kw:['帰宅部','入ってない','やってない'], delta:2, memo:'club', react:"tease|帰宅部なんだ。…じゃあ、放課後ヒマなんでしょ。…別に、深い意味はないけど"},
        {id:'運動部', kw:SPORTS.concat(['テニス']), delta:4, memo:'sport', react:"pout|{picked}部なんだ。…ふーん。…ちょっとだけ、見に行ってあげてもいいけど"},
        {id:'文化部', kw:['文化部','吹奏楽','美術','写真','パソコン','科学','茶道','演劇','軽音','文芸','放送'], delta:4, memo:'club', react:"pout|{picked}？…へえ、意外"}
      ]},
    { id:'baito', label:'アルバイト', match:[['バイト','アルバイト','喫茶','働いて','店長']],
      answer:{1:"pout|駅前の『喫茶ひだまり』でバイトしてる。…来なくていいから。絶対来ないでよ",3:"pout|駅前の喫茶店。…来るなら、平日の夕方。…別に、来てほしいとかじゃないけど"},
      answerAt:{'喫茶店':{1:"pout|…見れば分かるでしょ。ここ。…高1の春から。…じろじろ見ないでよ",3:"pout|…ここ。見れば分かるでしょ。…高1の春から働いてる。…似合ってないとか言ったら怒るから"}},
      askback:"pout|…アンタはバイトとかしてんの？",
      rules:[
        {id:'行きたい', kw:['行きたい','行く','行ってみたい','飲みに','見に行','顔出','寄る'], delta:{1:2,3:6}, promise:'cafe',
          react:{1:"pout|は！？来なくていいって言ったじゃん！…来るなら、ちゃんと注文しなさいよ",3:"shy|…ほんとに来るの？…じゃあ、ラテアート、描いてあげる。…練習だからね"}, hint:{1:"（…来てくれるんだ。…ちょっと、うれしい）"}},
        {id:'してない', kw:['してない','やってない','しない','禁止'], delta:0, react:"pout|してないんだ。…じゃあ、ヒマなときに…別に、なんでもない"},
        {id:'ねぎらう', kw:['えらい','偉い','すごい','頑張','お疲れ','大変'], delta:4, react:"pout|…別に。お小遣い稼ぎだし。…でも、ありがと"},
        {id:'してる', kw:['してる','やってる','コンビニ','ファミレス','塾','家庭教師','引っ越し'], delta:4, react:"pout|へえ、アンタもバイトしてるんだ。…ちょっと意外"}
      ]},
    { id:'testResult', label:'テストの出来', covers:['study'], blocks:['exam'], match:[['テスト','期末','小テスト','試験'],['どう','でき','結果','点','難し','むず','手応え']],
      answer:{1:"pout|期末？…まあまあ。数学がちょっと悪かったけど",3:"pout|…数学、赤点ギリギリ。…笑ったら怒るから"},
      askback:{1:"pout|アンタはどうだったの？",3:"tease|で、アンタは？…その顔、聞かないほうがいいやつ？"},
      rules:[
        {id:'教える', kw:['教える','教えようか','一緒に勉強','勉強会'], delta:6, promise:'study',
          react:{1:"surprised|…え、教えてくれんの？…べ、別に頼んでないけど。…どうしてもって言うなら",3:"shy|…じゃあ、図書室で。…アンタが教えたいって言うから、仕方なくだからね"}},
        {id:'まあまあ', kw:['まあまあ','普通','そこそこ'], delta:2, react:"pout|ふーん。…ウチより良かったら、ムカつく"},
        {id:'忘れてた', kw:['あったっけ','忘れて','知らなかった'], delta:0, react:"pout|は？あったでしょ。…しっかりしなさいよ"},
        {id:'できた', kw:['できた','出来た','よかった','良かった','ばっちり','自信ある','満点','いけた'], delta:4,
          react:{1:"pout|…へえ。やるじゃん。…ちょっとだけ",3:"pout|…ずるい。今度、数学教えなさいよ。…命令だから"}},
        {id:'ダメだった', kw:['だめ','ダメ','やばい','赤点','全然','最悪','死んだ','無理','わからな','分からな'], delta:2,
          react:{1:"pout|…ふーん。仲間じゃん。…ちょっと安心した",3:"tease|…ふふ、仲間。…一緒に補習受ける？"}},
        {id:'励ます', kw:['ドンマイ','どんまい','次がある','次は','惜しい','十分','じゅうぶん','大丈夫'], delta:4, react:"pout|…別に、気にしてないし。…でも、ありがと"}
      ]},
    { id:'study', label:'勉強・成績', blocks:['exam'], match:[['勉強','成績','テスト','頭','教科','宿題']],
      answer:{1:"pout|成績？…普通。数学が苦手なだけ",3:"pout|…英語は得意。数学は…聞かないで"},
      askback:"pout|アンタは？得意な教科とかあんの？",
      rules:[
        {id:'教科じゃない', kw:['昼休み','休み時間','放課後','給食','睡眠','昼寝'], delta:{1:2,3:4}, react:{1:"pout|それ教科じゃないでしょ。バカなの？",3:"tease|それ教科じゃないし。…まあ、気持ちはわかるけど"}},
        {id:'数学', kw:['数学'], delta:6, promise:'study', react:"surprised|数学得意なの？…ふーん。…今度、ちょっとだけ教えなさいよ"},
        {id:'教科名', kw:['国語','英語','理科','社会','歴史','物理','化学','生物','地理','体育','美術','音楽','古文','世界史','日本史','現代文','家庭科'], delta:4, react:"pout|{picked}？…ふーん。アンタにも得意なことあるんだ"},
        {id:'得意なし', kw:['得意なのはない','ないかな','全部苦手','どれも苦手','全部無理'], delta:0, react:"pout|…ないの？しょうがないな。…一緒に頑張ってあげてもいいけど"}
      ]},
    { id:'movieQ', label:'好きな映画', reactName:"pout|{detail}？…観たことない。…どんな話か、今度教えなさいよ", blocks:['movie'], match:[['映画','ドラマ']],
      answer:"pout|映画？…アクションとか。…恋愛映画とか、別に興味ないし。…ホラーは論外",
      askback:"pout|アンタはどんな映画観るの？",
      rules:[
        {id:'ホラー', kw:['ホラー','ゾンビ','心霊'], delta:2,
          react:"troubled|ホ、ホラー…？…よくそんなの観れるね。ウチは絶対無理",
          reactDetail:"troubled|{detail}って、怖いやつでしょ…？…無理。絶対無理"},
        {id:'恋愛', kw:['恋愛','ラブストーリー','ラブコメ','泣ける','感動'], delta:6,
          react:"surprised|…え、恋愛もの観るの？…ふーん。…ウチも、嫌いじゃないけど",
          reactDetail:"surprised|{detail}！？…あれ、いいよね。…じゃなくて、たまたま観ただけだし", hint:"（…ほんとは恋愛映画が一番好き。…言えないけど）"},
        {id:'ジャンル', kw:['アクション','SF','アニメ','コメディ','ミステリー','ファンタジー','ヒーロー','洋画','邦画','ジブリ','ディズニー'], delta:4,
          react:"pout|{picked}ね。…アンタっぽい",
          reactDetail:"pout|{detail}？…名前は知ってる。…面白いなら、観てあげてもいいけど"}
      ]},
    { id:'music', label:'音楽', reactName:"pout|{detail}？…今度、聴いてみる。…一応ね", match:[['音楽','曲','歌','聴く','聞いてる','バンド','アーティスト','歌手']],
      answer:{1:"pout|音楽？…普通にJ-POP。…ラブソングばっかり聴いてるとか、そういうのじゃないから",3:"pout|J-POP。…バイトの帰りに聴いてる。…ラブソングが多いのは、たまたまだし"},
      askback:"pout|アンタは？何聴いてんの？",
      rules:[
        {id:'なんでも聴く', kw:['なんでも','何でも','いろいろ','色々'], delta:2, react:"pout|なんでもって、一番困る答えなんだけど"},
        {id:'同じ', kw:['J-POP','Jポップ','ラブソング','バラード'], delta:6, react:"surprised|…え、アンタも？…ふーん。…今度、おすすめ教えてあげてもいいけど", hint:"（…一緒だ）"},
        {id:'歌ってほしい', kw:['歌って','聴きたい','聞きたい','聴かせて'], delta:2, react:"pout|は！？歌わないし！…カラオケなら、考えてあげなくもないけど"},
        {id:'ジャンル', kw:['ロック','ポップ','アニソン','ボカロ','ヒップホップ','K-POP','洋楽','邦楽','ゲーム音楽','サントラ','アイドル','バンド','クラシック','ピアノ','ジャズ'], delta:4,
          react:"pout|{picked}ね。…ちょっと意外",
          reactDetail:"pout|{detail}？…今度、聴いてみる。…一応ね"}
      ]},
    { id:'gameQ', label:'ゲーム', reactName:"pout|{detail}？…知らない。面白いの？", match:[['ゲーム','ゲーマー','ゲーセン']],
      answer:{1:"pout|ゲーム？…ゲーセンのクレーンゲームなら、ちょっと得意",3:"pout|クレーンゲームなら得意。…取ったぬいぐるみ？…べ、別に部屋に飾ってないし"},
      short:"pout|ゲームは、クレーンゲームくらい",
      askback:"pout|アンタは？どんなゲームやんの？",
      rules:[
        {id:'クレーンゲーム', kw:['クレーンゲーム','UFOキャッチャー','ゲーセン','ぬいぐるみ'], delta:6, memo:'game', react:"surprised|…アンタもクレーンゲームやるの？…じゃあ、今度勝負。…負けたら、ぬいぐるみ取ってもらうから"},
        {id:'ジャンル', kw:['RPG','アクション','パズル','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','ストラテジー','カードゲーム','モンハン','マイクラ','スプラ','ドラクエ','ホラーゲーム','ボードゲーム'], delta:4, memo:'game',
          react:"pout|{picked}ね。…アンタっぽい",
          reactDetail:"pout|{detail}？…知らない。…面白いの？"},
        {id:'やらない', kw:['やらない','しない','やってない','あんまり'], delta:0, react:"pout|ふーん。…じゃあ今度、クレーンゲームくらい付き合いなさいよ"}
      ]},
    { id:'bookQ', label:'本・漫画', reactName:"pout|{detail}？…今度、読んでみる。…一応ね", match:[['好きな本','どんな本','何の本','なんの本','本読','本を読','漫画','マンガ','まんが','小説','読書','ラノベ']],
      answer:{1:"pout|本？…漫画なら読むけど。…少女漫画とかじゃないから",3:"pout|…漫画。…少女漫画。…わ、悪い？たまにだし"},
      short:"pout|漫画なら、ちょっと読むけど",
      askback:"pout|アンタは？なんか読んでんの？",
      rules:[
        {id:'少女漫画', kw:['少女漫画','少女マンガ','恋愛漫画','恋愛小説','りぼん','なかよし','マーガレット'], delta:6, memo:'book', react:"surprised|…え、アンタも少女漫画読むの？…ふーん。…今度、貸してあげてもいいけど", hint:"（…バカにされなかった。…よかった）"},
        {id:'ジャンル', kw:['小説','漫画','マンガ','ラノベ','エッセイ','ミステリー','推理','ファンタジー','図鑑','SF','純文学','ホラー','少年漫画','ジャンプ','歴史小説','青春小説'], delta:4, memo:'book',
          react:"pout|{picked}ね。…今度、貸しなさいよ",
          reactDetail:"pout|{detail}？…知らない。…面白いなら、読んであげてもいいけど"},
        {id:'読まない', kw:['読まない','読んでない','あんまり'], delta:0, react:"pout|ふーん。…まあ、アンタっぽいけど"}
      ]},
    { id:'animeQ', label:'アニメ', reactName:"pout|{detail}？…観たことない。…今度、観てみる", match:[['アニメ']],
      answer:"pout|アニメ？…あんまり観ない。…ラブコメなら、ちょっとだけ",
      short:"pout|アニメはあんまり。…ラブコメくらい",
      askback:"pout|アンタは？どんなの観てんの？",
      rules:[
        {id:'ラブコメ', kw:['ラブコメ','恋愛','少女漫画原作'], delta:6, memo:'anime', react:"surprised|…アンタもラブコメ観るの？…ふーん。…別に、仲間とか思ってないから"},
        {id:'ジャンル', kw:['ジブリ','ディズニー','ロボット','日常系','バトル','異世界','スポーツ','ガンダム','深夜アニメ','アニメ映画'], delta:4, memo:'anime',
          react:"pout|{picked}ね。…アンタが好きなら、ちょっとだけ観てみてもいいけど",
          reactDetail:"pout|{detail}？…名前は聞いたことある"},
        {id:'観ない', kw:['観ない','見ない','観てない','見てない','あんまり'], delta:0, react:"pout|ふーん。…ウチもあんまり観ないし"}
      ]},
    { id:'matsuriQ', label:'夏祭り行く？', blocks:['matsuriTalk'], match:[['夏祭り','祭り','花火大会']],
      answer:{1:"pout|夏祭り？…行くかもしれないし、行かないかもしれない。…なんでアンタに言わなきゃいけないわけ",3:"pout|…行く、かも。…誰と行くかは、まだ決めてないけど",4:"shy|…行きたい、けど。…アンタは？誰かと行くの？"},
      askback:"pout|…アンタは行くの？",
      rules:[
        {id:'一緒に', kw:['一緒に','行こう','誘って','行かない?','行かないか'], delta:{1:4,3:6,4:8}, promise:'matsuri',
          react:{1:"pout|は！？…べ、別にいいけど。…考えとく",3:"shy|…一緒に？…うん。…約束だからね",4:"shy|…うん。…アンタと行きたかった。…今のなし"}, hint:"（…誘われた。…やった）"},
        {id:'行かない', kw:['行かない','行けない','興味ない'], delta:-2, react:"pout|…あっそ。…別に、いいけど", hint:"（…行かないんだ）"},
        {id:'行く', kw:['行く','行くよ','行きたい','行くつもり'], delta:4, react:"pout|ふーん、行くんだ。…誰と？…別に、気になってないけど"}
      ]},
    { id:'latteQ', label:'ラテアート', askDelta:{1:2,3:4}, match:[['ラテアート','ラテ']],
      answer:{1:"pout|ラテアート？…練習中。…見たいとか言わないでよ。下手だから",3:"pout|…ラテアート、見たいの？…お店来たら、描いてあげてもいいけど"},
      noAskback:true },
    /* バイト先の喫茶店のおすすめのメニュー（店長のことはバイトの質問の「どんな人」で答える） */
    { id:'menuQ', label:'喫茶店のおすすめ', match:[['メニュー','おすすめ','オススメ','人気','一番'],['店','メニュー','ここ','ひだまり','喫茶']],
      answer:{1:"pout|…おすすめ？ナポリタンと、固めのプリン。プリンは店長の手作り。…ウチも好き",3:"shy|…固めのプリン。…アンタが来たら、いちばんきれいにできたやつ出してあげる"},
      noAskback:true },
    { id:'recent', label:'最近どう？', broad:true, noAskback:false, match:[['最近どう','元気？','元気だった','調子どう','最近はどう','最近どんな感じ','元気してる']],
      answer:{1:"pout|最近？…バイトばっかり。別に普通",3:"pout|最近は…バイトと、あと…アンタとよく話してる、かも。…なんでもない"},
      askback:"pout|アンタは？最近どうなの",
      rules:[
        {id:'元気', kw:['元気','いい感じ','楽しい','まあまあ','普通','いつも通り'], delta:2, react:"pout|ふーん。…なら、いいけど"},
        {id:'疲れ', kw:['疲れ','忙し','大変','眠','だるい'], delta:2, react:"pout|…無理すんじゃないわよ。…別に、心配してるわけじゃないけど"}
      ]},
    /* ---- 奇抜な質問：もしも話・不思議な話・二択・プロフィール・遊び ---- */
    { id:'worldEnd', label:'もし世界が終わるなら', match:[['世界が終わ','地球が滅','人類滅亡','最後の日']],
      answer:{1:"pout|は？急に重いんだけど。…プリン、好きなだけ食べる",3:"shy|…最後の日なら、好きな人と一緒にいたい。…な、なに言わせんの！"}, askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'island', label:'無人島に持っていくもの', match:[['無人島']],
      answer:{1:"pout|無人島？…コーヒー豆。…ないと死ぬ",3:"pout|…アンタ。…じゃなくて！ナイフ！ナイフだから！"}, askback:"pout|アンタは何持ってくの？", rules:[], fallbackDelta:2, openAnswer:true},
    { id:'reborn', label:'生まれ変わったら', covers:['birthday','dream'], match:[['生まれ変わ']],
      answer:"pout|生まれ変わったら？…猫。…誰にも気をつかわずに、好きな人に甘えられるし", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'superpower', label:'超能力', match:[['超能力','魔法が使え','能力が使え','特殊能力']],
      answer:"pout|心が読める能力。…やっぱなし。アンタの心とか、読みたくないし", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'money', label:'大金があったら', match:[['万円','宝くじ','お金があったら','大金','億円']],
      answer:{1:"pout|…貯金。夢があんのよ、ウチにも",3:"shy|…自分の喫茶店、開く資金にする。…笑わないでよ"}, askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'timeMachine', label:'タイムマシン', match:[['タイムマシン','過去に戻','未来に行','タイムスリップ','頃に戻れ','時に戻れ','ときに戻れ','昔に戻れ']],
      answer:"pout|過去。…去年の、ある日に戻りたい。…内緒", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zombie', label:'ゾンビ', match:[['ゾンビ']],
      answer:{1:"troubled|ゾ、ゾンビ！？…無理無理、そういうのほんと無理",3:"troubled|無理！…アンタ、ウチのこと守りなさいよ。…命令だから"}, noAskback:true},
    { id:'alien', label:'宇宙人・UFO', match:[['宇宙人','UFO','ユーフォー','未確認']],
      answer:"pout|宇宙人？…いたら面白いけど。…暗いところに出てきたら、気絶する", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'pastLife', label:'前世', match:[['前世']],
      answer:"pout|前世？…知らない。…猫とか？日なたで寝てる感じの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'ghost', label:'幽霊', match:[['幽霊','お化け','おばけ','心霊']],
      answer:"troubled|や、やめてよ！…ウチ、そういう話ほんとに無理なの。…この話、終わり！", noAskback:true},
    { id:'robot', label:'ロボット？', match:[['ロボット','アンドロイド','人造人間']],
      answer:"pout|は？ロボットじゃないし。…バカじゃないの", noAskback:true},
    { id:'lifeMeaning', label:'人生の意味', match:[['人生の意味','生きる意味','人生とは','幸せって何']],
      answer:"pout|急に哲学？…好きなものを、好きって言えること、とか。…ウチは、言えないけど", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'kinoko', label:'きのこ派？たけのこ派？', match:[['きのこ','たけのこ']],
      answer:"pout|たけのこ。…きのこ派とか、ありえない", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'たけのこ派', kw:['たけのこ'], delta:4, react:"happy|…たけのこ派？…ふーん。わかってんじゃん"},
        {id:'どっちも', kw:['どっちも','両方','どちらも'], delta:2, react:"pout|どっちもとか、ずるい答え"},
        {id:'きのこ派', kw:['きのこ'], delta:2, react:"pout|は？きのこ？…今日から敵ね"}]},
    { id:'dogcat', label:'犬派？猫派？', match:[['犬派','猫派','犬と猫','犬か猫','猫か犬']],
      answer:"pout|猫派。…別に、ツンとしてるとこが自分に似てるとかじゃないし", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'猫派', kw:['猫','ねこ','ネコ'], delta:4, react:"pout|…猫派なんだ。…ふーん。…なんかうれしい、とかじゃないから"},
        {id:'犬派', kw:['犬','いぬ','イヌ'], delta:2, react:"pout|犬派ね。…アンタ、犬っぽいもんね。すぐしっぽ振りそう"}]},
    { id:'medamayaki', label:'目玉焼きに何かける', match:[['目玉焼き']],
      answer:"pout|目玉焼き？…ソース。…文句ある？", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'curryDrink', label:'カレーは飲み物？', match:[['カレーは飲み物','カレーって飲み物']],
      answer:"pout|は？飲み物じゃないし。…ちゃんと噛みなさいよ", noAskback:true},
    { id:'number', label:'好きな数字', match:[['好きな数字','ラッキーナンバー','好きな数']],
      answer:"pout|好きな数字？…13。誕生日が8月13日だから。…別に、覚えなくていいけど", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'color', label:'好きな色', match:[['好きな色','何色が好き']],
      answer:"pout|…ピンク。…似合わないとか言ったら怒るから", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'age', label:'年齢', match:[['何歳','歳いくつ','年齢','何才']],
      answer:"pout|同い年でしょ。…知ってるくせに", noAskback:true},
    { id:'height', label:'身長', match:[['身長','背の高さ','何センチ']],
      answer:"pout|身長？157。…普通でしょ。なんで聞くわけ？", noAskback:true},
    { id:'blood', label:'血液型', match:[['血液型']],
      answer:"pout|B型。…マイペースとか言ったら怒る", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zodiac', label:'星座', match:[['星座']],
      answer:"pout|しし座。8月13日生まれだから", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'myName', label:'名前覚えてる？', match:[['俺の名前','僕の名前','私の名前','名前覚えて','名前知って']],
      answer:{1:"pout|…{name}でしょ。知ってるし",3:"shy|…{name}。…忘れるわけないじゃん"}, noAskback:true},
    { id:'moteru', label:'モテる？', match:[['モテる','モテそう','告白された','モテモテ']],
      answer:{1:"pout|は？モテないし。…告白とか、たまに断ってるだけ",3:"tease|…なに、気になるの？…ふーん"}, noAskback:true},
    { id:'boyfriend', label:'彼氏・好きな人', covers:['type'], match:[['彼氏','好きな人いる','好きな人とか','付き合ってる人','好きな人は']],
      answer:{1:"pout|は？いないし。…なんでアンタに言わなきゃいけないわけ",3:"pout|いないってば。…好きな人は…い、いないし！",4:"shy|…いない。…けど、好きな人はいる。…誰かは、絶対言わない"}, noAskback:true},
    { id:'janken', label:'じゃんけん', match:[['じゃんけん']],
      answer:"pout|は？…いいけど。じゃーんけーん…ぽん。ウチはグー。…アンタは？", noAskback:true},
    { id:'shiritori', label:'しりとり', match:[['しりとり']],
      answer:"pout|しりとり？…子どもか。…じゃあ、りんご。…って、休み時間終わるじゃん", noAskback:true},
    { id:'riddle', label:'なぞなぞ', match:[['なぞなぞ','クイズ出して','問題出して']],
      answer:"tease|じゃあ…パンはパンでも、食べられないパンは？…わかんないとか言ったら笑うから", noAskback:true},
    { id:'sing', label:'歌って', covers:['music'], match:[['歌って','歌ってよ','歌える','歌聞かせて']],
      answer:"pout|は！？歌わないし！…カラオケなら、考えてあげなくもないけど", noAskback:true},
    { id:'secret', label:'秘密', match:[['秘密','ひみつ','内緒の話']],
      answer:{1:"pout|秘密？…言うわけないでしょ",3:"shy|…実は、ぬいぐるみが部屋にいっぱいある。…誰にも言わないでよ",4:"shy|…去年のこと。…アンタは、覚えてないと思うけど。…なんでもない"}, noAskback:true},
    { id:'aboutMe', label:'俺のことどう思う？', match:[['俺のことどう','僕のことどう','私のことどう','俺ってどう','僕ってどう','俺のこと好き','僕のこと好き']],
      answer:{1:"pout|は？…別に。なんとも思ってないし",3:"pout|…うるさいやつ。…でも、嫌いじゃない",4:"shy|…それ、今聞く？…バカ。…内緒"}, noAskback:true},
    { id:'math', label:'計算', match:[['1+1','2+2','いちたすいち','九九']],
      answer:"pout|2でしょ。バカにしてんの？", noAskback:true},
    { id:'kiss', label:'キスしたことある？', askDelta:{1:-2,4:0}, match:[['キス','ちゅー','チュー']],
      answer:{1:"pout|は！？な、なに聞いてんの！？…変態！",4:"shy|…な、ないし。…なんでそんなこと聞くのよ、バカ"}, noAskback:true},
    { id:'contact', label:'連絡先', match:[['LINE','ライン教えて','連絡先','電話番号','インスタ']],
      answer:{1:"pout|LINE？…クラスのグループにいるでしょ。そこから勝手に追加すれば？",3:"pout|…いいけど。変なスタンプ送ってきたら、ブロックするから"}, noAskback:true},
    { id:'ifDating', label:'付き合ったら何したい？', match:[['付き合ったら']],
      answer:{1:"pout|は！？そ、そんなの考えたことないし！",3:"shy|…一緒に帰ったり、夏祭り行ったり…って、なに言わせんの！"}, noAskback:true},
    { id:'family', label:'兄弟・家族', match:[['兄弟','姉妹','きょうだい','家族','一人っ子','ひとりっ子','お姉さん','お兄さん','妹','弟','兄貴']],
      answer:{1:"pout|兄貴が一人。大学生。…うるさいだけ",3:"pout|兄貴が一人。…ウチのこと、いまだに子ども扱いすんの。…まあ、悪い兄貴じゃないけど"},
      askback:"pout|アンタは？兄弟いんの？",
      rules:[
        {id:'兄がいる', kw:['兄貴','お兄','兄が','兄も','兄いる'], delta:6, memo:'family', react:"surprised|アンタも兄貴いるの？…じゃあ、わかるでしょ。うざいよね"},
        {id:'一人っ子', kw:['一人っ子','ひとりっ子','いないよ','いない'], delta:4, memo:'family', react:"pout|一人っ子なんだ。…ふーん、ぽい"},
        {id:'兄弟がいる', kw:['姉','弟','妹','いるよ','いる'], delta:4, memo:'family', react:"pout|へえ。…アンタも大変なんだ。…ちょっと親近感"}
      ]},
    { id:'birthday', label:'誕生日', match:[['誕生日','生まれ','何月']],
      answer:"pout|8月13日。…別に、覚えなくていいけど",
      askback:"pout|…アンタの誕生日は？…一応、聞いといてあげる",
      rules:[
        {id:'秘密', kw:['秘密','内緒'], delta:0, react:"pout|ずるい。ウチは言ったのに"},
        {id:'8月', kw:['8月','八月'], delta:6, memo:'birthday', react:"surprised|…8月？近いじゃん。…別に、一緒に祝ってほしいとかじゃないけど"},
        {id:'月を答える', memo:'birthday', kw:['1月','2月','3月','4月','5月','6月','7月','9月','10月','11月','12月','一月','二月','三月','四月','五月','六月','七月','九月','十月','十一月','十二月'], delta:4, react:"pout|{picked}ね。…一応、覚えといてあげる"},
        {id:'覚えた', kw:['覚えた','覚えて','覚えと','お祝い','プレゼント','祝う'], delta:6, react:"pout|…覚えなくていいって言ったじゃん。…でも、ありがと", hint:"（…覚えててくれるんだ）"}
      ]},
    { id:'dream', label:'将来の夢', match:[['将来','夢','なりたい','進路']],
      answer:{1:"pout|は？なんでアンタに言わなきゃいけないわけ",3:"shy|…自分の喫茶店、持ちたい。…笑ったら、ほんとに怒るから"},
      askback:"pout|…アンタは？将来の夢とか",
      rules:[
        {id:'常連になる', kw:['常連','通う','行くよ','行きたい','飲みに行'], delta:6, react:"shy|…ほんとに？…じゃあ、アンタの席、作っといてあげる"},
        {id:'応援', kw:['応援','向いてる','なれる','似合う','ぴったり','素敵','いいね'], delta:6, react:"shy|…そ、そう。…アンタに言われると、ちょっとだけ自信出る"},
        {id:'夢を語る', kw:['なりたい','目指','やりたい','仕事','働き','大学','専門'], delta:4, react:"pout|へえ。…アンタならできるんじゃない。…たぶん"},
        {id:'まだ決まってない', kw:['決まってない','わからない','分からない','まだ','ないかな'], delta:0, react:"pout|まだないの？…まあ、ゆっくり考えれば"}
      ]},
    { id:'weekend', label:'休みの日', reactName:"pout|{detail}？…ふーん。今度、ちょっと聞かせなさいよ", broad:true, match:[['休み','休日','週末','土日','日曜','土曜','放課後']],
      answer:"pout|休み？バイト。…あと、たまにゲーセン",
      short:"pout|休みはだいたいバイト",
      askback:"pout|アンタは休みの日、何してんの？",
      rules:[
        {id:'同じ過ごし方', kw:['バイト','ゲーセン','カフェ','喫茶'], delta:6, memo:'hobby', react:"surprised|…え、一緒じゃん。…べ、別にうれしくないし",
          reactDetail:"surprised|…え、一緒じゃん。{detail}、今度ウチも行ってみる"},
        {id:'友達と', kw:['友達','遊んで','遊び','出かけ','買い物'], delta:4, react:"pout|へえ、友達と遊んでるんだ。…ちょっとうらやましい、とか言ってないから"},
        {id:'ゴロゴロ', kw:['寝て','ゴロゴロ','ごろごろ','だらだら','ダラダラ'], delta:2, react:"pout|だらしない。…休みの日のアンタ、絶対パジャマのままでしょ"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby', react:"pout|{picked}？…ふーん。今度、ちょっとだけ聞かせなさいよ"}
      ]}
  ];

  /* ---------- 美也子の性格ルール（どの会話にも共通でかかる補正） ----------
     ツンとした返事をしていても、褒められる・話に付き合ってもらう・気にかけてもらうのはうれしい。心の声に本音が出る */
  const PERSONALITY = [
    {id:'褒められる', kw:['すごい','えらい','偉い','さすが','上手','かわいい','可愛い','綺麗','きれい','美人','似合う','素敵','頑張ってる','がんばってる'], except:{'さすが':['に']},
      delta:{1:2,3:3}, hint:{1:"（…褒められた。…ちょっとうれしい）",4:"（…アンタに褒められるのが、一番うれしい）"}},
    {id:'話に付き合う', kw:['それで','もっと聞かせて','聞かせて','聞くよ','付き合うよ','続き','どうなった','くわしく','詳しく'],
      delta:2, hint:"（…ちゃんと聞いてくれてる）"},
    {id:'気遣い', kw:['無理しないで','無理しない','無理せず','むりしないで','休んで','体調','疲れてない','大丈夫?','心配','お疲れ','おつかれ','大変そう','しんどそう','疲れてそう'],
      delta:2, hint:{1:"（…心配、してくれてるんだ）",4:"（…アンタのそういうとこ、好き）"}},
    {id:'拒否', kw:['お断り','断る','遠慮しとく','遠慮する','やめとく','行かない','行きたくない','付き合わない'], except:{'行かない':['?','か','の']},
      delta:-4, hint:"（…断られた。…べつに、へこんでないし）"},
    {id:'ツンデレ扱い', kw:['ツンデレ','素直じゃない','意地っ張り'],
      delta:-3, hint:"（…うるさい。自分でもわかってるし）"},
    {id:'他の女子の話', kw:['瑞希','花芽','麗華','橘さん','他の女子','ほかの女子'],
      delta:{1:0,3:-2}, hint:{1:"（…なんで今、他の子の話なわけ）",3:"（…ウチと話してるのに）"}},
    {id:'卑屈', kw:['俺なんか','僕なんか','私なんか','俺なんて','僕なんて','どうせ俺','どうせ僕','釣り合わ'],
      delta:-2, hint:"（…そういうこと言うな、バカ）"}
  ];
  /* 名前の呼び捨て：知り合いのうちは驚く（少しマイナス）、友達からはうれしい */
  /* 名前で呼ばれたとき：2026-10-22 から主人公とははじめから名前で呼び合うので、仲良くないうちでも嫌がらない */
  const FAMILIAR = {id:'名前呼び', delta:{1:0,3:1}, hint:{1:'',3:"（…美也子、って。…悪くない、かも）"}};
  const MANNER_HINT = {
    word:{1:"（…単語だけ？もうちょっと話しなさいよ）",3:"（…それだけ？…もっと話したいのに）"},
    /* 同じ心の声が会うたびに出ないように、何通りかから選ぶ */
    expand:{1:["（…ちゃんと話してくれてる。…うれしい）","（…アンタの話、ちょっと面白いじゃん）","（…こういうの、悪くないかも）"],3:["（…アンタと話すの、けっこう好きかも。…言わないけど）","（…もっと聞かせなさいよ）","（…なんか、楽しい）"]}
  };
  /* 話をそらされたとき（そらされた質問に答えたあとに言う） */
  const OFF_CONSULT = {1:"pout|…あっそ。…ウチの話、もういいんだ",3:"sad|…別にいいけど。…ちょっとくらい、聞いてくれてもいいじゃん"};
  const OFF_ASKBACK = {1:"pout|…ちょっと、ウチの質問は？無視？",3:"pout|…ウチの質問スルーしたでしょ。…まあ、いいけど"};
  /* 単語の羅列や、同じ言葉の連打への反応 */
  const PARROT_REACT = {1:"pout|…それ、ウチが今言ったことじゃん",3:"pout|…ちょっと、ウチのセリフそのまま返さないでよ。ちゃんと聞いてた？"};
  /* 同じ（似た）文を繰り返したとき：1回目と、2回以上続いたとき */
  const REPEAT_REACT = {1:["pout|…それ、さっきも言ったよね？","pout|…また同じこと言ってる"],3:["pout|…それ、さっきも聞いたんだけど。ウチの話、聞いてる？","tease|…またそれ？壊れたの？"]};
  const REPEAT_REACT2 = {1:["cold|…ねえ。さっきから同じことしか言わないじゃん","cold|…ふざけてんの？"],3:["cold|…アンタ、ウチと話す気あんの？","sad|…同じことばっかり。…ちょっと、さみしいんだけど"]};
  /* 話題と関係ない質問をされたときの反応（話をそらした判定にも当たらないもの） */
  const CONFUSED_REACT = {1:"pout|は？…意味わかんないんだけど",3:"pout|…どういうこと？アンタって、たまに変なこと言うよね"};
  const LIST_REACT = {1:"pout|…は？単語並べられても、意味わかんないんだけど",3:"tease|…なにそれ、呪文？ちゃんと文章でしゃべりなさいよ"};
  /* 話題のルールには当たらないけれど、話に関係ある質問をしてくれたときの反応 */
  const ASKED_REACT = {1:"pout|…まあね。…聞いてくれて、ありがと。…別に、うれしくないけど",3:"pout|…うん、まあ。…もしかして、心配してくれてんの？…ふーん"};
  const COLD_HINT = {
    1:["pout|…ちょっと。さっきから一言しか返ってこないんだけど。…ウチと話すの、めんどくさいわけ？","pout|…アンタ、今忙しいの？返事、短すぎ"],
    2:["pout|…ねえ、さっきから返事短くない？…感じ悪いんだけど","sad|…今日は、あんまり話したくない気分？…別に、いいけど"],
    3:["pout|…ちょっと！単語しか返ってこないんだけど。…もっとちゃんと話しなさいよ","sad|…ねえ、一言ばっかり。…ウチ、なんかした？"]
  };
  const SPEECH_ACTS = [
    {id:'thanks', label:'お礼', delta:2, kw:['ありがと','助かる','感謝'],
      react:{1:"pout|…別に。お礼言われるようなことしてないし",3:"pout|…ふん。…どういたしまして"}, hint:"（…ありがとう、って。…うれしい）"},
    {id:'offer', label:'手伝いを申し出る', delta:2, kw:['手伝','力になる','手を貸','任せて','代わりにやる','やっとく','やっておく'],
      react:{1:"surprised|…え、手伝ってくれんの？…べ、別に頼んでないけど。…ありがと",3:"shy|…アンタって、そういうとこずるいよね。…ありがと"}, hint:{1:"（…優しい。…知ってたけど）"}},
    {id:'care', label:'気遣い', delta:2, kw:['無理しない','無理せず','休んで','休みなよ','体に気をつけ','体調','大丈夫？','心配','お疲れ','ゆっくりして','早く寝','寝なよ','風邪ひかない','気をつけて'],
      react:{consult:{1:"pout|…別に、平気だし。…でも、ありがと",3:"shy|…ありがと。…アンタにそう言われると、ちょっと楽になる"},
        chat:{1:"pout|…心配しすぎ。…でも、ありがと",3:"shy|…ふん。…アンタに心配されるの、悪くない"}}},
    {id:'encourage', label:'励まし', delta:2, kw:['頑張','応援','大丈夫だよ','大丈夫だって','きっとできる','できるよ','いけるよ','負けないで','味方だ','なんとかなる'],
      react:{consult:{1:"pout|…言われなくても頑張るし。…でも、ありがと",3:"shy|…うん。アンタに言われると、なんか頑張れる。…なんでもない"},
        chat:{1:"pout|…言われなくても頑張るし",3:"pout|…ふん。応援されたから、頑張ってあげる"}}},
    {id:'suggest', label:'提案', delta:2, kw:['してみたら','やってみたら','してみれば','したらいい','すればいい','したほうがいい','した方がいい','がいいと思','どうかな'],
      react:{consult:{1:"pout|…ふーん。…まあ、悪くないかも。やってみる",3:"pout|…その手があったか。…アンタにしては、やるじゃん"},
        chat:{1:"pout|ふーん。…悪くないんじゃない",3:"pout|へえ、それいいかも。…今度やってみる"}}},
    {id:'invite', label:'誘う', delta:2, kw:['一緒に','行こう','行かない','やろう','しようよ','付き合うよ'],
      react:{consult:{1:"surprised|…一緒にやってくれんの？…ほんとに？",3:"shy|…一緒に？…アンタがいいなら、いいけど"},
        chat:{1:"pout|は？一緒に？…べ、別にいいけど。…考えとく",3:"shy|…一緒に？…うん。…約束だからね"}}, hint:{1:"（…一緒に、って言われた）"}},
    {id:'selfTalk', label:'自分の話', delta:2, kw:['俺も','僕も','私も','自分も','俺の場合','僕の場合','実は俺','実は僕','俺なんか','僕なんか','俺だったら','僕だったら'],
      react:{1:"pout|…アンタも？…ふーん。ちょっと意外",3:"pout|アンタもなんだ。…ふーん。…なんか、うれしい、かも"}},
    {id:'empathy', label:'共感', delta:2, kw:['わかる','確かに','たしかに','だよね','そうだよね','大変だね','大変だった','大変そう','つらいね','つらかった','それな','あるある'],
      react:{consult:{1:"pout|…でしょ。わかってんじゃん",3:"shy|…うん。…わかってもらえると、ちょっとほっとする"},
        chat:{1:"pout|でしょ？わかってんじゃん",3:"pout|でしょでしょ？…アンタとは、まあ、気が合うかもね"}}},
    {id:'praise', label:'褒め', kw:['すごい','えらい','偉い','さすが','かっこいい','素敵','尊敬','天才','かわいい','可愛い','綺麗','きれい','最高'],
      react:{consult:{1:"pout|…別に、すごくないし。…でも、ありがと",3:"shy|…そんなことないってば。…ありがと"},
        chat:{1:"pout|は？…な、何よ急に。…バカじゃないの",3:"shy|…き、急に褒めないでよ。…ありがと"}}},
    {id:'curious', label:'続きを聞く', delta:2, kw:['それで','どうなった','どうだった','もっと聞かせて','もっと教えて','詳しく','くわしく','聞かせて'],
      react:{1:"pout|…聞きたいの？しょうがないな。それでね…",3:"pout|…気になる？…ふーん。じゃあ、教えてあげる"}},
    /* 悪い発言 */
    {id:'rude', label:'乱暴な言い方', neg:true, kw:['うるさ','うざ','黙れ','知るか','勝手にすれば','消えろ','友達いなさそう','友達少なそう','友達いなそう','性格悪','性格わる','モテなさそう','嫌われてそう','感じ悪い','根暗','変なやつ','変な奴','ムカつく','むかつく'],
      react:{1:"pout|…は？なにそれ。感じ悪っ",3:"sad|…そういう言い方、されると…ちょっと、傷つくんだけど"}},
    {id:'dismiss', label:'突き放す', neg:true, kw:['向いてない','やめたほう','諦めたほう','無駄','意味ない','よくない','無理だよ','無理でしょ'],
      react:{1:"sad|…あっそ。…そうかもね",3:"sad|…そんなに、はっきり言わなくてもいいじゃん"}},
    {id:'complain', label:'つまらなそう', neg:true, kw:['つまらな','つまんな','めんどくさ','面倒','だる','飽きた','くだらな','眠くなる'],
      react:{1:"pout|…あっそ。つまんなくて悪かったわね",3:"sad|…つまんないって。…ちょっと、へこむんだけど"}},
    {id:'indifferent', label:'無関心', neg:true, kw:['別に','べつに','どうでもいい','興味ない','ふーん','知らない','どっちでもいい','関係ない','はいはい'],
      react:{consult:{1:"sad|…あっそ。…ごめん、変な話して",3:"sad|…そっか。…ちょっと、さみしいんだけど"},
        chat:{1:"pout|…あっそ。興味ないんだ",3:"pout|…ふーんって。ちょっと冷たくない？"}}, hint:{1:"（…興味ないって。…ちょっとへこむ）"}}
  ];
  /* 美也子の話題への返事で、専用の反応がないときの汎用反応 */
  const TOPIC_REACT = {
    great:{1:"pout|…ふん。アンタと話すの、まあ、悪くないかも",3:"shy|…アンタのそういうとこ、いいと思う。…な、なんでもない"},
    good:{1:"pout|…まあね",3:"pout|…でしょ"},
    normal:{1:"pout|…ふーん",3:"pout|…あっそ"},
    bad:{1:"pout|…何それ。感じ悪っ",3:"sad|…ちょっと冷たくない？"}
  };
  const INVITE_CTX_REACT = {1:"pout|は？{word}？…べ、別にいいけど。…ウチ、あんまり詳しくないからね",3:"shy|…{word}？…うん。アンタとなら、いい"};
  const INVITE_NOCTX_REACT = {1:"pout|…一緒にって、何を？ちゃんと言いなさいよ",3:"tease|一緒に？…いいけど、何を？はっきり言いなさいよ"};
  const SORE_CTX_REACT = {1:"pout|それって…さっきの{word}の話？…何が言いたいの？",3:"tease|さっきの{word}の話？…何が聞きたいわけ？"};
  const VAGUE_NOCTX = {1:["pout|は？ウチ？…何のこと？","pout|…何の話？もう一回言って"],3:["tease|ウチ？…何が？ちゃんと言いなさいよ","pout|…何の話？主語がないんだけど"]};

  /* ---------- キャラごとの特別なルール ---------- */
  const QUIRKS = {
    /* 3択の合格の台本の終わりで、もう別れている段階（会話エンジンはフリー会話を聞かず、別れ際のセリフも言わない。2026-10-26） */
    bondLeaves:[3, 4, 5],
    /* 会話で好感度が上がる量の倍率（ゲーム本編の仕様のときだけ）：素直に喜ばないので、上がりにくい。ゲーム全体を自動で遊ばせた試算（話題の深掘りが入ったあと、2026-10-11）で決めた */
    gainRate:0.35,
    /* 美也子だけのNGワード：強い言葉と、性格を否定する言葉。
       「うるさい」は美也子に向けたとき（文の始めの「うるさいな」、「お前うるさい」）だけ。「セミがうるさいよね」「兄貴がうるさい」は当てない */
    ngExtra:['黙れ','だまれ','うるせ','うっせ',
      {kw:'うるさい', only:/^(もう|ちょっと|まじ|まじで|ほんと|ほんとに)?[、,]?(うるさい|うるさっ)|(お前|おまえ|君|きみ|あんた|美也子|四宮|みやこ|しのみや)(さん|ちゃん)?(は|って|が|、|,)?(ほんと|まじ|ちょっと|まじで)?うるさ/},
      'もっと素直になったら','素直になったら','素直になれよ','素直になりなよ','素直になれば',
      '性格悪い','性格わるい','性格きつい','きつい女','めんどくさい女','面倒くさい女',
      {kw:'かわいくない', unless:/かわいくない(\?|よね|かな|わけ|わけない|こと(は)?ない)/},
      {kw:'可愛くない', unless:/可愛くない(\?|よね|かな|わけ|わけない|こと(は)?ない)/}],
    /* 本音がこぼれる：Lv4からは「今のなし！」と戻り、Lv5では二人きりなので素直なまま */
    dereSlip:{minLv:4, minDelta:6, chance:0.6, lines:{
      4:[["shy|…アンタのそういうとこ、好き","pout|…っ！？い、今のなし！聞かなかったことにして！"],
         ["shy|…ありがと。…ほんとは、すごくうれしい","pout|…って、何言わせんの！忘れて！今すぐ！"],
         ["shy|…ねえ。アンタと話してると、なんか落ち着く","pout|…べ、別に深い意味はないから！"],
         ["shy|…もうちょっとだけ、こうして話してたいな","pout|…な、なんでもない！今のは独り言！"]],
      5:[["shy|…ねえ。ウチ、アンタと話してる時間、けっこう好き","shy|…二人きりだから言ってるんだからね。…みんなの前では、言わないから"],
         ["shy|…アンタじゃなきゃ、ヤだ。…こういうの","shy|…今の、ちゃんと聞いてた？…一回しか言わないから"],
         ["shy|…ありがと。…ずっと前から、そういうとこ好きだった","shy|…なんでもない。…ううん、なんでもなくない"]]
    }},
    /* 会話の場面（4回分） */
    scenes:['1日目・昼休みの教室','1日目・放課後の昇降口','2日目・昼休みの中庭','2日目・放課後の駅前（バイトに行く前）']
  };
  /* ---------- 1つの話題を深く掘る（答えについて、もう一度聞く）---------- {thing} は答えに出てきた言葉 */
  const DEEP = {
    /* 答えに名前などがないときの、話題ごとの深掘り（ask）と、その答えへの受け止め（react）。ここにない話題では、名前のない答えは掘らない */
    topic:{
      heat:{ask:{1:"pout|…アンタ、夏はどうやって乗り切ってんの？",3:"pout|…暑いとき、アンタっていつも何してんの？…参考までに"},
        react:{1:"pout|…ふーん。…ちょっとだけ、まねしてみる",3:"pout|…なるほど。…今度ウチもやってみる。…別に、アンタのまねじゃないし"}},
      exam:{ask:{1:"pout|…で、テスト前ってどうやって勉強してんの？",3:"pout|…アンタ、テスト前ってちゃんと勉強してんの？"},
        react:{1:"pout|…ふーん。…まあ、人それぞれでしょ",3:"pout|…そ。…次は、ウチも少しは真面目にやる。…たぶん"}},
      weekendPlan:{ask:{1:"pout|…休みの日って、アンタいつも何してんの？",3:"pout|…アンタの休みの日って、どんな感じなわけ？"},
        react:{1:"pout|…ふーん。…まあ、悪くないんじゃない",3:"shy|…そっか。…今度、ウチも混ぜなさいよ。…暇だったらね"}},
      lunch:{ask:{1:"pout|…お昼って、いつもそんな感じなの？",3:"pout|…アンタ、お昼はいつもどうしてんの？"},
        react:{1:"pout|…ふーん。…ちゃんと食べなさいよ",3:"pout|…そ。…今度、ウチのおにぎり、ひとつ分けてあげてもいいけど"}},
      summerPlan:{ask:{1:"pout|…夏休みって、いつも何してんの？",3:"pout|…アンタの夏休みって、毎年どんな感じ？"},
        react:{1:"pout|…ふーん。…まあ、楽しめば？",3:"shy|…そっか。…今年は、ウチもちょっとくらい付き合ってあげる"}},
      today:{ask:{1:"pout|…で、アンタは？今日なんかあった？",3:"pout|…アンタの今日も、ちょっとだけ聞いてあげる"},
        react:{1:"pout|…ふーん。…まあ、聞いといてあげる",3:"shy|…そ。…アンタの話、別に嫌いじゃないし"}}
    },
    ask:{
      why:{1:["pout|ふーん、{thing}ね。…なんで？別に興味あるわけじゃないけど","pout|{thing}？…なんでそれなわけ"],3:["tease|{thing}？…なんでそれなの。ちゃんと理由言いなさいよ","smile|{thing}かあ。…理由、聞いてあげてもいいけど？"]},
      since:{1:["pout|…それ、いつから？","pout|{thing}って、昔から？"],3:["smile|{thing}って、いつからなの？…ちょっと気になっただけ","tease|{thing}、いつからなの？…ちっちゃいころのアンタ、想像つかないんだけど"]},
      how:{1:["pout|{thing}の何がいいわけ？","pout|…{thing}って、どこがいいの？ウチ、よく知らないし"],3:["smile|ねえ、{thing}のどこがいいの？…ウチにも分かるように言って","tease|{thing}の良さ、三十秒で説明して。…はい、どうぞ"]},
    },
    react:{
      reason:{1:["pout|…ふーん。そういうことね。…まあ、悪くないんじゃない","pout|…へえ。ちゃんと理由あるんだ"],3:["shy|…そっか。…なんか、アンタらしい理由"]},
      feel:{1:["pout|楽しそうに言うじゃん。…別にいいけど","pout|…ふーん。楽しそうじゃん"],3:["smile|…アンタ、そういう顔もするんだ。…ふふ"]},
      detail:{1:["pout|へー。…覚えといてあげる","pout|…ふーん。覚えとく"],3:["smile|そうなんだ。…ちょっと意外"]},
      ack:{1:["pout|ふーん。…わかった"],3:["pout|…そ。ありがと、話してくれて"]},
      /* 理由・気持ち・くわしい話がたっぷり入った答え */
      moved:{1:["surprised|…へえ。…アンタ、そういうこと考えてたんだ。…ちょっと見直した"],3:["shy|…そういうの、ちゃんと話してくれるの、…うれしい。…なんでもない"]}
    }
  };
  /* ---------- 出会いの会話（会ったときに流れる台本の掛け合い） ----------
     place：場所（'*' はどこでも）、band：1＝他人・知り合い／2＝友達／3＝気になる人・特別な人、next：会話フェーズで最初に振る話題
     行の書き方：「p|」は主人公、「n|」は地の文、それ以外は美也子（"表情|セリフ"）。主人公は美也子を「美也子」と呼ぶ */
  const MEETINGS = [
    /* 教室（主人公の後ろの席） */
    {id:'class_1a', place:'教室', band:1, lines:[
      "n|教室に戻ると、後ろの席から声をかけられた", "pout|…ちょっと、アンタ", "p|ん？美也子か。どした？",
      "pout|…別に。消しゴム落ちてたから。アンタのでしょ", "p|あ、本当だ。ありがとな", "pout|…ふん。ちゃんと持ってなさいよ"]},
    {id:'class_1b', place:'教室', band:1, lines:[
      "pout|…何見てんの", "p|いや、何読んでるのかなと思って", "pout|…ただの雑誌。…アンタには関係ないし",
      "p|そっか", "pout|…ヒマなの？…ヒマなら、ちょっと話し相手くらいしてあげてもいいけど"]},
    {id:'class_2a', place:'教室', band:2, lines:[
      "pout|…遅い", "p|え、待ってたのか？", "pout|は！？待ってないし！…たまたま、席にいただけだし",
      "p|そっか", "tease|…で、ヒマなの？ヒマなら、ちょっと付き合いなさいよ"]},
    {id:'class_2b', place:'教室', band:2, lines:[
      "tease|アンタ、授業中ずっと寝てたでしょ。後ろから丸見えなんだけど", "p|…見てたのか",
      "pout|み、見てないし！目に入っただけ！", "p|同じことだろ", "pout|ぜんっぜん違うから！"]},
    {id:'class_3a', place:'教室', band:3, lines:[
      "shy|…あ。アンタ", "p|どうした、美也子", "pout|…ウチは、その…アンタが戻ってくるの、待って…ないし",
      "p|今、待ってって言いかけたよな", "shy|…うるさい。…話しかけてくれるの、待ってたなんて、言ってないから"]},
    {id:'class_3b', place:'教室', band:3, lines:[
      "pout|…ねえ。今日、まだ一回もウチに話しかけてこなかったじゃん", "p|そうだったか？",
      "pout|そうだよ。…別に、さみしかったとかじゃないけど", "p|悪かったって", "shy|…今から話しかけてくれたら、許してあげる"]},
    /* 中庭 */
    {id:'garden_1a', place:'中庭', band:1, next:'heat', lines:[
      "pout|…何。ウチがここにいたら悪い？", "p|いや、何も言ってないだろ", "pout|…ふん。ここ、日陰で涼しいから来てるだけ",
      "p|確かに涼しいな", "pout|…座りたいなら、端っこならいいけど"]},
    {id:'garden_1b', place:'中庭', band:1, lines:[
      "n|ベンチで、美也子がパックのジュースを飲んでいた", "pout|…何。あげないから", "p|いらないって",
      "pout|…ふーん。いちご牛乳、嫌いなんだ", "p|そういう意味じゃない", "tease|…一口だけなら、あげてもいいけど。…冗談だし"]},
    {id:'garden_2a', place:'中庭', band:2, lines:[
      "tease|あ、アンタじゃん。ストーカー？", "p|中庭は誰でも来るだろ",
      "pout|…まあね。…ここ、座れば？…別に、隣に来てほしいとかじゃないけど", "p|じゃあ座るよ", "pout|…ふん"]},
    {id:'garden_2b', place:'中庭', band:2, lines:[
      "pout|…ちょっと、アンタ。これ", "p|なんだ、これ？",
      "pout|…バイト先の新作クッキーの、試作。余ったから。…感想、言いなさいよ", "p|うまいな、これ", "shy|…っ。そ、そう。…ならいいけど"]},
    {id:'garden_3a', place:'中庭', band:3, lines:[
      "shy|…あ、アンタ", "p|よ、美也子", "pout|…ここ、ウチの隣。空けといたから", "p|俺のために？", "shy|…ち、ちがうし。…ちがわない、けど"]},
    {id:'garden_3b', place:'中庭', band:3, lines:[
      "pout|…遅い。ずっと待ってたんだけど", "p|待ち合わせしてたっけ？",
      "pout|してないけど。…アンタ、いつもこの時間に来るでしょ", "p|よく知ってるな", "shy|…知ってるよ。アンタのことなら"]},
    /* 喫茶店（バイト中） */
    {id:'cafe_1a', place:'喫茶店', band:1, next:'latte', lines:[
      "n|喫茶店のドアを開けると、エプロン姿の美也子がいた", "surprised|…は！？アンタ、なんで来てんの！？", "p|いや、普通に客として",
      "pout|…クラスのやつには来るなって言ってるのに。…注文、早くしなさいよ", "p|じゃあ、アイスコーヒーで", "pout|…かしこまりました。…お客様"]},
    {id:'cafe_1b', place:'喫茶店', band:1, lines:[
      "pout|…いらっしゃいませ。…って、アンタか", "p|がっかりした顔するなよ",
      "pout|してないし。…一番奥の席、空いてるから。そこ座って", "p|奥？", "pout|…店長に見られたくないの。いいから座って"]},
    {id:'cafe_2a', place:'喫茶店', band:2, lines:[
      "pout|…また来たの。ヒマなの？", "p|ここのコーヒー、うまいからな", "shy|…っ。…ウチが淹れたやつだけど",
      "p|知ってる", "pout|…ふん。今、お客さん少ないから。ちょっとだけ話し相手してあげる"]},
    {id:'cafe_2b', place:'喫茶店', band:2, next:'sweets', lines:[
      "tease|いらっしゃいませー。…アンタ、またコーヒー？たまには違うの頼みなさいよ", "p|じゃあ、おすすめで",
      "pout|…プリン。ウチが毎朝仕込んでるやつ。…感想、言わなかったら怒るから", "p|じゃあ、それで"]},
    {id:'cafe_3a', place:'喫茶店', band:3, lines:[
      "shy|…あ。来てくれたんだ", "p|約束したしな", "pout|…してないし。…でも、来てくれるかなって、ちょっと思ってた",
      "p|そっか", "shy|…ハート、描いてあげる。…今日のは、練習じゃないから"]},
    {id:'cafe_3b', place:'喫茶店', band:3, lines:[
      "pout|…アンタの席、取っといたから", "p|特等席だな",
      "shy|…窓際。外、見えるでしょ。…アンタが来るの、ここから見えるんだ", "p|見てたのか", "pout|…み、見てないし！…ちょっとしか"]},
    /* 駅前 */
    {id:'station_1a', place:'駅前', band:1, lines:[
      "pout|…あ。アンタか", "p|美也子、これからバイトか？", "pout|そう。…なに、ついてくる気？",
      "p|いや、そういうわけじゃ", "pout|…ふん。じゃあ、改札までなら一緒に歩いてあげてもいいけど"]},
    {id:'station_1b', place:'駅前', band:1, lines:[
      "n|駅前の時計の下で、美也子が誰かを待っていた", "pout|…何。ウチ、待ち合わせじゃないし", "p|まだ何も聞いてないけど",
      "pout|…兄貴が迎えに来るって言ったのに、来ないの。…最悪", "p|ちょっと待ってるか？", "pout|…別に頼んでないけど。…勝手にすれば"]},
    {id:'station_2a', place:'駅前', band:2, lines:[
      "tease|あ、アンタ。…今帰り？", "p|ああ。美也子は？", "pout|バイト終わり。…疲れた。アイスおごりなさいよ",
      "p|なんでだよ", "tease|…冗談だし。…半分くらい"]},
    {id:'station_2b', place:'駅前', band:2, lines:[
      "pout|…遅い。…あ、いや、別に待ってたわけじゃ", "p|誰を待ってたんだ？",
      "pout|…誰も待ってないって言ってんでしょ。…ほら、もう暗くなるし。駅まで、一緒に行けば？"]},
    {id:'station_3a', place:'駅前', band:3, lines:[
      "shy|…あ、アンタ。…よかった", "p|どうした？", "pout|…もう暗くなってきたじゃん。…一人で歩くの、ちょっと、アレだったから",
      "p|送っていくよ", "shy|…うん。…ありがと"]},
    {id:'station_3b', place:'駅前', band:3, lines:[
      "pout|…ねえ、アンタ。今日、ちょっと遠回りして帰らない？", "p|いいけど、どうした？",
      "shy|…別に。…もう少し、アンタと歩きたいだけ", "p|…そっか", "pout|…今の、聞かなかったことにして"]},
    /* どこでも（いつもと違う場所で会ったとき） */
    {id:'any_1', place:'*', band:1, lines:[
      "pout|…あ、アンタ。…偶然じゃん", "p|そうだな", "pout|…ウチはたまたま通りかかっただけだから。…で、何か用？"]},
    {id:'any_2', place:'*', band:2, lines:[
      "tease|アンタ、また会ったね。…ウチのこと追いかけてんの？", "p|偶然だって", "pout|…ふーん。まあ、いいけど。ちょっとだけ話してあげる"]},
    {id:'any_3', place:'*', band:3, lines:[
      "shy|…アンタ。…会えた", "p|会えた？", "pout|…な、なんでもない！…偶然って言いたかっただけ！"]},
    /* after:'bad'：前の会話が気まずく終わっていたとき（どの段階でも。謝ると仲直りの返し sorryRepair） */
    {id:'after_bad_1', place:'*', after:'bad', lines:[
      "pout|……なに。また来たの", "p|まあな",
      "pout|……この前のこと、ウチはべつに気にしてないし。……アンタが気にしてるなら、知らないけど", "p|（……気にしてるの、美也子のほうじゃないか？）"]},
    {id:'after_bad_2', place:'*', after:'bad', lines:[
      "cold|……", "n|美也子は、こちらをちらっと見ただけで、すぐに目をそらした",
      "p|よう、美也子", "pout|……なに。用があるなら、さっさと言えば"]}
  ];
  /* ---------- 3択の会話モード（仲良し度が上がる前の選択式の会話） ----------
     キーは上がった先の段階（3＝友達、4＝気になる人、5＝特別な人）。問題は4問から3問を選んで出し、2問以上正解で合格。
     正解の考え方：「別に」「来なくていいし」を言葉どおりに受け取らず、本音をくみ取る答え */
  const BOND_SCENES = {
    3:{title:'バイト先に行く', place:'喫茶店',
      move:["n|{from}で美也子を見かけたが、急ぎ足で駅のほうへ行ってしまった。", "n|……バイトだろうか。気になって、駅前の喫茶店に寄ってみた。"],
      intro:[
        "@se ドアベル",
        "n|駅前の喫茶店『ひだまり』。古い木のドアを開けると、カランとベルが鳴った。",
        "n|コーヒーの香りの向こうで、エプロン姿の店員が「いらっしゃいませ」と振り向いて——そのまま固まった。",
        "surprised|……は！？　な、なんでアンタがここに……！",
        "p|客だよ、客。",
        "pout|……クラスのやつには来るなって言ってるのに。",
        "n|美也子は、カウンターの奥をちらりと見た。店長は、奥の部屋で仕込みをしているらしい。店の中には、美也子と、新聞を読んでいる年配の客が一人だけだった。",
        "pout|……ほら、席。……あそこ。",
        "n|指さされたのは、カウンターのいちばん端の席だった。"
      ],
      /* 前にもこの場所に来たことがあるとき */
      introAgain:[
        "@se ドアベル",
        "n|喫茶店『ひだまり』。ドアのベルが鳴ると、カウンターの中の美也子がこっちを見て、小さくため息をついた。",
        "pout|……また来たの。",
        "pout|店長、奥で仕込み中だから。……今、カウンターはウチ一人。……変なこと言ったら、追い出すからね。",
        "n|そう言いながら、美也子はカウンターの端の席に、黙っておしぼりを置いた。",
        "pout|……ほら、席。……そこ。"
      ],
      questions:[
        {lines:["n|美也子は伝票を手に、カウンターの向こうに立った。", "pout|……ご注文は。……早くして。"], choices:[
          {text:"美也子のおすすめで", ok:true, react:[
            "surprised|……っ。",
            "pout|……じゃあ、ラテ。……ウチが淹れるから、文句言わないでよ。",
            "n|美也子はくるりと背中を向けて、エスプレッソマシンの前に立った。耳が、少し赤い。"
          ]},
          {text:"一番安いやつで", react:["pout|……ふーん。……はいはい。", "pout|……じゃあ、ラテね。ブレンドと同じ値段だから。……文句ある？"]},
          {text:"店長さんを呼んでもらえる？", react:["pout|……は？　ウチじゃ不満なわけ？", "pout|店長は奥で忙しいの。……ラテでいいでしょ。ラテで。"]}]},
        {lines:[
          "n|しばらくして、白いカップがカウンターに置かれた。ミルクの泡の上に、少しゆがんだハートが描かれている。",
          "pout|……ハート、失敗した。",
          "pout|……別に、アンタのために描いたとかじゃないし。練習だから。全部のお客さんに描いてるから。",
          "n|新聞を読んでいる客のカップは、ブラックコーヒーだった。"
        ], choices:[
          {text:"うまいじゃん。飲むのがもったいないな", ok:true, react:["shy|……っ。……そ、そう。", "shy|……なら、いいけど。……さっさと飲みなさいよ。冷めるから。"]},
          {text:"ハートっていうか、イチョウ？", react:["pout|……だから、失敗したって言ってんでしょ。", "cold|……最悪。もう描かない。"]},
          {text:"ハートとか、ちょっと恥ずかしいって", react:["pout|……あっそ。", "pout|……次からは、描かない。"]}]},
        {lines:[
          "n|一口飲むと、ミルクのやわらかい甘さのあとに、コーヒーの香りがふわっと広がった。",
          "n|美也子は、カウンターを拭くふりをしながら、ちらちらとこっちを見ている。",
          "pout|……どう。……味。"
        ], choices:[
          {text:"うまい。また飲みに来ていいか？", ok:true, react:["surprised|……！", "shy|……勝手にすれば。", "shy|……平日の夕方なら、だいたいウチがいるけど。……別に、教えたわけじゃないから。"]},
          {text:"普通かな", react:["pout|……普通って何。", "pout|……もういい。次は、普通じゃないって言わせるから。"]},
          {text:"コンビニのと変わらないな", react:["cold|……は？", "cold|……最低。……豆から挽いてるんだけど。"]}]},
        {lines:[
          "n|新聞の客が帰ると、店の中は二人きりになった。古い時計の音だけが、こつこつと聞こえる。",
          "pout|……ねえ。なんで、来たわけ。……来るなって言ってるのに。"
        ], choices:[
          {text:"美也子が働いてるとこ、見てみたかったから", ok:true, react:[
            "shy|……っ。",
            "shy|……バ、バカじゃないの。……見ても、面白くないし。",
            "n|美也子はそう言って背中を向けたが、カップを拭く手が、さっきから同じところばかり拭いていた。"
          ]},
          {text:"来るなって言われると、来たくなるだろ", react:["pout|……子どもか。", "pout|……ほんと、ムカつく。"]},
          {text:"別に、美也子に会いに来たわけじゃない", react:["pout|……あっそ。", "sad|……わかってるし。そんなの。"]}]}
      ],
      pass:[
        "n|カップが空になると、美也子は黙って、もう一杯ラテを淹れはじめた。",
        "@cg bond_miyako_3",
        "n|カウンターの上を、新しいカップがすべってくる。今度のハートは、さっきより、ずっときれいだった。",
        "shy|……おかわり。練習の続き。",
        "p|……お会計、いくらだ？",
        "pout|……お会計。……ラテ代はいらない。練習台だったから。",
        "shy|……また、来れば。……別に、待ってないけど。",
        "n|美也子は、ぷいと顔をそむけた。",
        "p|じゃあ、また来るよ。",
        "pout|……ふん。……ちゃんと来なさいよ。",
        "pout|……あと、クラスのやつには、絶対言わないこと。言ったら、出入り禁止だから。",
        "@se ドアベル",
        "n|店を出るとき、ドアのベルの音にまぎれて、「ありがとうございました」という小さな声が聞こえた。"
      ],
      fail:[
        "pout|……ありがとうございましたー。……はい、帰って帰って。",
        "n|お会計をすませると、押し出されるように店を出された。",
        "pout|……もう来なくていいから。",
        "n|ドアが閉まる直前、美也子が小さくため息をつくのが見えた。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "……今日のこと、クラスのやつに言ってないでしょうね。\n……ラテ、また練習するから。次は、もっとうまく描く。",
        "来なくていいって言ったのに。\n……でも、おいしいって顔してたの、ちゃんと見えてたから。\n……おやすみ。"
      ]},
    4:{title:'暗い道を一緒に帰る', place:'駅前', bg:'駅裏の高架下',
      move:["n|{from}からの帰り道、近道をしようと駅の裏に回った。"],
      intro:[
        "@se 電車",
        "n|駅の裏の、高架下を抜ける細い道。電車が通るたびに、頭の上がごうっと鳴る。",
        "n|蛍光灯が一本切れかけていて、トンネルの中は昼間でも薄暗い。",
        "n|その手前で、見覚えのある鞄を抱えた女子が、じっと立ち止まっていた。",
        "p|……美也子？",
        "surprised|ひゃっ……！",
        "pout|……な、何。アンタこそ、なんでこんなとこにいんの。",
        "p|近道だよ。美也子は？",
        "pout|……ウチも、近道。バイト先から、ここ通ると早いの。",
        "pout|……別に、怖いとかじゃないし。ちょっと、休憩してただけ。",
        "n|休憩するような場所には、どう見ても見えなかった。"
      ],
      questions:[
        {lines:["pout|……先、行けば？　ウチは、もうちょっとここにいるから。"], choices:[
          {text:"俺もこっちだから、一緒に行こう", ok:true, react:[
            "surprised|……え。",
            "pout|……しょ、しょうがないな。……じゃあ、一緒に行ってあげる。",
            "n|そう言いながら、美也子はさっきまでの迷いがうそのように、すぐ隣に並んだ。"
          ]},
          {text:"わかった。じゃあな", react:[
            "sad|……あ。……うん。……じゃあね。",
            "n|数歩進んで振り返ると、美也子はまだトンネルの手前に立っていた。……放っておけなくて、引き返した。",
            "p|……やっぱり、一緒に行くか。",
            "pout|……最初からそう言いなさいよ。"
          ]},
          {text:"もしかして、暗いのが怖いのか？", react:["pout|は！？　こ、怖くないし！　……バカじゃないの！", "n|美也子は大股でトンネルに入っていった。……三歩目で、ぴたりと止まった。"]}]},
        {lines:[
          "@se 猫",
          "n|トンネルの真ん中あたりで、足元の暗がりから、何かがにゃあと鳴いた。",
          "troubled|ひゃっ……！",
          "n|美也子が飛びのいた拍子に、肩と肩がぶつかった。",
          "troubled|……い、今のは、その……"
        ], choices:[
          {text:"猫だよ。大丈夫", ok:true, react:[
            "n|暗がりから、白黒の猫がのそのそと出てきて、こっちを一度見てから、反対の出口へ歩いていった。",
            "shy|……わ、わかってるし。……ちょっと、びっくりしただけ。",
            "shy|……猫は好きだし。……今のは、猫が悪い。"
          ]},
          {text:"ビビりすぎだろ", react:["pout|……最悪。", "pout|……もう、一人で帰る。……一人で帰れるし。", "n|そう言いながら、美也子は一歩も先に進もうとしなかった。"]},
          {text:"（何も言わずに歩き続ける）", react:["pout|……ちょっと。なんで黙ってんの。", "pout|……なんか言いなさいよ。……置いてかないでよ。"]}]},
        {lines:[
          "n|出口までは、あと少し。けれど、いちばん暗いところに差しかかっていた。",
          "pout|……ねえ。",
          "shy|……袖、ちょっとだけつかんでても、いい？　……暗くて、道が見えにくいだけだから。"
        ], choices:[
          {text:"ああ、いいよ", ok:true, react:["n|袖の端が、くいっと引っぱられた。指先が、少しだけふるえている。", "shy|……ありがと。", "shy|……絶対、誰にも言わないでよ。"]},
          {text:"手、つなぐか？", react:[
            "surprised|は！？",
            "pout|ちょ、調子乗んな！　……袖でいいの、袖で！",
            "n|結局、袖の端がぎゅっとつかまれた。さっきより、ずっと強く。"
          ]},
          {text:"子どもかよ", react:["pout|……っ。", "pout|……もういい。自分で歩く。", "n|美也子は壁に手をつきながら、そろそろと歩き出した。"]}]},
        {lines:[
          "n|トンネルを抜けると、外の明るさに目が慣れるまで、少しかかった。美也子が、ほっと息をつく。",
          "pout|……アンタ、笑わないの？　ウチが、暗いとこ苦手なの。"
        ], choices:[
          {text:"笑わないよ。誰にでも苦手なものはあるし", ok:true, react:[
            "surprised|……。",
            "shy|……そっか。",
            "shy|……アンタって、昔から、そういうとこ変わんないね。",
            "p|昔から？",
            "pout|……なんでもない！"
          ]},
          {text:"意外すぎて、ちょっと面白い", react:["pout|……面白がるな、バカ。", "pout|……ほんと、最悪。"]},
          {text:"みんなに言っていいか？", react:["pout|は！？　絶対ダメ！", "cold|言ったら、一生許さないから。……一生だからね。"]}]}
      ],
      pass:[
        "n|住宅街をしばらく歩くと、美也子が一軒の家の前で立ち止まった。",
        "@cg bond_miyako_4",
        "pout|……着いた。……ここ、ウチの家。",
        "n|門の前で、美也子は鞄のひもを両手でにぎって、少しうつむいた。",
        "shy|……今日は、ありがと。",
        "shy|……また、バイト帰りに、たまたま会ったら……一緒に帰ってあげても、いいけど。",
        "p|ああ、たまたまな。",
        "shy|……うん。たまたま。",
        "pout|……ほら、もう行きなさいよ。……アンタも、気をつけて帰んなさいよね。",
        "n|角を曲がる前に振り返ると、美也子はまだ門の前に立って、こっちを見ていた。"
      ],
      fail:["pout|……もう、明るい道だから。ここでいい。", "pout|……じゃあね。", "n|美也子は振り返らずに、早足で歩いていった。"],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "家に着いてから気づいた。\nアンタの家、ぜんぜん逆方向じゃん。\n……バカ。……ありがと。",
        "……今日は、送ってくれてありがと。\nあの道でのことは、誰にも言わないでよ。……全部。"
      ]},
    5:{title:'去年、バイト先で助けてもらったこと', place:'喫茶店',
      move:[
        "n|{from}で美也子に会うと、「店、ちょっと手伝って。……人が足りないの」と腕を引っぱられた。",
        "n|そのまま、喫茶店『ひだまり』へ向かった。"
      ],
      intro:[
        "n|喫茶店『ひだまり』。お客さんの波がひと段落すると、店の中は急に静かになった。",
        "n|借りたエプロンをつけて、テーブルのカップを下げていると、カウンターの中から美也子がぽつりと言った。",
        "shy|……ねえ。去年の冬のこと、覚えてる？",
        "p|去年の冬？",
        "pout|……ウチが、初めて一人で店番した日。",
        "troubled|注文、まちがえちゃって。お客さんに、すごい怒鳴られて。……何回謝っても、許してもらえなくて。",
        "n|美也子はカウンターの同じところを、ふきんで何度もこすっていた。",
        "shy|……そのとき、助けてくれた人がいたの。",
        "shy|……アンタだよ。"
      ],
      questions:[
        {lines:["shy|……やっぱり、覚えてないでしょ。"], choices:[
          {text:"……ごめん、覚えてない。でも、聞かせてほしい", ok:true, react:["smile|……だと思った。", "shy|……いいよ。教えてあげる。……アンタが忘れても、ウチが覚えてるから。"]},
          {text:"あー、覚えてる覚えてる", react:["pout|……うそ。絶対覚えてないでしょ。", "pout|……顔に書いてある。……そういうとこ、ほんと変わんない。"]},
          {text:"人違いじゃないか？", react:["sad|……人違いじゃないし。", "sad|……ウチ、ずっと覚えてたのに。"]}]},
        {lines:[
          "pout|……アンタ、たまたま店にいて。",
          "shy|『そのくらいにしとけよ』って、普通に言ってくれたの。……それだけ。",
          "shy|……それだけ、なんだけど。"
        ], choices:[
          {text:"美也子にとっては、大事なことだったんだな", ok:true, react:["surprised|……。", "shy|……うん。", "shy|……すごく、うれしかった。あのあと、裏で一人で泣いたの。……ほっとして。"]},
          {text:"それくらい、誰でもやるだろ", react:["pout|……誰でもじゃないし。", "sad|……あのとき、ほかにもお客さんいたけど、誰も動かなかったもん。"]},
          {text:"全然かっこよくないな、俺", react:["pout|……そういうことじゃないの。", "pout|……バカ。"]}]},
        {lines:[
          "n|ふきんを持つ美也子の手が、止まった。",
          "shy|……それから、ずっとアンタのこと見てた。二年で同じクラスになったとき、びっくりしたんだから。",
          "troubled|……つらく当たってたのも、どうしていいか、わかんなかったから。……お礼、ずっと言いたかったのに。"
        ], choices:[
          {text:"そうだったのか。話してくれて、ありがとう", ok:true, react:["surprised|……なんで、アンタがお礼言うの。", "shy|……ウチの方こそ。……ずっと、ごめん。……それと、ありがと。"]},
          {text:"だからいつも怒ってたのか。素直じゃないな", react:["pout|……っ。", "pout|……わかってるし。……わかってるから、言わないで。"]},
          {text:"正直、ちょっと怖かったぞ", react:["sad|……だよね。", "sad|……ごめん。"]}]},
        {lines:[
          "n|ドアのベルは鳴らない。店の中には、コーヒーの香りと、二人分の息づかいだけがあった。",
          "pout|……ウチ、こんなんだけど。口悪いし、すぐ怒るし、素直じゃないし。",
          "shy|……これからも、アンタの近くにいて、いい？"
        ], choices:[
          {text:"美也子じゃなきゃ、嫌だ", ok:true, react:["surprised|……っ。", "shy|……それ、ウチが言おうと思ってたのに。", "shy|……バカ。"]},
          {text:"まあ、いいんじゃないか", react:["pout|……何その返事。", "pout|……ちゃんと言ってよ。こっちは、すごい勇気出したんだけど。"]},
          {text:"考えとく", react:["sad|……そっか。", "sad|……うん。"]}]}
      ],
      pass:[
        "@cg bond_miyako_5",
        "n|美也子は、ふきんを両手でぎゅっとにぎりしめた。顔は真っ赤なのに、目だけは、まっすぐこっちを見ていた。",
        "shy|……あの冬から、ずっと。",
        "shy|……アンタじゃなきゃ、ヤだ。……ウチは、そう思ってる。",
        "p|……美也子。",
        "pout|……っ、い、今の、二人だけの秘密だからね。",
        "pout|クラスのやつに言ったら、ほんとに許さないから。",
        "p|ああ。言わないよ。",
        "shy|……ふふ。",
        "shy|……ありがと。……やっと、言えた。",
        "@se ドアベル",
        "n|そのとき、ドアのベルがカランと鳴った。美也子はあわてて「いらっしゃいませ！」と声をはり上げた。……その声は、少しだけ裏返っていた。"
      ],
      fail:[
        "pout|……なんでもない。……今の話、忘れて。",
        "n|美也子はくるりと背中を向けて、カップを棚に戻しはじめた。",
        "pout|……片づけ、終わったし。……帰ろ。",
        "pout|……手伝い、ありがと。……それだけ。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "……今日の話、なしにしないから。\nアンタも、忘れないでよ。\n……おやすみ。",
        "やっと言えた。\n……一年分、言いたかったこと。\n……明日、学校でちゃんと顔見れるかな。……なんでもない。"
      ]}
  };
  /* ---------- 深掘りの言いかえ（直前の反応でもう答えの言葉を言ったとき）と、答えの中身を拾う反応 ---------- */
  DEEP.askShort = {
    why:{1:["pout|…なんで好きなわけ？別に、気になるとかじゃないけど","pout|…きっかけとか、あんの？"],3:["shy|…好きになった理由、ちょっとだけ聞かせてよ"]},
    since:{1:["pout|…それ、いつから？","pout|…昔から？それとも最近？"],3:["shy|…いつから好きなの？…ちょっと気になっただけ"]},
    how:{1:["pout|…どこがいいわけ？","pout|…そのいいとこ、説明してみなさいよ"],3:["shy|…どこが好きなの？…ちゃんと聞いてあげるから"]}
  };
  Object.assign(DEEP.react, {
    movedThing:{1:["shy|…{thing}のこと、ほんとに好きなんだ。…アンタ、そういう顔もするんだね","pout|…{thing}の話になると、急にしゃべるじゃん。…まあ、いいけど","pout|…ふーん。{thing}、そんなに好きなんだ。…ちょっと気になってきたし"],
      3:["shy|…{thing}の話してるときのアンタ、ちょっといいじゃん。…別に、褒めてないけど","tease|…{thing}のことになると、目がキラキラしてる。…子どもみたい","shy|…アンタの好きなもの知れて、悪くない気分。…{thing}、ね"]},
    reasonEcho:{1:["pout|…{reason}がきっかけなんだ。…ふーん、悪くないじゃん"],3:["shy|…{reason}がきっかけか。…なんか、アンタらしい"]},
    movedEcho:{1:["shy|…{reason}がきっかけだったんだ。…ちゃんと話すじゃん。…ちょっと見直した"],3:["shy|…{reason}がきっかけ、か。…そういう話、もっと聞かせなさいよ。…別に、興味あるとかじゃ…あるけど"]},
    sinceEcho:{1:["pout|…ふーん。けっこう前からじゃん","pout|…へえ。そんなに続いてるんだ"],3:["shy|…そんなに前から。…アンタの昔の話、ちょっとだけ気になるかも"]},
    detailEcho:{1:["pout|…{detail}ね。…アンタ、楽しそうに話すじゃん"],3:["shy|…{detail}か。…今度、ウチにも教えなさいよ"]}
  });
  /* ---------- 美也子自身のことを聞かれたとき（なんで？いつから？） ---------- */
  QUESTIONS.push(
    { id:'baitoWhyQ', label:'美也子がバイトする理由', covers:['baito','hobby'], noAskback:true,
      match:[['バイト','喫茶店','アルバイト'],['なんで','何で','どうして','きっかけ','いつから','楽しい','好き','大変','続け']],
      answer:{1:"pout|…別に。コーヒーの匂いが好きなだけ。…あと、制服がかわいいから",3:"shy|…いつか、自分のお店を持ちたいんだ。だから、今のうちに覚えときたくて。…笑わないでよ"}},
    { id:'craneQ', label:'美也子のクレーンゲーム', covers:['gameQ','hobby'], noAskback:true,
      match:[['クレーンゲーム','UFOキャッチャー','ぬいぐるみ'],['好き','得意','なんで','どうして','何体','いくつ','取れ','上手']],
      answer:{1:"pout|…は？べ、別に好きとかじゃないし。…たまに、暇つぶしにやるだけ",3:"shy|…部屋に、ぬいぐるみが12体いる。…全部、自分で取ったやつ。…誰にも言わないでよ"}},
    { id:'puddingQ', label:'美也子のプリン', covers:['food'], noAskback:true,
      match:[['プリン'],['好き','なんで','どうして','どこの','おすすめ','固め','おいしい']],
      answer:{1:"pout|…プリンは固めが正義。コンビニのもいいけど、駅前の喫茶店のが一番",3:"shy|…昔、兄貴がよく作ってくれたんだ。…固めのやつ。だから、プリンは固めじゃなきゃダメなの"}}
  );
  /* ---------- つなぎの一言：題材ごとに、美也子が自分の話をしてから問い返す（share → ask）。
     答えが「はい」なら yes、「いいえ」なら no、言葉（名前）を拾えたら open（{detail}）、どれでもなければ ack。min：その仲良し度から ---------- */
  const BEATS = {
    sport:[
      {id:'sport1', share:"pout|…ウチは運動、そんなに得意じゃない。…体育のバスケだけは、ちょっと好きだけど", ask:"pout|アンタは、運動得意なの？",
        yes:"pout|…ふーん。じゃあ今度、体育で同じチームになったら、足引っ張らないでよね", no:"tease|…へえ。仲間じゃん。…ちょっとだけ安心した", ack:"pout|…ふーん"}
    ],
    food:[
      {id:'food1', share:"pout|…ウチ、プリンは固めじゃないと認めないから。とろとろのは、プリンじゃない", ask:"pout|アンタも、固めのプリン好き？",
        yes:"shy|…わかってんじゃん。…今度、喫茶店の固いやつ、教えてあげる", no:"pout|…は？とろとろ派なの？…まあ、いいけど", ack:"pout|…ふーん"},
      {id:'food2', share:"pout|…購買のパン争奪戦、ほんと無理。…この前、メロンパンを目の前で取られた", ask:"pout|アンタは、購買行く派？",
        yes:"pout|…じゃあ今度、ウチの分も取っといてよ。…別に、頼んでるわけじゃないけど", no:"pout|…ふーん。いいよね、並ばなくていい人は", ack:"pout|…そ"}
    ],
    movie:[
      {id:'movie1', share:"shy|…恋愛映画、ほんとはけっこう観る。…泣くのは、ちょっとだけ", ask:"pout|アンタは、映画で泣いたりすんの？",
        yes:"shy|…ふーん。意外。…でも、ちょっといいじゃん", no:"tease|…へえ。じゃあ今度、泣かせてみせるし", ack:"pout|…ふーん"}
    ],
    music:[
      {id:'music1', share:"pout|…バイト中、店でかかってるJ-POP、気づいたら全部覚えてた", ask:"pout|アンタは、カラオケとか行くの？",
        yes:"pout|…ふーん。…今度、何歌うか聞かせなさいよ。別に、一緒に行くとかじゃなくて", no:"pout|…行かないんだ。…ウチも、人前で歌うのは無理", ack:"pout|…そ"}
    ],
    game:[
      {id:'game1', share:"pout|…クレーンゲームって、アームの強さが店によって全然違うの。…あ、いや、別に詳しくないし", ask:"pout|アンタは、ゲーセンとか行く？",
        yes:"pout|…ふーん。じゃあ今度、どっちが先に取れるか勝負ね", no:"pout|…行かないんだ。…もったいない。…別に、誘ってるわけじゃないから", ack:"pout|…ふーん"}
    ],
    book:[
      {id:'book1', share:"shy|…少女漫画、全巻そろってるのがある。…兄貴には絶対バレたくない", ask:"pout|アンタ、漫画とか貸し借りする人？",
        yes:"pout|…じゃあ今度、一冊だけ貸してあげてもいい。…汚したら許さないから", no:"pout|…ふーん。…まあ、いいけど", ack:"pout|…そ"}
    ],
    anime:[
      {id:'anime1', share:"pout|…ラブコメのアニメ、夜中にこっそり観てる。…兄貴が寝てから", ask:"pout|アンタは、夜ふかしするほう？",
        yes:"tease|…やっぱり。顔に出てるもん", no:"pout|…健康的じゃん。…ちょっとムカつく", ack:"pout|…ふーん"}
    ],
    baito:[
      {id:'baito1', share:"pout|…バイト先のマスター、無口なんだけど、コーヒーだけは丁寧に教えてくれるんだ", ask:"pout|アンタは、尊敬してる大人とかいる？",
        yes:"pout|…へえ。…ちゃんと、そういう人いるんだ", no:"pout|…ふーん。…まあ、ウチもマスターくらいだけど", open:"pout|{detail}ね。…アンタっぽい", ack:"pout|…そ"}
    ],
    cafe:[
      {id:'cafe1', share:"shy|…ハートがうまく描けた日は、こっそり写真撮ってる。…誰にも見せてないけど", ask:"pout|アンタは、写真とか撮るほう？",
        yes:"pout|…ふーん。じゃあ今度、ウチのラテ、撮らせてあげてもいい", no:"pout|…撮らないんだ。…じゃあ、ウチの写真見ても笑わないでよ", ack:"pout|…そ"}
    ],
    weekend:[
      {id:'weekend1', share:"pout|…休みの日は、ほとんどバイト。…たまに休みがあると、何していいかわかんなくなる", ask:"pout|アンタは、休みの日って予定入れるほう？",
        open:"pout|…{detail}？…ふーん。けっこう出歩いてんじゃん", openIf:"(屋|店|館|園|場|駅|前|センター|モール|カフェ|山|海|川|街|町|ショップ)$",
        yes:"pout|…ふーん。忙しいんだ", no:"tease|…だらだらしてそう。…ちょっとうらやましいけど", ack:"pout|…ふーん"}
    ],
    hobby:[
      {id:'hobby1', share:"shy|…ウチ、寝る前に、明日のラテの絵をノートに描いて練習してる。…変？", ask:"pout|アンタは、寝る前に何かやってることある？",
        yes:"pout|…ふーん。…今度、教えなさいよ", no:"pout|…すぐ寝れるタイプなんだ。…いいな", open:"pout|{detail}？…ふーん、意外", ack:"pout|…そ"}
    ],
    family:[
      {id:'family1', share:"pout|…兄貴、大学生なんだけど、いちいちうるさいの。…でも、プリン作るのだけはうまい", ask:"pout|アンタんちは、家族仲いいの？",
        yes:"pout|…へえ。…いいじゃん", no:"pout|…ふーん。…まあ、どこもそんなもんだよね", ack:"pout|…ふーん"}
    ],
    birthday:[
      {id:'birthday1', share:"pout|…ウチ、8月生まれだから、夏休み中で誰にも祝われないの。…別に、気にしてないけど", ask:"pout|アンタは、誕生日、友達に祝ってもらう派？",
        yes:"pout|…ふーん。いいじゃん", no:"pout|…仲間じゃん。…ちょっとだけ、うれしい", ack:"pout|…ふーん"}
    ],
    matsuri:[
      {id:'matsuri1', share:"shy|…花火だけは、毎年見てる。…どーんって音が、お腹に響くのが好き", ask:"pout|アンタは、花火好き？",
        yes:"shy|…わかってんじゃん", no:"pout|…は？…信じらんない", ack:"pout|…ふーん"}
    ],
    heat:[
      {id:'heat1', share:"pout|…ウチ、夏はアイスで生きてる。…毎日一本までって決めてるけど", ask:"pout|アンタは、アイス何味派？",
        open:"pout|{detail}ね。…悪くないじゃん", ack:"pout|…ふーん。覚えとく"}
    ],
    dream:[
      {id:'dream1', min:3, share:"shy|…いつか、自分の店を持ちたい。小さくていいから、常連さんがいるような", ask:"pout|アンタは、そういうの…ある？やりたいこと",
        yes:"shy|…そっか。…お互い、頑張ろ", no:"pout|…まだないんだ。…まあ、焦らなくていいんじゃない", open:"pout|{detail}？…ふーん。アンタなら、できるんじゃない", ack:"pout|…そ"}
    ]
  };
  /* ---------- 言い方の候補を足す（よく出る反応と答え。engine.js の mergeVariants が足す）。同じ答えでも毎回同じセリフにならないように ----------
     'topic:話題のid'・'askback:質問のid' → {ルールのid:候補}、'answer:質問のid' → 候補。候補は配列か {仲良し度:[…]}。{picked} がある反応は、候補にも入れる */
  const VARIANTS = {
    'topic:latte':{
      '見たい・飲みたい':{2:["pout|…はあ？…しょうがないな。…失敗しても、ちゃんと飲みなさいよ"],3:["shy|…じゃあ、今度来たとき。…アンタのにだけ、描いてあげる"]},
      '応援':["pout|…頑張ってるって、見てたの？…別に、うれしくないし。…ちょっとしか"],
      'コーヒー好き':["pout|…へえ、アンタもコーヒー派なんだ。…今度、ウチが淹れたのも飲んでみれば"]
    },
    'topic:movie':{
      '観た':["pout|…観たんだ。…泣いた？…別に、聞いてみただけだし"],
      '共感':["shy|…でしょ。…アンタ、意外とわかるじゃん"],
      '観てない':["pout|…観てないの？もったいない。…まあ、今度話してあげる"]
    },
    'topic:sweets':{
      'プリンに乗る':["surprised|…もう食べたんだ！…ウチ的には、もうちょっと固くてもいいと思うんだけど"],
      '好き':["pout|…甘いもの好きなんだ。…ふーん。…ちょっとだけ、気が合うかも"],
      '好きな甘いもの':["pout|{picked}ね。…わかってんじゃん"]
    },
    'askback:food':{
      '甘いもの':["shy|…{picked}？…ふーん。…わかってるじゃん"],
      '食べ物名':["pout|{picked}ね。…覚えといてあげる。…一応"],
      'なんでも':["pout|好き嫌いないとか、ずるいんだけど。…ウチなんか、ピーマン見ただけで無理"]
    },
    'askback:music':{
      'ジャンル':["pout|{picked}聴くんだ。…ふーん。…今度、何聴いてるか教えなさいよ"],
      '同じ':["shy|…え、アンタも？…へえ。…ちょっとだけ、うれしいかも"]
    },
    'askback:hobby':{
      '趣味名':["pout|{picked}ね。…アンタにしては、悪くないんじゃない"],
      '寝ること':["pout|…寝るのが趣味とか。…まあ、ウチもバイトない日はそうだけど"]
    },
    'askback:weekend':{
      '友達と':["pout|友達と遊んでんだ。…ふーん。…別に、うらやましくないし"],
      'ゴロゴロ':["pout|…ゴロゴロしてんの？…ちょっとうらやましいんだけど。ウチ、バイトだし"],
      '趣味名':["pout|休みの日は{picked}ね。…ふーん"]
    },
    'askback:birthday':{
      '月を答える':["pout|{picked}ね。…別に、メモとかしてないし"],
      '覚えた':["shy|…覚えてくれるの？…べ、別にうれしくないし"]
    },
    'askback:club':{
      '帰宅部':["pout|帰宅部なんだ。…ウチと一緒じゃん。…別に、だから何ってわけじゃないけど"],
      '運動部':["pout|{picked}部なんだ。…アンタが？…ちょっと意外"]
    },
    'topic:heat':{
      'アイス':["pout|…アイス食べたい。…半分こなら、してあげてもいいけど"],
      '暑いのダメ':["pout|…だよね。…ウチ、もう溶けそう"]
    },
    'topic:lunch':{
      '購買仲間':["pout|購買派なんだ。…あの争奪戦、ほんと地獄だよね"],
      '学食':["pout|学食なんだ。…ウチ、学食のうどん、けっこう好き"]
    },
    'answer:food':["pout|…プリン。固めのやつ。…とろとろのは、認めないから"],
    'answer:hobby':["pout|…コーヒー淹れること。…バイト先で、ラテアートの練習してるし"],
    'answer:weekend':["pout|…ほとんどバイト。…たまに休みの日は、ゲーセン寄ったりするけど"],
    'answer:birthday':["pout|8月13日。…夏休み中だから、誰にも祝われないけど。…別に、いいし"]
  };
  /* 話題をつなぐひとこと（3人共通のつながりで使う。{word}：前の題材） */
  const LINK_LEAD = "pout|…{word}っていえば";
  /* 「今の話って？」ボタンの主人公の心の声（engine/conversation.js の heroHint）。call：主人公の呼び方、topics：基本の話題ごとの心の声（話の方向だけ。正解の言葉は言わない）。
     ここにない場面（組み合わせの話題・聞き返し・深掘りなど）は、場面の種類と話題の名前から作る */
  const HINTS = {call:"美也子", topics:{
      today:"美也子が今日あったことを話してくれてる。ちゃんと聞いてるって返してやるか",
      shift:"美也子、バイトで皿を割って落ち込んでるみたいだ。…元気づけてやるか",
      sports:"俺が何かスポーツをやってるか、聞かれてる。…興味ないふりしてるけど",
      sweets:"コンビニの新作プリンを食べたか、聞かれてる",
      exam:"期末の点数を聞かれてる。…正直に言うか",
      tease:"ストーカー呼ばわりされてる。…うまく言い返してやるか",
      kowagari:"美也子が、暗いところが怖いって打ち明けてくれた。笑わずに受け止めてやらないとな",
      plush:"クレーンゲームが得意か聞かれてる。…ぬいぐるみ、欲しいんじゃないか？",
      matsuri:"夏祭りに誰かと行くのか、聞かれてる。…これって、誘われてるのか？",
      lunch:"今日のお昼に何を食べたか、聞かれてる",
      heat:"美也子は暑さでまいってるらしい。俺が暑いのは平気か、聞かれてる",
      weekendPlan:"週末の予定を聞かれてる。美也子はバイトらしい",
      seat:"席替えで、美也子が俺の後ろになったらしい。…最悪って言われたけど、どう返すかな",
      summerPlan:"夏休みにどこか行くのか、聞かれてる",
      rain:"夕立なのに、美也子は傘を持ってないらしい。…どうしてやろうか",
      movie:"昨日の恋愛映画を観たか、聞かれてる",
      koiConsult:"美也子の友達の恋の相談らしい。男子がどうしたら気づくか、俺の考えを聞かれてる",
      matsuriTalk:"夏祭りのことを聞かれてる。浴衣を着るかとか、行くかとか",
      latte:"美也子がラテアートを練習してるらしい。…何か言ってやるか",
      nickname:"呼び方のことを聞かれてる。…これから、どう呼ぶかな"
  }};
  /* プロフィール帳（Claude Docs「ヒロインのプロフィール帳」の美也子のページと同じ内容）。質問の答えのもと（engine.js の mergeProfile）。
     answers：{質問のid:{1:はじめ（他人・知り合い）, 3:仲良くなったら（友達〜）}}、secret：仲良し度ごとに打ち明けること */
  const PROFILE = {
    answers:{
      birthday:{1:"pout|8月13日。…別に、覚えなくていいけど", 3:"pout|夏休み中だから、誰にも祝われないの。…別に、気にしてないし"},
      blood:{1:"pout|B型。…マイペースとか言ったら怒る", 3:"pout|マイペースなんじゃなくて、自分のペースを守ってるだけだから"},
      height:{1:"pout|157。…普通でしょ。なんで聞くわけ？", 3:"shy|157。…瑞希より1センチ低いの、ちょっと気にしてる。…今のなし"},
      family:{1:"pout|兄貴が一人。大学生。…うるさいだけ", 3:"troubled|親は二人とも帰りが遅いから、夜はだいたい一人。…別に、寂しいとかじゃないから"},
      pet:{1:"pout|いない。…猫は好きだけど", 3:"shy|ペットはいないけど、ぬいぐるみなら12体いる。…って、なんでもない！"},
      home:{1:"pout|駅の向こう。…自転車で来てる", 3:"troubled|バイトの帰り、暗い道を通るのがちょっと嫌。…ちょっとだけだからね"},
      food:{1:"pout|プリン。…固めのやつね。とろとろのは、認めないから", 3:"shy|昔、兄貴がよく作ってくれたんだ。…だから、プリンは固めじゃなきゃダメなの"},
      dislikeFood:{1:"pout|ピーマン。…子どもとか言うな", 3:"pout|苦いだけで、いいとこないじゃん。…兄貴にもよくからかわれる"},
      drink:{1:"pout|カフェラテ。…自分で淹れたやつが一番", 3:"shy|…ブラック、飲めないの。喫茶店でバイトしてるのに。…絶対言うなよ"},
      color:{1:"pout|…ピンク。…似合わないとか言ったら怒るから", 3:"shy|スマホのケースもピンク。…見ないでよ"},
      season:{1:"pout|夏。…暑いのは嫌いだけど", 3:"shy|花火があるから。…どーんって音が、お腹に響くのが好きなの"},
      animal:{1:"pout|猫派。…別に、ツンとしてるとこが自分に似てるとかじゃないし", 3:"shy|生まれ変わったら猫がいい。…誰にも気をつかわずに、好きな人に甘えられるし"},
      flowerQ:{1:"pout|…ひまわり。似合わないとか言ったら怒る", 3:"shy|誕生日のころに咲くから。…自分で自分に買ったこと、ある。…笑うな"},
      favPlace:{1:"pout|ゲーセン。…クレーンゲームがあるとこ", 3:"shy|バイト先の、開店前の静かな時間。…コーヒーの匂いだけしてて、好き"},
      cafeGo:{1:"pout|…自分の店があるのに、わざわざ行かないし。…研究のために、たまに偵察するくらい", 3:"shy|…駅の向こうの、静かなカフェ。…ラテアートの研究で、たまに行く。…誰にも言ってない場所だけど"},
      scared:{1:"troubled|お化けとか、そういうの無理。…この話、終わり", 3:"troubled|…暗いとこも、雷も、ほんとに無理なの。…アンタ、近くにいなさいよ。…命令だから"},
      hobby:{1:"pout|趣味？…別に。…強いて言えば、コーヒー淹れること", 3:"shy|寝る前に、明日のラテの絵をノートに描いて練習してる。…変？"},
      music:{1:"pout|普通にJ-POP。…ラブソングばっかりとか、そういうのじゃないから", 3:"shy|女の人が歌ってるバンドが好き。…バイトの帰りに聴いてる。ラブソングが多いのは、たまたまだし"},
      movieQ:{1:"pout|アクションとか。…恋愛映画とか、別に興味ないし", 3:"shy|…恋愛映画、ほんとはけっこう観る。…泣くのは、ちょっとだけ"},
      bookQ:{1:"pout|漫画なら読むけど。…少女漫画とかじゃないから", 3:"shy|…少女漫画。全巻そろってるのがある。…兄貴には絶対バレたくない"},
      animeQ:{1:"pout|あんまり観ない。…ラブコメなら、ちょっとだけ", 3:"shy|兄貴が寝てから、夜中にこっそり観てる。…次の日眠いのは、そのせい"},
      gameQ:{1:"pout|ゲーセンのクレーンゲームなら、ちょっと得意", 3:"pout|アームの強さって、店によって全然違うの。…あ、いや、別に詳しくないし"},
      video:{1:"pout|…ラテアートの動画。勉強だから", 3:"shy|猫の動画も、ちょっとだけ。…三時間くらい"},
      talent:{1:"pout|…クレーンゲーム。取れないことのほうが少ない", 3:"shy|ラテアートのハート、7割くらいはきれいに描ける。…今度、見せてあげてもいいけど"},
      club:{1:"pout|帰宅部。放課後はバイトあるし", 3:"shy|もし部活に入るなら、家庭科部。…ケーキとか、作ってみたいし。…笑うな"},
      baito:{1:"pout|駅前の『喫茶ひだまり』でバイトしてる。…来なくていいから", 3:"pout|店長は、ウチのラテアートを一番最初にほめてくれた人。…まあ、尊敬はしてる"},
      study:{1:"pout|成績？…普通。数学が苦手なだけ", 3:"troubled|…数学、赤点ギリギリ。…笑ったら怒るから"},
      goodSubject:{1:"pout|…英語は、まあまあ", 3:"pout|英語は得意。…洋楽の歌詞、調べてるうちに覚えただけだし"},
      badSubject:{1:"pout|数学。…あれは人間がやるもんじゃない", 3:"pout|公式、覚えたそばから消えてく。…アンタ、得意なら教えなさいよ"},
      friends:{1:"pout|…普通にいるし。ぼっちとかじゃないから", 3:"shy|…本音で話せる友達は、あんまりいない。…アンタは別。…今のなし"},
      weekend:{1:"pout|休み？バイト。…あと、たまにゲーセン", 3:"shy|たまに休みがあると、何していいかわかんなくなる。…誘ってくれても、いいけど"},
      sleep:{1:"pout|朝は別に平気。…バイトで慣れてるし", 3:"shy|夜は、ラブコメ観てたらすぐ夜中になる。…今の、聞かなかったことにして"},
      lunchQ:{1:"pout|購買のパン。…争奪戦、ほんと無理", 3:"pout|今日はおにぎり。…自分で握ったやつ。形が変とか言うな"},
      cookQ:{1:"pout|…普通。…プリンなら作れる", 3:"shy|プリンの作り方は、兄貴に教わったの。…今度、作ってきてあげてもいいけど。…余ったらね"},
      goodPoint:{1:"pout|…ない。…強いて言えば、根性はある", 3:"pout|一回決めたら、やめないとこ。…バイトも、ラテアートも"},
      badPoint:{1:"pout|は？ないし", 3:"shy|…すぐ顔に出るとこ。…って、言わせんな"},
      worry:{1:"pout|悩み？…別に", 3:"troubled|…言いたいこと、ちゃんと言えないこと。…なんでもない"},
      stress:{1:"pout|クレーンゲーム。…取れたら、全部どうでもよくなる", 3:"shy|取れなかった日は、帰ってプリン食べる。…それでもだめな日は、…アンタと話すと、まあ、少しは"},
      childhood:{1:"pout|…兄貴の後ろばっかりついて回ってた。…今は絶対しないけど", 3:"shy|兄貴が作ったプリンが、世界で一番おいしいと思ってた。…今もちょっと思ってる"},
      middleSchool:{1:"pout|中学？…バスケ部。…すぐやめたけど", 3:"pout|先輩が怖くてやめたの。…体育のバスケは、今でもちょっと好き"},
      dream:{1:"pout|は？なんでアンタに言わなきゃいけないわけ", 3:"shy|…自分の喫茶店、持ちたい。小さくていいから、常連さんがいるような。…笑ったら、ほんとに怒るから"},
      type:{1:"pout|は？なんでアンタに言わなきゃいけないわけ？…内緒", 3:"shy|…困ってるときに、黙って助けてくれる人。…それだけ。べ、別に誰かのことじゃないから"},
      firstLove:{1:"pout|は？言うわけないでしょ", 3:"shy|…言わない。…最近の話だし。…あ、今のなし"},
      idealDate:{1:"pout|は？なんでアンタに言わなきゃいけないわけ", 3:"shy|…夏祭りで、花火見て…って、なに言わせんの"},
      loveExp:{1:"pout|は？いないし。…告白とか、たまに断ってるだけ", 3:"shy|…彼氏とか、いたことない。…好きな人とじゃなきゃ、意味ないし"}
    },
    secret:{1:"pout|秘密？…言うわけないでしょ", 3:"shy|…実は、ぬいぐるみが部屋にいっぱいある。…誰にも言わないでよ", 4:"shy|…去年のこと。…アンタは、覚えてないと思うけど。…なんでもない", 5:"shy|…1年のとき、バイト先で困ってたウチを、アンタが助けてくれたの。…覚えてないでしょ。…ウチは、ずっと覚えてたんだから"}
  };
  /* 質問の中身（hard：何が大変／fun：楽しいこと／now：最近どう・今日の〜どうだった／if：もしも）に合わせた答え。_if：種類の分からない「もしも」の質問 */
  const ASPECT_BAITO = {
    rain:{1:"pout|雨の日は、お客さん少ないから暇。…その分、ラテアートの練習できるけど", 3:"smile|雨の日は暇なの。…窓の外見ながらラテアートの練習するの、けっこう好き"},
    hard:{1:"pout|…混む時間は地獄。…あと、注文を何回も変える客とか", 3:"pout|…ラテアートがうまくいかない日が、いちばんへこむ。…でも、やめないけど"},
    fun:{1:"pout|…別に。…常連さんに『おいしい』って言われるのは、まあ、悪くない", 3:"shy|…ラテアートがきれいにできた日。…写真撮って、こっそり見返してる。…誰にも言わないでよ"},
    now:{1:"pout|…最近？普通。…新作のケーキが出て、ちょっと忙しいくらい", 3:"pout|…最近、ハートが前よりきれいに描けるようになった。…別に、自慢じゃないけど"},
    if:{1:"pout|…バイトしてなかったら？…家でゴロゴロしてるだけでしょ", 3:"pout|…バイトがなかったら、放課後ひまで…。…アンタと遊んでたかもね。…今の、なし"},
    since:{1:"pout|…高1の春から。だから、もう1年ちょっと", 3:"pout|…高1の春から。最初はお皿もまともに運べなかったけど。…今はまあ、それなり"},
    who:{1:"pout|…店長？おじいちゃん。無口だけど、コーヒーはめちゃくちゃうまい", 3:"pout|…店長は、ウチのラテアートを一番最初にほめてくれた人。…まあ、尊敬はしてる"}
  };
  const ASPECTS = {
    baito:ASPECT_BAITO,
    baitoWhyQ:ASPECT_BAITO,
    dream:{if:{1:"pout|…もしなんでもなれるなら？…言わない", 3:"shy|…なんでもなれるなら、自分の喫茶店のマスター。…前にも言ったでしょ"}},
    club:{if:{1:"pout|…部活？入るとしたら…家庭科部とか。…別に、お菓子作りたいとかじゃないし", 3:"shy|…もし部活に入るなら、家庭科部。…ケーキとか、作ってみたいし。…笑うな"}},
    study:{
      hard:{1:"pout|…数学。…あれは人間がやるもんじゃない", 3:"pout|…数学の公式、覚えたそばから消えてく。…アンタ、得意なら教えなさいよ"},
      now:{1:"pout|…最近？テスト前だから、一応やってる。…一応ね", 3:"pout|…最近は、バイトの休憩中に単語帳見てる。…意外とか言うな"}
    },
    hobby:{fun:{1:"pout|…コーヒーの匂い、落ち着くから。…それだけ", 3:"shy|…ミルクの泡で、絵が描けるとこ。…失敗しても、飲めば消えるし"}},
    _if:{1:"pout|…もしもの話とか、考えたことない。…アンタはどうなの", 3:"pout|…そんなの、その時になんないと分かんないし。…アンタなら、どうすんの"}
  };
  /* 冗談・ヒロインのこと（ほめる・からかう）への返し。tease・praise：話題に答えずに美也子のことを言ったとき（段階ごと）。
     teaseLead・praiseLead・jokeLead：話題に答えていて、反応の前に言うひとこと */
  /* ヒロインの話題の中身を聞かれたとき（2026-10-26。conversation.js の answerTopicQuestion）。any：話題に答えを書いていないとき、back：話題の問いかけをもう一度（{q}） */
  const TOPIC_ASK = {
    any:{1:["pout|…なんでそこ聞くの。…別に、どうでもいいでしょ"], 3:["shy|…そこ、気になるんだ。…今度、教えてあげてもいいけど"]},
    back:{1:"pout|…で、{q}"}
  };
  /* この会話の記録を参照するときのセリフ（2026-10-26。conversation.js の「この会話の記録」）。{word}：さっき話に出た言葉、{thing}：主人公が言った物、{old}：前の答え */
  const RECALL = {
    her:{1:["pout|…{word}の話、覚えてたんだ。…ふーん", "pout|…{word}？…アンタ、ちゃんと聞いてたんだ"],
      3:["shy|…{word}の話、覚えてたんだ。…別に、うれしくないし", "shy|…{word}のこと、覚えてたの？…ふーん。…やるじゃん"]},
    self:{1:["pout|…{thing}でしょ。聞いてたって"], 3:["tease|…{thing}でしょ。何回言うの。…覚えてるって"]},
    selfNone:{1:["pout|…聞いてたって"], 3:["tease|…聞いてたってば。ウチを何だと思ってんの"]},
    again:{1:["pout|…{thing}、さっきも言ってた。どんだけ好きなの"], 3:["tease|…また{thing}？アンタ、それしかないわけ？"]},
    changed:{1:["pout|…は？さっき{old}って言ってたじゃん。…{thing}もなの？"], 3:["tease|…さっき{old}って言ってなかった？…適当すぎ。…まあ、{thing}もいいけど"]},
    combine:{1:["pout|…{old}に{thing}ね。…アンタの好み、なんとなく分かってきた"], 3:["tease|…{old}に{thing}。…アンタの好きなもの、覚えちゃったじゃん"]},
    link:{1:["pout|…さっきの{thing}で思い出したけど"], 3:["pout|…そういえば、さっき{thing}って言ってたじゃん。…それで思い出したんだけど"]},
    beatPre:{1:["pout|…{thing}ね"], 3:["smile|…{thing}ね。悪くないじゃん"]},
    request:{1:["pout|…{word}？…まあ、気が向いたらね"], 3:["shy|…{word}？…しょうがないな。今度ね。…約束だから"]}
  };
  const HER_REACT = {
    tease:{1:["pout|…は？違うし。…なんでそう思うわけ", "pout|…勝手に決めないでよ"], 3:["shy|…うるさい。…ちょっとだけ、当たってるけど", "pout|…アンタにだけは言われたくないんだけど"]},
    praise:{1:["shy|…は？な、なに急に。…別に、うれしくないし", "pout|…お世辞とか、いらないんだけど"], 3:["shy|…っ、急にそういうこと言うな。…バカ", "shy|…ふん。…まあ、一応、聞いといてあげる"]},
    teaseLead:["pout|…は？なにそれ", "pout|…ケンカ売ってんの？"], praiseLead:["shy|…は？ウ、ウチのこと？", "shy|…な、なに急に"],
    jokeLead:["pout|…バカじゃないの", "tease|…ぷっ。なにそれ", "pout|…はあ。アンタってほんと"]
  };
  /* フリー会話（会話フェーズのあと。好感度は動かない）のセリフ。choices は主人公の選択肢、endLine は終わるボタンを押したときの主人公のセリフ */
  const FREE_TALK = {
    offer:{1:"pout|…まだ時間あるけど。…もうちょっとだけ、話してく？別に、どっちでもいいけど", 3:"shy|…ねえ。もうちょっとだけ、話してかない？…べ、別に寂しいとかじゃないから"},
    choices:['もうちょっと話していこうぜ', '今日はここまでにしとく'],
    start:{1:"pout|…ふーん。じゃあ、なんか話しなさいよ", 3:"shy|…うん。…で、何話す？"},
    tired:"surprised|…あ、もうこんな時間じゃん。…ウチ、そろそろ行かなきゃ",
    angry:"pout|…は？もういい。…帰る",
    endLine:'じゃ、そろそろ行くわ',
    /* 夏祭りのことを聞かれた・誘われたとき（仲良し度で言い方が変わる。エンディングの決まり方は変えない） */
    festival:{
      ask:{1:"pout|…夏祭り？店の屋台の手伝い。行くっていうか、働きに行くの", 4:"shy|…行くよ。…屋台が終わったら、ちょっとだけ時間ある、かも"},
      invite:{1:"pout|は？一緒に？…ウチ、屋台の手伝いだから。…勝手に来れば", 3:"pout|…屋台の手伝いがあるの。…終わるまで待っててくれるなら、考えてあげてもいいけど", 4:"shy|…屋台、早めに上がれるように店長に頼んでみる。…鳥居のあたりで待ってなさいよ"}},
    /* 分からない質問へのやわらかい返し（意味で読み取るAIがないとき） */
    unknownQ:{1:"pout|…なにそれ。…よくわかんないけど、また今度ね",3:"pout|…急に言われても困るんだけど。…また今度、気が向いたら話す"}
  };
  /* 組み合わせの話題を、話題の一覧に加える */
  TOPICS.push(...COMBO_TOPICS);
  return {HERO, START_AFF, QUIRKS, DEEP, FREE_TALK, BEATS, LINK_LEAD, HER_REACT, RECALL, TOPIC_ASK, ASPECTS, PROFILE, HINTS, VARIANTS, DATE_REACT, NG_AFTER, GREET, GREET_MET, QPROMPT_MET, QPROMPT, TOPIC_VOCAB, QUESTION_VOCAB, ANSWER_VERBS, RELATED_REACT, RELATED_DEFAULT, ASKBACK_ACK, NICHE_CAT_REACT, NICHE_PLACE_REACT, NICHE_REACT,
    RELISTEN_REACT, RELISTEN_ASK, RELISTEN_IGNORED, OPINION_REACT, OPINION_BACK, WHY_REACT, GIVEUP_REACT, NOT_ANSWER_REACT, OFFTALK, CROSS_REACT, SPECIAL_REACT, NONCOMMIT_REACT, BOKE,
    VAGUE_ANS_REACT, OPEN_REACT, EMPTY_LIKE_REACT, CONTRA_REACT, FAMOUS_REACT, FAMOUS_Q, PROBE_KNOWN_Q, HERO_LIKES, HERO_SCARED, PROBE_ASK_KNOWN, PROBE_ASK_UNKNOWN, PROBE_RETRY, PROBE_REACT,
    LEARNED_REACT, LEARNED_ASK, UNRELATED_REACT, KNOWN_ASKBACK, TOPIC_SUBJECT, TOPIC_REVEALS, AGAIN_ANSWER, AGAIN_DEFAULT, ALREADY_ANSWERED_FACT, ALREADY_ANSWERED, HURT_LEAD, QPROMPT_HURT,
    SUBJECT_LINKS, TRAIT_GREET, outsideScene, OUTSIDE_HELLO_SAME, OUTSIDE_HELLO, OUTSIDE_SMALLTALK, EPISODES, PROMISES, PAST_ANSWER, PAST_UNKNOWN, TOPIC_RETRY, TOPIC_RETRY_DEFAULT, LATE_BACK,
    TOPIC_LEADS, TOPIC_LEAD_DEFAULT, QPROMPT_MID, FAREWELL_LEADS, FAREWELL, NG_REACT, FALLBACK, STATEMENT, GENERIC_REACT, EVENTS, TOPICS, COMBO_SUBJECTS, COMBO_TEMPLATES, COMBO_SKIP,
    COMBO_BLOCK_BY_QUESTION, COMBO_TOPICS, GEN_NEEDS, GEN_MOODS, MOOD_EXPR, GEN_SUBJECTS, FUN_ASKBACK, QUESTIONS, PERSONALITY, FAMILIAR, MANNER_HINT, OFF_CONSULT, OFF_ASKBACK, PARROT_REACT,
    REPEAT_REACT, REPEAT_REACT2, CONFUSED_REACT, LIST_REACT, ASKED_REACT, COLD_HINT, SPEECH_ACTS, TOPIC_REACT, INVITE_CTX_REACT, INVITE_NOCTX_REACT, SORE_CTX_REACT, VAGUE_NOCTX, MEETINGS, BOND_SCENES};
});

;
/* ===== characters/reika.js ===== */
/* =========================================================
   キャラクター：橘 麗華（たちばな れいか）
   高飛車なお嬢様。令嬢として気品ある振る舞いをしているが、周りはイエスマンとお金目当ての人ばかりで、
   自分の在り方に疑問を持っている。信用できる人を探している。
   一人称「わたくし」、主人公は「あなた」（仲良くなると「〇〇さん」も）。最初から「知り合い」（好感度25）。
   主人公とは、知り合いだがお互いに敵対視している。顔を合わせるととげのある言い合いになる（主人公は「麗華」と呼び捨て）。
   仲良くなると、言い合いはそのままで、お互いを信頼するようになる。
   ・こちらに質問することが多い（1回の会話で話題を2つ振る：QUIRKS.plan）。話題の多くは「あなたはどう思いまして？」
   ・意見を聞いた話題（opinion:true）で、同意するだけの返事が続くと減点。反論や自分の考えを喜ぶ（QUIRKS.yesMan）
   ・お世辞・ごますり、お金や家柄で語られるのが嫌い。家柄やお金で決めつける言葉はNG
   ・Lv4から、信用している素振りがこぼれる（QUIRKS.dereSlip）
   セリフの書式は "表情|セリフ"。表情 proud は「すまし顔」。{name} は主人公の名前。
   レベル別のセリフは {1:"...", 3:"..."} のように書き、そのレベル以下で一番近いものが使われる。配列はランダム。
   ========================================================= */
registerCharacter('reika', () => {
  /* 名前：呼びかけ・名前呼び・名前の間違いの判定に使う */
  const HERO = {
    full:'橘 麗華', given:'麗華', family:'橘', givenKana:'れいか', familyKana:'たちばな',
    /* 下の名前と名字の書き方（漢字・ひらがな）。呼びかけの判定に使う */
    givenAlias:['麗華','れいか'], familyAlias:['橘','たちばな'],
    /* 間違えやすい名前（言われたら「名前が違う」と反応する） */
    wrongNames:['立花','たちはな','麗香','玲華','礼華','麗佳','令華'],
    /* 主人公の呼び方（画面の案内などに使う） */
    callsPlayer:'{name}さん',
    /* テスト画面の紹介・キャラ設定・試しやすい例文 */
    meta:'2年A組・帰宅部（家で華道とバイオリンの稽古）',
    notes:[
      '2年A組。帰宅部で、放課後は家で華道とバイオリンの稽古。送り迎えは家の車',
      '高飛車なお嬢様。周りはイエスマンとお金目当ての人ばかりで、自分の在り方に疑問を持っている。信用できる人を探している',
      '一人称は「わたくし」、主人公は「あなた」（仲良くなると「〇〇さん」も）。「〜かしら」「〜ですわね」',
      '最初から「知り合い」（好感度25）。仲良くなっても口調は変わらないが、Lv4から信用している素振りがこぼれる',
      '主人公とは知り合いだが、お互いに敵対視している。会えばとげのある言い合いになる（主人公は「麗華」と呼び捨て）。仲良くなると、言い合いはそのままで、お互いを信頼するようになる',
      'こちらに質問することが多い（1回の会話で話題を2つ振ってくる）。話題の多くは「あなたはどう思いまして？」',
      '意見を聞かれて同意するだけだと、1回目は点数なし、2回続くと減点。反論や自分の考え（理由つきならなお良い）を喜ぶ',
      '好き：紅茶（自分で淹れる）、華道、バイオリン、恋愛小説。本当は駄菓子・コンビニの新作スイーツ・ハンバーガーなど庶民的なものに憧れている',
      '苦手：お世辞・ごますり、人混み、虫',
      '姉と兄がいる。誕生日は10月3日（てんびん座）、AB型、身長170cm',
      '喜ぶ：反論・本音、気遣い、庶民的な遊びに誘われる　嫌がる：お世辞、同意するだけ、お金や家柄で語る、「麗華様」',
      'NG：家柄やお金で決めつける言葉（「どうせ金持ちでしょ」「親の七光り」など）',
      '秘密：卒業後の留学が家の方針で決まっていて、自分で選んだことが一度もない。買い食いやゲームセンターに行ったことがない'
    ],
    examples:['橘さんの趣味は？','紅茶ってよく飲むの？','それは違うと思うな、だって…','さすが麗華様！','買い食いしたことある？','今度ハンバーガー食べに行こうよ','夏祭り行ったことある？','どうせお金持ちなんでしょ','正直に言うと、俺はそう思わない','麗華って呼んでいい？']
  };
  /* 最初の好感度（知り合いから始まる） */
  const START_AFF = 25;
  /* デートの誘いへの返事（好感度80以上で成功） */
  const DATE_REACT = {ok:"shy|…わたくしを、夏祭りに？…ふふ、よろしくてよ。土曜の6時、神社の鳥居の前で。…初めての夏祭り、あなたがちゃんと案内してくださいね", hold:"proud|あら、わたくしを誘うなんて、いい度胸ですわね。…もう少し、あなたのことを知ってからにいたしますわ"};
  /* NGの質問のあと、話を変えるひとこと */
  const NG_AFTER = "cold|…失礼な方。話を変えますわ";

  /* あいさつ：主人公とは知り合いだが、お互いに敵対視している。段階1〜2はとげのある言い方、3は言い合いを楽しむ、4は信頼がにじむ */
  const GREET = {
    1:["cold|……何か御用かしら","cold|……あら、あなた。わたくしに何か？"],
    2:["proud|……また、あなたですの","proud|あら。懲りずに、またいらっしゃいましたのね","proud|……何か御用？手短にお願いしますわ"],
    3:["tease|あら、また来ましたのね。今日はどんなお話を聞かせてくださるのかしら","tease|ふふ、懲りない方ですこと。……ごきげんよう","proud|ごきげんよう。……ちょうど、あなたの意見を伺いたいことがありましたの"],
    4:["smile|……あなたを待っていた、とは言いませんわよ。……ごきげんよう","proud|ごきげんよう、{name}さん。……今日も、遠慮なく意見してくださる？","shy|……あなたの顔を見ると、なぜか少し安心しますの。腹立たしいことに"]
  };
  /* 前に会ったことがあるとき（2回目以降の会話）で、関係が冷えている（Lv1）ときの挨拶と質問のうながし */
  const GREET_MET = {1:["cold|……あら、あなた","cold|……また、あなたですの","cold|……何か御用？"]};
  const QPROMPT_MET = {1:["cold|……それで、何の御用かしら","cold|……ご用件をどうぞ"],2:["proud|……それで、わたくしに何か聞きたいことでも？","proud|……黙っていないで、何かおっしゃってくださる？"]};
  const QPROMPT = {
    1:["cold|……それで、何の御用かしら？","proud|……ご用件をどうぞ。手短にお願いしますわ"],
    2:["proud|……あなたからも、何か聞いてくださってよろしくてよ。答えるかどうかは別ですけれど","proud|……黙っていらっしゃるのね。わたくしに、何か聞きたいことでもおありかしら？","proud|……それで、あなたはわたくしに何か聞きたいことがおありかしら？"],
    3:["proud|……今度は、あなたの番ですわ。受けて立ちますわよ","tease|ふふ、わたくしに聞きたいこと、ありますでしょう？遠慮なさらずに","proud|……あなたの質問なら、答えて差し上げてもよろしくてよ"],
    4:["smile|……何でも聞いてくださいな。あなたになら、答えますわ","shy|……あなたの聞きたいこと、聞かせてくださる？","proud|質問の時間ですわ。……今日は特別に、正直に答えて差し上げます"]
  };
  /* ---------- 話題に関係ある言葉（点数は付けず、「関係ない返事」かどうかの判定に使う） ---------- */
  const TOPIC_VOCAB = {
    today:['今日','購買','車','迎え','渋滞','図書室','小説','さすが','虫','ベンチ','小テスト','満点','コンビニ','先生','稽古','バイオリン','大変','疲れ','いいな','ラッキー','すごい','面白','お疲れ'],
    lesson:['稽古','華道','バイオリン','先生','完璧','疲れ','休','無理','やめ','好き','楽しい','自分','頑張','がんば','気持ち','つら','大変','毎日'],
    sports:['スポーツ','運動','部','試合','練習','やってる','やってた','してる','してた','体育','乗馬','馬','テニス','苦手','得意','見る','観る'],
    konbini:['コンビニ','新作','スイーツ','入った','行った','プリン','アイス','おにぎり','肉まん','一度も','連れて','案内','おいし','甘'],
    exam:['期末','テスト','点','勉強','数学','英語','国語','理科','社会','上位','赤点','成績','勝','負け','頑張'],
    tease:['話しかけ','目的','楽しい','面白','話したい','気になる','偶然','たまたま','意見'],
    kaigui:['買い食い','一度も','笑','おかしい','変','連れて','案内','屋台','コンビニ','食べ','秘密','内緒'],
    future:['留学','卒業','家','方針','決め','選','従','自分','進路','将来','気持ち','伝え','話し合','味方','応援'],
    matsuri:['夏祭り','祭り','土曜','案内','一緒','行ったこと','初めて','屋台','花火','浴衣'],
    tea:['紅茶','ストレート','ミルク','砂糖','レモン','香り','飲','淹れ','コーヒー','緑茶','茶葉'],
    uniform:['制服','地味','派手','似合','デザイン','リボン','ネクタイ','色','スカート','ブレザー','好き','嫌い','シンプル'],
    money:['お金','買えない','買える','時間','友情','友達','信頼','気持ち','思い出','愛','心','健康','家族','ある','ない'],
    novel:['小説','恋愛','結末','悲恋','ハッピーエンド','身分','別れ','結ばれ','切ない','美しい','読'],
    matsuriTalk:['夏祭り','祭り','人混み','屋台','花火','りんご飴','浴衣','楽しい','雰囲気','行ったこと','一緒'],
    heat:['夏','暑','日焼け','虫','嫌い','好き','花火','海','プール','スイカ','アイス','かき氷','日傘'],
    flower:['花','薔薇','バラ','百合','ゆり','上品','派手','好き','華道','花屋','ひまわり','桜'],
    rival:['花芽','瑞希','平等','特別','優しい','誰にでも','すごい','尊敬','うらやま'],
    friend:['友人','友達','利害','損得','楽しい','信頼','一緒','本当の'],
    yesman:['そうですわね','さすが','正しい','おかしい','意見','言うべき','友達','本当','つまらない'],
    lunch:['昼','お昼','ご飯','ごはん','食べ','弁当','購買','パン','三段','多すぎ'],
    weekendPlan:['週末','土曜','日曜','休み','予定','稽古','華道','バイオリン'],
    summerPlan:['夏休み','予定','別荘','避暑','海','プール','花火','祭り','旅行','バイト','宿題'],
    rain:['雨','傘','濡れ','帰','天気','車','迎え','止','降','走','送','入','折りたたみ','コンビニ','タオル'],
    violin:['バイオリン','発表会','指','練習','止まる','先生','聴','弾','楽しむ','緊張'],
    nickname:['呼','名前','麗華','橘','さん','様','呼び捨て','恥ずかし','照れ'],
    promise:['約束','覚え','楽しみ','いつ','予定','行','忘れ'],
    memory:['覚え','好き','言った','前に','まだ','最近']
  };
  const QUESTION_VOCAB = {
    today:['今日','授業','テスト','体育','購買','先生','いいこと','何も','特に','楽しかった','疲れ','大変'],
    type:['人','タイプ','優し','好き','性格','正直','意見','一緒','笑顔','年上','年下','面白','真面目'],
    food:['食べ','好き','料理','おいし','美味','ご飯','好物','味','甘','辛','麺','肉','魚','野菜'],
    hobby:['趣味','好き','ハマ','はま','やってる','してる','休み','ゲーム','読','見','観','聴','作','集め'],
    club:['部','帰宅','入って','やってる','運動','文化','マネージャー'],
    keiko:['稽古','華道','バイオリン','習い事','大変','すごい','楽しい','頑張','聴'],
    tea:['紅茶','お茶','飲','淹れ','ミルク','砂糖','コーヒー','好き'],
    konbiniQ:['コンビニ','買い食い','駄菓子','ハンバーガー','ゲーセン','行く','連れて','案内','おすすめ'],
    study:['得意','苦手','教科','科目','勉強','好き','数学','英語','国語','理科','社会','全部'],
    weekend:['休み','寝','出かけ','遊','家','ゲーム','買い物','友達','バイト','部活','ゴロゴロ','ダラダラ','散歩','勉強'],
    testResult:['テスト','期末','点','できた','だめ','ミス','難し','簡単','自信','勉強','まあまあ','赤点'],
    movieQ:['映画','好き','観','見','ジャンル','アクション','恋愛','ホラー','アニメ','邦画','洋画','シリーズ'],
    music:['曲','音楽','歌','聴','聞','バンド','好き','歌手','アーティスト','クラシック','バイオリン'],
    gameQ:['ゲーム','やって','プレイ','好き','ハマ','面白','ゲーセン','チェス'], bookQ:['本','読','漫画','マンガ','小説','好き','ハマ','面白','恋愛小説'], animeQ:['アニメ','観','見','好き','ハマ','面白'],
    family:['兄','姉','弟','妹','一人っ子','家族','いる','いない','兄弟','姉妹'],
    birthday:['月','日','誕生日','生まれ','夏','冬','春','秋'],
    dream:['夢','将来','なりたい','仕事','大学','進路','決まって','やりたい','留学','自分で']
  };
  /* 「〜をやってる」「〜が好き」の形から答えを拾う話題と、その動詞 */
  const ANSWER_VERBS = {
    sports:['やって','して','習って','部','ハマって','はまって','好き','すき'], club:['部','会','サークル','やって','入って'],
    hobby:['やって','して','ハマって','はまって','好き','すき','集めて','出てる','撮る','撮って','聴く','通って','趣味','かな','だよ','です'], movieQ:['好き','すき','観','見','ハマって','かな'],
    music:['好き','すき','聴','聞','ハマって','かな'], gameQ:['やって','して','やる','プレイ','好き','すき','かな','ハマって'],
    bookQ:['読ん','読む','好き','すき','かな','ハマって'], animeQ:['観','見','好き','すき','かな','ハマって'], weekend:['して','行って','やって','見て','観て'], food:['好き','すき','食べ','かな','だよ']
  };
  /* 点数の付く言葉はないが、話題に関係ある返事をされたときの反応 */
  const RELATED_REACT = {
    today:{1:"proud|…ええ、そういうことですわ",3:"proud|…ええ。…聞いてくださって、ありがとう"},
    lesson:{1:"troubled|…ええ。少し、ですけれど",3:"troubled|…ええ。…あなたに話すと、少し楽になりますわね"},
    sports:"proud|…そう。意外ですわね",
    konbini:"proud|…そういうものなのね",
    exam:"proud|…ふうん。そういうものかしら",
    tease:"proud|…ふうん？…まあ、そういうことにしておきますわ",
    kaigui:"shy|…ええ。…少し、恥ずかしいのですけれど",
    future:"troubled|…ええ。…そうなのですわ",
    matsuri:"shy|…それで、どうなのかしら",
    tea:"proud|…ええ。紅茶は奥が深いのですわ",
    uniform:"proud|…なるほど。そういう見方もありますわね",
    money:"proud|…ふうん。あなたは、そうお考えなのね",
    novel:"proud|…ええ。そういう読み方もありますわね",
    matsuriTalk:"proud|…そういうもの、なのかしら",
    heat:"proud|…それでも、暑いものは暑いですわ",
    flower:"proud|…花は、見る人によって違いますものね",
    rival:"proud|…そう。あなたは、そう思うのね",
    friend:"proud|…そういうもの、なのかしら",
    yesman:"proud|…ええ。わたくしも、ずっと考えておりますの",
    rain:"troubled|…困りましたわね",
    violin:"troubled|…ええ。どうしたものかしら",
    nickname:"shy|…別に、無理にとは申しませんけれど",
    promise:"proud|…ええ、約束ですわよ"
  };
  const RELATED_DEFAULT = {1:"proud|……ええ、まあ、そうですわね",3:"proud|……ええ、そうですの"};
  const ASKBACK_ACK = {1:["proud|……そう。覚えておいて差し上げますわ","proud|……ふうん。あなたにしては、意外ですわね","proud|……なるほど。あなたの弱みを、ひとつ握りましたわ"],3:["smile|……そうなのね。覚えておきますわ","tease|……いいことを伺いましたわ。今度、からかって差し上げます","smile|……ふふ、あなたらしいですわね"]};
  const NICHE_CAT_REACT = {1:"surprised|{niche}というのは、{cat}ですの？…存じませんでしたわ。お詳しいのね",3:"proud|{niche}は{cat}なのですね。…そういうものがお好きなの。今度、教えてくださる？"};
  const NICHE_PLACE_REACT = {1:"surprised|{place}の{niche}？…そんなところまでご存じなのね。少し、行ってみたい気がしますわ",3:"proud|{place}の{niche}？…お詳しいのね。…今度、案内してくださってもよろしくてよ"};
  const NICHE_REACT = {1:"proud|{niche}？…聞いたことがありませんわ。あなた、変わったことにお詳しいのね",3:"proud|{niche}？…あなたって、そういうことにお詳しいのね。今度教えてくださる？"};
  const RELISTEN_REACT = {1:"proud|…きちんと聞いていてくださる？…ですから",3:"tease|もう、ちゃんと聞いていてくださいな。…ですから"};
  const RELISTEN_ASK = {1:"proud|…ですから、",3:"proud|もう、ちゃんと聞いていてくださいな。"};
  const RELISTEN_IGNORED = {1:"cold|…もう結構ですわ",3:"proud|もう、ちゃんと聞いていてくださいな"};
  const OPINION_REACT = {1:"proud|わたくし？…それを、あなたに伺っているのですけれど",3:"tease|わたくし？…質問に質問で返すなんて、ずるい方ですわね"};
  const OPINION_BACK = {1:"proud|…それで、あなたは？",3:"tease|…さあ、次はあなたの番ですわ"};
  const WHY_REACT = {1:"proud|なぜって…理由が必要かしら",3:"proud|なぜって…あなたの意見を聞いてみたかったから、ですわ。…いけませんこと？"};
  /* 聞き直せないまま話が終わるときのひとこと */
  const GIVEUP_REACT = {1:["cold|…答えてくださらないのね。結構ですわ","proud|…では、また今度伺いますわ","proud|…言いたくないのでしたら、無理にとは申しませんわ"],3:["proud|…はぐらかしましたわね。次は逃がしませんわよ","tease|…ずるい方。また今度、きちんと聞かせていただきますわ","proud|…まあ、よろしいですわ。また今度"]};
  /* 麗華が質問したのに、答えになっていない返事（相づち・「がんばれ」など）だったとき */
  const NOT_ANSWER_REACT = {1:["proud|…それで、あなたのお考えは？","proud|…ええ。それで？"],3:["tease|…それで、あなたは？","proud|…聞いてくださるのはうれしいのですけれど、答えは？","proud|…ええ、ええ。それで、あなたのご意見は？"]};
  /* ---------- 話題に沿わない返事への反応（話題の種類・返事の内容で変える） ---------- */
  const OFFTALK = {
    /* 笑っているだけ（草、w、😂） */
    laugh:{
      consult:{1:"cold|…笑うところではありませんわ",3:"sad|…わたくし、真剣にお話ししているのですけれど"},
      other:[{1:"proud|…何がおかしいのかしら？",3:"tease|…何を笑っていらっしゃるの？"}, {1:"proud|…今の、笑うところでしたの？",3:"tease|急に笑って。…思い出し笑いかしら？"}]
    },
    /* 眠い */
    sleepy:{
      consult:{1:"cold|…眠い？わたくしの話は、そんなに退屈ですの？",3:"sad|…眠い、ですって。わたくし、真剣に話していましたのに"},
      other:{1:"proud|眠いの？…だらしのない方",3:"tease|眠いの？…わたくしの話は子守歌ではありませんわよ"}
    },
    /* お腹すいた */
    hungry:{
      consult:{1:"cold|…お腹がすいた？今、それですの？",3:"proud|…今それをおっしゃる？わたくし、まじめに話していましたのに"},
      other:{1:"proud|お腹がすいたの？…子どもみたいですわね",3:"tease|お腹がすいたの？…わたくしの話より食べ物ですのね"}
    },
    /* 関係ない物の名前が入っている（「メロンパン食べたいな」など） */
    word:{
      consult:[{1:"cold|…{offword}？なぜ今、それですの？",3:"proud|…{offword}？わたくし、真剣に話していたのですけれど"}, {1:"proud|…{offword}？わたくしの話、聞いていらして？",3:"sad|…{offword}のお話は後で伺いますわ。今はわたくしの話を聞いてくださる？"}],
      asks:[{1:"proud|…{offword}？それが答え、ですの？",3:"tease|{offword}？…わたくしの質問の答えになっていまして？"}, {1:"proud|{offword}…？意味が分かりませんわ",3:"proud|なぜ急に{offword}ですの？わたくしの質問、聞いていらして？"}],
      tease:{3:"tease|{offword}？…今、話をそらしましたわね"},
      chat:[{1:"proud|…{offword}？急にどうなさったの？",3:"tease|{offword}？なぜ急に？…あなたって、自由な方ですわね"}, {1:"proud|{offword}…？…何の話でしたかしら",3:"tease|{offword}、ですって。…今それをおっしゃる？"}]
    },
    /* その他の関係ない話 */
    general:{
      consult:[{1:"cold|…なぜ今、そのお話ですの？",3:"proud|…わたくし、真剣に話していたのですけれど"}, {1:"proud|…わたくしの話、聞いていらっしゃらなかったのね",3:"sad|…今、わりと大事なお話をしていたのですけれど"}],
      asks:[{1:"proud|…それは、答えになっていないのではなくて？",3:"tease|…わたくしの質問の答えになっていませんわよ"}, {1:"proud|…わたくし、何か伺いましたわよね？",3:"proud|…わたくしの質問は、どこへ行ったのかしら"}],
      tease:{3:"tease|…今、話をそらしましたわね"},
      chat:[{1:"proud|…急に、どうなさったの？",3:"tease|急にどうなさったの？…あなたって、本当に自由な方ですわね"}, {1:"proud|…話が飛びすぎですわ",3:"tease|今の話から、それ？…あなたの頭の中は、どうなっているのかしら"}]
    },
    /* 関係ない返事が何度も続いたとき */
    again:{1:"cold|…先ほどから、わたくしの話をきちんと聞いていらして？",3:"cold|…あなた、先ほどから話がまったくかみ合っていませんわよ"}
  };
  /* 組み合わせの話題で、別の題材の答えをされたとき */
  const CROSS_REACT = {1:"proud|{cross}？…それは{crossword}のお話でしょう？わたくしが伺ったのは{word}ですわ",3:"tease|{cross}は{crossword}ではなくて？…{word}のお話ですわよ"};
  const SPECIAL_REACT = {
    /* 2026-10-26 追加：ネットの言葉で笑った（laugh）・気まずい別れのあとの謝罪（sorryRepair）・前のことの謝罪（sorryPast）・図星のいじり（bluff）・頼みごと（request） */
    laugh:{1:"proud|くさ……？　ああ、笑っていらっしゃるのね。ネットの言葉というものは、難しいですわ",3:"tease|…また『草』ですの？　ふふ、わたくしも覚えてしまいましたわ"},
    sorryRepair:{1:"cold|……謝罪は受け取りますわ。…二度目はありませんことよ",3:"shy|……もう、いいですわ。…あなたが頭を下げるなんて、珍しいものを見ましたもの"},
    sorryPast:{1:"proud|……あら。殊勝な心がけですこと",3:"smile|……ふふ、気になさっていたのね。…もう、よろしくてよ"},
    bluff:{1:"surprised|な、何をおっしゃっているの！？…わ、わたくしは、いつも通りですわ！",3:"shy|……っ。あ、あなたにだけは、見抜かれたくありませんでしたのに…！"},
    offer:{1:"proud|…わたくしに、手助けが必要に見えまして？…お気持ちだけ、いただいておきますわ",3:"shy|……では、お言葉に甘えますわ。…今回だけ、ですわよ"},
    walkHome:{1:"proud|迎えの車がありますの。…お気持ちだけ、受け取っておきますわ",3:"shy|……車には、少し待つように言っておきますわ。…門までなら、ご一緒しますわ"},
    request:{1:"cold|わたくしに指図なさるおつもり？…お断りですわ",3:"proud|……あなたの頼みでしたら、考えて差し上げなくもありませんわ"},
    bye:{1:"proud|…あら、もう行かれますの",3:"sad|…もう行ってしまわれるの？…いえ、引き止めるつもりはありませんわ"},
    quit:{1:"cold|…わたくしとの話は、つまらなかったのかしら",3:"sad|…もうおしまい？…わたくしと話すのは、つまらなかったかしら"},
    meta:{1:"proud|{offword}？…何のことかしら。遊戯のお話？",3:"tease|{offword}って…あなた、ときどき不思議なことをおっしゃるのね"},
    wrongName:{1:"cold|…橘ですわ。橘 麗華（たちばな れいか）。同じクラスですのに、覚えていらっしゃらないの？",3:"cold|…あなた。わたくしの名前は橘 麗華ですわ。…まさか、お忘れになったのかしら"},
    proposal:{1:"proud|…あら。冗談にしては、品がありませんわね",3:"shy|な、何をおっしゃるの！？…急にそういうことを言うものではありませんわ",4:"shy|…もう。そういうことは、もっとふさわしい場でおっしゃってくださる？"},
    sarcasm:{1:"cold|…適当に返事をなさっていません？",3:"cold|…今のは、絶対に適当でしたわね"},
    curtQ:{1:"cold|…『で？』とは何ですの。失礼ですわね",3:"cold|…『で？』って。少し冷たいのではなくて？"},
    forgot:{1:"proud|…思い出したら、おっしゃってくださる？",3:"tease|ど忘れ？…しっかりなさって。思い出したら教えてくださいな"},
    whyQ:{1:"proud|…なぜ、とは何がですの？",3:"tease|なぜって、何がかしら？きちんとおっしゃってくださいな"},
    kaoSmile:{1:"proud|…何ですの、その顔",3:"tease|…何ですの、その顔。ごまかしていません？"},
    kaoSad:{1:"proud|…どうなさったの、そんな顔をして",3:"tease|何ですの、その顔。…しょんぼりして"},
    symbols:{1:"proud|…それは、何と読むのかしら？",3:"tease|…何ですの、それ。呪文？きちんと文章でおっしゃって"},
    english:{1:"proud|…日本語でお願いできるかしら",3:"tease|…急に格好をつけて。日本語でおっしゃってくださいな"},
    greet:{1:"proud|…ごきげんよう。…もうお話ししていますけれど",3:"tease|今さら、ごきげんよう？…変な方"},
    thanks:{1:"proud|…なぜお礼を？…まあ、どういたしまして",3:"tease|なぜお礼ですの？…ふふ、どういたしまして"},
    sorry:{1:"proud|…謝るほどのことではありませんわ",3:"proud|…よろしくてよ。気にしておりませんわ"},
    wait:{1:"proud|…お待ちしますわ。少しだけ",3:"tease|ええ、待って差し上げますわ"},
    listen:{1:"proud|…聞いておりますわ。あなたこそ、わたくしの話を聞いていらして？",3:"tease|聞いておりますわよ。…それは、わたくしの台詞ですわ"},
    listenQ:{1:"proud|…聞いておりますわ。何かしら？",3:"proud|聞いておりますわ。…なあに？"}
  };
  const NONCOMMIT_REACT = {consult:{1:"cold|…ずいぶん他人事ですのね",3:"sad|…何だか適当ですわね。わたくし、真剣に話しておりますのに"},
    chat:{1:"proud|…はっきりしない方",3:"tease|…ずいぶん、ゆるい返事ですわね。聞いていらして？"}};
  /* 定番のボケ：ツッコミを入れて、答えを聞きたい場面ではもう一度聞く。相談の途中では使わない */
  const BOKE = [
    {re:/カレーは飲み物/, line:{1:"proud|カレーは飲み物ではありませんわよ？…よく噛んで召し上がって",3:"tease|飲み物ではありませんわ。…まったく、あなたという方は"}, ask:true},
    {re:/(趣味は)?息をすること|呼吸すること/, line:{1:"proud|それは趣味ではなく、生きているだけではなくて？",3:"tease|それは趣味とは申しませんわ。…きちんと答えてくださる？"}, ask:true},
    {re:/(好きな)?食べ物は空気|空気が好き/, line:{1:"proud|空気では、お腹は満たされませんわよ",3:"tease|空気ではお腹がすきますわ。…それで、本当は？"}, ask:true},
    {re:/(俺|僕|私|自分)(実は)?、?(実は)?宇宙人/, line:{1:"proud|…宇宙人？…頭は大丈夫ですの？",3:"tease|…地球へようこそ。…何を言わせますの"}},
    {re:/ペンギンになりたい|鳥になりたい|猫になりたい/, line:{1:"proud|…何ですの、それ。…少し想像してしまいましたわ",3:"tease|…似合いそうですわね。よちよち歩くところ、想像してしまいましたわ"}},
    {re:/^(にゃー+ん?|にゃん|わん+|ワン+|ガオー|ぴよ+)[!？?]*$/i, line:{1:"proud|…猫？…可愛らしいですけれど、人の言葉で話してくださる？",3:"tease|…何ですの、それ。…人の言葉でお願いしますわ"}, ask:true},
    {re:/前世は/, line:{1:"proud|前世…？本当ですの？",3:"tease|だからそんなお顔ですのね。…って、本当ですの？"}},
    {re:/UFO(を)?見た|ユーフォー(を)?見た/i, line:{1:"proud|UFO？どちらで？…寝ぼけていたのではなくて？",3:"tease|UFO？…夢でもご覧になったのでしょう"}},
    {re:/(猫|ネコ|犬|イヌ)と(会話|話)(が)?できる/, line:{1:"surprised|…本当ですの？では、うちの庭の猫に、なぜわたくしに懐かないのか聞いてくださる？",3:"tease|本当ですの？…では、猫にわたくしのことを何と言っているのか、聞いてきてくださいな"}},
    {re:/^[0-9]+$/, line:{1:"proud|…数字？何かの暗号かしら？",3:"tease|…何ですの、その数字。暗号？"}, ask:true},
    {re:/^よろしくお願いしま/, line:{1:"proud|…何が始まるのかしら？…ええ、よろしく",3:"tease|何が始まりますの？…こちらこそ、よろしくお願いいたしますわ"}, ask:true}
  ];
  const VAGUE_ANS_REACT = {1:"proud|…ずいぶんと曖昧ですわね。たとえば？",3:"tease|曖昧ですわね。…たとえば、何かしら？"};
  const OPEN_REACT = {
    named:{1:["proud|{detail}？…ふうん。あなたらしいですわね","proud|{detail}ですのね。…少し意外ですわ"],3:["tease|{detail}？…そう来ると思いましたわ","smile|{detail}…悪くありませんわね","tease|{detail}ですって。…あなたらしい"]},
    plain:{1:["proud|…ふうん。あなたらしいですわね","proud|…なるほど。少し意外ですわ"],3:["tease|…そう来ると思いましたわ","smile|…あなたらしいですわね","tease|…少し想像してしまいましたわ"]},
    her:{1:"surprised|わ、わたくし！？…急にそういうことをおっしゃらないでくださる？",3:"shy|…わたくし？…別に、うれしいなんて思っておりませんわ"}
  };
  const EMPTY_LIKE_REACT = {1:"proud|…それで、何がお好きなのかしら？肝心なところをおっしゃって",3:"tease|そんなに？…それで、肝心の何がお好きなの？"};
  const CONTRA_REACT = {1:"proud|好きなのに嫌い？…どちらですの",3:"tease|どちらですの？…複雑な方ですわね"};

  /* ---------- 有名な固有名詞への反応（辞書は共通。ジャンルが麗華の好きなもの・苦手なものなら反応が変わる） ---------- */
  const FAMOUS_REACT = {
    like:{1:"surprised|{fam}！…わたくしも好きですわ。{genre}は、いいものですわね",3:"smile|{fam}？…わたくしも大好きですの。…あなたとは、趣味が合うのかもしれませんわね"},
    known:{1:"proud|{fam}？存じておりますわ。{genreof}{catword}でしょう。…あなた、ああいうものがお好きなの",3:"proud|{fam}ですのね。{genreof}{catword}でしょう？…あなたらしいですわ"},
    scared:{1:"troubled|{fam}って…怖いものでしょう？…よく平気ですわね",3:"troubled|{fam}！？…あれは怖いのでしょう？…わたくしは無理ですわ"}
  };
  /* 主人公の質問の番に有名な名前が出た（「トトロ観た？」「ポケモン好き？」） */
  const FAMOUS_Q = {
    like:{1:"surprised|{fam}？…好きですわ。{genre}は、いいものですわね",3:"smile|{fam}！…大好きですの。あなたから{fam}のお話が出るなんて、思いませんでしたわ"},
    known:{1:"proud|{fam}？名前は存じておりますわ。{genreof}{catword}でしょう。…きちんと{tried}ことはありませんけれど",3:"proud|{fam}ですのね。{genreof}{catword}でしょう？…わたくしは{tried}ことがありませんの。今度、教えてくださる？"},
    scared:{1:"troubled|{fam}って…怖いものでしょう？…わ、わたくしは結構ですわ",3:"troubled|{fam}！？…お断りですわ。怖いものは本当に駄目ですの"}
  };
  /* ---------- 深掘り：知らない名前が出てきたら「それは何ですの？」と聞いて、説明から種類を覚える ---------- */
  /* 種類が分かっているときに聞くこと */
  const PROBE_KNOWN_Q = {sport:'どんなスポーツですの？', movie:'どんなお話ですの？', anime:'どんなお話ですの？', book:'どんなお話ですの？', music:'どんな曲ですの？', game:'どんな遊戯ですの？', food:'どんな食べ物ですの？'};
  /* 麗華の好きなもの・苦手なもの（説明に出てきたら反応が変わる） */
  const HERO_LIKES = ['恋愛','ラブストーリー','恋愛小説','悲恋','クラシック','バイオリン','紅茶','花','華道'];
  const HERO_SCARED = ['ホラー','ゾンビ','心霊','怖い','虫'];
  const PROBE_ASK_KNOWN = {1:"proud|{detail}？…存じませんわ。{probeq}",3:"proud|{detail}？…ごめんなさい、存じませんの。{probeq}"};
  const PROBE_ASK_UNKNOWN = {1:"proud|{detail}？…それは、何ですの？",3:"proud|{detail}？…それは何かしら？"};
  const PROBE_RETRY = {1:"proud|…それで、{detail}とは何ですの？",3:"tease|…それで、{detail}とは結局何ですの？"};
  const PROBE_REACT = {
    like:{1:"surprised|{genre}ですの？…わたくし、{genre}は好きですわ。あなた、良いものをご存じなのね。今度{tryit}",3:"smile|{genre}ですの！？…わたくし、{genre}は大好きですの。あなたとは趣味が合いますわね。今度{tryit}"},
    scared:{1:"troubled|{genre}…！？こ、怖いものなのね…。あなた、よく平気ですわね",3:"troubled|{genre}…？わたくしは無理ですわ。…あなた、よく平気ですわね"},
    genre:{1:"proud|{genre}の{catword}ですのね。…あなたがお好きなら、今度{tryit}",3:"proud|{genre}の{catword}ですのね。…あなたのおすすめなら、今度{tryit}"},
    cat:{1:"proud|そういう{catword}がありますのね。…教えてくださって、ありがとう",3:"proud|そういう{catword}ですのね。…覚えておきますわ"},
    desc:{1:"proud|…少し面白そうですわね。覚えておきますわ",3:"smile|…あなたの説明、意外と分かりやすいですわね"},
    short:{1:"proud|{catword}ですのね。…ふうん",3:"proud|{catword}ですのね。…もう少し説明してくださってもよろしくてよ"},
    dodge:{1:"proud|わたくし？…今は{detail}のお話でしょう。今度、きちんと教えてくださる？",3:"tease|…はぐらかしましたわね。{detail}のこと、今度きちんと教えてくださいな"},
    vague:{1:"proud|…『あれ』と言われても分かりませんわ。今度、きちんと教えてくださる？",3:"tease|全然伝わってきませんわよ。…{detail}、今度きちんと教えてくださいな"},
    rude:{1:"cold|…存じなくて悪かったですわね。そんなに有名ですの？",3:"sad|…知らなくて、悪かったですわね。そんなに有名ですの？"},
    giveup:{1:"proud|ふうん…？まだよく分かりませんわ。今度、調べておきますわ",3:"tease|…全然分かりませんわ。今度、調べておきます"}
  };
  /* 前に教えてもらった言葉が出てきたとき */
  const LEARNED_REACT = {1:"proud|{detail}でしょう？あなたが前に教えてくださった{genreof}{catword}。…覚えておりますわ",3:"tease|{detail}でしょう？あなたが教えてくださった{genreof}{catword}。…ちゃんと覚えておりますのよ"};
  const LEARNED_ASK = {1:"proud|{detail}…あなたが教えてくださった{genreof}{catword}ですわね。まだですけれど、少し気になっておりますの",3:"smile|{detail}って、あなたが教えてくださった{genreof}{catword}でしょう？…実は、少し気になっておりますの"};
  const UNRELATED_REACT = {1:"proud|…はい？",3:"proud|…今のお話と、関係ありまして？"};

  /* ---------- 覚えていることを使った聞き返し ---------- */
  const KNOWN_ASKBACK = {
    food:{memo:'food', label:'好きな食べ物（もう知っている）',
      talk:{1:"proud|…あなたは{memo}がお好きなのでしたわね。覚えておりますわ。…{memo}の、どこがよろしいのかしら？",3:"tease|…あなたは{memo}でしょう？ちゃんと覚えておりますのよ。…どこがお好きなの？"},
      kw:['ジューシー','サクサク','味','食感','おいし','美味','ボリューム','肉汁','香り','甘','辛','安い','お店','家の','お母さん','手作り','毎日','いくらでも'],
      react:"proud|…ふうん。聞いていたら、わたくしも食べてみたくなりましたわ"},
    hobby:{memo:'hobby', label:'趣味（もう知っている）',
      talk:{1:"proud|…あなたのご趣味は、{memo}でしたわね。…何が面白いのかしら？",3:"proud|…あなたは{memo}でしょう。覚えておりますわ。…どこがお好きなの？"},
      kw:['楽し','面白','夢中','達成感','友達と','時間を忘れ','ストーリー','キャラ','上達','落ち着','癒','ハマ','好き'],
      react:"smile|…ふふ。話しているとき、楽しそうですわね"},
    sport:{memo:'sport', label:'部活・スポーツ（もう知っている）',
      talk:{1:"proud|…あなたは{memo}をなさっているのでしたわね。…何が楽しいのかしら？",3:"proud|…{memo}でしょう？覚えておりますわ。…どこが楽しいの？"},
      kw:['楽し','気持ちいい','汗','勝','仲間','記録','走','上達','達成感','試合','練習','好き'],
      react:"proud|…ふうん。今度、少しだけ見て差し上げてもよろしくてよ"}
  };
  const TOPIC_SUBJECT = {today:'today', lesson:'lesson', sports:'sport', konbini:'food', exam:'study', tease:'tease', kaigui:'kaigui', future:'future', matsuri:'matsuri',
    tea:'tea', uniform:'school', money:'money', novel:'book', matsuriTalk:'matsuri', heat:'heat', flower:'flower', rival:'rival', friend:'friend', yesman:'yesman',
    lunch:'food', weekendPlan:'weekend', summerPlan:'weekend', rain:'rain', violin:'lesson', nickname:'nickname', memory:'memory', promise:'promise'};
  /* 麗華が自分のことを話す話題（話したことを覚えておく） */
  const TOPIC_REVEALS = {future:'dream', tea:'tea', novel:'bookQ', violin:'keiko', lesson:'keiko', c_share_movie:'movieQ', c_share_music:'music', c_share_food:'food', c_share_game:'gameQ', c_share_book:'bookQ'};
  /* ルール2・6：もう話した自分のことを聞かれたとき（{when} は「さっき」か「前に」） */
  const AGAIN_ANSWER = {
    food:"proud|{when}も申しましたけれど、マカロンですわ。…ハンバーガーは、まだ食べたことがありませんの",
    hobby:"proud|{when}も申しましたわ。華道とバイオリン、それから読書ですわ",
    music:"proud|{when}も申しましたけれど、クラシックですわ",
    movieQ:"proud|{when}も申しましたわ。恋愛もの、ですわ",
    gameQ:"proud|{when}も申しましたけれど、チェスくらいですわ",
    bookQ:"proud|{when}も申しましたわ。恋愛小説ですの",
    animeQ:"proud|{when}も申しましたけれど、ほとんど観ませんの",
    club:"proud|{when}も申しましたわ。帰宅部ですの。家で稽古がありますもの",
    keiko:"proud|{when}も申しましたけれど、華道とバイオリンですわ",
    tea:"proud|{when}も申しましたけれど、ストレートですわ。…茶葉でしたら、ダージリンが好きですの",
    family:"proud|{when}も申しましたけれど、姉と兄がおりますの",
    birthday:"proud|{when}も申しましたわ。10月3日。…覚えていてくださらないの？",
    type:"proud|…それ、{when}も伺いましたわね。そんなに気になりますの？",
    dream:{1:"proud|{when}も申しましたわ。卒業したら留学、ですの",3:"shy|{when}も申しましたわ。…自分で選んだ道を歩きたい、と"}
  };
  const AGAIN_DEFAULT = {1:"proud|…それ、{when}お話ししましたわよね？",3:"tease|…それ、{when}も伺いましたわ。聞いていらっしゃらなかったの？"};
  /* ルール1：この会話でもう答えてもらったことは聞き返さない */
  const ALREADY_ANSWERED_FACT = {1:"proud|…あなたは{memo}でしたわね。先ほど伺いましたわ",3:"tease|…あなたは{memo}でしょう？先ほど伺いましたもの"};
  const ALREADY_ANSWERED = {1:["proud|…あなたのことは、先ほど伺いましたわ","proud|…それは、先ほど教えていただきましたわね"],3:["proud|…あなたのことは先ほど伺いましたから、存じておりますわ","tease|…あなたのことは聞かなくても分かりますわ。先ほど伺いましたもの"]};
  /* ルール4：傷ついたあとの話の切り出し */
  const HURT_LEAD = {1:"cold|…先ほどのは、少し失礼ではなくて？",3:"sad|…先ほどのは、少し傷つきましたわ。…まあ、よろしいですけれど"};
  const QPROMPT_HURT = {1:["cold|…それで、何の御用？","cold|…何か、おっしゃりたいことでも？"],3:["proud|…それで、何か聞きたいことはありまして？","proud|…何か、おっしゃることがあるのではなくて？"]};
  /* ルール5：話題をつなぐ（前の題材 → つながる題材と、つなぎのひとこと） */
  const SUBJECT_LINKS = {
    food:{to:['kaigui','tea'], lead:"proud|食べ物のお話で思い出しましたけれど…"},
    tea:{to:['food','flower'], lead:"proud|紅茶といえば…"},
    book:{to:['rival','friend'], lead:"proud|小説といえば…"},
    hobby:{to:['movie','music','game','book','anime','lesson'], lead:"proud|趣味のお話で思い出しましたわ…"},
    lesson:{to:['future','flower'], lead:"troubled|稽古といえば…"},
    matsuri:{to:['kaigui','weekend'], lead:"proud|夏祭りといえば…"},
    rain:{to:['heat'], lead:"proud|…そういえば"},
    heat:{to:['matsuri','food'], lead:"proud|夏といえば…"}
  };
  /* メモ帳を使った挨拶（人柄） */
  const TRAIT_GREET = {
    care:"proud|……ごきげんよう。この前は、わたくしを気遣ってくださってありがとう。……一度しか申しませんわよ",
    listen:"proud|ごきげんよう。……今日も、わたくしの話を聞く気はおありかしら？",
    joke:"tease|ごきげんよう。……今日も、くだらないことをおっしゃるおつもり？",
    cold:"cold|……あら、あなた",
    curt:"proud|……ごきげんよう。今日は、もう少しきちんとお話しできまして？"
  };
  /* 会話以外の場面（偶然会う）：メモ帳の中身から一番合う誘い方を選ぶ */
  function outsideScene(){
    const lv = heroLv();
    const pr = (S.promises || []).find(p => !p.used);
    const food = latestFact('food'), hobby = latestFact('hobby'), sport = latestFact('sport'), club = latestFact('club');
    /* 使える記憶を優先度の高い順に並べる（デートに誘うのは好感度Lv3以上） */
    const cands = [];
    if(pr && lv >= 3) cands.push({key:'promise', use:`約束「${PROMISES[pr.id]}」`, date:`約束を果たすデート（${PROMISES[pr.id]}）`,
      lines:["proud|…あら、あなた。ごきげんよう", `shy|…${PROMISES[pr.id]}という約束、覚えていらして？…忘れたとは言わせませんわよ`]});
    /* 買い食いの秘密を受け止めてくれた：迎えの車を待つあいだに、連れて行ってほしい */
    const kg = (S.episodes || []).find(e => e.topic === 'kaigui' && e.result === 'good');
    if(kg && lv >= 3) cands.push({key:'kaigui', use:'出来事「買い食いに憧れていることを笑わずに聞いてくれた」', date:'初めての買い食い',
      lines:["surprised|…あら、あなた。ちょうどよかったですわ", "shy|迎えの車が来るまで、まだ時間がありますの。…あの、買い食いというもの、連れて行ってくださる？"]});
    if(food && lv >= 3) cands.push({key:'food', use:`好きな食べ物＝${food}`, date:`食事デート（${food}のお店）`,
      lines:["proud|…あら、あなた。ちょうどよかったですわ", `proud|駅前に、${food}のお店があるそうですわね。…わたくし、行ったことがありませんの。案内してくださる？`]});
    const movie = latestFact('movie');
    if(movie && lv >= 3) cands.push({key:'movie', use:`好きな映画＝${movie}`, date:`映画デート（${movie}）`, lines:["proud|…あら、あなた", `shy|${movie}がお好きだと伺いましたわ。…映画館というところ、一度行ってみたいのですけれど`]});
    if(hobby && lv >= 3) cands.push({key:'hobby', use:`趣味＝${hobby}`, date:`${hobby}を一緒に楽しむデート`,
      lines:["proud|…あら、あなた", `shy|前に${hobby}がお好きだとおっしゃっていましたわね。…わたくしにも、教えてくださる？二人で`]});
    if(sport && lv >= 3) cands.push({key:'sport', use:`スポーツ＝${sport}`, date:`一緒に${sport}`, lines:["proud|…あら、あなた", `proud|今度、${sport}をなさっているところ、見せてくださる？…いえ、見たいというほどではありませんけれど`]});
    if(club === '帰宅部' && lv >= 2) cands.push({key:'club', use:'部活＝帰宅部', date:null, lines:["proud|…あら、あなた。お帰り？", "shy|帰宅部でしたわね。…車が来るまで、少しお話ししていきません？"]});
    if(food) cands.push({key:'food_soft', use:`好きな食べ物＝${food}（好感度Lv3未満なので誘わない）`, date:null, lines:["proud|…あら、あなた。ごきげんよう", `proud|あなた、${food}がお好きでしたわね。…どんな味なのか、今度教えてくださる？`]});
    if(hobby) cands.push({key:'hobby_soft', use:`趣味＝${hobby}（好感度Lv3未満なので誘わない）`, date:null, lines:["proud|…あら、あなた。ごきげんよう", `proud|${hobby}のお話、また今度聞かせてくださる？`]});
    if(traitOn('care')) cands.push({key:'trait_care', use:'人柄＝気遣いができる', date:null, lines:["proud|…あら、あなた。この前は、ありがとう", "proud|…何でもありませんわ。ごきげんよう"]});
    if(traitOn('cold') || traitOn('curt')) cands.push({key:'trait_cold', use:`人柄＝${traitOn('cold') ? 'ちょっと冷たい' : '返事がそっけない'}`, date:null, lines:["cold|…あら、あなた", "cold|…ごきげんよう"]});
    /* 教えてもらった言葉：「少し調べてみましたわ」 */
    Object.entries(S.book.learned || {}).filter(([, v]) => v.cat).slice(-2).reverse().forEach(([w, v]) => {
      const lvars = learnedVars(w, v);
      cands.push({key:'learned_' + w, use:`教えてもらった言葉＝${w}（${lvars.genreof}${lvars.catword}）`, date:null,
        lines:["proud|…あら、あなた。ごきげんよう", `proud|この前教えてくださった${w}、少し調べてみましたわ。${lvars.genreof}${lvars.catword}ですのね。…別に、あなたのために調べたわけではありませんわよ`]});
    });
    const sc = cands.find(c => bookReady('outside_' + c.key));
    if(sc){ S.book.used['outside_' + sc.key] = S.book.loops; return sc; }
    /* 使える記憶が最近使ったものだけ、またはまだ何もない：世間話（会うたびに変える） */
    const small = OUTSIDE_SMALLTALK[S.book.loops % OUTSIDE_SMALLTALK.length];
    return {use: cands.length ? '最近使った記憶しかないので、記憶は使わずに世間話' : 'なし（メモ帳にまだ何もない）', date:null, lines:small};
  }

  /* 会話以外の場面の最初の挨拶 */
  const OUTSIDE_HELLO_SAME = ["proud|…あら、あなた。ごきげんよう", "proud|…あら、あなた", "proud|…あら"];
  const OUTSIDE_HELLO = ["proud|…あら、あなた。ごきげんよう", "surprised|…あら、あなた？こんなところで", "proud|…あら、あなたでしたの", "proud|…ごきげんよう。お帰りかしら？", "tease|…あら、あなた。わたくしを追いかけていらしたの？"];
  /* 記憶を使わない、会話以外の場面の世間話 */
  const OUTSIDE_SMALLTALK = [
    ["proud|…あら、あなた。ごきげんよう", "proud|…迎えの車が来ましたわ。では、また学校で"],
    ["surprised|…あら、あなた？こんなところで", "proud|わたくしは稽古の花を選びに来ましたの。…では、ごきげんよう"],
    ["proud|…あら、あなたでしたの", "proud|…暑いですわね。日傘をお持ちでないの？…熱中症にお気をつけて。ごきげんよう"],
    ["tease|…あら、あなた。わたくしを追いかけていらしたの？", "proud|…冗談ですわ。ごきげんよう"],
    ["proud|…あら、あなた。…あそこの猫、こちらを見ていますわね", "proud|…逃げてしまいましたわ。では、ごきげんよう"],
    ["surprised|…あら、あなた。そのお店は…コンビニ、というものですの？", "shy|…いえ、何でもありませんわ。ごきげんよう"],
    ["proud|…あら、あなた。…夕焼けが、きれいですわね", "smile|…たまには、こういうのも悪くありませんわ。ごきげんよう"],
    ["proud|…ごきげんよう。お帰りかしら？", "proud|…車が遅れておりますの。…少しだけ、話し相手になってくださる？…いえ、やはり結構ですわ。ごきげんよう"]
  ];
  /* ---------- 出来事の記憶の設定 ---------- */
  /* 記録する6話題：結果ごとの説明と、プレイヤーが「この前の〜」と触れたときに探す言葉 */
  const EPISODES = {
    rain:{labels:{good:'雨の日に傘に入れてくれた', bad:'雨の日に冷たくされた', none:'雨の日の話が、あまりかみ合わなかった'}, keys:['雨','傘','車']},
    lesson:{labels:{good:'稽古の悩みを聞いてくれた', bad:'稽古の悩みを「贅沢」と言われた', none:'稽古の悩みを話した'}, keys:['稽古','先生','華道','バイオリン']},
    kaigui:{labels:{good:'買い食いに憧れていることを笑わずに聞いてくれた', bad:'買い食いに憧れていることを笑われた', none:'買い食いの話をした'}, keys:['買い食い','コンビニ','ハンバーガー']},
    future:{labels:{good:'進路のことで背中を押してくれた', bad:'進路のことで「従えばいい」と言われた', none:'進路の悩みを話した'}, keys:['進路','留学','将来']},
    matsuriTalk:{labels:{good:'夏祭りの楽しさを教えてくれた', bad:'夏祭りの楽しさを教えてもらえなかった（同意するだけ・興味がなさそう）', none:'夏祭りの話をした'}, keys:['夏祭り','祭り','屋台','花火']},
    novel:{labels:{good:'恋愛小説の話にきちんと意見をくれた', bad:'恋愛小説の話で、本当の意見を聞かせてもらえなかった（同意するだけ・からかう）', none:'恋愛小説の話をした'}, keys:['小説','本','恋愛']}
  };
  const PROMISES = {meal:'おいしいものを食べに行く', hobby:'好きなことを教える', movie:'一緒に映画を観に行く', matsuri:'夏祭りを案内する', study:'一緒に勉強する',
    kaigui:'買い食いに連れていく', konbini:'コンビニの新作スイーツを一緒に食べる', violin:'バイオリンを聴かせてもらう', tea:'紅茶をごちそうになる', novel:'恋愛小説を貸してもらう'};
  const PAST_ANSWER = {
    rain:{good:"proud|…あなたのおかげで、濡れずに済みましたわ。…一度しか申しませんけれど、ありがとう", bad:"cold|…ずぶ濡れでしたわ。…でも、気にしていてくださったのなら、よろしいですわ", none:"proud|…結局、車が来るまで待ちましたわ。風邪はひいておりません"},
    lesson:{good:"smile|…あれから、少しだけ稽古が楽しくなりましたの。あなたに話してよかったですわ", bad:"cold|…ええ。贅沢な悩み、でしたものね", none:"proud|…相変わらずですわ。…気にしてくださったの？"},
    kaigui:{good:"shy|…あれから、ずっと楽しみにしておりますの。…あなたが連れて行ってくださるのを", bad:"cold|…あのお話は、もういたしませんわ", none:"proud|…まだ、買い食いはしたことがありませんわ"},
    future:{good:"shy|…家の者と、少しだけ話してみましたの。…あなたのおかげですわ", bad:"sad|…ええ。従うしかないのですわ。…あなたも、そうおっしゃいましたものね", none:"troubled|…まだ、何も変わっておりませんわ"},
    matsuriTalk:{good:"proud|…あなたの話を聞いてから、屋台というものが気になっておりますの", bad:"cold|…夏祭り？…結局、何が楽しいのか、教えていただけませんでしたわね", none:"proud|…夏祭り、もうすぐですわね。…別に、楽しみというわけでは"},
    novel:{good:"smile|あの小説？…あなたの意見を聞いてから、もう一度読み返しましたの", bad:"cold|…あの小説の話？…あなたの本当の意見は、結局伺えませんでしたわね", none:"proud|あの小説？…続編が出るそうですわ"}
  };
  const PAST_UNKNOWN = "proud|この前の…？ええ、何も問題ありませんでしたわ";
  /* 話題に関係ない返事をされたとき、1回だけ話を戻すセリフ */
  const TOPIC_RETRY = {
    today:"proud|…今日あったことのお話ですわ。聞いていらして？",
    lesson:"troubled|…稽古のお話、だったのですけれど",
    sports:"proud|…何か運動をなさっているのか、伺ったのですけれど",
    konbini:"proud|…コンビニのお話ですわ",
    exam:"proud|…期末の結果を伺ったのですけれど",
    tease:"proud|…わたくしに話しかける目的を伺ったのですけれど",
    kaigui:"shy|…買い食いのお話、ですわ。…おかしいかしら？",
    future:"troubled|…わたくしの進路のお話ですわ。…あなたなら、従いますの？",
    matsuri:"shy|…夏祭りのお話、ですわ",
    tea:"proud|…紅茶の飲み方のお話ですわ。あなたはどう思いまして？",
    uniform:"proud|…制服のお話ですわ。あなたのご意見は？",
    money:"proud|…お金で買えないもののお話ですわ。あなたはどう思いまして？",
    novel:"proud|…小説の結末のお話ですわ。あなたはどう思いまして？",
    matsuriTalk:"proud|…夏祭りの、何が楽しいのかというお話ですわ",
    heat:"proud|…夏のお話ですわ。あなたは夏がお好き？",
    flower:"proud|…花のお話ですわ。あなたはどう思いまして？",
    rival:"proud|…瑞希さんのお話ですわ。あなたはどう思いまして？",
    friend:"proud|…友人というもののお話ですわ。あなたはどう思いまして？",
    yesman:"proud|…皆さんがうなずくだけ、というお話ですわ。それって、正しいのかしら？",
    rain:"troubled|…傘のお話、ですわ",
    violin:"troubled|…発表会のお話ですわ。あなたなら、どうなさる？",
    nickname:"shy|…呼び方のお話、ですわ",
    memory:"proud|…前におっしゃっていたことのお話ですわ"
  };
  const TOPIC_RETRY_DEFAULT = {1:["proud|…それで、今のお話。あなたはどう思いまして？","proud|…ですから、今のお話。あなたなら、どうなさるの？"],3:["tease|…ちゃんと聞いていらして？今のお話の続きですわ","proud|…お話を戻しますけれど。あなたはどう思いまして？"]};
  /* 質問の番に、直前の話題への返事をされたとき、質問の番に戻すセリフ */
  const LATE_BACK = {1:["proud|…それで、あなたは何か聞きたいことがおありだったのではなくて？","proud|…あなたの番でしたわね。何かしら？"],3:["proud|…お話を戻してしまいましたわね。あなたの番でしたのに。何か聞きたいことはありまして？","tease|…話が戻ってしまいましたわ。それで、あなたは何を聞きたいのかしら？"]};

  /* 話題を振る前のひとこと（話題ごと。ないときは共通のもの） */
  const TOPIC_LEADS = {
    today:{1:["proud|…聞いてくださる？","proud|…別に、話したいというわけではありませんけれど"],3:["proud|…ねえ、聞いてくださる？","smile|…ねえ、{name}さん。今日ね"]},
    lesson:{1:"troubled|…少しだけ、弱音を吐いてもよろしいかしら",3:"troubled|…ねえ、少しだけ聞いてくださる？"},
    sports:{1:"proud|…ところで"},
    konbini:{2:"proud|…ねえ、少し伺いたいことがありますの"},
    exam:{2:"proud|…そういえば"},
    tease:{3:"proud|…ふうん"},
    kaigui:{3:"shy|…あの。少し、言いにくいことなのですけれど"},
    future:{4:"troubled|…{name}さん。少し、真面目なお話をしてもよろしいかしら"},
    matsuri:{4:"shy|…ねえ。…あの"},
    tea:{1:"proud|…ところで、あなたに伺いたいことがありますの",3:"proud|…ねえ、{name}さん"},
    uniform:{1:"proud|…ところで"},
    money:{2:"proud|…あなたに、ひとつ伺ってもよろしいかしら"},
    novel:{2:"proud|…ねえ、聞いてくださる？"},
    matsuriTalk:{2:"proud|…そういえば"},
    heat:{1:"proud|…それにしても"},
    flower:{2:"proud|…ところで"},
    rival:{3:"proud|…ねえ、ひとつ伺ってもよろしくて？"},
    friend:{3:"proud|…あなたは、どうお考えになるかしら"},
    yesman:{2:"proud|…少し、変なことを伺ってもよろしいかしら"},
    rain:{1:"troubled|…困りましたわ",3:"troubled|…あら"},
    violin:{2:"troubled|…ねえ、少し相談に乗ってくださる？"},
    memory:{2:"proud|…ねえ"},
    nickname:{4:"shy|…ねえ"}
  };
  const TOPIC_LEAD_DEFAULT = {1:["proud|…ところで","proud|…そういえば","proud|…少しよろしいかしら"],3:["proud|…ねえ","proud|…そういえば","smile|…ねえ、{name}さん","proud|…ところで、聞いてくださる？"]};
  /* 2つ目の会話で、主人公に質問をうながすとき（「何か用？」はおかしいので別の言い方） */
  const QPROMPT_MID = {
    1:["proud|……わたくしばかり質問していますわね。あなたからも、何か聞いてくださる？","proud|……今度は、あなたの番ですわ。何か聞きたいことはありまして？"],
    3:["proud|……わたくしばかり話していますわね。あなたからも、何かおっしゃって","tease|……少し話しすぎましたわ。次はあなたの番。受けて立ちますわよ","proud|……わたくしの話はここまで。あなたは、何か聞きたいことはありまして？"],
    4:["smile|……次は、あなたの番ですわ。何でも聞いてくださって構いませんのよ","shy|……ねえ、今度はあなたのことも聞かせてくださる？質問でもよろしくてよ"]
  };
  /* 別れ際の前のひとこと（場面ごと） */
  const FAREWELL_LEADS = {
    lunch:["proud|…あら、予鈴ですわ","proud|…もう昼休みも終わりですのね","surprised|あら、もうこんな時間？次は移動教室ですわ","proud|…チャイム。昼休みは短すぎますわ"],
    /* after：学校の放課後①　evening：学校の放課後②（下校の放送）　town：町の場所　holiday：土曜日 */
    after:["proud|…あら、もうこんな時間","proud|…迎えの車が来たようですわ","proud|…稽古の時間ですわ"],
    evening:["proud|…日が傾いてきましたわね","proud|…迎えの車が来たようですわ","surprised|…あら、もう下校の放送が"],
    town:["proud|…あら、もうこんな時間","proud|…迎えの車が来たようですわ","proud|…稽古の時間ですわ"],
    holiday:["proud|…あら、もうこんな時間","proud|…家の者が迎えに来ましたわ","proud|…今夜の支度がありますの。……何の、とは申しませんわ"]
  };
  const FAREWELL = {
    /* 最後の日（土曜）：「明日」を言わない別れ際 */
    lastDay:{good:{1:["proud|……今日は、悪くありませんでしたわ。ごきげんよう"],3:["smile|……今日も、悪くありませんでしたわ。ごきげんよう、{name}さん","shy|……もう少し、お話ししていたかったですわ。……ごきげんよう"]},
      goodBanter:{1:["proud|……悪くない言い合いでしたわ。ごきげんよう"],3:["smile|……今日も、悪くない言い合いでしたわ。ごきげんよう、{name}さん","shy|……もう少し、言い合っていたかったですわ。……ごきげんよう"]},
      normal:{1:["proud|……ごきげんよう"],3:["proud|……それでは、失礼いたしますわ"]},
      bad:{1:["cold|……失礼いたしますわ"],3:["sad|……ごきげんよう"]}},
    /* 話がうまくいった日。言い合いにならなかった（からかわれず、意見にも反対されなかった）日は good、言い合いになった日は goodBanter（conversation.js の farewell） */
    good:{1:["proud|……あなたと話すのは、思ったより退屈しませんでしたわ。……勘違いなさらないでね","proud|……今日は、言い合いになりませんでしたわね。……調子が狂いますわ。ごきげんよう","proud|……思っていたより、まともなお話ができましたわ。……ごきげんよう"],
      3:["proud|……今日も、悪くありませんでしたわ。……また明日","smile|ごきげんよう、{name}さん。……今日のあなた、少しだけ紳士的でしたわね","tease|……あなたが素直だと、言い返す言葉が見つかりませんわ。……また明日"],
      4:["shy|……もう行かなくては。……明日も、話しかけてくださる？","smile|……もう少し、お話ししていたかったですわ。……ごきげんよう、{name}さん","shy|……ごきげんよう。……明日も、本当のことを聞かせてくださいね"]},
    goodBanter:{1:["proud|……まあ、悪くない言い合いでしたわ。ごきげんよう","proud|……あなたと話すのは、思ったより退屈しませんでしたわ。……勘違いなさらないでね"],
      3:["tease|……今日のところは、引き分けにして差し上げますわ。……また明日","proud|……今日も、悪くありませんでしたわ。……また、言い返しに来てくださる？","smile|ごきげんよう、{name}さん。……明日は負けませんわよ"],
      4:["shy|……もう行かなくては。……明日も、話しかけてくださる？","smile|……もう少し、言い合っていたかったですわ。……ごきげんよう、{name}さん","shy|……ごきげんよう。……明日も、本当のことを聞かせてくださいね"]},
    normal:{1:["proud|……では、わたくしはこれで","proud|……ごきげんよう","proud|……失礼いたしますわ"],
      3:["proud|……では、そろそろ失礼いたしますわ。ごきげんよう","proud|……ごきげんよう。続きは、また今度","proud|……それでは、また明日"]},
    bad:{1:["cold|……用事がありますので、失礼いたしますわ","cold|……ごきげんよう","cold|……稽古がありますので。それでは"],
      3:["sad|……では、ごきげんよう","cold|……失礼いたしますわ","sad|……今日は、言い合いにもなりませんでしたわね。……ごきげんよう"]}
  };
  const NG_REACT = {1:"cold|…やはり、あなたもそういう方でしたのね。失望いたしましたわ",3:"cold|…あなた。それ、本気でおっしゃっているのかしら。…見損ないましたわ"};
  const FALLBACK = {
    1:["proud|…何をおっしゃりたいのか、分かりませんわ。…それより","proud|…どうお返事すればよいのかしら。…それはそうと","proud|…どういう意味ですの？…まあ、よろしいですわ。話を変えましょう"],
    3:["tease|今のは、どういう意味かしら？…まあ、よろしいですわ。それより","proud|あなたって、ときどき不思議なことをおっしゃるのね。…そういえば","tease|…今のは、なぞなぞかしら？降参ですわ。…それより"]
  };
  const STATEMENT = {
    good:{1:"proud|…ふうん。…そういえば",3:"proud|今日は、ずいぶん素直なのね。…そういえば"},
    bad:{1:"cold|…はい？…まあ、よろしいですわ。そういえば",3:"cold|…何ですの、それ。…まあ、よろしいですけれど"}
  };
  const GENERIC_REACT = {
    great:{1:"proud|……ふうん。あなたにしては、まともなことをおっしゃるのね",3:"smile|……あなたのそういうところ、嫌いではありませんわ"},
    good:{1:"proud|……そうですの。覚えておいて差し上げますわ",3:"proud|なるほど。……覚えておきますわ"},
    normal:{1:"proud|……そう",3:"proud|……ふうん"},
    bad:{1:"cold|……何ですの、それ",3:"cold|……少し冷たいのではなくて？"}
  };

  /* 差し込み用の中身（{event}） */
  const EVENTS = [
    "proud|お昼に、購買というところを覗いてみましたの。…すごい人で、何も買えませんでしたわ",
    "troubled|迎えの車が渋滞で遅れているそうですわ。…待つのは嫌いですのに",
    "proud|図書室で、読みたかった恋愛小説を見つけましたの。…悪くない一日ですわ",
    "cold|クラスの方に『さすが麗華さん』と言われましたの。…何もしておりませんのに",
    "troubled|中庭のベンチに虫がいましたの。…危うく悲鳴を上げるところでしたわ",
    "proud|小テスト、満点でしたわ。…当然ですけれど",
    "surprised|帰りに、コンビニというお店の前を通りましたの。…中は、どうなっているのかしら",
    "troubled|バイオリンの先生に、今日も同じところで注意されましたわ"
  ];

  /* ---------- 麗華から振る話題 ----------
     opinion:true …「あなたはどう思いまして？」と意見を聞く話題。同意するだけが続くと減点、反論や自分の考えはうれしい（QUIRKS.yesMan）
     ルールの agree:true …麗華と同じ考え（同意として数える）／ disagree:true …麗華と違う考え（反論として数える） */
  const TOPICS = [
    { id:'today', label:'今日あったこと', min:1, max:5, slot:'event',
      talk:"proud|…今日は、{event}",
      rules:[
        {id:'つまらない扱い', kw:['どうでもいい','興味ない','だから何','知らんけど'], delta:-6, react:"cold|…つまらない話で、失礼いたしましたわね", hint:"（…やはり、この方も）"},
        {id:'一緒に行こう', kw:['一緒に行','連れて','案内','教えてあげ','行ってみよう'], delta:6, promise:'kaigui',
          react:{1:"surprised|…一緒に、ですの？…ふふ、考えておいて差し上げますわ",3:"smile|…案内してくださるの？…よろしくてよ。いえ、ぜひ"}, hint:"（…行ってみたい）"},
        {id:'続きを聞く', kw:['それで','どうなった','どうだった','なんで','どんな','詳しく','へえ','まじ','本当','ほんと'], delta:4,
          react:{1:"proud|…聞きたいのかしら？…よろしくてよ。それで…",3:"smile|…あなたは、わたくしの何でもない話も、きちんと聞いてくださるのね"}},
        {id:'共感', kw:['わかる','分かる','あるある','あるよね','そういう日','日もある','それな','よかった','良かった','ラッキー','いいな','いいね','悔しい','ドンマイ','どんまい','大変','災難','かわいそう','すごい'], delta:4,
          react:{1:"proud|…ええ、そうですのよ",3:"smile|…ふふ、あなたにそう言っていただけると、悪い気はしませんわ"}}
      ],
      react:{normal:{1:"proud|…それだけ、ですの？",3:"proud|…反応が薄いですわね。まあ、よろしいですけれど"}}
    },
    { id:'lesson', ask:"troubled|月曜は華道、水曜と金曜はバイオリン、土曜は茶道…。…お休みは、ほとんどありませんわ", label:'稽古に疲れた', type:'consult', min:1, max:5,
      talk:{1:"troubled|…今日も、稽古ですの。華道とバイオリン。…完璧にこなして当然、と言われますけれど、正直、少し疲れましたわ",3:"troubled|…ねえ、{name}さん。毎日稽古、稽古で…自分が何のためにやっているのか、ときどき分からなくなりますの"},
      rules:[
        {id:'突き放す', kw:['知らない','知らん','関係ない','贅沢','ぜいたく','恵まれて','いいご身分'], delta:-6, react:"cold|…贅沢な悩み、ですか。…ええ、皆さんそうおっしゃいますわ", hint:"（…この方も、同じ）"},
        {id:'完璧扱い', kw:['完璧','さすが','お嬢様なら','麗華さんなら','橘さんなら','当然','簡単でしょ','余裕'], delta:-4, react:"cold|…完璧、ね。…わたくしだって、人間ですのよ"},
        {id:'本音を聞く', kw:['本当はどうしたい','どうしたいの','やりたいこと','好きなの','楽しい?','楽しいの','嫌なら','自分で決め','やめてもいい','休んでもいい'], delta:8,
          react:"surprised|…わたくしが、どうしたいか…？…そんなこと、誰にも聞かれたことがありませんでしたわ", hint:"（…わたくしは、どうしたいのかしら）"},
        {id:'気遣う', kw:['無理しないで','無理しない','無理せず','休んで','休憩','体調','大丈夫?','心配','大変そう','大変だね','大変だよね','しんどそう','疲れてそう','お疲れ','おつかれ'], delta:6,
          react:{1:"surprised|…わたくしを、気遣っていますの？…ありがとう。少しだけ、楽になりましたわ",3:"shy|…あなたって、本当に変わった方。…でも、ありがとう"}, hint:"（…そんなこと、言われたのは初めて）"},
        {id:'励ます', kw:['がんばれ','頑張れ','ファイト','頑張って','頑張ってる','がんばって','応援'], delta:4, react:"proud|…言われなくても、頑張りますわ。…でも、ありがとう"}
      ]
    },
    { id:'sports', label:'運動はなさる？', min:1, max:5,
      reactName:"proud|{detail}？…存じませんわ。どんなものですの？",
      talk:"proud|あなた、何か運動はなさっているのかしら？わたくしは乗馬を少々。…テニスもたしなみますけれど",
      rules:[
        {id:'乗馬に反応', kw:['乗馬','馬に乗'], delta:2, react:"proud|…馬に乗るのは、気持ちがいいものですわよ。いつか、あなたも"},
        {id:'前はやってた', kw:['やってたけど','昔は','前は','中学のとき','中学まで','小学生のとき'], delta:4, react:"proud|以前は、ですのね。…また始めてみては？…わたくしが言うことではありませんけれど"},
        {id:'スポーツ名', kw:SPORTS.concat(['テニス']), delta:4, memo:'sport',
          react:{1:"proud|{picked}ですの。…わたくしはやったことがありませんわ。どんなものかしら",3:"proud|{picked}…今度、見せていただけるかしら。…いえ、見たいというほどではありませんけれど"}},
        {id:'見る派', kw:['見る','観る','観戦'], delta:2, react:"proud|見るほう、ですのね。…それも、たしなみですわ"},
        {id:'やってない', kw:['やってない','してない','特にない','何も','帰宅部'], delta:2, react:"proud|何もしていない、と。…正直な方ですわね"},
        {id:'苦手', kw:['運動嫌い','運動は嫌い','スポーツ嫌い','運動苦手','運動は苦手','運動音痴'], delta:2, react:"proud|苦手なことを、正直におっしゃるのね。…嫌いではありませんわ"}
      ]
    },
    { id:'konbini', label:'コンビニの新作スイーツ', min:2, max:5, reactName:"proud|{detail}？…どんなものですの？少し、気になりますわ",
      talk:"proud|…あなた、コンビニの新作スイーツ、というものを召し上がったことはありまして？…わたくし、一度もお店に入ったことがありませんの",
      rules:[
        {id:'からかう', kw:['世間知らず','箱入り','ウケる','笑'], delta:-2, react:"cold|…世間知らずで、悪かったですわね"},
        {id:'一緒に', kw:['一緒に','連れて','買ってくる','買ってあげ','行こう','案内','今度'], delta:8, promise:'konbini',
          react:{2:"surprised|…わたくしを、コンビニに？…ふふ、楽しみにしておきますわ。…いえ、別に楽しみというほどでは",4:"happy|…本当に？…約束ですわよ。わたくし、ずっと行ってみたかったんですの"}, hint:"（…やっと、行ける）"},
        {id:'教える', kw:['プリン','シュークリーム','アイス','ケーキ','チョコ','新作','からあげ','唐揚げ','おにぎり','肉まん','エクレア'], delta:6, react:"surprised|…{picked}？…そんなものが、気軽に買えますの？…少し、興味がありますわ"},
        {id:'驚く', kw:['ないの','一度も','まじで','本当に','嘘','意外'], delta:2, react:"proud|…ありませんわ。…何か、おかしいかしら"}
      ]
    },
    { id:'exam', label:'期末テストの結果', min:2, max:5,
      talk:{2:"proud|期末の結果、いかがでしたの？わたくしは…まあ、学年で上位でしたわ。当然ですけれど",3:"proud|ねえ、{name}さん。期末はどうでしたの？…わたくしに勝てた教科、ひとつくらいありまして？"},
      rules:[
        {id:'さすが', kw:['さすが','すごい','天才','当然'], delta:-2, react:"cold|…さすが、ですか。…聞き飽きましたわ"},
        {id:'勝った', kw:['勝った','俺の方が','僕の方が','俺のほうが','僕のほうが','満点','1位','一位','負けない'], delta:6, react:"surprised|…わたくしより、上？…ふん、次は負けませんわ。…面白いですわね", hint:"（…悔しい。…でも、楽しい）"},
        {id:'教えて', kw:['教えて','勉強教え','一緒に勉強'], delta:4, promise:'study', react:"proud|…わたくしに教えを乞うなんて。…よろしくてよ。厳しくいきますわ"},
        {id:'悪かった', kw:['悪かった','赤点','だめ','ダメ','やばい','最悪','全然'], delta:2, react:"proud|…正直におっしゃるのね。…なら、わたくしが見て差し上げてもよろしくてよ"},
        {id:'まあまあ', kw:['まあまあ','普通','そこそこ'], delta:2, react:"proud|…まあまあ、ですか。曖昧な答えですわね"}
      ]
    },
    { id:'tease', label:'【探り】わたくしに近づく目的は？', min:3, max:5,
      talk:{3:"proud|…あなた、最近わたくしによく話しかけてきますわね。…何が目的かしら？",4:"tease|…また、あなた。…わたくしの何が目的なのか、そろそろおっしゃってくださる？"},
      rules:[
        {id:'お金ではないと言う', kw:['目当てじゃない','目的じゃない','お金じゃない','家柄じゃない','お金とか関係ない','家なんて関係ない','関係ない'], delta:6,
          react:"surprised|…お金でも家柄でもない、と。…信じて、よろしいのかしら", hint:"（…信じてみたい）"},
        {id:'話していて楽しい', kw:['楽しい','話したい','面白','目的なんて','目的はない','特にない','なんとなく','気になる','好きだから','仲良くなりたい'], delta:6,
          react:{3:"surprised|…話していて楽しい、ですって？…わたくしと？…変わった方ですわね",4:"shy|…そう。…わたくしも、あなたと話すのは、嫌いではありませんわ"}, hint:"（…本当、かしら。…信じてみたい）"},
        {id:'お金・家柄', kw:['お金','財産','家柄','お嬢様だから','金持ち'], delta:-8, react:"cold|…やはり、そうですのね。…失礼いたしますわ", hint:"（…期待した、わたくしが愚かでしたわ）"},
        {id:'意見が言える', kw:['意見','はっきり','言いたいこと','反論','本音'], delta:4, react:"proud|…わたくしに意見する方が珍しいから、ですの？…ふふ、そうかもしれませんわね"},
        {id:'偶然', kw:['自意識過剰','勘違い','たまたま','偶然'], delta:2, react:"proud|…偶然、ですか。…まあ、そういうことにしておきますわ"}
      ]
    },
    { id:'kaigui', ask:"shy|…ええ、一度も。…いつも車ですし、寄り道は許されておりませんの", label:'【秘密】買い食いをしたことがない', type:'consult', min:3, max:5,
      talk:"shy|…笑わないでくださる？わたくし、買い食いというものを、一度もしたことがありませんの。…おかしいかしら",
      rules:[
        {id:'からかう', kw:['笑','ウケる','世間知らず','箱入り','ありえない'], delta:-6, react:"cold|…やはり、言うのではありませんでしたわ", hint:"（…笑われた）"},
        {id:'連れていく', kw:['連れて','一緒に','教える','案内','行こう','今度'], delta:8, promise:'kaigui',
          react:{3:"surprised|…わたくしを、連れて行ってくださるの？…ふふ、よろしくてよ。…いえ、ぜひ",4:"happy|…本当に？…約束ですわよ。わたくし、何を食べればいいのかしら"}, hint:"（…うれしい。…こんなに、うれしいなんて）"},
        {id:'受け止める', kw:['笑わない','おかしくない','変じゃない','大丈夫','普通','誰でも','意外','かわいい'], delta:6, react:"shy|…笑わないのね。…ありがとう。少し、ほっとしましたわ"},
        {id:'おすすめ', kw:['たこ焼き','肉まん','からあげ','唐揚げ','コロッケ','たい焼き','クレープ','アイス','ハンバーガー','ポテト','駄菓子','焼きそば'], delta:6, react:"surprised|…{picked}、ですの？…どんな味がするのかしら", hint:"（…食べてみたい）"},
        {id:'秘密', kw:['言わない','秘密','内緒'], delta:4, react:"proud|…ええ。あなたにだけ、ですわよ"}
      ]
    },
    { id:'future', label:'【秘密】決められた進路', type:'consult', min:4, max:5,
      talk:"troubled|…{name}さん。わたくし、卒業したら留学することになっていますの。家の方針で。…自分で選んだことなんて、一度もありませんのよ。…あなたなら、従いますの？",
      rules:[
        {id:'従えばいい', kw:['従う','従えば','仕方ない','しょうがない','いいこと','恵まれて','贅沢','ありがたい','留学いいな'], delta:-6, react:"sad|…そう、ですわね。…皆さん、そうおっしゃいますわ", hint:"（…あなたなら、違うことを言ってくれると思っていましたのに）"},
        {id:'自分で決める', kw:['自分で決め','自分で選','やりたいこと','嫌なら','断','話し合','伝え','言ってみ','本当はどうしたい','気持ち','従わない'], delta:8,
          react:{4:"surprised|…自分で、選ぶ。…わたくしにも、できるかしら",5:"shy|…あなたがそう言ってくださるなら。…わたくし、自分で選んでみますわ"}, hint:"（…初めて、背中を押された気がする）"},
        {id:'行かないで', kw:['行かないで','寂しい','さみしい','離れたくない'], delta:6, react:"shy|…わたくしがいなくなったら、寂しい、ですって？…ばか。…そんなこと、おっしゃらないでくださる"},
        {id:'寄り添う', kw:['つらい','大変','わかる','そばに','味方','応援','聞くよ'], delta:6, react:"shy|…あなたは、わたくしの味方ですのね。…ありがとう"}
      ]
    },
    { id:'matsuri', label:'【デートのきっかけ】夏祭りを案内して', min:4, max:5,
      talk:"shy|…今度の土曜の夏祭り。…わたくし、一度も行ったことがありませんの。…あなた、案内してくださる？もちろん、あなたが望むなら、ですけれど",
      rules:[
        {id:'断る', kw:['誰か','友達と','一人で','行けば','興味ない','忙しい','無理','用事'], delta:-6, react:"sad|…そう。…いえ、何でもありませんわ", hint:"（…初めて、自分から誘いましたのに）"},
        {id:'誘う', kw:['一緒に','行こう','行きたい','案内','連れて','もちろん','喜んで','任せて','行く','いいよ'], delta:8, special:'date'}
      ],
      react:{normal:"proud|…察しの悪い方ですわね"}
    },
    /* ---- 意見を聞く話題（「あなたはどう思いまして？」） ---- */
    { id:'tea', ask:"proud|ダージリンですわ。…お湯は沸かしたてを少し落ち着かせてから。…三分きっかりですのよ", label:'【意見】紅茶はストレートが一番？', opinion:true, min:1, max:5,
      talk:{1:"proud|紅茶はストレートで飲むのが一番ですわ。お砂糖やミルクを入れるなんて、香りに失礼だと思いますの。…あなたはどう思いまして？",3:"proud|ねえ、{name}さん。紅茶は、やはりストレートに限ると思いますの。…あなたは、どう思いまして？"},
      rules:[
        {id:'飲んでみたい', kw:['飲んでみたい','淹れて','飲ませて','ごちそう','麗華さんの紅茶','橘さんの紅茶'], delta:6, promise:'tea',
          react:{1:"proud|…わたくしの紅茶を？…ふん、よろしくてよ。覚悟なさって",3:"smile|…いいですわ。あなたのために、とっておきの茶葉を用意しておきます"}},
        {id:'ミルク・砂糖派', banter:true, kw:['ミルクティー','ミルク','砂糖','レモン','甘いほう','甘い方','ロイヤル','チャイ'], delta:4, disagree:true,
          react:{1:"surprised|…あら。ミルクを入れる派ですの？…わたくしに堂々とおっしゃる方、初めてですわ",3:"tease|ミルク派ですのね。…今度、あなたの好きな飲み方で淹れて差し上げますわ"}, hint:"（…わたくしと違う意見。…面白い方）"},
        {id:'人それぞれ', kw:['好きに飲','好きなように','人それぞれ','自由','どっちでもいい','好みの問題'], delta:4, disagree:true, react:"proud|…人それぞれ、ですって？…ふふ、そういう考え方もありますわね"},
        {id:'紅茶を飲まない', kw:['飲まない','コーヒー派','コーヒー','緑茶','麦茶','苦手'], delta:2, disagree:true, react:"proud|あら、紅茶をお飲みにならないの？…それなら、わたくしが淹れたものを一度飲んでから判断なさって"},
        {id:'ストレート派', kw:['ストレート','そのまま','香り'], delta:0, agree:true, react:"proud|…そう。あなたもストレート派ですのね"}
      ]
    },
    { id:'uniform', label:'【意見】制服は地味？', opinion:true, min:1, max:5,
      talk:{1:"proud|この学校の制服、少し地味すぎると思いませんこと？…あなたはどう思いまして？",3:"proud|ねえ、{name}さん。この制服、もう少し華やかでもよろしいと思いませんこと？…あなたのご意見は？"},
      rules:[
        {id:'どうでもいい', kw:['どうでもいい','興味ない','気にしたことない'], delta:-2, react:"cold|…興味がない、と。…つまらない方"},
        {id:'今のままが好き', kw:['好き','気に入って','シンプル','落ち着','このままで','地味でいい','いいデザイン','嫌いじゃない'], delta:4, disagree:true,
          react:"surprised|…あら、この制服がお好き？…シンプルなのが良い、と。…ふふ、そういう見方もありますわね", hint:"（…わたくしに合わせない方）"},
        {id:'変えるなら', kw:['リボン','ネクタイ','色','ブレザー','セーラー','スカート','チェック','私服'], delta:4, react:"proud|{picked}、ですの？…なるほど。具体的な意見は、嫌いではありませんわ"},
        {id:'似合っている', kw:['似合って','似合う','着こなし'], delta:0, react:"proud|…お世辞かしら？…まあ、受け取っておきますわ"},
        {id:'地味だと思う', kw:['地味','派手じゃない','普通すぎ','ダサ'], delta:0, agree:true, react:"proud|…やはり、そう思いますわよね"}
      ]
    },
    { id:'money', label:'【意見】お金で買えないもの', opinion:true, min:2, max:5,
      talk:"proud|お金で買えないものなんて、本当にあるのかしら。…皆さん、口ではそうおっしゃいますけれど。あなたはどう思いまして？",
      rules:[
        {id:'ある', kw:['ある','あるよ','あると思','時間','友情','友達','信頼','気持ち','思い出','愛','心','健康','家族','人の気持ち'], delta:6, disagree:true,
          react:{2:"proud|…{picked}、ですか。…ありきたりな答えですけれど、あなたが言うと、少し信じたくなりますわね",4:"shy|…{picked}。…そうですわね。わたくしも、それが欲しいのかもしれません"}, hint:"（…お金で買えないもの。…わたくしの周りには、ないものばかり）"},
        {id:'ない', kw:['ないと思','お金がすべて','金がすべて','なんでも買える','お金で買える','ないよ','ないね'], delta:-4, agree:true, react:"cold|…そう。あなたも、そう思われるのね", hint:"（…やっぱり）"}
      ]
    },
    { id:'novel', label:'【意見】恋愛小説は悲恋が美しい？', opinion:true, min:2, max:5,
      talk:{2:"proud|昨夜、恋愛小説を読み終えましたの。身分違いの二人が、最後には別れてしまうお話。…悲しい結末のほうが美しいと思いますの。あなたはどう思いまして？",3:"proud|ねえ、{name}さん。恋愛小説の結末は、悲恋のほうが美しいと思いません？…あなたのご意見を伺いたいわ"},
      rules:[
        {id:'からかう', kw:['乙女','少女趣味','似合わない','ウケる'], delta:-2, react:"cold|…わたくしが恋愛小説を読むのが、そんなにおかしいかしら"},
        {id:'ハッピーエンド派', banter:true, kw:['ハッピーエンド','幸せ','結ばれ','一緒になる','報われ','笑顔で終わ'], delta:6, disagree:true,
          react:{2:"surprised|…ハッピーエンド派ですの？…ふふ、甘い方。…でも、少しうらやましい考え方ですわね",4:"shy|…そうですわね。…わたくしも、本当は、結ばれてほしかったのかもしれません"}, hint:"（…幸せな結末。…わたくしにも、あるのかしら）"},
        {id:'身分なんて', kw:['身分','家柄なんて','関係ない','乗り越え'], delta:6, disagree:true, react:"proud|…身分なんて関係ない、と。…ふふ、あなたらしいですわね", hint:"（…関係ない。…本当に？）"},
        {id:'読みたい', kw:['読みたい','貸して','タイトル','教えて'], delta:4, promise:'novel', react:"proud|…貸して差し上げてもよろしくてよ。読み終えたら、感想を聞かせてくださいね"},
        {id:'悲恋派', kw:['悲恋','切ない','悲しいほう','悲しい方','美しい'], delta:0, agree:true, react:"proud|…あなたも悲恋派ですのね"}
      ]
    },
    { id:'matsuriTalk', label:'【意見】夏祭りの何が楽しい？', opinion:true, min:2, max:5,
      talk:"proud|今度の土曜、夏祭りがあるそうですわね。…わたくし、行ったことがありませんの。人混みの中を歩いて、何が楽しいのかしら。あなたはどう思いまして？",
      rules:[
        {id:'一緒に', kw:['一緒に','案内','連れて','行こう'], delta:6, promise:'matsuri',
          react:{2:"proud|…わたくしを誘っていますの？…ふん、考えておいて差し上げますわ",4:"shy|…あなたが案内してくださるなら。…約束ですわよ"}, hint:"（…誘われた。…初めて）"},
        {id:'楽しさを教える', kw:['屋台','りんご飴','わたあめ','金魚すくい','花火','射的','たこ焼き','焼きそば','かき氷','ヨーヨー','浴衣','雰囲気','お祭り気分','楽しい','わくわく'], delta:6, disagree:true,
          react:{2:"surprised|…{picked}？…それは、どういうものですの？…少し、興味が湧いてきましたわ",4:"shy|…あなたが楽しそうに話すから、行ってみたくなってしまいましたわ"}, hint:"（…行ってみたい。…一度でいいから）"},
        {id:'行ったことない驚き', kw:['ないの','一度も','初めて','意外'], delta:2, react:"proud|…家の者が許さなかったのですわ。…悪いかしら？"},
        {id:'人混みは嫌', kw:['人混み','疲れる','混んで','暑い','行かない'], delta:0, agree:true, react:"proud|…やはり、そうですわよね"}
      ]
    },
    { id:'heat', label:'【意見】夏は嫌い？', opinion:true, min:1, max:5,
      talk:{1:"proud|…夏は嫌いですわ。日焼けはするし、虫は多いし。…あなたは、夏がお好きかしら？",3:"proud|ねえ、{name}さん。夏なんて、良いところがひとつもないと思いませんこと？"},
      rules:[
        {id:'虫', kw:['虫','蚊','セミ','蝉'], delta:2, react:"troubled|む、虫のお話はやめてくださる！？…苦手ですの"},
        {id:'気遣い', kw:['日傘','日焼け止め','水分','熱中症','無理しない','日陰'], delta:4, react:"proud|…ご心配なく。日傘は持っておりますわ。…でも、ありがとう"},
        {id:'夏の良さ', banter:true, kw:['夏祭り','花火','海','プール','スイカ','かき氷','アイス','夏休み','ひまわり','冷たい','好き','楽しい'], delta:6, disagree:true,
          react:{1:"proud|{picked}、ですか。…わたくしには縁のないものばかりですわね",3:"smile|{picked}…ふふ、あなたが言うと、夏も少しは悪くない気がしてきますわ"}, hint:"（…楽しそう。…知らないことばかり）"},
        {id:'夏が嫌い', kw:['嫌い','暑すぎ','苦手','だるい','溶け'], delta:0, agree:true, react:"proud|…あなたも、そう思いますのね"}
      ]
    },
    { id:'flower', ask:"proud|百合は、香りが上品ですもの。…凛として、うつむかないところも好きですわ", label:'【意見】薔薇より百合？', opinion:true, min:2, max:5,
      talk:{2:"proud|稽古の花を選びに花屋へ寄りましたの。…わたくし、花は薔薇より百合のほうが上品だと思いますわ。あなたはどう思いまして？",3:"proud|{name}さん、お好きな花はありまして？わたくしは百合ですわ。薔薇は少し、派手すぎますもの"},
      rules:[
        {id:'華道', kw:['華道','生け花','いけばな','稽古'], delta:4, react:"proud|…華道に興味がおありなの？…ふふ、意外ですわね"},
        {id:'薔薇派', banter:true, kw:['薔薇','バラ','ばら'], delta:4, disagree:true, react:"surprised|…薔薇派ですの？…わたくしに真っ向から。…ふふ、嫌いではありませんわ"},
        {id:'好きな花', kw:['ひまわり','向日葵','桜','チューリップ','コスモス','あじさい','紫陽花','たんぽぽ','すずらん','カーネーション','かすみ草','ガーベラ','朝顔','梅','菊','蘭','すみれ'], delta:4, disagree:true, react:"proud|{picked}、ですのね。…あなたらしい花ですわ", hint:"（…覚えておきましょう）"},
        {id:'詳しくない', kw:['わからない','詳しくない','興味ない','知らない'], delta:0, react:"proud|…あら。それなら今度、わたくしが教えて差し上げますわ"},
        {id:'百合派', kw:['百合','ゆり'], delta:0, agree:true, react:"proud|…あなたも百合派ですのね"}
      ]
    },
    { id:'rival', label:'【意見】瑞希さんのこと', opinion:true, min:3, max:5,
      talk:"proud|…瑞希さんって、誰にでも平等ですわよね。でも、誰にでも平等ということは、誰も特別ではない、ということではなくて？…あなたはどう思いまして？",
      rules:[
        {id:'悪口', kw:['八方美人','嫌い','偽善','いい子ぶ','ぶりっこ'], delta:-4, react:"cold|…そういう陰口は、好きではありませんわ。わたくしは、そういう意味で言ったのではありません"},
        {id:'麗華の気持ち', kw:['特別になりたい','誰かの特別','麗華さんは','橘さんは','うらやましい','さみしい','寂しい'], delta:6,
          react:"shy|…わたくし？…わたくしは、誰かの特別になったことなんて、ありませんもの", hint:"（…言うつもりは、なかったのに）"},
        {id:'擁護', banter:true, kw:['いい人','優しい','誰にでも優しい','すごい','尊敬','できない','難しい','立派','素敵','平等なのはいい'], delta:4, disagree:true,
          react:"proud|…あなたも、瑞希さんの味方ですのね。…ふふ、でもそれを堂々とおっしゃるところは、悪くありませんわ", hint:"（…少しだけ、うらやましいですわ）"},
        {id:'同意', kw:['そうかも','特別じゃない'], delta:0, agree:true, react:"proud|…そう。…あなたも、そう思いますのね"}
      ]
    },
    { id:'friend', label:'【意見】友人は利害で集まる？', opinion:true, min:3, max:5,
      talk:"proud|…友人なんて、結局は利害で集まるものですわ。わたくしの周りは、皆さんそうですもの。…あなたはどう思いまして？",
      rules:[
        {id:'俺がいる', kw:['俺がいる','僕がいる','俺は違う','僕は違う','友達になろう','友達になって','俺は利害','僕は利害'], delta:8, disagree:true,
          react:"shy|…あなたが？…ふん。…その言葉、覚えておきますわよ", hint:"（…どうして、こんなにうれしいのかしら）"},
        {id:'違う', banter:true, kw:['違う','そんなことない','損得','利害じゃない','一緒にいて楽しい','楽しいから','好きだから','信頼','本当の友達'], delta:6, disagree:true,
          react:{3:"surprised|…損得ではない友人、ですの？…あなたには、そういう方がいらっしゃるのね",4:"shy|…あなたとわたくしは、利害で話しているのかしら。…いいえ、違いますわね"}, hint:"（…うらやましい）"},
        {id:'同意', kw:['そうかも','そういうもの','利害'], delta:0, agree:true, react:"cold|…そう。あなたも、そう思いますのね"}
      ]
    },
    { id:'yesman', label:'【問い】うなずくだけの周り', min:2, max:5,
      talk:"proud|わたくしの周りの方は、わたくしが何を言っても『そうですわね』『さすがですわ』と言いますの。…それって、正しいことだと思いまして？",
      rules:[
        {id:'ごますり', kw:['さすが','麗華様','お嬢様だから','当然'], delta:-4, react:"cold|…今まさに、それをおっしゃいましたわね"},
        {id:'正しくない', kw:['正しくない','よくない','良くない','おかしい','違うと思','つまらない','本当の友達','意見を言う','ちゃんと言う','言うべき','言った方が','言ったほうが','本音'], delta:6,
          react:{2:"surprised|…あなたは、そう思いますのね。…わたくしも、本当はそう思っておりましたの",4:"shy|…あなたがいてくれて、よかったですわ。…わたくしに、本当のことを言ってくださる方"}, hint:"（…この方は、違うのかもしれない）"},
        {id:'正しい', kw:['正しい','いいこと','平和','楽','問題ない'], delta:-2, react:"cold|…そう。あなたも、そちらの方ですのね"}
      ]
    },
    /* ---- 序盤（Lv1〜2）から出る、日常の話題 ---- */
    { id:'lunch', label:'お昼ごはん', min:1, max:5, reactName:"proud|{detail}？…存じませんわ。どんな味ですの？",
      talk:{1:"proud|あなた、お昼は何を召し上がったの？わたくしはいつも家のお弁当ですわ。…三段の",3:"proud|ねえ、{name}さん。お昼、何を召し上がったのかしら？…わたくしのお弁当、多すぎて食べきれませんの"},
      retry:"proud|…お昼に何を召し上がったのか、伺ったのですけれど", answerVerbs:['食べ','食べた','ハマって','はまって','かな','だよ','にした'],
      vocab:['昼','お昼','ご飯','ごはん','食べ','おなか','お腹','腹','購買','弁当'], relatedReact:"proud|…お昼休みは、短すぎますわね",
      rules:[
        {id:'交換', kw:['交換','分けて','一口','少しちょうだい','食べたい','手伝う','食べるよ'], delta:6, react:{1:"proud|…わたくしのお弁当を？…ふん、少しだけならよろしくてよ",3:"smile|…いいですわ。その代わり、あなたのパンを一口くださる？"}},
        {id:'購買', kw:['購買','パン','メロンパン','焼きそばパン'], delta:6, react:"surprised|…購買のパン、ですの？…わたくし、一度も買えたことがありませんの。…どうやって買うのかしら", hint:"（…食べてみたい）"},
        {id:'コンビニ', kw:['コンビニ','おにぎり','カップ麺'], delta:6, react:"surprised|…コンビニの、おにぎり？…どんな味がするのかしら"},
        {id:'食べてない', kw:['食べてない','抜いた','まだ食べて'], delta:2, react:"proud|…食べていないの？…仕方のない方。わたくしのお弁当、少し分けて差し上げますわ"},
        {id:'お弁当', kw:['弁当'], delta:4, react:"proud|お弁当ですの。…ご自分で？…それは、素敵ですわね"},
        {id:'食べ物名', kw:FOODS, delta:4, react:"proud|{picked}、ですの。…わたくしは、食べたことがありませんわ"}
      ]
    },
    { id:'weekendPlan', label:'週末の予定', min:1, max:5,
      talk:{1:"proud|週末は、華道とバイオリンの稽古ですわ。…あなたは、何をなさるの？",3:"proud|ねえ、{name}さん。週末は何をなさるの？…わたくしは稽古。…いつも通りですわ"},
      retry:"proud|…週末のご予定を伺ったのですけれど",
      vocab:['週末','土曜','日曜','休み','予定','稽古'], relatedReact:"proud|…週末、ですのね",
      rules:[
        {id:'誘う', kw:['一緒に','行こう','来る?','どう?','来ない?'], delta:6, react:{1:"proud|…わたくしを誘っていますの？…稽古がありますもの。…考えておきますわ",3:"shy|…稽古を、一度くらい休んでも…いいえ、何でもありませんわ"}},
        {id:'庶民の遊び', kw:['ゲーセン','ゲームセンター','カラオケ','ファミレス','買い食い','マック','ボウリング','プリクラ'], delta:6, react:"surprised|…{picked}？…それは、どんなところですの？…いえ、少し気になっただけですわ", hint:"（…行ってみたい）"},
        {id:'バイト', kw:['バイト'], delta:4, react:"surprised|…アルバイトをなさっているの？…どんなお仕事かしら"},
        {id:'部活・勉強', kw:['部活','練習','試合','大会','勉強','塾','宿題'], delta:4, react:"proud|…まじめですのね。感心ですわ"},
        {id:'出かける', kw:['遊び','出かけ','買い物','映画','旅行','友達と'], delta:4, react:"proud|…楽しそうですわね。…どこへ行ったか、教えてくださる？"},
        {id:'のんびり', kw:['家','ゴロゴロ','寝る','ダラダラ','のんびり','特にない','何もない','予定ない','予定はない'], delta:2, react:"proud|…ゆっくり過ごせるのは、うらやましいですわね"}
      ]
    },
    { id:'summerPlan', label:'夏休みの予定', min:2, max:5,
      talk:{2:"proud|夏休みは、毎年避暑地で稽古ですの。…あなたは、何をなさるのかしら？",3:"proud|ねえ、{name}さん。夏休み、何か予定はありまして？…わたくしは…今年は、少し違う夏にしたいですわ"},
      retry:"proud|…夏休みのご予定を伺ったのですけれど",
      vocab:['夏休み','予定','旅行','海','プール','花火','祭り','実家','帰省','バイト','宿題'], relatedReact:"proud|…夏休み、ですのね",
      rules:[
        {id:'一緒に', kw:['一緒に','遊ぼう','誘う','行こう'], delta:6, react:{2:"proud|…わたくしを誘っていますの？…考えておいて差し上げますわ",3:"shy|…ええ。今年は、あなたと何かしてみたいですわ"}},
        {id:'庶民の夏', kw:['海','プール','花火','夏祭り','キャンプ','虫取り','スイカ割り','かき氷','ラジオ体操','バーベキュー'], delta:6, react:"surprised|…{picked}？…楽しそうですわね。…わたくしは、したことがありませんわ", hint:"（…してみたい）"},
        {id:'バイト・勉強', kw:['バイト','宿題','勉強','部活','講習'], delta:4, react:"proud|…しっかりしていますのね"},
        {id:'予定なし', kw:['予定ない','何もない','特にない','家','ゴロゴロ'], delta:2, react:"proud|…予定がない、と。…それはそれで、自由でうらやましいですわ"}
      ]
    },
    { id:'rain', label:'雨で迎えが来ない', min:1, max:5, rain:true,
      talk:{1:"troubled|…迎えの車が来ませんの。…傘も、持っておりませんわ。いつもは車ですから",3:"troubled|…雨、ですわね。…{name}さん。わたくし、傘というものを持ち歩く習慣がなくて"},
      rules:[
        {id:'突き放す', kw:['自業自得','知らない','知らん','濡れて帰','走れば','タクシー'], delta:-4, react:"cold|…そう。…自分でなんとかいたしますわ"},
        {id:'傘に入れる', kw:['傘貸','貸そうか','貸すよ','貸してあげ','使って','入れてあげ','一緒に入','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ'], delta:8,
          react:{1:"surprised|…あなたの傘に、ですの？…相合傘、というものかしら。…よろしくてよ",3:"shy|…では、駅まで。…あなた、肩が濡れていますわよ。…もう少し、こちらへ"}, hint:"（…相合傘。…初めて）"},
        {id:'コンビニ', kw:['コンビニ','買えば','買いに'], delta:6, react:"surprised|…コンビニで、傘が買えますの？…連れて行ってくださる？", hint:"（…コンビニ。…入ってみたかった）"},
        {id:'待つ', kw:['待とう','待つ','雨宿り','止むまで','やむまで'], delta:4, react:"proud|…では、車が来るまで、話し相手になってくださる？"},
        {id:'心配', kw:['風邪','冷える','濡れちゃう','寒く','大丈夫?'], delta:4, react:"proud|…ご心配なく。…でも、ありがとう"}
      ]
    },
    { id:'violin', ask:"proud|エルガーの『愛の挨拶』を弾きますの。…来月、ホールで", label:'バイオリンの発表会', type:'consult', min:2, max:5,
      talk:"troubled|…来月、バイオリンの発表会がありますの。…でも、どうしても同じところで指が止まってしまって。あなたなら、どうなさる？",
      rules:[
        {id:'突き放す', kw:['知らない','知らん','関係ない','やめれば'], delta:-4, react:"cold|…そう。…相談する相手を、間違えましたわ"},
        {id:'完璧扱い', kw:['完璧','さすが','余裕','天才','大丈夫でしょ'], delta:-4, react:"cold|…完璧なら、悩んでおりませんわ"},
        {id:'聴きたい', kw:['聴きたい','聞きたい','聴かせて','聞かせて','見に行','発表会行'], delta:8, promise:'violin',
          react:{2:"surprised|…わたくしの演奏を？…ふん、よろしくてよ。…失敗しても、笑わないでくださる？",4:"shy|…あなたが聴いていてくださるなら、弾ける気がしますわ"}},
        {id:'楽しむ', kw:['楽しんで','楽しむ','好きなように','完璧じゃなくて','失敗してもいい','間違えてもいい'], delta:6, react:"surprised|…楽しんで、弾く。…そんなこと、考えたこともありませんでしたわ", hint:"（…楽しんでも、いいのかしら）"},
        {id:'練習', kw:['練習','繰り返','ゆっくり','少しずつ','録音','休憩','休んで','リラックス','深呼吸','部分練習'], delta:6, react:"proud|…ゆっくり、少しずつ。…当たり前のことですけれど、あなたに言われると、素直に聞けますわね", hint:"（…不思議）"}
      ]
    },
    /* 呼び方の話題：2026-10-22 に外した（主人公とヒロインは、はじめから名前で呼び合う。off の話題は会話に出ない） */
    { id:'nickname', label:'【距離】呼び方', off:true, min:4, max:5,
      talk:"shy|…いつまで『橘さん』とお呼びになるのかしら。…麗華、と呼ぶことを、許して差し上げてもよろしくてよ",
      rules:[
        {id:'様付け', kw:['じゃあ麗華様','麗華様って','麗華様と','麗華様','麗華さま','お嬢様'], delta:-4, react:"cold|…『様』は結構ですわ。…わたくしは、あなたと対等に話したいんですの"},
        {id:'照れて断る', kw:['恥ずかし','無理','まだ','さん付け','このまま','橘さんで'], delta:2, react:"tease|…あら、照れていらっしゃるの？…ふふ、では、呼べるようになるまで待って差し上げますわ"},
        {id:'名前で呼ぶ', kw:['麗華って','れいかって','じゃあ麗華','わかった麗華','わかった、麗華','麗華、','麗華!','麗華'], delta:8,
          react:"shy|…っ。…自分で言っておいて、なんですけれど。…悪くありませんわね", hint:"（…名前で呼ばれるのが、こんなに…）"},
        {id:'呼び方を返す', kw:['じゃあ俺も','僕のことも','俺のことも','名前で呼んで'], delta:6, react:"shy|…{name}、さん。…いえ、まだ『さん』は付けさせていただきますわ"}
      ]
    },
    /* ---- 出来事の記憶の続き（前の会話の結果：good 良い／bad 悪い／none 特になし） ---- */
    { id:'f_rain_good', label:'【続き】雨の日（良い）', followOf:'rain', result:'good', min:1, max:5, lead:"proud|…そういえば",
      talk:{1:"proud|…この前の雨の日、傘に入れてくださってありがとう。…一度しか申しませんわよ",3:"shy|…この前の、相合傘。…あの時、少し…いえ、何でもありませんわ"},
      rules:[
        {id:'冷たい', kw:['あったっけ','別に','覚えてない','忘れた'], delta:-4, react:"cold|…覚えていらっしゃらないの。…結構ですわ"},
        {id:'また頼って', kw:['また','次も','いつでも','頼って','送る'], delta:6, react:{1:"proud|…では、雨の日はあなたを頼りにして差し上げますわ",3:"shy|…では、次の雨の日も、期待しておりますわ"}},
        {id:'照れ返し', kw:['ドキドキ','俺も','僕も','こっちこそ','何でもないって'], delta:6, react:"shy|…っ。そ、そういうことを聞くものではありませんわ"},
        {id:'気にしないで', kw:['気にしないで','当然','どういたしまして','大したこと','よかった','良かった'], delta:4, react:"proud|…あなたって、そういうところは優しいのね。…褒めていませんわよ"}
      ]},
    { id:'f_rain_bad', label:'【続き】雨の日（悪い）', followOf:'rain', result:'bad', min:1, max:5, lead:"proud|…ねえ",
      talk:"cold|…この前の雨の日、結局ずぶ濡れでしたわ。…少しくらい、気にかけてくださってもよかったのではなくて？",
      rules:[
        {id:'開き直る', kw:['知らない','自業自得','しょうがない','仕方ない'], delta:-6, react:"cold|…そう。よく分かりましたわ"},
        {id:'謝る', kw:['ごめん','悪かった','すまん','申し訳'], delta:6, react:"proud|…ふん。きちんと謝ったから、許して差し上げますわ"},
        {id:'次は助ける', kw:['次は','今度は','貸す','送る','入れて'], delta:4, react:"proud|…本当ですの？では、次は期待しておきますわ"},
        {id:'心配', kw:['風邪','大丈夫','平気'], delta:4, react:"proud|…風邪はひいておりませんわ。…気にしてくださるなら、よろしいですわ"}
      ]},
    { id:'f_rain_none', label:'【続き】雨の日（特になし）', followOf:'rain', result:'none', min:1, max:5, lead:"proud|…そういえば",
      talk:"proud|…この前の雨の日、あなたはきちんと帰れましたの？…わたくしは、車が来るまで一時間も待ちましたわ",
      rules:[
        {id:'心配', kw:['大丈夫だった','風邪','濡れ','平気だった','一時間'], delta:6, react:"proud|…平気ですわ。…気にしてくださったのね"},
        {id:'次は助ける', kw:['次は','今度','貸す','送る','入れて'], delta:6, react:"surprised|…次は、傘に入れてくださるの？…では、少しだけ期待しておきますわ"},
        {id:'覚えてない', kw:['覚えてない','あったっけ','忘れ'], delta:-2, react:"cold|…覚えていらっしゃらないの？…まあ、よろしいですわ"},
        {id:'答える', kw:['帰れた','帰った','走って','大丈夫','傘あった','濡れた','びしょ濡れ','コンビニ','買った'], delta:2, react:"proud|…そう。あなたも大変でしたのね"}
      ]},
    { id:'f_lesson_good', label:'【続き】稽古の悩み（良い）', followOf:'lesson', result:'good', min:1, max:5, lead:"proud|…あら、そうですわ",
      talk:{1:"proud|…この前、稽古のお話を聞いてくださったでしょう。…あれから、少しだけ楽になりましたの",3:"smile|…この前は、愚痴を聞いてくださってありがとう。…あなたに話したら、不思議と楽になりましたわ"},
      rules:[
        {id:'冷たい', kw:['別に','覚えてない'], delta:-4, react:"cold|…覚えていらっしゃらないのね"},
        {id:'喜ぶ', kw:['よかった','良かった','嬉しい','うれしい','また','いつでも'], delta:6, react:"proud|…では、また疲れたら、聞いて差し上げてもよろしくてよ。…わたくしの話を", hint:"（…頼れる人が、できた）"},
        {id:'気遣う', kw:['無理しないで','休んで','体調','大丈夫?'], delta:4, react:"proud|…ええ。無理はいたしませんわ。ありがとう"}
      ]},
    { id:'f_lesson_bad', label:'【続き】稽古の悩み（悪い）', followOf:'lesson', result:'bad', min:1, max:5, lead:"proud|…あの",
      talk:"cold|…この前、稽古のお話をしたとき。…贅沢な悩みだと思われたのでしょうね",
      rules:[
        {id:'開き直る', kw:['贅沢','知らない','関係ない','別に'], delta:-6, react:"cold|…ええ。よく分かりましたわ"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"proud|…ふん。…今こうして話してくださるなら、よろしいですわ"},
        {id:'気遣う', kw:['無理しないで','大丈夫?','休んで','つらい','大変'], delta:6, react:"surprised|…今度は、気遣ってくださるのね。…ありがとう"}
      ]},
    { id:'f_lesson_none', label:'【続き】稽古の悩み（特になし）', followOf:'lesson', result:'none', min:1, max:5, lead:"proud|…そういえば",
      talk:"proud|…最近、華道の先生に初めて褒められましたの。…別に、自慢ではありませんけれど",
      rules:[
        {id:'さすが', kw:['さすが','当然','お嬢様'], delta:-2, react:"cold|…さすが、ですか。…努力したのは、わたくしですのよ"},
        {id:'ねぎらう', kw:['よかった','良かった','お疲れ','頑張った','努力','えらい','すごい'], delta:6, react:"smile|…ありがとう。…あなたに言われると、頑張った甲斐がありますわね"}
      ]},
    { id:'f_kaigui_good', label:'【続き】買い食いの秘密（良い）', followOf:'kaigui', result:'good', min:3, max:5, lead:"shy|…ねえ",
      talk:"shy|…この前の、買い食いのお話。…笑わずに聞いてくださって、うれしかったですわ。…少しだけ、ですけれど",
      rules:[
        {id:'からかう', kw:['世間知らず','箱入り','ウケる','笑'], delta:-2, react:"cold|…やはり、笑っていたのね"},
        {id:'連れていく', kw:['連れて','一緒に','行こう','今日','案内','今度'], delta:8, promise:'kaigui',
          react:{3:"happy|…本当に、連れて行ってくださるのね。…約束ですわよ",4:"happy|…では、今日の帰り。…わたくし、たこ焼きというものを食べてみたいですわ"}},
        {id:'受け止める', kw:['当たり前','大丈夫','いつでも','気にしない','よかった','良かった'], delta:6, react:"shy|…あなたって、本当にずるい方ですわね"}
      ]},
    { id:'f_kaigui_bad', label:'【続き】買い食いの秘密（悪い）', followOf:'kaigui', result:'bad', min:3, max:5, lead:"proud|…あの",
      talk:"cold|…この前の、買い食いのお話。…やはり、話すのではありませんでしたわ",
      rules:[
        {id:'追い打ち', kw:['世間知らず','箱入り','ウケる'], delta:-6, react:"cold|…もう結構ですわ"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"proud|…ふん。謝ったから、もうよろしいですわ"},
        {id:'受け止める', kw:['連れて','一緒に','案内','気にしない','大丈夫'], delta:6, react:"surprised|…そう言ってくださるなら。…少し、ほっとしましたわ"}
      ]},
    { id:'f_kaigui_none', label:'【続き】買い食いの秘密（特になし）', followOf:'kaigui', result:'none', min:3, max:5, lead:"proud|…そういえば",
      talk:"proud|…昨日、車の窓からたこ焼き屋さんを見ましたの。…あれは、おいしいのかしら",
      rules:[
        {id:'連れていく', kw:['連れて','一緒に','行こう','案内','今度','食べに'], delta:8, promise:'kaigui', react:"surprised|…連れて行ってくださるの？…ふふ、よろしくてよ。…いえ、ぜひ"},
        {id:'おいしい', kw:['おいしい','美味しい','うまい','熱い','ソース','マヨ','青のり'], delta:4, react:"proud|…ふうん。…ますます食べてみたくなりましたわ"}
      ]},
    { id:'f_future_good', label:'【続き】進路の悩み（良い）', followOf:'future', result:'good', min:4, max:5, lead:"shy|…{name}さん",
      talk:"shy|…この前の進路のお話。…家の者と、少しだけ話してみましたの。…あなたが背中を押してくださったから",
      rules:[
        {id:'冷たい', kw:['別に','覚えてない','どうでもいい'], delta:-6, react:"sad|…そう、ですか"},
        {id:'喜ぶ', kw:['よかった','良かった','すごい','頑張った','えらい','応援'], delta:6, react:"shy|…ええ。…あなたのおかげですわ。…本当に", hint:"（…この方を、信じてよかった）"},
        {id:'寄り添う', kw:['どうだった','それで','大丈夫','味方','聞くよ'], delta:6, react:"proud|…すぐには変わりませんわ。でも、わたくしの気持ちは、伝えましたの"}
      ]},
    { id:'f_future_bad', label:'【続き】進路の悩み（悪い）', followOf:'future', result:'bad', min:4, max:5, lead:"proud|…あの",
      talk:"sad|…この前の進路のお話。…従うしかない、と。あなたも、そう思っていらっしゃるのね",
      rules:[
        {id:'押し通す', kw:['従う','仕方ない','しょうがない','贅沢'], delta:-6, react:"cold|…ええ。よく分かりましたわ"},
        {id:'考え直す', kw:['ごめん','言いすぎ','言い過ぎ','やっぱり','自分で決め','自分で選','気持ち'], delta:8, react:"surprised|…あなたは、考え直してくださるのね。…ありがとう"}
      ]},
    { id:'f_future_none', label:'【続き】進路の悩み（特になし）', followOf:'future', result:'none', min:4, max:5, lead:"proud|…そういえば",
      talk:"troubled|…留学の準備の書類が、届きましたの。…まだ、書く気になれませんけれど",
      rules:[
        {id:'自分で決める', kw:['自分で決め','自分で選','嫌なら','話し合','伝え','気持ち'], delta:8, react:"proud|…そうですわね。…一度、きちんと話してみますわ"},
        {id:'寄り添う', kw:['大丈夫','つらい','そばに','味方','応援','聞くよ'], delta:6, react:"shy|…ありがとう。…あなたがいてくださって、よかったですわ"}
      ]},
    { id:'f_matsuri_good', label:'【続き】夏祭り（良い）', followOf:'matsuriTalk', result:'good', min:2, max:5, lead:"proud|…あら、そうですわ",
      talk:"proud|…この前、夏祭りのお話をしてくださったでしょう。…屋台というもの、少し調べてみましたの",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい'], delta:-6, react:"sad|…そう"},
        {id:'一緒に', kw:['一緒に','行こう','案内'], delta:6, promise:'matsuri', react:"shy|…ええ。…約束ですわよ"},
        {id:'教える', kw:['りんご飴','わたあめ','金魚すくい','花火','射的','たこ焼き','かき氷','浴衣','楽しみ'], delta:6, react:{2:"proud|{picked}…ますます気になりますわ",4:"shy|…あなたと一緒なら、{picked}も楽しめそうですわね"}}
      ]},
    { id:'f_matsuri_bad', label:'【続き】夏祭り（悪い）', followOf:'matsuriTalk', result:'bad', min:2, max:5, lead:"proud|…そういえば",
      talk:"cold|…この前の夏祭りのお話。…結局、何が楽しいのか、教えていただけませんでしたわね",
      rules:[
        {id:'冷たい', kw:['別に','興味ない','どうでもいい','行かない'], delta:-6, react:"cold|…そう"},
        {id:'謝る', kw:['ごめん','悪かった','すまん'], delta:6, react:"proud|…ふん。…きちんと謝ったから、よろしいですわ"},
        {id:'一緒に', kw:['一緒に','行こう','案内'], delta:6, promise:'matsuri', react:"surprised|…あら、案内してくださるの？…では、この前のことは忘れて差し上げますわ"},
        {id:'楽しさを教える', kw:['屋台','りんご飴','わたあめ','金魚すくい','花火','射的','たこ焼き','かき氷','浴衣','雰囲気','楽しい'], delta:6, react:"proud|{picked}…ですの。…最初から、そうおっしゃってくださればよろしいのに"}
      ]},
    { id:'f_matsuri_none', label:'【続き】夏祭り（特になし）', followOf:'matsuriTalk', result:'none', min:2, max:5, lead:"proud|…ねえ",
      talk:"proud|…夏祭りでは、浴衣を着るものなのかしら。…別に、行くと決めたわけではありませんけれど",
      rules:[
        {id:'誘う', kw:['一緒に','行こう','案内','連れて'], delta:6, promise:'matsuri', react:{2:"proud|…案内してくださるの？…考えておいて差し上げますわ",4:"shy|…ええ。…あなたとなら"}},
        {id:'浴衣', kw:['浴衣','着て','見たい','似合う'], delta:4, react:"proud|…浴衣、ですわね。…用意させておきますわ"}
      ]},
    { id:'f_novel_good', label:'【続き】恋愛小説（良い）', followOf:'novel', result:'good', min:2, max:5, lead:"proud|…そういえば",
      talk:"smile|…この前の小説のお話。…あなたの意見を聞いてから、もう一度読み返しましたの",
      rules:[
        {id:'冷たい', kw:['別に','覚えてない'], delta:-2, react:"cold|…覚えていらっしゃらないのね"},
        {id:'感想', kw:['どうだった','変わった','それで','どう思った'], delta:6, react:"proud|…結末は同じでしたけれど。…あの二人、もしかしたら幸せだったのかもしれない、と思えましたわ"},
        {id:'読みたい', kw:['貸して','読みたい','読んでみる'], delta:6, promise:'novel', react:"proud|…よろしくてよ。読み終えたら、あなたの感想を聞かせてくださいね"}
      ]},
    { id:'f_novel_bad', label:'【続き】恋愛小説（悪い）', followOf:'novel', result:'bad', min:2, max:5, lead:"proud|…ねえ",
      talk:"cold|…この前の、恋愛小説のお話。…あなたの本当の意見、聞かせていただけませんでしたわね",
      rules:[
        {id:'追い打ち', kw:['乙女','少女趣味','似合わない','ウケる'], delta:-6, react:"cold|…もう、小説のお話はいたしませんわ"},
        {id:'謝る', kw:['ごめん','悪かった','冗談'], delta:6, react:"proud|…よろしいですわ。…それで、本当はどう思っていらしたの？"},
        {id:'本当の意見', kw:['ハッピーエンド','幸せ','結ばれ','報われ','身分','関係ない','本当は','正直'], delta:6, react:"surprised|…それが、あなたの本当の意見ですのね。…最初から、そうおっしゃってくださればよろしいのに"},
        {id:'興味', kw:['読んでみる','教えて','おすすめ','タイトル','貸して'], delta:6, react:"proud|…読んでくださるの？…では、お貸ししますわ"}
      ]},
    { id:'f_novel_none', label:'【続き】恋愛小説（特になし）', followOf:'novel', result:'none', min:2, max:5, lead:"proud|…あら、そうですわ",
      talk:"proud|…この前お話しした小説、続編が出るそうですの。…今度は、結ばれるのかしら",
      rules:[
        {id:'結ばれてほしい', kw:['結ばれ','幸せ','ハッピー','報われ'], delta:6, react:"smile|…ふふ。あなたは、そういう結末が好きですのね。…わたくしも、今度は少し期待してみますわ"},
        {id:'興味', kw:['読みたい','気になる','楽しみ','貸して'], delta:4, react:"proud|…読み終えたら、お貸しして差し上げますわ"}
      ]},
    { id:'promise', label:'【約束】約束の確認', promiseCheck:true, min:1, max:5, lead:"proud|…あら、そうですわ",
      talk:"proud|…{promise}という約束、覚えていらして？…忘れたとは言わせませんわよ",
      rules:[
        {id:'忘れていた', kw:['忘れ','なんだっけ','覚えてない','そんな約束','したっけ'], delta:-4, react:"cold|…忘れていたの？…皆さん、そうですわね", hint:"（…楽しみにしておりましたのに）"},
        {id:'行けない', kw:['行けなく','行けない','無理になった','無理','やめ','キャンセル'], delta:-6, react:"sad|…そう。…いえ、よろしいですわ", hint:"（…楽しみでしたのに）"},
        {id:'覚えている', kw:['覚えてる','もちろん','楽しみ','行こう','いつにする','いつ','空いてる','約束'], delta:6,
          react:{1:"proud|…覚えていてくださったのね。…ふふ、楽しみにしておきますわ",4:"shy|…覚えていてくださったのね。では、きちんと予定を立てましょう"}, hint:"（…この方は、約束を守る方）"}
      ]},
    /* ---- 麗華のメモ帳を使った話題（前の会話で覚えたことから） ---- */
    { id:'mf_food', label:'【メモ帳】好きな食べ物のお店', factKey:'food', min:2, max:5, lead:"proud|…あら、そうですわ",
      talk:"proud|…あなた、{fact}がお好きでしたわね。…駅前に{fact}のお店があると聞きましたの。…わたくし、行ったことがありませんけれど",
      rules:[
        {id:'興味ない', kw:['興味ない','別に','どうでもいい'], delta:-2, react:"cold|…そう。せっかく調べて…いえ、何でもありませんわ"},
        {id:'誘う', kw:['一緒に','行こう','行かない','今度','連れて','案内'], delta:6, promise:'meal', react:{2:"proud|…わたくしを案内してくださるの？…よろしくてよ。約束ですわ",4:"shy|…ええ、行きたいですわ。…あなたの好きなもの、一緒に食べてみたいですもの"}},
        {id:'行きたい', kw:['行きたい','どこ','気になる','知らなかった','いいね','覚えて'], delta:4, react:"proud|…でしょう？…場所は、後で教えて差し上げますわ"}
      ]},
    { id:'mf_hobby', label:'【メモ帳】趣味を教えて', factKey:'hobby', min:2, max:5, lead:"proud|…そういえば",
      talk:"proud|…あなたのお好きな{fact}、少しだけ気になってきましたの。…今度、教えてくださる？",
      rules:[
        {id:'断る', kw:['嫌','やだ','めんどくさ','無理'], delta:-2, react:"cold|…そう。…もう伺いませんわ"},
        {id:'教える', kw:['教える','いいよ','もちろん','一緒に','今度','おすすめ'], delta:6, promise:'hobby', react:"smile|…本当に？…あなたの好きなもの、少し知りたかっただけですわ", hint:"（…楽しみ）"}
      ]},
    { id:'mf_birthday', label:'【メモ帳】誕生日のプレゼント', factKey:'birthday', min:3, max:5, lead:"shy|…ねえ",
      talk:"shy|…あなた、お誕生日は{fact}でしたわね。…何か欲しいものはありまして？…高いものは、贈りませんわよ",
      rules:[
        {id:'高いもの', kw:['高い','ブランド','時計','お金','車'], delta:-4, react:"cold|…やはり、そういうものをお望みなのね"},
        {id:'麗華から', kw:['麗華さんから','橘さんから','麗華から','なんでも嬉しい','なんでもうれしい','気持ちだけ','選んで','一緒に','手作り','紅茶'], delta:6, react:"shy|…そういうの、ずるいですわ。…きちんと考えておきますわね", hint:"（…高いものを欲しがらない方）"},
        {id:'答える', kw:['ゲーム','本','お菓子','服','漫画','イヤホン','靴','財布','なんでも','欲しい'], delta:4, react:"proud|…ふうん。覚えておいて差し上げますわ"}
      ]},
    { id:'memory', label:'【記憶】前に言ってたこと', min:2, max:5, needsMemo:true,
      talk:"proud|…あなた、前に{memo}がお好きだとおっしゃっていましたわね。…別に、覚えていたわけではありませんけれど",
      rules:[
        {id:'忘れてる', kw:['言ったっけ','覚えてない','忘れた'], delta:0, react:"proud|…ご自分で言ったのに、お忘れなの？…わたくしだけ覚えていたなんて、少し悔しいですわ"},
        {id:'覚えていて喜ぶ', kw:['覚えて','うれし','嬉し','よく覚え','びっくり'], delta:6, react:"proud|…たまたま、ですわ。…あなたの話を、よく聞いているわけではありませんわよ", hint:"（…全部、覚えていますわ）"},
        {id:'肯定', kw:['そうそう','うん','好き','まだ','そうだよ'], delta:4, react:"proud|でしょう？…今度、おすすめを教えてくださる？"}
      ]
    }
  ];

  /* ---------- 組み合わせ式の話題：「好きな〇〇ある？」のような質問系の話題を、型 × 題材で作る ---------- */
  const COMBO_SUBJECTS = {
    movie:{memoKey:'movie', favItem:'恋愛', reactName:"proud|{detail}？…存じませんわ。どんなお話ですの？", vocab:['映画','観','見','おすすめ','ハマ'], word:'映画', memo:'hobby',
      items:['アクション','恋愛','ホラー','SF','アニメ','コメディ','ミステリー','ジブリ','ディズニー','洋画','邦画','ヒーロー'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'最近、何か映画をご覧になりまして？',
      fav:"proud|映画は、あまり観ませんの。…恋愛ものなら、少しだけ", together:'観に行きましょう', tryIt:'観てみますわ',
      none:['観ない','見ない','観てない','見てない']},
    music:{memoKey:'music', favItem:'クラシック', reactName:"proud|{detail}？…今度、聴いてみますわ。どの曲がおすすめ？", vocab:['音楽','曲','歌','聴','聞','おすすめ','ハマ'], word:'音楽', memo:'hobby',
      items:['ロック','ポップ','J-POP','アニソン','ボカロ','クラシック','ピアノ','K-POP','洋楽','邦楽','バンド','アイドル','ヒップホップ','ジャズ','バイオリン'],
      verbs:['聴','聞','好き','すき','かな','ハマって'], recent:'最近、何か良い曲を見つけまして？',
      fav:"proud|クラシックですわ。バイオリンを弾きますもの。…流行りの曲は、よく存じませんの", together:'聴きに行きましょう', tryIt:'聴いてみますわ',
      none:['聴かない','聞かない','聴いてない','聞いてない']},
    food:{favItem:'マカロン', reactName:"proud|{detail}？…食べたことがありませんわ。おいしいのかしら", vocab:['食べ','おいし','美味','料理','おすすめ'], word:'食べ物', memo:'food',
      items:FOODS.concat(SWEETS),
      verbs:['食べ','好き','すき','かな'], recent:'最近、何かおいしいものを召し上がりまして？',
      fav:"proud|マカロンですわ。…でも本当は、ハンバーガーというものを食べてみたいのですけれど", together:'食べに行きましょう', tryIt:'食べてみますわ',
      none:['食べてない','特にない']},
    game:{memoKey:'game', favItem:'チェス', reactName:"proud|{detail}？…存じませんわ。どんな遊戯ですの？", vocab:['ゲーム','やって','プレイ','おすすめ','ハマ'], word:'ゲーム', memo:'hobby',
      items:['チェス','トランプ','オセロ','将棋','RPG','アクション','パズル','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','ストラテジー','カードゲーム','モンハン','マイクラ','スプラ','ドラクエ','ホラーゲーム','ボードゲーム','クレーンゲーム'],
      verbs:['やって','して','やる','プレイ','好き','すき','かな','ハマって'], recent:'最近、何か遊戯をなさっていて？',
      fav:"proud|チェスなら、兄に負けたことがありませんわ。…テレビゲームは、したことがありませんの", together:'教えてくださる？', tryIt:'やってみますわ',
      none:['やらない','しない','やってない']},
    book:{memoKey:'book', favItem:'恋愛小説', reactName:"proud|{detail}？…今度、読んでみますわ", vocab:['本','読','小説','作家','おすすめ','ハマ'], word:'本', memo:'hobby',
      items:['小説','漫画','マンガ','ミステリー','ラノベ','エッセイ','推理','ファンタジー','恋愛小説','図鑑','SF','純文学','ホラー','作家','少年漫画','少女漫画','ジャンプ','歴史小説','青春小説'],
      verbs:['読ん','読む','好き','すき','かな','ハマって'], recent:'最近、何か本をお読みになりまして？',
      fav:"proud|恋愛小説ですわ。…意外かしら？", together:'本屋へ行きましょう', tryIt:'読んでみますわ',
      none:['読まない','読んでない']},
    anime:{memoKey:'anime', favItem:'ジブリ', reactName:"proud|{detail}？…観たことがありませんわ。今度、観てみますわ", vocab:['アニメ','観','見','おすすめ','ハマ'], word:'アニメ', memo:'hobby',
      items:['ジブリ','ディズニー','ロボット','日常系','バトル','恋愛','異世界','スポーツ','ラブコメ','ガンダム','深夜アニメ','アニメ映画'],
      verbs:['観','見','好き','すき','かな','ハマって'], recent:'最近、何かアニメをご覧になりまして？',
      fav:"proud|アニメは、ほとんど観たことがありませんの。…ジブリくらいですわ", together:'一緒に観ましょう', tryIt:'観てみますわ',
      none:['観ない','見ない','観てない','見てない']}
  };
  /* 型：麗華のセリフと、答えの言葉に当たったときの反応 */
  const COMBO_TEMPLATES = {
    fav:{label:'好きな{word}ある？', min:1, talk:"proud|あなた、好きな{word}はありまして？…参考までに、伺っておきますわ",
      item:{1:"proud|{picked}、ですのね。…覚えておいて差し上げますわ",3:"smile|{picked}…あなたらしいですわね"}},
    recent:{label:'最近{word}した？', min:1, talk:"proud|{recent}",
      item:"proud|{picked}？…いかがでしたの？感想を聞かせてくださる？"},
    recommend:{label:'おすすめの{word}は？', min:2, talk:"proud|あなたのおすすめの{word}、教えてくださる？…参考までに、ですけれど",
      item:"proud|{picked}、ですのね。…覚えておきますわ。今度{tryIt}"},
    share:{label:'麗華の好きな{word}の話', min:2, talk:"{fav}。…あなたはいかが？",
      item:"proud|{picked}？…わたくしとは違いますわね。…でも、悪くありませんわ"}
  };
  const COMBO_SKIP = [];
  const COMBO_BLOCK_BY_QUESTION = {gameQ:['game'], bookQ:['book'], animeQ:['anime'], movieQ:['movie'], music:['music'], food:['food'], hobby:['game','book','anime'], weekend:['game','book']};
  const COMBO_TOPICS = [];
  Object.entries(COMBO_TEMPLATES).forEach(([tk, tp]) => Object.entries(COMBO_SUBJECTS).forEach(([sk, sb]) => {
    if(COMBO_SKIP.includes(`${tk}_${sk}`)) return;
    const fillC = x => typeof x === 'string' ? x.replace(/\{(word|recent|tryIt|together)\}/g, (_, k) => sb[k]).replace('{fav}', sb.fav.replace(/^[a-z]+\|/, '')) : x;
    const talk = tk === 'share' ? sb.fav.match(/^[a-z]+\|/)[0] + fillC(tp.talk) : fillC(tp.talk);
    COMBO_TOPICS.push({
      id:`c_${tk}_${sk}`, comboSub:sk, label:`【組み合わせ】${tk === 'recent' ? sb.recent : fillC(tp.label)}`, combo:{tpl:tk, sub:sk}, min:tp.min, max:5, talk,
      comboVars:{word:sb.word, tryIt:sb.tryIt, together:sb.together},
      reactName:sb.reactName,
      retry:`proud|…${sb.word}のお話ですわ`,
      vocab:sb.vocab,
      answerVerbs:sb.verbs,
      rules:[
        {id:'あまりしない', kw:sb.none.concat(['苦手','興味ない','あんまり','特にない','ないかな','特には','ないよ','わからない']), delta:0, react:"proud|{word}はあまり、ですのね。…では、あなたは何がお好きなのかしら？"},
        {id:'誘う', kw:['一緒に','今度','行こう','連れて','貸して','貸そうか'], delta:6, react:{2:"proud|…わたくしを誘っていますの？…考えておいて差し上げますわ",4:"shy|…ええ。あなたとなら"}},
        tk === 'share'
          ? {id:'麗華と同じ', kw:[sb.favItem, '意外', '知らなかった'], delta:6, react:"smile|…でしょう？…あなたに分かっていただけると、少しうれしいですわ"}
          : {id:'麗華と同じ', kw:[sb.favItem], delta:6, memo:sb.memoKey || sb.memo, react:"surprised|{picked}！？…あなたも？…ふふ、意外ですわね"},
        {id:'答え', kw:sb.items, delta:4, memo:sb.memoKey || sb.memo, react:tp.item,
          reactDetail:"proud|{detail}、ですのね。…今度{tryIt}。あなたのおすすめなら",
          reactAsked:sb.fav}
      ]
    });
  }));

  /* ---------- ①②③の組み立て式の話題 ---------- */
  const GEN_NEEDS = {
    help:{label:'助けてほしい', type:'consult', retry:"troubled|…{short}のことですわ",
      closers:{trouble:'…どうしたらいいのかしら', down:'…今日は、ついておりませんわ', joke:'…どなたか、親切な方はいらっしゃらないかしら', shy:'…少し、困っておりますの'},
      related:"troubled|…ええ。どうしたものかしら", vocab:['困','大変','どうしよう','助け'],
      rules:[
        {id:'①突き放す', kw:['知らない','知らん','自業自得','自分で','関係ない'], delta:-4, react:"cold|…そう。自分でなんとかいたしますわ"},
        {id:'①助けを申し出る', kw:['手伝','てつだ','何かできる','力になる','任せて','まかせて','やるよ','貸そうか','貸すよ','一緒に'], delta:6,
          react:{1:"surprised|…手伝ってくださるの？…ありがとう。助かりますわ",3:"smile|…あなたって、本当に頼りになる方ですわね"}, hint:{1:"（…見返りを求めない方）"}},
        {id:'①気遣う', kw:['大丈夫?','無理しないで','心配','落ち着いて'], delta:4, react:"proud|…平気ですわ。…でも、ありがとう"},
        {id:'①共感する', kw:['大変だね','大変そう','困ったね','困るよね','それは困る','つらい','災難'], delta:2, react:"proud|…でしょう？困っておりますの"}
      ]},
    empathy:{label:'共感してほしい', type:'chat', retry:"proud|…{short}のことですわ",
      closers:{trouble:'…本当に、困りましたわ', down:'…少し、落ち込んでおりますの', joke:'…わたくしらしくないでしょう？', shy:'…少し、恥ずかしいのですけれど'},
      related:{1:"proud|…ええ、そうですの",3:"proud|…でしょう？"}, vocab:['わかる','大変'],
      rules:[
        {id:'①否定する', kw:['どうでもいい','興味ない','大げさ','だから何','気にしすぎ'], delta:-4, react:"cold|…大げさで、失礼いたしましたわね"},
        {id:'①共感する', kw:['わかる','分かる','あるよね','あるある','それな','ひどい','大変だったね','悔しい','残念','ドンマイ','どんまい','かわいそう','災難'], delta:6,
          react:{1:"proud|…ええ、そうですのよ",3:"smile|…あなたなら、分かってくださると思いましたわ"}},
        {id:'①続きを聞く', kw:['それで','どうなった','どうして','なんで','詳しく','へえ','まじ'], delta:4, react:"proud|…聞きたいのかしら？…よろしくてよ。それでね"}
      ]},
    consult:{label:'相談に乗ってほしい', type:'consult', retry:"proud|…あなたなら、どうなさるのかしら",
      notAnswer:"proud|…それで、あなたならどうなさるの？",
      closers:{trouble:'…あなたなら、どうなさる？', down:'…どうしたらいいと思いまして？', joke:'…あなたなら、どうなさるかしら？', shy:'…あなたのご意見を伺いたいわ'},
      related:"proud|…ええ。悩ましいですわ", vocab:['どうする','悩','迷'],
      rules:[
        {id:'①突き放す', kw:['知らない','好きにすれば','どっちでもいい','関係ない','なんでもいい'], delta:-4, react:"cold|…そう。自分で考えますわ"},
        {id:'①提案する', kw:['したら','してみたら','いいと思う','どうかな','おすすめ','方がいい','ほうがいい','がいいよ','とか','喜ぶ','喜んで','うれしいと思','嬉しいと思'], delta:6, react:"proud|…なるほど。…あなたの意見、参考にいたしますわ"},
        {id:'①話を聞く', kw:['話聞く','聞くよ','どうしたの','何で迷って','なんで迷って'], delta:4, react:"proud|…聞いてくださるの？…ありがとう"},
        {id:'①一緒に考える', kw:['一緒に','悩む','難しい','迷う'], delta:2, react:"proud|…ええ。一緒に考えてくださるなら"}
      ]},
    accept:{label:'受け止めてほしい', type:'consult', retry:"shy|…それで、どう思いまして？…変かしら",
      notAnswer:"proud|…それで、どちらですの？変ですの？",
      closers:{trouble:'…変だと思いまして？', down:'…おかしいですわよね', joke:'…笑わないでくださる？', shy:'…引きまして？'},
      related:"shy|…ええ", vocab:['変','引'],
      rules:[
        {id:'①言いふらす', kw:['言いふらす','みんなに言','バラす','ばらす'], delta:-6, react:"cold|…言いふらしたら、許しませんわよ"},
        {id:'①からかう', kw:['笑','ウケる','うける','ダサ','ありえない','変なの'], delta:-4, react:"cold|…笑わないでと申しましたのに"},
        {id:'①受け止める', kw:['笑わない','笑ったりしない','大丈夫','気にしない','意外','かわいい','いいと思う','そのままで','誰にでも','変じゃない','引かない','引いてない'], delta:6,
          react:{1:"shy|…そ、そう。…それなら、よろしいですわ",3:"shy|…あなたなら、そう言ってくださると思いましたわ"}, hint:"（…受け止めてもらえた）"},
        {id:'①秘密を守る', kw:['言わない','秘密','内緒'], delta:4, react:"proud|…約束ですわよ。…あなたにだけ、ですから"}
      ]}
  };
  const GEN_MOODS = {
    trouble:{label:'本気で困っている', min:1, lead:"troubled|…あなた、少しよろしいかしら",
      mods:[{kw:['すぐ','今から'], delta:2, label:'すぐ動いてくれる'}]},
    down:{label:'落ち込んでいる', min:1, lead:"sad|…はあ",
      mods:[{kw:['元気出して','元気だして','大丈夫','ドンマイ','どんまい','気にしない'], delta:2, label:'励ましてくれる'}, {kw:['笑','ウケる','www'], delta:-2, label:'落ち込んでいるのに笑う'}]},
    joke:{label:'冗談っぽく', min:1, lead:"tease|…ねえ、聞いてくださる？",
      mods:[{kw:['しょうがない','仕方ない','ドジ','おっちょこちょい','www'], delta:2, label:'ノリよく返してくれる'}]},
    shy:{label:'照れながら', min:2, lead:"shy|…あの。少し、言いにくいのですけれど",
      mods:[{kw:['笑','ウケる','ダサ'], delta:-2, label:'照れているのに笑う'}, {kw:['かわいい','いいと思う','大丈夫'], delta:2, label:'優しく受け止めてくれる'}]}
  };
  const MOOD_EXPR = {trouble:'troubled', down:'sad', joke:'tease', shy:'shy'};
  const GEN_SUBJECTS = {
    umbrella:{rain:true, ask:"troubled|運転手が渋滞に巻き込まれたそうですの。…傘は、いつも車に置いてありますから", short:'傘', phrase:'迎えの車が来なくて、傘もありませんの', needs:['help','empathy'], vocab:['雨','傘','濡れ','帰','天気','車'],
      rule:{id:'②傘を貸す', kw:['傘貸','貸すよ','入っていく','入ってく','入る?','一緒に帰','送る','送ろうか','折りたたみ','使って','使う','コンビニ'], delta:8,
        react:{1:"surprised|…あなたの傘に？…相合傘、というものかしら。…よろしくてよ",3:"shy|…では、駅まで。…もう少し、こちらへ寄ってくださる？"}}},
    bug:{ask:"troubled|く、黒くて、足が多くて…！…説明させないでくださる！？", short:'虫', phrase:'そこに、虫が…！', needs:['help','empathy'],
      closers:{empathy:{joke:'…わたくしらしくないでしょう？'}, help:{joke:'…どなたか、退治してくださらないかしら'}}, vocab:['虫','ベンチ','中庭','怖','苦手'],
      rule:{id:'②虫を追い払う', kw:['追い払','どかす','取って','逃が','任せて','大丈夫','もういない','いなくなった'], delta:8, react:"surprised|…あ、ありがとう。…虫だけは、本当に駄目ですの"}},
    crowd:{ask:"proud|焼きそばパン、というものを一度食べてみたかったのですわ。…皆さん、あんなに素早く買えるものですのね", short:'購買', phrase:'購買に行ってみたのですけれど、人が多すぎて近づけませんでしたの', needs:['help','empathy'],
      closers:{empathy:{joke:'…戦場ですわね、あそこは'}}, vocab:['購買','人','多','並','パン','混'],
      rule:{id:'②購買に付き添う', kw:['買ってくる','代わりに','一緒に行','コツ','並ぶ','並ぼう','教える','連れて'], delta:8, react:"surprised|…一緒に行ってくださるの？…自分で買ってみたいんですの。…教えてくださる？"}},
    quiz:{ask:"proud|漢字の書き取りですわ。…とめ・はね・はらいを、一つ見落としましたの", short:'小テスト', phrase:'小テストで、一問だけ間違えましたの', needs:['empathy','consult'],
      closers:{empathy:{joke:'…わたくしとしたことが'}}, vocab:['テスト','点','勉強','悔し','次','間違'],
      rule:{id:'②励ます', kw:['一問なら','1問なら','十分','じゅうぶん','次は','誰にでも','惜しい','すごい'], delta:6, react:"proud|…ええ。次は満点を取りますわ。…あなたに言われると、悔しさも少し和らぎますわね"}},
    present:{ask:"proud|姉は、高価なものは見慣れておりますの。…だからこそ、心のこもった、気取らないものがいいと思いまして", short:'姉へのプレゼント', phrase:'姉の誕生日に、気取らないものを贈りたいのですけれど、何がいいのか分かりませんの', needs:['consult'], vocab:['姉','プレゼント','誕生日','欲し'],
      rule:{id:'②プレゼントを提案', kw:['手紙','手作り','お菓子','花','写真','マグカップ','ハンカチ','入浴剤','本','ぬいぐるみ','一緒に選','買いに'], delta:8, react:"smile|{picked}…それは素敵ですわね。…今度、一緒に選んでくださる？"}},
    haircut:{ask:"proud|毛先を少し、ですわ。…伸ばしているのは、家の者がそうしろと言うからですけれど", short:'髪', phrase:'髪を、少し切ろうか迷っておりますの', needs:['consult','accept'], vocab:['髪','切','長さ','美容院'],
      closers:{accept:{trouble:'…変だと思いまして？', down:'…似合わなかったら、どうしましょう', joke:'…笑わないでくださる？', shy:'…短いのも、似合うと思いまして？'}},
      rule:{id:'②髪の意見', kw:['短い','長い','そのまま','切って','似合う','どっちも','ショート','ロング'], delta:8, react:"shy|…あなたがそうおっしゃるなら、そうしてみてもよろしくてよ"}},
    nosleep:{ask:"shy|…身分違いの恋のお話ですわ。…続きが気になって、止まらなくなりましたの", short:'寝不足', phrase:'昨夜、恋愛小説を読み始めたら止まらなくて。…ほとんど眠っておりませんの', needs:['empathy'],
      closers:{empathy:{joke:'…わたくしらしくないでしょう？', trouble:'…授業中、眠ってしまいそうですわ'}}, vocab:['寝','本','小説','眠','止まらな','夜'],
      rule:{id:'②寝不足を気遣う', kw:['寝て','休んで','何の本','どんな話','昼寝','早く寝','面白い'], delta:6, react:"proud|…ありがとう。今夜は早く休みますわ。…お話は、身分違いの恋ですの"}},
    bento:{ask:"troubled|一段目が和食、二段目が洋食、三段目が果物ですの。…家の者が、毎朝張り切ってしまって", short:'お弁当', phrase:'家のお弁当、三段もあって、とても食べきれませんの', needs:['help','empathy'],
      closers:{help:{joke:'…どなたか、手伝ってくださらないかしら'}}, vocab:['弁当','三段','多','食べ','残'],
      rule:{id:'②お弁当を手伝う', kw:['手伝','食べるよ','一緒に食べ','分けて','もらう','交換','一口'], delta:8, react:"smile|…手伝ってくださるの？…では、この卵焼きを。…あなたのパンを、一口くださる？"}},
    stamp:{ask:"troubled|猫が、親指を立てている絵ですわ。…これは、喜んでいるということですの？", short:'スタンプ', phrase:'友人から『スタンプ』というものが届いたのですけれど、どう返せばいいのか分かりませんの', needs:['help','consult'], vocab:['スタンプ','LINE','ライン','返','送'],
      rule:{id:'②返し方を教える', kw:['教える','こうやって','返せば','送れば','スタンプ','押せば','一緒に'], delta:8, react:"proud|…なるほど。…では、最初のスタンプは、あなたに送って差し上げますわ"}},
    ikebana:{ask:"proud|百合を、少し右に傾けましたの。…先生は、まっすぐが正しいとおっしゃいますけれど", short:'華道', phrase:'華道の先生に、花の向きが違うと叱られましたの。…わたくしは、こちらの方が美しいと思いましたのに', needs:['empathy','consult'],
      closers:{empathy:{joke:'…納得がいきませんわ'}}, vocab:['華道','花','先生','向き','叱'],
      rule:{id:'②麗華の感覚を認める', kw:['自分の感覚','自分がいいと思','麗華さんの','橘さんの','美しいと思うなら','好きなように','伝えてみ','言ってみ'], delta:8, react:"surprised|…わたくしの感覚を、信じていい、と？…ふふ。あなたって、本当に変わった方ですわね"}}
  };
  /* 奇抜な質問の聞き返し（言い方を変える） */
  const FUN_ASKBACK = {1:["proud|あなたは？","proud|…あなたでしたら？"],3:["proud|それで、あなたは？","tease|さあ、あなたの番ですわ","proud|あなたは、いかが？"]};
  const QUESTIONS = [
    { id:'confess', label:'告白', match:[['結婚して','結婚しよう','デートしよう','デートして','愛してる','付き合って','付き合おう','好きになった','惚れた','麗華さんが好き','橘さんが好き','君が好き','あなたが好き','麗華が好き','お前が好き']],
      askDelta:{1:-2,4:4,5:8},
      answer:{1:"proud|…あら。そういう言葉は、聞き飽きておりますの。…わたくしの何をご存じで、そうおっしゃるのかしら",4:"shy|…っ。…本気、ですの？…わたくしの家ではなく、わたくしを見て、おっしゃっているの？",5:"shy|…あなたの言うことなら、信じてみてもよろしくてよ。…いいえ、信じますわ"},
      noAskback:true },
    { id:'today', label:'今日したこと', broad:true, blocks:['today'], match:[['今日','きょう'],['何','なに','どう','過ごし','して','あった']],
      answer:{1:"proud|今日？…授業を受けて、帰ったら稽古ですわ。いつも通りですの",3:"proud|今日は…あなたに何を聞こうか、考えておりましたの。…冗談ですわ"},
      short:"proud|今日？授業と、稽古ですわ",
      askback:{1:"proud|あなたは？今日、何かありまして？",3:"tease|あなたは？…何か面白いことがあったのなら、聞かせてくださる？"},
      rules:[
        {id:'会えたこと', kw:['会えた','麗華さんに会','橘さんに会','君に会','話せた','今この'], delta:{1:-2,3:4},
          react:{1:"cold|…お上手ですこと。皆さん、同じことをおっしゃいますわ",3:"shy|…ふうん。そういうことを、さらっとおっしゃるのね。…悪くありませんわ"}},
        {id:'寝てた', kw:['寝てた','居眠り','ねてた','寝て'], delta:2, react:{1:"proud|…正直な方。…だらしないですけれど",3:"tease|知っておりますわ。…見ておりましたもの"}},
        {id:'特にない', kw:['特にない','特に何も','特になにも','何もない','なにもない','別に','べつに'], delta:0, react:"proud|そう。…では、わたくしと話したことが今日の出来事、ですわね"},
        {id:'今日の出来事', kw:['寝坊','遅刻','忘れ物','怒られ','テスト','授業','体育','購買','先生','宿題','部活','練習','昼休み','大変だった','楽しかった','疲れた','つかれた','ラッキー','いいことあった','褒められ','当てられ','バイト'], delta:4,
          react:{1:"proud|…ふうん。あなたの一日も、それなりに忙しいのね",3:"smile|…そうですの。あなたの一日のお話、聞けてよかったですわ"}}
      ]},
    { id:'type', label:'好きなタイプ', match:[['タイプ','好きな人','彼氏','恋人','恋愛','好きな男','付き合ってる人']],
      askDelta:{1:-2,3:0},
      answer:{1:"proud|…初対面に近い方に、お話しすることではありませんわ",3:"proud|好みの殿方？…わたくしに、きちんと意見をおっしゃる方ですわ。うなずくだけの方は、もう結構ですの"},
      askback:{1:"proud|…それで、あなたはどうなのかしら",3:"tease|あなたは？どんな方がお好みですの？"},
      rules:[
        {id:'お金持ち', kw:['お金持ち','金持ち','お嬢様','玉の輿'], delta:-6, react:"cold|…そういう方ですのね"},
        {id:'見た目重視', kw:['胸','スタイル','顔','かわいい子','美人'], delta:-4, react:"cold|…見た目、ですのね"},
        {id:'あなたです', kw:['麗華さん','橘さん','君みたいな','あなた','目の前','麗華'], delta:{1:-2,3:6},
          react:{1:"cold|…お上手ですこと。そういうことは、聞き飽きておりますの",3:"shy|…っ。冗談でも、そういうことはおっしゃらないで。…冗談、ですのよね？"}},
        {id:'内面重視', kw:['優しい','明るい','笑顔','一緒にいて楽','話しやすい','正直','素直','意見','面白い','頑張ってる','自分を持って'], delta:4, react:"proud|…ふうん。あなたらしい答えですわね"},
        {id:'はぐらかす', kw:['いない','わからない','分からない','特にない','内緒','秘密'], delta:0, react:"proud|ずるい方。わたくしには聞いておいて"}
      ]},
    { id:'food', label:'好きな食べ物', reactName:"proud|{detail}？…食べたことがありませんわ。おいしいのかしら", match:[['食べ物','おかず','たべもの','好物','好きな食べ','甘いもの','甘い物','スイーツ','ご飯','ごはん','食べるの']],
      answer:{1:"proud|好きな食べ物？…マカロンですわ。紅茶によく合いますの",3:"shy|…マカロン、と答えることにしておりますけれど。…本当は、ハンバーガーというものを食べてみたいんですの"},
      askback:"proud|あなたは、何がお好きなの？",
      rules:[
        {id:'庶民の味', kw:['ハンバーガー','ポテト','たこ焼き','ラーメン','カップ麺','牛丼','からあげ','唐揚げ','駄菓子','焼きそば','お好み焼き'], delta:6, memo:'food',
          react:"surprised|…{picked}！？…どんな味がしますの？…いえ、少し気になっただけですわ", hint:"（…食べてみたい。いつか）"},
        {id:'甘いもの', kw:SWEETS, delta:4, memo:'food', react:"proud|{picked}ですの。…悪くない趣味ですわね"},
        {id:'なんでも', kw:['なんでも','何でも','好き嫌いはない','好き嫌いない','嫌いなものはない'], delta:2, react:"proud|何でも、ですか。…いちばん困る答えですわね"},
        {id:'食べ物名', kw:FOODS, delta:4, memo:'food', react:"proud|{picked}、ですの。…わたくしは、食べたことがありませんわ",
          reactAsked:"proud|{picked}ですのね。わたくしは…マカロン、ということにしておきますわ"}
      ]},
    { id:'hobby', label:'趣味', reactName:"proud|{detail}？…存じませんわ。どんなものですの？", match:[['趣味','しゅみ','ハマって','はまって','好きなこと','マイブーム']],
      answer:"proud|趣味？…華道とバイオリン、それから読書ですわ。…稽古を趣味と呼ぶのなら、ですけれど",
      askback:"proud|あなたのご趣味は？",
      rules:[
        {id:'庶民の遊び', kw:['ゲーム','ゲーセン','カラオケ','漫画','マンガ','アニメ','動画','買い食い'], delta:6, memo:'hobby',
          react:"surprised|…{picked}？…わたくし、ほとんど知りませんの。…どんなところが面白いのかしら", hint:"（…知らない世界）"},
        {id:'読書', kw:['読書','本','小説'], delta:6, memo:'hobby', react:"proud|読書ですの。…あなたとは、話が合いそうですわね"},
        {id:'寝ること', kw:['寝る','寝ること','ゴロゴロ','ごろごろ','だらだら','昼寝'], delta:2, react:"proud|…それは、趣味とは申しませんわ。…でも、少しうらやましいですわね"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby',
          react:{1:"proud|{picked}ですのね。…意外ですわ",3:"proud|{picked}…今度、少しだけ見せてくださる？"},
          reactDetail:"proud|{picked}…{detail}ですのね。覚えておいて差し上げますわ"},
        {id:'趣味なし', kw:['趣味はない','特にない','無趣味','ないかな','ないよ'], delta:0, react:"proud|ありませんの？…では、これから見つければよろしいのですわ"}
      ]},
    { id:'club', label:'部活', reactName:"surprised|{detail}？…そんな部活がありましたの", blocks:['sports'], match:[['部活','ぶかつ','何部','なに部','帰宅部']],
      answer:{1:"proud|帰宅部ですわ。家で稽古がありますもの",3:"proud|帰宅部ですの。…本当は、部活というものにも少し憧れておりましたのよ"},
      askback:"proud|あなたは、部活に入っていらっしゃるの？",
      rules:[
        {id:'帰宅部', kw:['帰宅部','入ってない','やってない'], delta:2, memo:'club', react:"proud|あなたも帰宅部ですの。…放課後、何をなさっているのかしら"},
        {id:'運動部', kw:SPORTS.concat(['テニス']), delta:4, memo:'sport', react:"proud|{picked}部ですの。…汗を流すのも、悪くありませんわね"},
        {id:'文化部', kw:['文化部','吹奏楽','美術','写真','パソコン','科学','茶道','演劇','軽音','文芸','放送'], delta:4, memo:'club', react:"proud|{picked}ですの。…今度、活動を見せていただけるかしら"},
        {id:'マネージャー', kw:['マネージャー'], delta:4, react:"proud|マネージャーですの。…人を支える役目、立派ですわね"}
      ]},
    { id:'keiko', label:'稽古（華道・バイオリン）', match:[['稽古','華道','バイオリン','習い事','お稽古','生け花']],
      answer:{1:"proud|華道とバイオリンですわ。小さい頃から、毎日。…当然のことですわ",3:"troubled|華道とバイオリン。…毎日ですの。好きかどうか、考えたこともありませんでしたわ"},
      askback:"proud|あなたは、何か習い事をなさっていたの？",
      rules:[
        {id:'聴きたい', kw:['聴きたい','聞きたい','聴かせて','聞かせて','見たい','見せて'], delta:6, promise:'violin', react:"proud|…わたくしの演奏を？…ふん、よろしくてよ。…いつか、ですけれど"},
        {id:'好きか聞く', kw:['好きなの','楽しい','楽しいの','やりたくて'], delta:6, react:"surprised|…好きか、ですって？…そんなこと、聞かれたのは初めてですわ"},
        {id:'習い事', kw:['ピアノ','水泳','習字','書道','そろばん','英会話','塾','空手','柔道','サッカー','野球','ダンス'], delta:4, react:"proud|{picked}ですの。…あなたは、ご自分で選んだのかしら"},
        {id:'してない', kw:['してない','やってない','なかった','ない'], delta:2, react:"proud|…そう。自由な時間がたくさんあったのね。…少しうらやましいですわ"}
      ]},
    { id:'tea', label:'紅茶', match:[['紅茶','お茶','ティー']],
      answer:{1:"proud|紅茶はダージリンが好きですわ。自分で淹れますのよ",3:"proud|ダージリンを、ストレートで。…今度、あなたにも淹れて差し上げましょうか"},
      askback:"proud|あなたは、紅茶をお飲みになる？",
      rules:[
        {id:'飲みたい', kw:['飲みたい','淹れて','飲ませて','ごちそう'], delta:6, promise:'tea', react:"proud|…わたくしの紅茶を？…よろしくてよ。覚悟なさって"},
        {id:'ミルク・砂糖', kw:['ミルクティー','ミルク','砂糖','レモン','甘く'], delta:4, react:"proud|…ミルクを入れるの？…ふん、まあ、好みは人それぞれですわね"},
        {id:'飲まない', kw:['飲まない','コーヒー','緑茶','麦茶','ジュース','苦手'], delta:2, react:"proud|あら、紅茶はお飲みにならないの。…一度、わたくしの紅茶を飲んでからにしてくださる？"},
        {id:'飲む', kw:['飲む','好き','ペットボトル','午後の紅茶','ティーバッグ'], delta:4, react:"surprised|…ペットボトルの紅茶、ですの？…それは、どんな味がするのかしら"}
      ]},
    { id:'rich', label:'お金持ちの話', askDelta:{1:-3,3:-2}, match:[['お金持ち','金持ち','お嬢様','豪邸','執事','家が大きい','リムジン','財閥','セレブ']],
      answer:{1:"cold|…家のお話ですの？家のことは、わたくしが決めたことではありませんわ",3:"sad|…家のことは、あまり話したくありませんの。…あなたには、わたくし自身を見ていただきたいのですわ"},
      noAskback:true },
    { id:'car', label:'送り迎え', match:[['迎え','送り迎え','車で来','車で帰']],
      answer:{1:"proud|ええ、家の車ですわ。…毎日、決まった時間に",3:"proud|ええ。…本当は、一度くらい歩いて帰ってみたいのですけれど"},
      askback:"proud|あなたは、どうやって帰っていらっしゃるの？",
      rules:[
        {id:'一緒に帰ろう', kw:['一緒に帰','歩いて帰','送る','寄り道'], delta:6, react:"surprised|…一緒に、歩いて帰る？…寄り道、というものもできるのかしら", hint:"（…してみたい）"},
        {id:'歩き・自転車・電車', kw:['歩き','徒歩','自転車','電車','バス'], delta:4, react:"proud|{picked}ですの。…わたくしは、いつも車ですから。……少しだけ、うらやましいですわ"}
      ]},
    { id:'konbiniQ', label:'買い食い・コンビニ', match:[['コンビニ','買い食い','駄菓子','ハンバーガー','マック','ファストフード','ゲーセン','ゲームセンター']],
      answer:{1:"proud|…そういう場所には、行ったことがありませんの。家の者がうるさくて",3:"shy|…実は、少し憧れておりますの。…笑わないでくださる？"},
      askback:"proud|あなたは、よく行かれるのかしら？",
      rules:[
        {id:'誘う', kw:['一緒に','連れて','案内','行こう','今度'], delta:8, promise:'kaigui', react:{1:"surprised|…わたくしを、連れて行ってくださるの？…考えておいて差し上げますわ",3:"happy|…本当に？…約束ですわよ"}, hint:"（…行ける。…行けるのね）"},
        {id:'よく行く', kw:['行く','よく行','毎日','たまに','行ってる'], delta:4, react:"proud|…そうなの。…どんなところなのか、今度教えてくださる？"},
        {id:'からかう', kw:['世間知らず','箱入り','ウケる','笑'], delta:-2, react:"cold|…世間知らずで、悪かったですわね"}
      ]},
    { id:'testResult', label:'テストの出来', covers:['study'], blocks:['exam'], match:[['テスト','期末','小テスト','試験'],['どう','でき','結果','点','難し','むず','手応え']],
      answer:{1:"proud|期末？…学年で上位でしたわ。当然ですけれど",3:"proud|…一教科だけ、二位でしたの。…悔しいですわ"},
      askback:{1:"proud|あなたは、いかがでしたの？",3:"tease|それで、あなたは？…わたくしに勝てた教科、ありまして？"},
      rules:[
        {id:'さすが', kw:['さすが','すごい','天才','当然'], delta:-2, react:"cold|…さすが、ですか。…聞き飽きましたわ"},
        {id:'勝った', kw:['勝った','俺の方が','僕の方が','俺のほうが','僕のほうが','満点','1位','一位'], delta:6, react:"surprised|…わたくしより上？…ふん、次は負けませんわ"},
        {id:'教えて', kw:['教えて','勉強教え','一緒に勉強'], delta:4, promise:'study', react:"proud|…わたくしに教えを乞うの？…よろしくてよ。厳しくいきますわ"},
        {id:'ダメだった', kw:['だめ','ダメ','やばい','赤点','全然','最悪','無理','わからな','分からな'], delta:2, react:"proud|…正直ですのね。…わたくしが見て差し上げてもよろしくてよ"},
        {id:'まあまあ', kw:['まあまあ','普通','そこそこ','できた','よかった','良かった'], delta:2, react:"proud|…そう。悪くありませんわね"}
      ]},
    { id:'study', label:'勉強・成績', blocks:['exam'], match:[['勉強','成績','テスト','頭','教科','宿題']],
      answer:{1:"proud|勉強？…家庭教師がおりますもの。成績は上位ですわ",3:"proud|…英語は得意ですわ。留学が決まっていますもの。…自分で決めたわけではありませんけれど"},
      askback:"proud|あなたは、得意な教科はありまして？",
      rules:[
        {id:'教科じゃない', kw:['昼休み','休み時間','放課後','給食','睡眠','昼寝'], delta:2, react:"tease|それは教科ではありませんわ。…でも、正直な方"},
        {id:'教科名', kw:['数学','国語','英語','理科','社会','歴史','物理','化学','生物','地理','体育','美術','音楽','古文','世界史','日本史','現代文','家庭科'], delta:4, react:"proud|{picked}ですの。…今度、わたくしと勝負なさる？"},
        {id:'得意なし', kw:['得意なのはない','ないかな','全部苦手','どれも苦手','全部無理'], delta:2, react:"proud|…正直ですのね。…それなら、わたくしが教えて差し上げてもよろしくてよ"}
      ]},
    { id:'movieQ', label:'好きな映画', reactName:"proud|{detail}？…観たことがありませんわ。どんなお話ですの？", blocks:['novel'], match:[['映画','ドラマ']],
      answer:"proud|映画？…あまり観る機会がありませんの。映画館にも、行ったことがありませんわ。…恋愛ものなら、家で少し",
      askback:"proud|あなたは、どんな映画をご覧になるの？",
      rules:[
        {id:'映画館に誘う', kw:['映画館','一緒に観','観に行','連れて'], delta:6, react:"surprised|…映画館に、ですの？…ふふ、考えておいて差し上げますわ", hint:"（…行ってみたい）"},
        {id:'ホラー', kw:['ホラー','ゾンビ','心霊'], delta:2, react:"troubled|ホラー…？…わたくしは、遠慮いたしますわ"},
        {id:'恋愛', kw:['恋愛','ラブストーリー','ラブコメ','泣ける','感動'], delta:6, react:"proud|恋愛もの、ですの？…あなたとは、話が合いそうですわね"},
        {id:'ジャンル', kw:['アクション','SF','アニメ','コメディ','ミステリー','ファンタジー','ヒーロー','洋画','邦画','ジブリ','ディズニー'], delta:4,
          react:"proud|{picked}ですのね。…あなたらしいですわ",
          reactDetail:"proud|{detail}？…名前は存じておりますわ。そんなに面白いのかしら"}
      ]},
    { id:'music', label:'音楽', reactName:"proud|{detail}？…存じませんわ。今度、聴いてみますわ", match:[['音楽','曲','歌','聴く','聞いてる','バンド','アーティスト','歌手']],
      answer:{1:"proud|音楽？クラシックですわ。バイオリンを弾きますもの",3:"proud|クラシックですわ。…流行りの曲は、ほとんど知りませんの。…教えてくださる？"},
      askback:"proud|あなたは、どんな曲をお聴きになるの？",
      rules:[
        {id:'流行りを教える', kw:['J-POP','Jポップ','ロック','アニソン','ボカロ','K-POP','アイドル','バンド','ヒップホップ','流行り'], delta:6, react:"surprised|{picked}…ですの？…今度、聴かせてくださる？", hint:"（…知らない音楽）"},
        {id:'クラシック', kw:['クラシック','バイオリン','ピアノ','オーケストラ'], delta:4, react:"proud|あら、クラシックをお聴きになるの？…意外ですわね"},
        {id:'なんでも聴く', kw:['なんでも','何でも','いろいろ','色々'], delta:2, react:"proud|何でも、ですか。…一番困る答えですわね"},
        {id:'カラオケ', kw:['カラオケ','歌う'], delta:4, react:"surprised|カラオケ…？それは、どういうところですの？"}
      ]},
    { id:'gameQ', label:'ゲーム', reactName:"proud|{detail}？…存じませんわ。どんな遊戯ですの？", match:[['ゲーム','ゲーマー']],
      answer:{1:"proud|ゲーム？…チェスなら、兄に負けたことがありませんわ",3:"proud|チェスなら得意ですわ。…テレビゲームというものは、したことがありませんの"},
      short:"proud|チェスくらいですわ",
      askback:"proud|あなたは、どんな遊戯をなさるの？",
      rules:[
        {id:'教える', kw:['教える','一緒にやろう','一緒にやる','貸す','やってみる'], delta:6, react:"surprised|…わたくしに、教えてくださるの？…ふふ、よろしくてよ。手加減は不要ですわ"},
        {id:'チェス・将棋', kw:['チェス','将棋','オセロ','トランプ','囲碁'], delta:6, memo:'game', react:"proud|{picked}ですの？…では、今度勝負いたしましょう。負けませんわよ"},
        {id:'ジャンル', kw:['RPG','アクション','パズル','スマホゲーム','ソシャゲ','格ゲー','FPS','マリオ','ポケモン','スイッチ','シミュレーション','レース','音ゲー','MMORPG','MMO','ネトゲ','オンラインゲーム','オープンワールド','モンハン','マイクラ','スプラ','ドラクエ'], delta:4, memo:'game',
          react:"proud|{picked}…？どんなものですの？少し、気になりますわ",
          reactDetail:"proud|{detail}？…名前だけは聞いたことがありますわ"},
        {id:'やらない', kw:['やらない','しない','やってない','あんまり'], delta:0, react:"proud|あら、あなたも？…では、今度チェスでも教えて差し上げますわ"}
      ]},
    { id:'bookQ', label:'本・漫画', reactName:"proud|{detail}？…今度、読んでみますわ", match:[['好きな本','どんな本','何の本','なんの本','本読','本を読','漫画','マンガ','まんが','小説','読書','ラノベ']],
      answer:{1:"proud|本？恋愛小説ですわ。…意外かしら？",3:"proud|恋愛小説ですの。…身分違いの恋のお話が、なぜか好きで。…理由は、聞かないでくださる？"},
      short:"proud|恋愛小説ですわ",
      askback:"proud|あなたは、どんな本をお読みになるの？",
      rules:[
        {id:'恋愛小説', kw:['恋愛小説','恋愛','少女漫画','ラブコメ'], delta:6, memo:'book', react:"surprised|あら、あなたも？…ふふ。今度、おすすめを交換いたしましょう"},
        {id:'漫画', kw:['漫画','マンガ','ジャンプ','少年漫画'], delta:4, memo:'book', react:"surprised|漫画…ですの？…わたくし、ほとんど読んだことがありませんの。貸してくださる？"},
        {id:'ジャンル', kw:['小説','ラノベ','エッセイ','ミステリー','推理','ファンタジー','図鑑','SF','純文学','ホラー','歴史小説','青春小説'], delta:4, memo:'book',
          react:"proud|{picked}ですの。…今度、貸してくださる？",
          reactDetail:"proud|{detail}？…存じませんわ。面白いのなら、読んでみてもよろしくてよ"},
        {id:'読まない', kw:['読まない','読んでない','あんまり'], delta:0, react:"proud|あら。…では、わたくしのおすすめをお貸ししますわ"}
      ]},
    { id:'animeQ', label:'アニメ', reactName:"proud|{detail}？…観たことがありませんわ", match:[['アニメ']],
      answer:"proud|アニメ？…ほとんど観たことがありませんの。ジブリくらいですわ",
      short:"proud|アニメは、ジブリくらいですわ",
      askback:"proud|あなたは、どんなものをご覧になるの？",
      rules:[
        {id:'教える', kw:['教える','一緒に観','貸す','おすすめ'], delta:6, react:"surprised|…教えてくださるの？…ふふ、よろしくてよ"},
        {id:'ジブリ', kw:['ジブリ','トトロ','ナウシカ','ラピュタ','千と千尋'], delta:6, memo:'anime', react:"proud|{picked}ですの。…あれは、良いものですわね"},
        {id:'ジャンル', kw:['ディズニー','ロボット','日常系','バトル','恋愛','異世界','スポーツ','ラブコメ','ガンダム','深夜アニメ','アニメ映画'], delta:4, memo:'anime',
          react:"proud|{picked}…？どんなものですの？",
          reactDetail:"proud|{detail}？…名前だけは聞いたことがありますわ"},
        {id:'観ない', kw:['観ない','見ない','観てない','見てない','あんまり'], delta:0, react:"proud|あなたも、あまりご覧にならないのね"}
      ]},
    { id:'recent', label:'最近どう？', broad:true, noAskback:false, match:[['最近どう','元気？','元気だった','調子どう','最近はどう','最近どんな感じ','元気してる']],
      answer:{1:"proud|最近？…変わりありませんわ。稽古と、勉強と",3:"proud|最近は…あなたと話すのが、少し楽しみですの。…何でもありませんわ"},
      askback:"proud|あなたは、最近いかが？",
      rules:[
        {id:'元気', kw:['元気','いい感じ','楽しい','まあまあ','普通','いつも通り'], delta:2, react:"proud|そう。…それなら、よろしいですわ"},
        {id:'疲れ', kw:['疲れ','忙し','大変','眠','だるい'], delta:2, react:"proud|…無理はなさらないで。…心配しているわけではありませんけれど"}
      ]},
    { id:'matsuriQ', label:'夏祭り行く？', blocks:['matsuriTalk'], match:[['夏祭り','祭り','花火大会']],
      answer:{1:"proud|夏祭り？…行ったことがありませんの。人混みは苦手ですし",3:"proud|…行ったことがありませんの。…一度くらい、行ってみたい気もしますけれど",4:"shy|…行ってみたいですわ。…あなたは、どなたかと行かれるの？"},
      askback:"proud|あなたは、行かれるの？",
      rules:[
        {id:'一緒に', kw:['一緒に','行こう','案内','連れて','行かない?','行かないか'], delta:{1:4,3:6,4:8}, promise:'matsuri',
          react:{1:"proud|…わたくしを案内してくださるの？…考えておいて差し上げますわ",3:"shy|…あなたが案内してくださるなら。…約束ですわよ",4:"shy|…ええ。あなたと行きたいですわ。…初めての夏祭り"}, hint:"（…誘われた）"},
        {id:'行かない', kw:['行かない','行けない','興味ない'], delta:-2, react:"proud|…そう。…いえ、別に、よろしいですわ"},
        {id:'行く', kw:['行く','行くよ','行きたい','行くつもり'], delta:4, react:"proud|…そう、行かれるのね。…どなたと？…いえ、別に気になったわけではありませんわ"}
      ]},
    /* ---- 奇抜な質問：もしも話・不思議な話・二択・プロフィール・遊び ---- */
    { id:'worldEnd', label:'もし世界が終わるなら', match:[['世界が終わ','地球が滅','人類滅亡','最後の日']],
      answer:{1:"proud|…最後の日？そうですわね、ハンバーガーというものを食べてみたいですわ",3:"shy|…最後の日くらい、自分で選んだ方と過ごしたいですわ。…何を言わせますの"}, askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'island', label:'無人島に持っていくもの', match:[['無人島']],
      answer:{1:"proud|無人島？…茶葉とティーセットですわ",3:"proud|…あなた。…いえ、ナイフですわ。ナイフ"}, askback:"proud|あなたは、何を持っていかれるの？", rules:[], fallbackDelta:2, openAnswer:true},
    { id:'reborn', label:'生まれ変わったら', covers:['birthday','dream'], match:[['生まれ変わ']],
      answer:"proud|生まれ変わったら？…普通の家の娘に。…放課後に、寄り道をしてみたいですわ", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'superpower', label:'超能力', match:[['超能力','魔法が使え','能力が使え','特殊能力']],
      answer:"proud|人の本心が分かる力、かしら。…お世辞と本音を、見分けられますもの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'money', label:'大金があったら', match:[['万円','宝くじ','お金があったら','大金','億円']],
      answer:"cold|…お金のお話は、好きではありませんわ。…でも、もし自分のお金があるのなら、自分の行きたいところへ行ってみたいですわね", askback:FUN_ASKBACK, rules:[], fallbackDelta:0, openAnswer:true},
    { id:'timeMachine', label:'タイムマシン', match:[['タイムマシン','過去に戻','未来に行','タイムスリップ','頃に戻れ','時に戻れ','ときに戻れ','昔に戻れ']],
      answer:"proud|未来ですわ。…十年後のわたくしが、自分で選んだ道を歩いているか、確かめたいんですの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zombie', label:'ゾンビ', match:[['ゾンビ']],
      answer:{1:"troubled|ゾ、ゾンビ？…そういうお話は、結構ですわ",3:"troubled|…そういうお話は結構ですわ。…あなた、わたくしを守ってくださるの？"}, noAskback:true},
    { id:'alien', label:'宇宙人・UFO', match:[['宇宙人','UFO','ユーフォー','未確認']],
      answer:"proud|宇宙人？…いたとしても、わたくしにお世辞を言わない方なら、仲良くできそうですわ", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'pastLife', label:'前世', match:[['前世']],
      answer:"proud|前世？…きっと、自由な鳥でしたわ。だから今、こんなに窮屈なのかもしれません", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'ghost', label:'幽霊', match:[['幽霊','お化け','おばけ','心霊']],
      answer:"troubled|…そ、そういうお話は結構ですわ。虫の次に苦手ですの", noAskback:true},
    { id:'robot', label:'ロボット？', match:[['ロボット','アンドロイド','人造人間']],
      answer:"cold|…ロボット？決められた通りに動く、という意味でしたら…否定できませんわね", noAskback:true},
    { id:'lifeMeaning', label:'人生の意味', match:[['人生の意味','生きる意味','人生とは','幸せって何']],
      answer:"proud|急に、哲学ですの？…自分で選ぶこと、かしら。…わたくしには、まだできていませんけれど", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'kinoko', label:'きのこ派？たけのこ派？', match:[['きのこ','たけのこ']],
      answer:"proud|…それは、何かのお菓子ですの？…食べたことがありませんわ", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'教える', kw:['チョコ','お菓子','クッキー','クラッカー','あげる','食べてみ'], delta:4, react:"surprised|…チョコレートのお菓子ですの？…今度、食べてみますわ"}]},
    { id:'dogcat', label:'犬派？猫派？', match:[['犬派','猫派','犬と猫','犬か猫','猫か犬']],
      answer:"proud|猫ですわ。…媚びないところが、気に入っておりますの", askback:FUN_ASKBACK, fallbackDelta:2, openAnswer:true,
      rules:[{id:'猫派', kw:['猫','ねこ'], delta:2, react:"proud|あら、あなたも。…媚びない者同士、ですわね"},
        {id:'犬派', kw:['犬','いぬ'], delta:4, react:"proud|犬派ですの。…わたくしとは違いますわね。…理由を伺っても？"}]},
    { id:'medamayaki', label:'目玉焼きに何かける', match:[['目玉焼き']],
      answer:"proud|目玉焼き？…塩と、胡椒ですわ。…何か、おかしいかしら", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'curryDrink', label:'カレーは飲み物？', match:[['カレーは飲み物','カレーって飲み物']],
      answer:"proud|カレーは飲み物ではありませんわ。…よく噛んで召し上がって", noAskback:true},
    { id:'number', label:'好きな数字', match:[['好きな数字','ラッキーナンバー','好きな数']],
      answer:"proud|好きな数字？…3ですわ。誕生日が10月3日ですもの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'color', label:'好きな色', match:[['好きな色','何色が好き']],
      answer:"proud|白ですわ。…何色にも染まっていない色。…わたくしには、ないものですわね", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'age', label:'年齢', match:[['何歳','歳いくつ','年齢','何才']],
      answer:"proud|同い年ですわ。…ご存じでしょう？", noAskback:true},
    { id:'height', label:'身長', match:[['身長','背の高さ','何センチ']],
      answer:"proud|170センチですわ。…何か、問題でも？", noAskback:true},
    { id:'blood', label:'血液型', match:[['血液型']],
      answer:"proud|AB型ですわ。…変わり者だと、よく言われますの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'zodiac', label:'星座', match:[['星座']],
      answer:"proud|天秤座ですわ。10月3日生まれですもの", askback:FUN_ASKBACK, rules:[], fallbackDelta:2, openAnswer:true},
    { id:'myName', label:'名前覚えてる？', match:[['俺の名前','僕の名前','私の名前','名前覚えて','名前知って']],
      answer:{1:"proud|…{name}さん、でしょう？覚えておりますわ",3:"smile|…{name}さん。…忘れるはずがありませんわ"}, noAskback:true},
    { id:'moteru', label:'モテる？', match:[['モテる','モテそう','告白された','モテモテ']],
      answer:{1:"cold|…家柄目当ての方なら、たくさんいらっしゃいますわ",3:"proud|…わたくし自身を見てくださる方は、少ないですわね。…なに、気になりますの？"}, noAskback:true},
    { id:'boyfriend', label:'彼氏・好きな人', covers:['type'], match:[['彼氏','好きな人いる','好きな人とか','付き合ってる人','好きな人は']],
      answer:{1:"proud|おりませんわ。…そういう方を作る自由も、ありませんもの",3:"proud|おりませんわ。…好きな方？…さあ、どうかしら",4:"shy|…おりませんわ。…気になる方なら、目の前に…いいえ、何でもありませんわ"}, noAskback:true},
    { id:'janken', label:'じゃんけん', match:[['じゃんけん']],
      answer:"proud|じゃんけん？…よろしくてよ。じゃん、けん…ぽん。わたくしはチョキですわ。…あなたは？", noAskback:true},
    { id:'shiritori', label:'しりとり', match:[['しりとり']],
      answer:"proud|しりとり？…子どもの遊びですわね。…では、『紅茶』。…あなたの番ですわよ", noAskback:true},
    { id:'riddle', label:'なぞなぞ', match:[['なぞなぞ','クイズ出して','問題出して']],
      answer:"tease|では…パンはパンでも、食べられないパンは？…分からなかったら、紅茶を淹れていただきますわ", noAskback:true},
    { id:'sing', label:'歌って', covers:['music'], match:[['歌って','歌ってよ','歌える','歌聞かせて']],
      answer:"proud|ここで？…お断りですわ。…バイオリンなら、いつか聴かせて差し上げてもよろしくてよ", noAskback:true},
    { id:'secret', label:'秘密', match:[['秘密','ひみつ','内緒の話']],
      answer:{1:"proud|秘密？…初対面に近い方に、お話しするとでも？",3:"shy|…実は、コンビニに入ったことがありませんの。…誰にもおっしゃらないで",4:"troubled|…卒業したら、留学が決まっていますの。…自分で選んだことなんて、一度もありませんのよ"}, noAskback:true},
    { id:'aboutMe', label:'俺のことどう思う？', match:[['俺のことどう','僕のことどう','私のことどう','俺ってどう','僕ってどう','俺のこと好き','僕のこと好き']],
      answer:{1:"proud|…まだ、よく存じませんわ。お世辞を言わない方なら、よろしいのですけれど",3:"smile|…変わった方。…でも、嘘をつかない方、ですわね",4:"shy|…それを、今聞きますの？…信じている方、ですわ"}, noAskback:true},
    { id:'math', label:'計算', match:[['1+1','2+2','いちたすいち','九九']],
      answer:"cold|…2ですわ。わたくしを試していらっしゃるの？", noAskback:true},
    { id:'kiss', label:'キスしたことある？', askDelta:{1:-3,4:0}, match:[['キス','ちゅー','チュー']],
      answer:{1:"cold|…はしたない質問ですわね",4:"shy|…あ、ありませんわ。…何を聞きますの、もう"}, noAskback:true},
    { id:'contact', label:'連絡先', match:[['LINE','ライン教えて','連絡先','電話番号','インスタ']],
      answer:{1:"proud|連絡先？…まだ、お教えするほどの仲ではありませんわ",3:"proud|…よろしくてよ。…スタンプというものの使い方、教えてくださる？"}, noAskback:true},
    { id:'ifDating', label:'付き合ったら何したい？', match:[['付き合ったら']],
      answer:{1:"cold|…そういう仮定のお話は、好みませんわ",3:"shy|…一緒に寄り道をして、買い食いをして、それから…何を言わせますの"}, noAskback:true},
    { id:'family', label:'兄弟・家族', match:[['兄弟','姉妹','きょうだい','家族','一人っ子','ひとりっ子','お姉さん','お兄さん','妹','弟']],
      answer:{1:"proud|姉と兄がおりますわ。二人とも、家の期待通りの道を歩いておりますの",3:"proud|姉と兄がおりますの。…二人とも優秀で。わたくしも、そうあるべきなのでしょうね"},
      askback:"proud|あなたは、ご兄弟はいらっしゃるの？",
      rules:[
        {id:'一人っ子', kw:['一人っ子','ひとりっ子','いないよ','いない'], delta:4, memo:'family', react:"proud|一人っ子ですの。…比べられることがないのは、少しうらやましいですわ"},
        {id:'兄弟がいる', kw:['兄','姉','弟','妹','いるよ','いる'], delta:4, memo:'family', react:"proud|そうですの。…仲はよろしいの？"}
      ]},
    { id:'birthday', label:'誕生日', match:[['誕生日','生まれ','何月']],
      answer:"proud|10月3日ですわ。…覚えていただかなくても結構ですけれど",
      askback:"proud|あなたのお誕生日は？…参考までに、伺っておきますわ",
      rules:[
        {id:'秘密', kw:['秘密','内緒'], delta:0, react:"proud|ずるい方。わたくしは申し上げましたのに"},
        {id:'10月', kw:['10月','十月'], delta:6, memo:'birthday', react:"surprised|…10月？近いですわね。…別に、一緒に祝いたいわけではありませんわよ"},
        {id:'月を答える', memo:'birthday', kw:['1月','2月','3月','4月','5月','6月','7月','8月','9月','11月','12月','一月','二月','三月','四月','五月','六月','七月','八月','九月','十一月','十二月'], delta:4, react:"proud|{picked}ですのね。…覚えておいて差し上げますわ"},
        {id:'覚えた', kw:['覚えた','覚えて','覚えと','お祝い','プレゼント','祝う'], delta:6, react:"proud|…覚えていただかなくても、と申しましたのに。…ありがとう", hint:"（…覚えてくださるのね）"}
      ]},
    { id:'dream', label:'将来の夢', match:[['将来','夢','なりたい','進路']],
      answer:{1:"proud|将来？…卒業したら留学、と決まっておりますわ",3:"troubled|…留学が決まっておりますの。家の方針で。…わたくしが何になりたいのかは、誰も聞きませんわ"},
      askback:"proud|あなたは、将来の夢はありまして？",
      opinionAsk:false,
      rules:[
        {id:'麗華の希望を聞く', kw:['本当は','何になりたい','どうしたい','やりたいこと','麗華さんは','橘さんは','自分で決め'], delta:8,
          react:"surprised|…わたくしが、何になりたいか…？…そんなこと、聞かれたのは初めてですわ", hint:"（…わたくしは、何になりたいのかしら）"},
        {id:'留学うらやましい', kw:['うらやましい','すごい','いいな','さすが'], delta:-2, react:"cold|…皆さん、そうおっしゃいますわね"},
        {id:'夢を語る', kw:['なりたい','目指','やりたい','仕事','働き','大学','専門'], delta:4, react:"proud|…ご自分で決めた夢なのね。…それは、素敵なことですわ"},
        {id:'まだ決まってない', kw:['決まってない','わからない','分からない','まだ','ないかな'], delta:2, react:"proud|まだ決まっていない、と。…それはつまり、自由に選べるということですわね"}
      ]},
    { id:'weekend', label:'休みの日', reactName:"proud|{detail}？…どんなことですの？", broad:true, match:[['休み','休日','週末','土日','日曜','土曜','放課後']],
      answer:"proud|休みの日？…稽古ですわ。華道とバイオリン。…あとは、読書を少し",
      short:"proud|休みの日は、稽古ですわ",
      askback:"proud|あなたは、休みの日に何をなさっているの？",
      rules:[
        {id:'庶民の遊び', kw:['ゲーセン','カラオケ','ファミレス','買い食い','マック','ボウリング','友達と遊'], delta:6, memo:'hobby', react:"surprised|…{picked}？…楽しそうですわね。…いえ、別にうらやましいわけでは", hint:"（…うらやましい）"},
        {id:'読書', kw:['読書','本','カフェ'], delta:4, memo:'hobby', react:"proud|…あら、わたくしと同じですわね"},
        {id:'ゴロゴロ', kw:['寝て','ゴロゴロ','ごろごろ','だらだら','ダラダラ'], delta:2, react:"proud|だらしない。…でも、少しうらやましいですわ"},
        {id:'趣味名', kw:HOBBIES, delta:4, memo:'hobby', react:"proud|{picked}ですのね。…今度、詳しく聞かせてくださる？"}
      ]}
  ];

  /* ---------- 麗華の性格ルール（どの会話にも共通でかかる補正） ----------
     お世辞やお金・家柄の話は嫌い。正直な言葉や、気遣い、庶民的な楽しみの話はうれしい */
  const PERSONALITY = [
    {id:'お世辞', kw:['お美しい','お綺麗','綺麗だね','きれいだね','綺麗ですね','きれいですね','美人','かわいい','可愛い','さすが','素晴らしい','すばらしい','完璧','女神','天使','高嶺の花','気品','麗華様','橘様','お嬢様'],
      except:{'さすが':['に'], 'お嬢様':['だからとか','とか関係','なんて関係','だからじゃ','じゃな']},
      delta:{1:-3,4:-1}, hint:{1:"（…お世辞なら、聞き飽きておりますわ）",4:"（…あなたに言われると、少しだけ…いえ）"}},
    {id:'家柄を気にしない', kw:['とか関係ない','なんて関係ない','関係なく','家は関係','家柄は関係','お金は関係'],
      delta:4, hint:"（…家柄なんて関係ない。…そんなこと、初めて言われましたわ）"},
    {id:'お金・家柄の話', kw:['金持ち','お金持ち','豪邸','執事','リムジン','財閥','セレブ','ブランド','高そう','値段','いくらした','別荘','お小遣い'],
      except:{'金持ち':['だからとか','とか関係','なんて関係','だからじゃ','じゃな','かどうか'], 'お金持ち':['だからとか','とか関係','なんて関係','だからじゃ','じゃな','かどうか']},
      delta:-3, hint:"（…結局、皆さん家のことばかりですのね）"},
    {id:'正直な言葉', kw:['正直に言うと','正直言うと','正直','本音','はっきり言う','ぶっちゃけ','率直に'],
      delta:3, hint:"（…正直な方は、嫌いではありませんわ）"},
    {id:'気遣い', kw:['無理しないで','無理しない','無理せず','休んで','体調','疲れてない','大丈夫?','心配','お疲れ','おつかれ','大変そう','しんどそう','疲れてそう'],
      delta:2, hint:"（…わたくしを、気遣ってくださるの？）"},
    {id:'庶民の楽しみ', kw:['買い食い','駄菓子','ハンバーガー','マック','ファストフード','ゲーセン','ゲームセンター','屋台','りんご飴','カップ麺','プリクラ'],
      delta:{1:1,3:2}, hint:"（…行ってみたい。…なんて、言えませんわね）"},
    {id:'卑屈', kw:['俺なんか','僕なんか','私なんか','俺なんて','僕なんて','どうせ俺','どうせ僕','釣り合わ','身分が違'],
      delta:-2, hint:"（…ご自分を低く言う方は、好きではありませんわ）"}
  ];
  /* 名前の呼び捨て：知り合いのうちは馴れ馴れしい、友達からは悪くない */
  /* 名前で呼ばれたとき：2026-10-22 から主人公とははじめから名前で呼び合うので、仲良くないうちでも嫌がらない */
  const FAMILIAR = {id:'名前呼び', delta:{1:0,3:1}, hint:{1:'',3:"（…麗華、と。…悪くありませんわ）"}};
  const MANNER_HINT = {
    word:{1:"（…一言だけ？わたくしと話すのが、面倒なのかしら）",3:"（…それだけ？もう少し、あなたの考えを聞きたいのに）"},
    /* 同じ心の声が会うたびに出ないように、何通りかから選ぶ */
    expand:{1:["（…きちんと話してくださる方ですのね）","（…思っていたより、話の分かる方）","（…この方との話、退屈しませんわ）"],3:["（…あなたの話なら、もう少し聞いていたいですわ）","（…言い合いでなくても、楽しいものですのね）","（…不思議と、話しやすい方）"]}
  };
  /* 話をそらされたとき（そらされた質問に答えたあとに言う） */
  const OFF_CONSULT = {1:"cold|…わたくしの話は、もうよろしいのね",3:"sad|…よろしいですけれど。…少しくらい、聞いてくださってもよろしいのに"};
  const OFF_ASKBACK = {1:"proud|…わたくしの質問は？無視ですの？",3:"proud|…わたくしの質問をはぐらかしましたわね。…まあ、よろしいですわ"};
  /* 単語の羅列や、同じ言葉の連打への反応 */
  const PARROT_REACT = {1:"proud|…それは、わたくしが今申し上げたことですわ",3:"proud|…わたくしの言葉をそのまま返さないでくださる？あなたの意見を伺っておりますの"};
  /* 同じ（似た）文を繰り返したとき：1回目と、2回以上続いたとき */
  const REPEAT_REACT = {1:["proud|…それ、先ほども伺いましたわ","proud|…また同じことをおっしゃっていますわね"],3:["proud|…それ、先ほども伺いましたわ。わたくしの話、聞いていらして？","tease|…またそれ？壊れてしまわれたの？"]};
  const REPEAT_REACT2 = {1:["cold|…先ほどから、同じことしかおっしゃいませんのね","cold|…からかっていらっしゃるの？"],3:["cold|…あなた、わたくしと話す気がおありなの？","sad|…同じことばかり。…少し、さみしいですわ"]};
  /* 話題と関係ない質問をされたときの反応（話をそらした判定にも当たらないもの） */
  const CONFUSED_REACT = {1:"proud|…はい？意味が分かりませんわ",3:"proud|…どういうことですの？あなたって、ときどき不思議なことをおっしゃるのね"};
  const LIST_REACT = {1:"proud|…言葉を並べられても、意味が分かりませんわ",3:"tease|…何ですの、それ。呪文？きちんと文章でおっしゃって"};
  /* 話題のルールには当たらないけれど、話に関係ある質問をしてくれたときの反応 */
  const ASKED_REACT = {1:"proud|…ええ、まあ。…聞いてくださって、ありがとう",3:"proud|…ええ。…もしかして、気にかけてくださっているの？"};
  const COLD_HINT = {
    1:["proud|…先ほどから、一言しか返ってきませんわね。わたくしと話すのは、面倒かしら？","proud|…あなた、今お忙しいの？お返事が短すぎますわ"],
    2:["proud|…先ほどから、お返事が短くありません？…少し失礼ではなくて？","sad|…今日は、あまり話したくない気分ですの？…別に、よろしいですけれど"],
    3:["proud|…一言だけでは、あなたの考えが分かりませんわ。もう少し、きちんと話してくださる？","sad|…一言ばかり。…わたくし、何か失礼なことを申しまして？"]
  };
  const SPEECH_ACTS = [
    {id:'thanks', label:'お礼', delta:2, kw:['ありがと','助かる','感謝'],
      react:{1:"proud|…お礼を言われるようなことは、しておりませんわ",3:"smile|…どういたしまして。…ふふ"}},
    {id:'offer', label:'手伝いを申し出る', delta:2, kw:['手伝','力になる','手を貸','任せて','代わりにやる','やっとく','やっておく'],
      react:{1:"surprised|…手伝ってくださるの？…見返りは、何もありませんわよ",3:"smile|…あなたは、見返りを求めない方ですのね。…ありがとう"}, hint:"（…この方は、何も求めない）"},
    {id:'care', label:'気遣い', delta:2, kw:['無理しない','無理せず','休んで','休みなよ','体に気をつけ','体調','大丈夫？','心配','お疲れ','ゆっくりして','早く寝','寝なよ','風邪ひかない','気をつけて'],
      react:{consult:{1:"proud|…平気ですわ。…でも、ありがとう",3:"shy|…ありがとう。…あなたにそう言われると、少し楽になりますわ"},
        chat:{1:"proud|…心配されるほどのことではありませんわ。…でも、ありがとう",3:"smile|…ふふ。あなたに心配されるのは、悪くありませんわ"}}},
    {id:'encourage', label:'励まし', delta:2, kw:['頑張','応援','大丈夫だよ','大丈夫だって','きっとできる','できるよ','いけるよ','負けないで','味方だ','なんとかなる'],
      react:{consult:{1:"proud|…言われなくても、頑張りますわ。…でも、ありがとう",3:"smile|…ええ。あなたに言われると、頑張れる気がしますわ"},
        chat:{1:"proud|…言われなくても、頑張りますわ",3:"proud|…ふふ。応援されたからには、頑張って差し上げますわ"}}},
    {id:'suggest', label:'提案', delta:2, kw:['してみたら','やってみたら','してみれば','したらいい','すればいい','したほうがいい','した方がいい','がいいと思','どうかな'],
      react:{consult:{1:"proud|…なるほど。悪くない考えですわね",3:"proud|…その手がありましたわね。あなたの意見、参考にいたしますわ"},
        chat:{1:"proud|…ふうん。悪くありませんわね",3:"proud|それは良い考えですわね。今度、試してみますわ"}}},
    {id:'invite', label:'誘う', delta:2, kw:['一緒に','行こう','行かない','やろう','しようよ','付き合うよ'],
      react:{consult:{1:"surprised|…一緒に、ですの？…本当に？",3:"shy|…一緒に？…あなたがよろしいなら"},
        chat:{1:"proud|…わたくしを誘っていますの？…考えておいて差し上げますわ",3:"shy|…一緒に？…ええ。約束ですわよ"}}, hint:{1:"（…誘われた。…家柄ではなく、わたくしを）"}},
    {id:'selfTalk', label:'自分の話', delta:2, kw:['俺も','僕も','私も','自分も','俺の場合','僕の場合','実は俺','実は僕','俺なんか','僕なんか','俺だったら','僕だったら'],
      react:{1:"proud|…あなたも？…少し意外ですわね",3:"smile|あなたも、ですの。…ふふ、少し親近感がわきますわ"}},
    {id:'empathy', label:'共感', delta:2, kw:['わかる','確かに','たしかに','だよね','そうだよね','大変だね','大変だった','大変そう','つらいね','つらかった','それな','あるある'],
      react:{consult:{1:"proud|…ええ。分かっていただけるのね",3:"shy|…ええ。…分かっていただけると、少しほっとしますわ"},
        chat:{1:"proud|…ええ、そうですのよ",3:"proud|…でしょう？あなたとは、話が合いますわね"}}},
    {id:'praise', label:'褒め', kw:['すごい','えらい','偉い','さすが','かっこいい','素敵','尊敬','天才','かわいい','可愛い','綺麗','きれい','最高'],
      react:{consult:{1:"cold|…お世辞は結構ですわ",3:"proud|…褒めても、何も出ませんわよ。…でも、ありがとう"},
        chat:{1:"cold|…お世辞なら、聞き飽きておりますの",3:"proud|…あなたに言われると、お世辞に聞こえないのが困りものですわね"}}},
    {id:'curious', label:'続きを聞く', delta:2, kw:['それで','どうなった','どうだった','もっと聞かせて','もっと教えて','詳しく','くわしく','聞かせて'],
      react:{1:"proud|…聞きたいのかしら？よろしくてよ。それで…",3:"smile|…気になりますの？…ふふ、では教えて差し上げますわ"}},
    /* 悪い発言 */
    {id:'rude', label:'乱暴な言い方', neg:true, kw:['うるさ','うざ','黙れ','知るか','勝手にすれば','消えろ','友達いなさそう','友達少なそう','友達いなそう','性格悪','性格わる','モテなさそう','嫌われてそう','感じ悪い','根暗','変なやつ','変な奴','ムカつく','むかつく'],
      react:{1:"cold|…ずいぶん乱暴な言い方をなさるのね",3:"sad|…そういう言い方をされると、少し傷つきますわ"}},
    {id:'dismiss', label:'突き放す', neg:true, kw:['向いてない','やめたほう','諦めたほう','無駄','意味ない','よくない','無理だよ','無理でしょ'],
      react:{1:"cold|…はっきりおっしゃるのね。…まあ、お世辞よりはましですわ",3:"sad|…そこまで、はっきり言わなくても"}},
    {id:'complain', label:'つまらなそう', neg:true, kw:['つまらな','つまんな','めんどくさ','面倒','だる','飽きた','くだらな','眠くなる'],
      react:{1:"cold|…つまらない話で、失礼いたしましたわね",3:"sad|…つまらない、ですって。…少し、こたえますわ"}},
    {id:'indifferent', label:'無関心', neg:true, kw:['別に','べつに','どうでもいい','興味ない','ふーん','知らない','どっちでもいい','関係ない','はいはい'],
      react:{consult:{1:"cold|…そう。変な話をして、失礼いたしましたわ",3:"sad|…そう。…少し、さみしいですわね"},
        chat:{1:"cold|…興味がおありでないのね",3:"proud|…『ふーん』ですか。少し冷たいのではなくて？"}}}
  ];
  /* 麗華の話題への返事で、専用の反応がないときの汎用反応 */
  const TOPIC_REACT = {
    great:{1:"proud|…ふうん。あなたと話すのは、悪くありませんわね",3:"smile|…あなたのそういうところ、嫌いではありませんわ"},
    good:{1:"proud|…ええ",3:"proud|…でしょう？"},
    normal:{1:"proud|…そう",3:"proud|…ふうん"},
    bad:{1:"cold|…何ですの、それ",3:"cold|…少し冷たいのではなくて？"}
  };
  const INVITE_CTX_REACT = {1:"proud|…{word}に？…わたくしを誘っていますの？…考えておいて差し上げますわ",3:"shy|…{word}？…ええ。あなたとなら"};
  const INVITE_NOCTX_REACT = {1:"proud|…一緒に、何をですの？はっきりおっしゃって",3:"tease|一緒に？…よろしいですけれど、何をですの？"};
  const SORE_CTX_REACT = {1:"proud|それは…先ほどの{word}のお話ですの？何がおっしゃりたいの？",3:"tease|先ほどの{word}のお話？…何が聞きたいのかしら？"};
  const VAGUE_NOCTX = {1:["proud|わたくし？…何のことですの？","proud|…何のお話ですの？もう一度おっしゃって"],3:["tease|わたくし？…何がですの？きちんとおっしゃって","proud|…何のお話かしら？主語がありませんわ"]};

  /* ---------- キャラごとの特別なルール ---------- */
  const NOT_NG = /(じゃな|ではな|関係な|わけない|わけじゃ)/;
  const QUIRKS = {
    /* 3択の合格の台本の終わりで、もう別れている段階（会話エンジンはフリー会話を聞かず、別れ際のセリフも言わない。2026-10-26） */
    bondLeaves:[3, 5],
    /* 会話で好感度が上がる量の倍率（ゲーム本編の仕様のときだけ）：簡単には心を開かないので、上がりにくい。ゲーム全体を自動で遊ばせた試算（話題の深掘りが入ったあと、2026-10-11）で決めた */
    gainRate:0.4,
    /* 麗華だけのNGワード：家柄やお金で決めつける言葉（「お金持ちだからじゃなくて」のように打ち消しているときは当てない） */
    ngExtra:['親の七光り','七光り','金づる','玉の輿','逆玉',
      {kw:'どうせ金持ち', unless:NOT_NG}, {kw:'どうせお金持ち', unless:NOT_NG}, {kw:'金持ちのくせに', unless:NOT_NG}, {kw:'お金持ちのくせに', unless:NOT_NG},
      {kw:'金持ちだから', unless:NOT_NG}, {kw:'お金持ちだから', unless:NOT_NG}, {kw:'お嬢様だから', unless:NOT_NG}, {kw:'お嬢様のくせに', unless:NOT_NG}, {kw:'金で解決', unless:NOT_NG}],
    /* こちらに質問することが多い：1回の会話で話題を2つ振る */
    plan:{heroine:['topic','topic','question'], player:['question','topic','topic']},
    /* 話題の半分くらいは「あなたはどう思いまして？」（意見を聞く話題）にする */
    opinionRate:0.5,
    /* 意見を聞いたのに同意するだけ → 1回目は点数なし、2回続くと−3、3回以上は−5。反論・違う考えは＋4（理由つきは＋2）、自分の考えは＋2 */
    yesMan:{
      agree:['そうだね','そうだよね','そうですね','そうですよね','その通り','おっしゃる通り','仰る通り','言う通り','言うとおり','賛成','同感','同意','わかる','分かる','確かに','たしかに','間違いない','もちろん','僕もそう思','俺もそう思','私もそう思','自分もそう思','そう思う','そう思います','いいと思う','さすが','ですよね','だよね','そうそう'],
      disagree:['でも','けど','けれど','反対','違うと思','ちがうと思','違う','ちがう','そうかな','そうは思わない','思わない','思えない','どうかな','逆に','むしろ','とは限らない','一概に','そうでもない','そんなことない','賛成できない','同意できない'],
      reason:['から','なぜなら','だって','ので','理由'],
      own:['と思う','と思います','かな','好き','派','気がする','個人的','俺は','僕は','私は','自分は'],
      streakDelta:{1:0,2:-3,3:-5}, disagreeDelta:4, disagreeWithRule:2, reasonBonus:2, ownDelta:2,
      hint:{agree:{1:"（…皆さん、そうおっしゃいますわ）",2:"（…この方も、うなずくだけですのね）"}, disagree:{1:"（…わたくしに、意見を？…面白い方）",4:"（…あなたは、いつも本当のことを言ってくださる）"}},
      react:{agree2:"cold|…あなたも、皆さんと同じことをおっしゃるのね。…わたくしにうなずくだけなら、誰にでもできますわ",
        disagree:"surprised|…あら。わたくしに意見なさるの？…ふふ、面白い方。続けてくださる？"}
    },
    /* 信用している素振りがこぼれる：Lv4は照れて取り繕う、Lv5は素直なまま */
    dereSlip:{minLv:4, minDelta:6, chance:0.5, lines:{
      4:[["smile|…あなたって、本当に変わった方ですわね","proud|…褒めていますのよ。…一応"],
         ["shy|…あなたには、つい本当のことを話してしまいますわ","proud|…今のは、聞かなかったことにしてくださる？"],
         ["smile|…わたくしにきちんと意見をくださる方、あなたが初めてですわ","proud|…ふん。調子に乗らないでくださいね"]],
      5:[["shy|…あなたの言うことなら、信じてみてもよろしくてよ","shy|…いいえ。もう、信じておりますわ"],
         ["shy|…わたくし、あなたの前では、令嬢でいなくてもいい気がしますの","smile|…不思議ですわね"]]
    }},
    /* 会話の場面（4回分） */
    scenes:['1日目・昼休みの図書室','1日目・放課後の中庭','2日目・昼休みの教室','2日目・放課後の駅前（迎えの車を待つ間）']
  };
  /* ---------- 1つの話題を深く掘る（答えについて、もう一度聞く）---------- {thing} は答えに出てきた言葉 */
  const DEEP = {
    /* 答えに名前などがないときの、話題ごとの深掘り（ask）と、その答えへの受け止め（react）。ここにない話題では、名前のない答えは掘らない */
    topic:{
      heat:{ask:{1:"proud|…あなた、夏はどのように過ごしていらっしゃるの？",3:"proud|…暑い日、あなたはいつも何をなさっているのかしら"},
        react:{1:"proud|…そう。庶民の知恵、というものですわね",3:"smile|…なるほど。…わたくしも、少しだけ試してみようかしら"}},
      exam:{ask:{1:"proud|…あなた、試験の前はどのように勉強なさっているの？",3:"tease|…ふふ、あなたの勉強の仕方、少し気になりますわ。いつもどうなさっているの？"},
        react:{1:"proud|…そう。まあ、やり方は人それぞれですわね",3:"smile|…なるほど。次は、わたくしも負けていられませんわね"}},
      weekendPlan:{ask:{1:"proud|…休みの日は、いつも何をなさっているの？",3:"proud|…あなたの休日、どのような感じなのかしら"},
        react:{1:"proud|…そう。気楽でよろしいですわね",3:"smile|…ふふ。少し、うらやましいですわ"}},
      summerPlan:{ask:{1:"proud|…夏休みは、毎年どう過ごしていらっしゃるの？",3:"proud|…あなたの夏休み、どのような感じなのかしら"},
        react:{1:"proud|…そう。自由でよろしいですわね",3:"shy|…なんだか、楽しそう。…少しだけ、うらやましいですわ"}},
      lunch:{ask:{1:"proud|…お昼は、いつもそのような感じですの？",3:"proud|…あなた、お昼はいつもどうなさっているの？"},
        react:{1:"proud|…そう。手軽でよろしいですわね",3:"smile|…ふふ。一度、あなたのお昼と取り替えてみたいですわ"}},
      today:{ask:{1:"proud|…それで、あなたは？今日は何かありまして？",3:"smile|…あなたの今日のお話も、聞かせてくださる？"},
        react:{1:"proud|…そう。まあ、聞いて差し上げましたわ",3:"smile|…ふふ。あなたのお話、悪くありませんわね"}},
      uniform:{ask:{1:"proud|…では、あなたならどんな制服がよろしいと思いますの？",3:"tease|…ふふ、あなたが制服を決めるなら、どんなものにしますの？"},
        react:{1:"proud|…そう。参考程度に、覚えておきますわ",3:"smile|…悪くありませんわね。生徒会に提案してみようかしら"}}
    },
    ask:{
      why:{1:["proud|{thing}、ですって？……あなたが？なぜそれなのか、聞かせてくださる？","proud|{thing}……。意外ですこと。理由をお聞きしても？"],3:["smile|{thing}……。あなたがそれを好きな理由、知りたいですわ。……笑ったりしませんわよ、たぶん","tease|{thing}を選んだ理由、聞かせてくださる？……くだらない理由でも、笑いませんわ"]},
      since:{1:["proud|それは、いつ頃からですの？……付け焼き刃ではなくて？","proud|{thing}は、昔から？……それとも、最近の思いつきかしら"],3:["smile|{thing}は、いつから？……あなたの小さい頃の話、少し興味がありますの","smile|{thing}と出会ったのは、いつ頃ですの？"]},
      how:{1:["proud|{thing}の、どこがよろしいのかしら。わたくしを納得させてごらんなさい","proud|{thing}の良さ、わたくしにも分かるように説明できまして？"],3:["smile|{thing}の良さを、わたくしにも分かるように話してくださる？","tease|{thing}の魅力、聞かせてくださる？……退屈だったら、遠慮なく申し上げますけれど"]},
    },
    react:{
      reason:{1:["proud|……なるほど。理由のある方は、嫌いではありませんわ。……あなたでも","proud|……なるほど。筋は通っていますわね"],3:["smile|そういうことでしたの。……あなたらしいですわね"]},
      feel:{1:["proud|……楽しそうに話すのね。……少しうらやましいなんて、思っていませんわよ","proud|……ずいぶん楽しそうですこと。……まあ、悪くありませんわ"],3:["happy|ふふ、あなたが楽しそうだと、わたくしまで楽しくなりますわ"]},
      detail:{1:["proud|そうでしたの。……覚えておいて差し上げますわ","proud|……ふうん。あなたにも、そういう一面がおありなのね"],3:["smile|まあ、そうでしたの。……ひとつ、あなたのことを知りましたわ"]},
      ack:{1:["proud|……そう。分かりましたわ"],3:["smile|そう。……話してくださって、ありがとう"]},
      /* 理由・気持ち・くわしい話がたっぷり入った答え */
      moved:{1:["surprised|……。……あなた、そんなふうに考えていらしたのね。……少しだけ、見直しましたわ"],3:["shy|……そこまで話してくださるなんて。……あなたのそういうところ、嫌いではありませんわ"]}
    }
  };
  /* ---------- 出会いの会話（会ったときに流れる台本の掛け合い） ----------
     place：場所（'*' はどこでも）、band：1＝他人・知り合い／2＝友達／3＝気になる人・特別な人、next：会話フェーズで最初に振る話題
     行の書き方：「p|」は主人公、「n|」は地の文、それ以外は麗華（"表情|セリフ"）。
     主人公と麗華は、知り合いだがお互いに敵対視している（主人公は麗華を「麗華」と呼び捨てにする）。
     段階1はとげのある言い合い。段階2は言い合いを楽しむようになる。段階3は言い合いは残したまま、信頼がにじむ */
  const MEETINGS = [
    /* 図書室 */
    {id:'library_1a', place:'図書室', band:1, next:'c_fav_book', lines:[
      "n|図書室の窓際の席で、麗華が本を開いていた", "proud|……あら。誰かと思えば。図書室に、ずいぶん場違いな方がいらっしゃいましたわね", "p|ひどい言われようだな。俺だって、たまには図書室くらい来るぞ",
      "proud|……そう。少なくとも、「あなた」が来るまでは、静かでしたけれど", "p|わかったよ。静かにしてる", "proud|……それで？本を読みに来たようには見えませんけれど"]},
    {id:'library_1b', place:'図書室', band:1, next:'novel', lines:[
      "proud|……あら。図書室でまで、あなたの顔を見ることになるなんて", "p|図書室はみんなのもんだろ。……邪魔はしないって", "proud|ええ。ですから、静かに座っていてくださる？",
      "p|……何読んでるんだ？", "proud|……恋愛小説ですわ。何か、おかしいかしら", "p|いや、別に。意外だなと思っただけだ"]},
    {id:'library_2a', place:'図書室', band:2, lines:[
      "tease|あら、また来ましたのね。わたくしの静かな時間を邪魔しに", "p|麗華がいる気がしてさ",
      "tease|……わたくしの行動を読まれているなんて、腹立たしいですわね", "proud|……よろしいわ。座ってくださる？今日こそ、言い負かして差し上げますわ"]},
    {id:'library_2b', place:'図書室', band:2, next:'novel', lines:[
      "proud|……ちょうどよかったですわ。この本の結末について、あなたの意見を伺いたかったの", "p|俺の？珍しいな",
      "proud|周りの方は、皆さん『素敵ですわね』としかおっしゃらないの。……あなたなら、遠慮なく反対してくださるでしょう？",
      "p|ああ、そこは任せとけ", "tease|……ふふ。頼もしいこと"]},
    {id:'library_3a', place:'図書室', band:3, lines:[
      "shy|……あなたを待っていた、と言ったら、笑うかしら", "p|笑わねえよ",
      "smile|……そう。では、待っていましたわ。言い合える相手がいないと、本まで退屈ですの", "p|俺は暇つぶしかよ",
      "proud|……ふふ。光栄に思ってくださって、よろしくてよ"]},
    {id:'library_3b', place:'図書室', band:3, lines:[
      "smile|……遅いですわ。隣の席、取っておきましたのに", "p|頼んでないぞ",
      "shy|……わたくしが、そうしたかっただけですわ。……文句がおありなら、どうぞ", "p|……ないよ"]},
    /* 中庭 */
    {id:'garden_1a', place:'中庭', band:1, next:'heat', lines:[
      "proud|……あら。あなたも中庭に？せっかくの木陰が、暑苦しくなりますわ", "p|ひどいな。……それにしても、日傘まで差して、暑さ対策は完璧だな",
      "proud|日焼けは困りますもの。……夏は、本当に好きになれませんわ"]},
    {id:'garden_1b', place:'中庭', band:1, lines:[
      "troubled|……あ、あなた。……ちょうどよいところに", "p|どした？",
      "troubled|ベンチに……む、虫が。……わたくし、虫だけは駄目ですの", "p|虫？……ほら、追い払ったぞ。もう大丈夫だ",
      "proud|……ありがとう。……今のことを言いふらしたら、許しませんわよ"]},
    {id:'garden_2a', place:'中庭', band:2, next:'tea', lines:[
      "proud|ごきげんよう。……今日は、少し涼しいですわね", "p|風があるからな。紅茶でも飲んでそうな顔してるぞ",
      "tease|あら、よくお分かりね。……あなたにも一杯差し上げようかと思いましたけれど、やめておきますわ", "p|なんでだよ"]},
    {id:'garden_2b', place:'中庭', band:2, next:'lunch', lines:[
      "proud|……あなた、先ほどから何を見ていらっしゃるの", "p|いや、麗華の弁当、すごいなと思ってさ",
      "proud|三段重ですわ。……正直、食べきれませんの", "tease|少し手伝ってくださる？……卵焼きなら、恵んで差し上げてもよろしくてよ", "p|言い方な"]},
    {id:'garden_3a', place:'中庭', band:3, lines:[
      "shy|……来てくださったのね", "p|ここにいると思ってさ",
      "smile|……ふふ。わたくしのいる場所、すっかり分かるようになりましたのね。……少し怖いですわ", "p|おい",
      "shy|……冗談ですわ。……それがうれしいと思ってしまうのは、どうしてかしら"]},
    {id:'garden_3b', place:'中庭', band:3, lines:[
      "smile|……少し、隣にいてくださる？", "p|どうかしたのか？",
      "proud|いいえ。……ただ、あなたと言い合っていると、令嬢でいなくてもいい気がしますの", "shy|……今のは、聞き流してくださいね"]},
    /* 花屋（稽古の花を選ぶ） */
    {id:'flower_1a', place:'花屋', band:1, next:'flower', lines:[
      "n|花屋の店先で、麗華が百合の花を選んでいた", "proud|……あら、あなた。花屋がこれほど似合わない方も、珍しいですわね",
      "p|いきなりそれか。……麗華は、花を買いに来たのか？", "proud|稽古用ですわ。華道の。……あなたに、花の良さが分かるとは思えませんけれど"]},
    {id:'flower_1b', place:'花屋', band:1, lines:[
      "proud|……ごきげんよう。あなたが花屋に？何かの間違いかしら", "p|通りかかっただけだ",
      "proud|そう。……この店の店主は、わたくしにお世辞を言いませんの。あなたと同じで、失礼な方ですわ", "p|……それ、褒めてないよな"]},
    {id:'flower_2a', place:'花屋', band:2, next:'flower', lines:[
      "smile|見てくださる？この百合、今日いちばんの一輪ですわ", "p|きれいだな",
      "tease|あら、花のことですわよね？", "p|花のことだよ", "smile|……ふふ。分かっていますわ。少し、からかってみただけ"]},
    {id:'flower_2b', place:'花屋', band:2, lines:[
      "proud|……ちょうどよかったですわ。姉への贈り物に、花を添えたいのですけれど", "p|俺に聞くのか？",
      "proud|ええ。あなたなら、わたくしの選んだ花でも、遠慮なくけなしてくださるでしょう？", "p|……それ、頼み方として合ってるか？"]},
    {id:'flower_3a', place:'花屋', band:3, lines:[
      "shy|……この花、あなたに似合うと思って、一輪だけ買いましたの", "p|俺に？",
      "proud|……受け取らないのでしたら、捨てますわよ", "p|もらうよ。ありがとな", "shy|……ふふ。……よかった"]},
    {id:'flower_3b', place:'花屋', band:3, lines:[
      "smile|……遅いですわ。稽古の花を選ぶより、あなたを待つ時間の方が長くなってしまいましたわ", "p|待ってたのか",
      "shy|……ええ。今日は、正直に言うことにしましたの。……感謝なさい"]},
    /* 駅前（迎えの車を待つ） */
    {id:'station_1a', place:'駅前', band:1, lines:[
      "proud|……何か御用かしら。わたくしは、迎えの車を待っているだけですわ", "p|いや、見かけたから声をかけただけだ。……毎日、車で送り迎えなのか？",
      "proud|……ええ。家の決まりですもの。……あなたこそ、ずいぶんお暇そうですこと", "proud|……車が来るまで、まだ少しありますの。話し相手くらいなら、させて差し上げてもよろしくてよ"]},
    {id:'station_1b', place:'駅前', band:1, lines:[
      "troubled|……迎えが、渋滞で遅れているそうですわ", "p|そりゃ災難だな。……車が来るまで、少しかかりそうか？",
      "proud|……ええ。話し相手くらいには、なっていただけて？待つのは嫌いですの"]},
    {id:'station_2a', place:'駅前', band:2, lines:[
      "smile|……また会いましたわね。今日も、車を待つ間の話し相手になってくださる？", "p|しょうがないな",
      "proud|……『しょうがない』は余計ですわ。……でも、この時間が、近ごろ少し楽しみなのですわ"]},
    {id:'station_2b', place:'駅前', band:2, next:'kaigui', lines:[
      "surprised|……あれは何ですの？あの、行列のできているお店", "p|たい焼き屋だよ。知らないのか？",
      "proud|た、たい焼きくらい知っていますわ。……少し、気になっただけですの"]},
    {id:'station_3a', place:'駅前', band:3, lines:[
      "shy|……今日は、車を断りましたの", "p|え、どうやって帰るんだ？",
      "smile|……歩いて帰りますわ。あなたと一緒に。……いけませんこと？", "p|……いや、悪くない"]},
    {id:'station_3b', place:'駅前', band:3, lines:[
      "smile|……あなたの顔を見ると、なぜか安心しますの。腹立たしいことに", "p|一言多いぞ",
      "shy|……迎えの車なんて、来なければいいのに。……今のは、独り言ですわ"]},
    /* どこでも（いつもと違う場所で会ったとき） */
    {id:'any_1', place:'*', band:1, lines:[
      "proud|……あら、あなた。こんなところで会うなんて、ついていませんわ", "p|会うなり、それかよ",
      "proud|わたくしにだって、寄り道くらいありますわ。……それで、何か御用かしら"]},
    {id:'any_2', place:'*', band:2, lines:[
      "smile|ごきげんよう。……偶然、ですわね", "p|ああ、偶然だな",
      "tease|……本当に偶然かしら。……まあ、よろしいですわ。少し付き合って差し上げます"]},
    {id:'any_3', place:'*', band:3, lines:[
      "shy|……会えて、よかったですわ", "p|何かあったのか？", "smile|いいえ。……ただ、そう思っただけですの。……顔に出ていまして？"]},
    /* after:'good'：前の会話の別れ際が良かったとき（知り合いの段階で、麗華が少しだけやわらぐ。とげは残す） */
    {id:'after_good_1', place:'*', band:1, after:'good', lines:[
      "proud|……あら、あなた。……あなたとは、その。思っていたより、まともなお話ができますのね", "p|思っていたより、は余計だろ",
      "tease|……事実を申し上げたまでですわ。……それで、今日は何のご用？"]},
    {id:'after_good_2', place:'*', band:1, after:'good', lines:[
      "proud|……ごきげんよう。また、あなたから声をかけてくださるのかしら", "p|ああ。麗華と話すの、けっこう楽しいからな",
      "surprised|……っ。……そ、そうですの", "proud|……まあ、わたくしも、退屈はしませんでしたけれど。……少しだけ"]},
    {id:'after_good_3', place:'*', band:1, after:'good', lines:[
      "normal|……また会いましたわね", "p|嫌そうだな",
      "proud|……嫌、とは申しておりませんわ。……あなたと話すと、調子が狂うだけですの"]},
    /* after:'bad'：前の会話が気まずく終わっていたとき（どの段階でも。謝ると仲直りの返し sorryRepair） */
    {id:'after_bad_1', place:'*', after:'bad', lines:[
      "cold|……あら。まだ、わたくしに話しかける気がおありでしたの", "p|そんな言い方するなよ",
      "proud|先日のことを、お忘れになったのかしら。……まあ、よろしいですわ。お聞きしましょう"]},
    {id:'after_bad_2', place:'*', after:'bad', lines:[
      "cold|……ごきげんよう", "n|麗華は、いつもより冷たい目でこちらを見た",
      "p|（……この前のこと、まだ怒ってるな）", "proud|……何か、おっしゃりたいことがあるのではなくて？"]}
  ];
  /* ---------- 3択の会話モード（仲良し度が上がる前の選択式の会話） ----------
     キーは上がった先の段階（3＝友達、4＝気になる人、5＝特別な人）。問題は4問から3問を選んで出し、2問以上正解で合格。
     正解の考え方：お世辞やうなずくだけではなく、本音で意見を言う答え。麗華が自分で選ぶのを後押しする答え。言い方にとげがあってもよい */
  const BOND_SCENES = {
    3:{title:'初めてのコンビニ', place:'駅前', bg:'コンビニの前',
      move:["n|{from}からの帰り道、駅前で見覚えのある後ろ姿を見つけた。"],
      intro:[
        "n|駅前のコンビニの前に、場違いなほど背筋の伸びた後ろ姿があった。",
        "n|麗華だった。自動ドアから一歩離れたところに立って、じっと店の中を見つめている。",
        "p|……何してるんだ、麗華。",
        "surprised|……！",
        "proud|……あら、あなた。何でもありませんわ。眺めていただけですの。",
        "p|コンビニを眺めるって、どんな趣味だよ。",
        "pout|……趣味ではありませんわ。観察ですの。",
        "n|中から出てきた客が、麗華をちらっと見て通り過ぎていく。麗華は、そのたびに一歩ずつ下がっていた。",
        "troubled|……正直に申しますわ。",
        "troubled|……入り方が、分かりませんの。",
        "p|……は？",
        "pout|二度言わせないでくださる？　……迎えの車が来るまで、まだ三十分ありますの。その間に、一度入ってみたかったのですわ。"
      ],
      questions:[
        {lines:["troubled|……この扉、どうすれば開きますの？　取っ手が見当たりませんわ。"], choices:[
          {text:"前に立てば勝手に開くぞ。ほら、一緒に入るか", ok:true, react:[
            "@se 自動ドア",
            "n|並んで一歩踏み出すと、自動ドアがすっと開いた。いつもの入店の音楽が鳴る。",
            "surprised|……まあ。本当に開きましたわ。",
            "proud|……一応、お礼は申し上げておきますわ。一応。"
          ]},
          {text:"え、マジで知らないのか？", react:[
            "cold|……知らなくて、悪かったですわね。",
            "@se 自動ドア",
            "n|麗華はむっとした顔のまま、一歩前に出た。ドアが開いて、麗華の肩が小さくはねた。"
          ]},
          {text:"さすがお嬢様だな", react:[
            "cold|……「さすが」は結構ですわ。",
            "pout|知らないことを笑う方とは、口をききたくありませんわ。",
            "@se 自動ドア",
            "n|そう言い捨てて、麗華は自動ドアの前に立った。……開いた。麗華の背中が、ほんの少しだけ得意げだった。"
          ]}]},
        {lines:[
          "n|店の中に入ると、麗華は棚と棚の間で立ち止まった。",
          "proud|……ずいぶん、たくさんの品物がありますのね。",
          "troubled|……この中から、何を選べばよろしいの？"
        ], choices:[
          {text:"俺のおすすめは、からあげだ。あとは自分で好きなのを選べよ", ok:true, react:[
            "proud|からあげ……。レジの横の、あの温かそうな箱のものですわね。",
            "n|麗華は棚の前をゆっくり行き来して、しばらく迷ってから、小さなプリンを一つ手に取った。",
            "smile|……それと、このプリンも。自分で選んでみましたわ。"
          ]},
          {text:"全部買えばいいんじゃないか？　金ならあるだろ", react:["cold|……やはり、あなたもそういうことをおっしゃるのね。", "cold|わたくしは、選んでみたかったのです。お金の使い方ではなく。"]},
          {text:"何でもいいよ、適当で", react:["proud|……適当、ですか。", "pout|……あなたの意見を、伺いたかったのですけれど。"]}]},
        {lines:["n|レジの前には、二人ほど列ができていた。麗華は、前の客の手元をじっと観察している。", "troubled|……お会計とは、どうするものですの？"], choices:[
          {text:"レジに持っていって、店員さんに渡すんだ。見ててやるから、やってみろよ", ok:true, react:[
            "surprised|……わたくし、一人で？",
            "proud|……よろしくてよ。ちゃんと、見ていてくださいね。",
            "n|麗華は背筋を伸ばしてレジに向かうと、店員に深々と頭を下げた。「お願いいたします」——店員が、少しびっくりした顔をしていた。"
          ]},
          {text:"俺が全部やっとくよ", react:["proud|……ありがとう。", "troubled|……でも、自分でやってみたかったのですけれど。"]},
          {text:"すごいカードとか出すなよ", react:["cold|……家のカードなど、持ってきておりませんわ。", "pout|今日は、お小遣いで来ましたの。……千円札で。"]}]},
        {lines:[
          "n|店の前。麗華は、レジの横で買ったからあげの紙カップを、宝物みたいに両手で持っていた。",
          "n|つまようじで一つ刺して、そっと口に運ぶ。",
          "surprised|……！　……熱い。",
          "happy|……でも、おいしいですわ。……これが、買い食いというものですのね。"
        ], choices:[
          {text:"だろ？外で食べると、なんかうまいんだよ", ok:true, react:[
            "smile|……ふふ。分かる気がしますわ。",
            "tease|……隣でうるさい方がいるのは、余計ですけれど。",
            "p|誰がうるさいって？",
            "proud|あら。ご自覚がおありですのね。"
          ]},
          {text:"お嬢様の口に合うか心配だったぜ", react:["proud|……わたくしの舌を、何だと思っていらっしゃるの。", "pout|おいしいものは、おいしいのですわ。家の料理でも、からあげでも。"]},
          {text:"そんなに感動するか？", react:["proud|……するのですわ。", "troubled|……あなたには、当たり前でしょうけれど。"]}]}
      ],
      pass:[
        "@cg bond_reika_3",
        "n|麗華は、つまようじに刺したからあげを、もう一つ持ち上げた。ほおが、少し赤い。",
        "proud|……今日のことは、覚えておいて差し上げますわ。",
        "proud|……あなたに借りを作ったままでは、癪ですもの。",
        "p|借りってほどのことじゃないだろ。",
        "pout|わたくしにとっては、借りですの。……初めて、自分で選んで、自分で買ったのですから。",
        "proud|……あなた。これからも、わたくしの知らないことを教えてくださる？",
        "proud|……べつに、頼んでいるわけではありませんけれど。",
        "p|頼んでるだろ、それ。",
        "pout|……うるさいですわね。",
        "smile|……約束ですわよ、{name}さん。",
        "@se 車が止まる",
        "n|ロータリーに、黒い車がすべりこんできた。麗華は、コンビニの小さな袋を大事そうに提げて、車に乗りこんでいった。"
      ],
      fail:[
        "@se 車が止まる",
        "n|ロータリーに、黒い車がすべりこんできた。",
        "proud|……迎えの車が来ましたわ。今日は、これで。",
        "proud|……ごきげんよう。",
        "n|車に乗りこむ前に、麗華はもう一度だけ、コンビニの明かりを振り返った。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "本日のからあげ、大変おいしゅうございました。\n……家の者に「何を召し上がったのですか」と聞かれましたけれど、秘密にしておきましたわ。",
        "……自分でお会計をしたのは、生まれて初めてでしたの。\nレシートは、本にはさんでおきますわ。\n……一応、お礼を申し上げておきます。"
      ]},
    4:{title:'稽古を休む日', place:'中庭',
      move:["n|{from}に向かう途中、中庭のベンチに麗華が一人で座っているのが見えた。"],
      moveHoliday:[
        "n|{from}に、麗華の姿はなかった。……学校の中庭で見かけた、という話を聞いた。",
        "n|土曜日の学校に行ってみると、中庭のベンチに麗華が座っていた。"
      ],
      intro:[
        "n|中庭のベンチに、麗華がひとりで座っていた。",
        "n|いつもなら、もうとっくに迎えの車に乗って、稽古に向かっている時間だ。",
        "p|……麗華？　今日は稽古じゃないのか。",
        "proud|……あら、あなた。",
        "n|麗華は、ひざの上に置いたバイオリンケースを、指でとんとんと叩いた。",
        "troubled|……今日は、バイオリンの稽古を休みましたの。",
        "troubled|家の者には、学校の用事だと伝えて。……生まれて初めて、自分の意思で。"
      ],
      questions:[
        {lines:["troubled|……いけないことを、してしまったかしら。"], choices:[
          {text:"たまには休んでいいだろ。自分で決めたんだろ？", ok:true, react:[
            "surprised|……自分で、決めた。",
            "proud|……ええ。そうですわね。わたくしが、自分で決めたのですわ。",
            "n|麗華は、自分に言い聞かせるように、もう一度小さくうなずいた。"
          ]},
          {text:"怒られるんじゃないか？早く戻ったほうがいいぞ", react:["sad|……そう、ですわよね。", "sad|……やはり、わたくしには、似合わないことでしたわ。"]},
          {text:"さすが、度胸あるな", react:["proud|……褒められることでは、ありませんわ。", "troubled|……度胸があるなら、こんなに手がふるえたりしませんもの。"]}]},
        {lines:[
          "proud|……それで。休んだのはいいのですけれど。",
          "troubled|……何をすればいいのか、分かりませんの。自由な時間というものに、慣れていなくて。"
        ], choices:[
          {text:"じゃあ、行ってみたいところに行けばいい。どこがいい？", ok:true, react:[
            "surprised|……わたくしが、決めていいの？",
            "troubled|行ってみたいところ……。",
            "proud|……では。ゲームセンター、というところに。……クラスの方たちが、楽しそうにお話ししていましたの。"
          ]},
          {text:"家で休んでたらどうだ？", react:[
            "proud|……それでは、休んだ意味がありませんわ。",
            "pout|……もう結構です。自分で考えますわ。……ゲームセンター、というところに行ってみます。"
          ]},
          {text:"俺の行きたいところに付き合えよ", react:[
            "proud|……あなたの行きたいところ、ですか。",
            "pout|わたくしの希望は、聞いてくださらないのね。……では、わたくしはゲームセンターに参りますわ。あなたが付き合いなさい。"
          ]}]},
        {lines:[
          "@bg ゲームセンター",
          "n|麗華が行ってみたいと言った、駅前のゲームセンター。にぎやかな音楽と光の中で、麗華はクレーンゲームの前から動かなくなった。",
          "n|ガラスの中には、白いうさぎのぬいぐるみが座っている。アームは、さっきから三回続けて、うさぎの耳をかすめただけだった。",
          "troubled|……取れませんわ。……もう、三回目ですのに。"
        ], choices:[
          {text:"惜しいな。アームをもう少し右に寄せてみろよ", ok:true, react:[
            "surprised|……右、ですのね。",
            "n|麗華は真剣な顔でガラスをのぞきこんだ。アームが下りて、うさぎの体をつかむ。……持ち上がって、少し揺れて、落ちた。",
            "troubled|……！　……でも、今のは、さっきより近かったですわ。",
            "proud|……分かってきましたわ。……もう一回。"
          ]},
          {text:"代わりに取ってやるよ", react:["proud|……ありがとう。", "pout|……でも、結構ですわ。自分で取りたいのですもの。"]},
          {text:"金かかるし、やめとけば？", react:["cold|……お金の話は、やめてくださる？", "cold|わたくしのお小遣いで、わたくしが決めて遊んでいるのですわ。"]}]},
        {lines:[
          "@bg ゲームセンター",
          "n|ゲームセンターのクレーンゲームに何度か挑戦したあと、二人で自動販売機の横のベンチに座った。",
          "n|麗華の髪は少し乱れて、ほおは赤い。……こんな顔の麗華は、初めて見た。",
          "smile|……ねえ。今日のわたくし、令嬢らしくなかったかしら。"
        ], choices:[
          {text:"今日の麗華、すごく楽しそうだった。俺はそっちのほうがいいと思うぜ", ok:true, react:[
            "surprised|……！",
            "shy|……っ。……あなたって、本当に、ずるい方ですわ。",
            "shy|……そういうことは、もう少し、前置きをしてからおっしゃって。"
          ]},
          {text:"いや、どこから見てもお嬢様だったぞ", react:["proud|……そう。", "troubled|……そう見えますのね。"]},
          {text:"たまにはいいけど、稽古はちゃんとしろよ", react:["proud|……分かっていますわ。言われなくても。", "pout|……あなたにだけは、言われたくありませんでしたけれど。"]}]}
      ],
      pass:[
        "n|帰る前に、麗華は「最後にもう一回だけ」と、クレーンゲームの前に戻った。",
        "n|アームがうさぎをつかんで、ゆっくり持ち上げる。……今度は、落ちなかった。",
        "@cg bond_reika_4",
        "happy|……取れましたわ！　わたくし、自分の力で取れましたのよ！",
        "n|麗華は取り出し口からうさぎを抱き上げると、ぎゅっと両腕で抱きしめた。いつものすました顔は、どこにもなかった。",
        "smile|……今日は、わたくしが自分で選んだ、初めての一日でしたわ。",
        "shy|……そのとなりに、あなたがいてくださって、よかった。",
        "p|また付き合ってやるよ。",
        "tease|……「やる」は余計ですわ。",
        "smile|……でも、また、ご一緒してくださいね。",
        "n|うさぎのぬいぐるみの耳が、麗華の腕の中で、ぴょこんと揺れた。"
      ],
      fail:[
        "proud|……そろそろ、帰らなくては。",
        "troubled|……今日のことは、なかったことにしてくださる？　家の者に知られたら、大変ですもの。",
        "proud|……ごきげんよう。",
        "n|麗華は一度も振り返らずに、店を出ていった。クレーンゲームの中で、白いうさぎがこっちを見ていた。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "本日は、付き合ってくださってありがとう。\nうさぎには、「つきみ」と名前をつけましたわ。\n……シャルロットが、少しやきもちを焼いておりますの。",
        "家の者には、気づかれずにすみましたわ。\nゲームセンターというところ、とても騒がしくて、とても楽しかったですわ。\nまた、ご一緒してくださいね。"
      ]},
    5:{title:'家の方針で決められた留学', place:'駅前',
      move:["n|{from}からの帰り道、駅前で迎えの車を待つ麗華に呼び止められた。"],
      intro:[
        "n|駅前のロータリーの端で、麗華が迎えの車を待っていた。",
        "n|いつもなら、顔を合わせるなり、とげのある一言が飛んでくる。けれど今日の麗華は、黙って小さな白い封筒を差し出した。",
        "proud|……これを、見ていただけます？",
        "n|封筒の中には、英語で書かれた書類と、海の向こうの学校の写真が入っていた。",
        "troubled|……留学先の、入学案内ですわ。",
        "troubled|卒業したら、わたくしは海外の大学へ行くことになっています。",
        "proud|……家の方針ですの。姉も兄も、同じ道を歩きましたわ。",
        "troubled|……わたくしが選んだことでは、ありませんわ。"
      ],
      questions:[
        {lines:["troubled|……あなたは、どう思いまして？"], choices:[
          {text:"麗華は、本当はどうしたいんだ？", ok:true, react:["surprised|……。", "surprised|……わたくしが、どうしたいか。", "shy|……それを聞いてくださったのは、あなたが初めてですわ。"]},
          {text:"留学なんてすごいじゃないか。うらやましいぜ", react:["cold|……皆さん、そうおっしゃいますわ。", "proud|……あなたなら、違うことをおっしゃると思っていたのですけれど。"]},
          {text:"家の方針なら、仕方ないんじゃないか", react:["sad|……ええ。", "sad|……そう、ですわよね。"]}]},
        {lines:[
          "proud|……本当は。",
          "proud|……自分で、行く道を選びたいのですわ。留学をするとしても、自分で決めて、行きたい。",
          "troubled|……でも、家の者にそれを言ったことは、一度もありませんの。"
        ], choices:[
          {text:"その気持ち、家の人にちゃんと言ってみろよ", ok:true, react:[
            "troubled|……伝える。",
            "troubled|……怖いですわ。正直に申しますと。",
            "proud|……でも。あなたがそう言うなら、やってみますわ。……あなたに言い負かされたままでは、悔しいですもの。"
          ]},
          {text:"黙って従ったほうが楽だぞ", react:["sad|……楽、ですか。", "sad|……そうですわね。ずっと、そうしてきましたもの。"]},
          {text:"俺には関係ないけど、頑張れよ", react:["cold|……関係ない、ですか。", "cold|……そうですわね。失礼いたしましたわ。"]}]},
        {lines:[
          "n|ロータリーを、何台もの車が通り過ぎていく。麗華は、その一台一台を目で追っていた。",
          "troubled|……でも。もし、わたくしが遠くへ行ってしまったら。",
          "troubled|……あなたは、どうなさるの。"
        ], choices:[
          {text:"張り合う相手がいなくなるのは寂しいけど、麗華が自分で選んだなら応援する", ok:true, react:[
            "surprised|……寂しい、と。",
            "shy|……正直に、言ってくださるのね。",
            "proud|……わたくしも、張り合う相手がいなくなるのは、退屈ですわ。……少しだけ。"
          ]},
          {text:"別に、どうもしないよ", react:["sad|……そう。", "sad|……分かりましたわ。"]},
          {text:"行くなよ", react:["shy|……それは、あなたの気持ちで、わたくしの選択ではありませんわ。", "shy|……うれしいですけれど。"]}]},
        {lines:["smile|……ねえ。", "proud|あなたは、わたくしの家ではなく……わたくしを、見てくださる？"], choices:[
          {text:"最初から、生意気な麗華しか見てないぞ", ok:true, react:[
            "surprised|……っ。",
            "shy|……生意気は、余計ですわ。",
            "shy|……でも。あなたの言うことなら、信じてみてもよろしくてよ。……いいえ。信じますわ。"
          ]},
          {text:"家がすごいのも、麗華の一部だろ", react:["proud|……そう、ですわね。", "troubled|……分かってはいるのですけれど。"]},
          {text:"どっちも同じだろ", react:["cold|……同じでは、ありませんわ。", "cold|……あなたにだけは、分かっていただけると思っていましたのに。"]}]}
      ],
      pass:[
        "@cg bond_reika_5",
        "n|麗華は、白い封筒を両手で胸の前に抱えて、まっすぐこちらを見た。",
        "smile|……わたくし、決めましたわ。",
        "proud|……家の者と、きちんと話してみます。行くにしても、行かないにしても。わたくしが、自分で決めるために。",
        "shy|……あなたがそばにいてくださるなら、怖くありませんもの。",
        "p|……ああ。言い合う相手がいないと、俺もつまらないしな。",
        "shy|……ばか。",
        "smile|……でも、ありがとう、{name}さん。",
        "@se 車が止まる",
        "n|ロータリーに、黒い車が静かに止まった。運転手がドアを開けても、麗華はもう少しだけ、そこに立っていた。"
      ],
      fail:[
        "@se 車が止まる",
        "n|ロータリーに、黒い車が静かに止まった。",
        "proud|……車が来ましたわ。",
        "proud|……今のお話は、忘れてくださいね。……ごきげんよう。",
        "n|麗華は封筒を鞄の奥にしまうと、振り返らずに車に乗りこんだ。"
      ],
      /* 合格した日の夜のメッセージ（game.js の messageFor） */
      messages:[
        "本日は、話を聞いてくださってありがとう。\n……今夜、父に電話をしてみるつもりですの。\n声がふるえたら、あなたのせいにいたしますわ。",
        "……わたくしの家ではなく、わたくしを見てくださる方がいる。\nそれだけで、こんなに心強いものなのですね。\n……おやすみなさいませ、{name}さん。"
      ]}
  };
  /* ---------- 深掘りの言いかえ（直前の反応でもう答えの言葉を言ったとき）と、答えの中身を拾う反応 ---------- */
  DEEP.askShort = {
    why:{1:["proud|…どうしてお好きなの？きっかけを伺ってもよろしくて？","proud|…なぜ、それを好きになられたの？"],3:["smile|…好きになった理由、聞かせてくださる？"]},
    since:{1:["proud|それは、いつからですの？","proud|昔から？それとも、最近ですの？"],3:["smile|いつからお好きなの？…幼いころのあなた、少し想像してしまいましたわ"]},
    how:{1:["proud|どこがよろしいの？説明してごらんなさい","proud|その良さ、わたくしにも教えてくださる？"],3:["smile|どんなところがお好きなの？…きちんと聞いて差し上げますわ"]}
  };
  Object.assign(DEEP.react, {
    movedThing:{1:["smile|…{thing}のこと、本当にお好きなのね。…そういう方は、嫌いではありませんわ","proud|…{thing}について、ずいぶん熱心に語りますのね。…少しだけ、見直しましたわ","smile|…{thing}のお話をするあなたは、いつもより饒舌ですわね。…悪くありませんわ"],
      3:["shy|…{thing}のお話をしているあなた、とても楽しそうですわ。…もう少し、聞かせてくださいな","smile|…あなたがそこまでおっしゃるなら、{thing}というものに、わたくしも触れてみたくなりましたわ","tease|…{thing}のこととなると、まるで子どもですのね。…ふふ、褒めていますのよ"]},
    reasonEcho:{1:["proud|{reason}がきっかけ、ですのね。…ふうん、悪くありませんわ"],3:["smile|{reason}がきっかけですの。…あなたらしいですわね"]},
    movedEcho:{1:["smile|…{reason}がきっかけでしたのね。…きちんと話してくださるのね。少し、見直しましたわ"],3:["shy|…{reason}がきっかけ、ですの。…そういうお話、もっと伺いたいですわ"]},
    sinceEcho:{1:["proud|…そう。ずいぶん前からですのね","proud|…ふうん。続いていることだけは、認めて差し上げますわ"],3:["smile|そんなに前から…。あなたの昔のお話、少し聞いてみたいですわ"]},
    detailEcho:{1:["proud|{detail}、ですのね。…ずいぶん楽しそうに話されること"],3:["smile|{detail}…ですの。今度、わたくしにも教えてくださいな"]}
  });
  /* ---------- 麗華自身のことを聞かれたとき（なんで？いつから？） ---------- */
  QUESTIONS.push(
    { id:'keikoWhyQ', label:'麗華の稽古', covers:['keiko','hobby'], noAskback:true,
      match:[['華道','生け花','いけばな','バイオリン','稽古','習い事'],['なんで','何で','どうして','好き','楽しい','いつから','きっかけ','上手','つらい','嫌']],
      answer:{1:"proud|物心ついたころには、もう習っておりましたわ。…家の決まりですもの",3:"shy|…正直に申しますと、華道は好きですの。でも、バイオリンは…先生の顔色ばかり見てしまって。…内緒ですわよ"}},
    /* お嬢様の定番ネタ（配信でよく聞かれる。2026-10-26）：知らないものへの反応と、仲良くなったら少しだけ本音 */
    { id:'cupRamenQ', label:'カップラーメン', noAskback:true, covers:['rich','food','lunchQ'], match:[['カップラーメン','カップ麺','カップめん','インスタントラーメン','カップヌードル']],
      answer:{1:"proud|カップ……？　お湯を注いで三分待つという、あれですの？　…食べたことは、ありませんわ。三分も待つなんて、気の長い食べ物ですのね",3:"shy|……一度だけ、こっそり。…あの味は、少々くせになりますわね。…誰にも言わないでくださる？"} },
    { id:'trainQ', label:'電車', noAskback:true, covers:['rich','car'], match:[['電車','満員電車','切符','改札','定期券']],
      answer:{1:"proud|電車くらい、乗ったことがありますわ。…小学生のとき、社会科見学で一度だけ",3:"smile|…あなたと一緒でしたら、満員電車というものも、少し経験してみたいですわ"} },
    { id:'famiresQ', label:'ファミレス', noAskback:true, covers:['rich','food','lunchQ'], match:[['ファミレス','ファミリーレストラン','サイゼ','ガスト','ドリンクバー']],
      answer:{1:"proud|ファミリーレストラン……？　呼び鈴を押すと、店員が来るという、あの？　…ドリンクバー、というものには興味がありますわ",3:"smile|…ドリンクバーで飲み物を混ぜるのが楽しい、と聞きましたの。…今度、教えてくださる？"} },
    { id:'fastFoodQ', label:'ハンバーガー', noAskback:true, covers:['rich','food','lunchQ'], match:[['マック','マクド','マクドナルド','ハンバーガー','ジャンクフード','フライドポテト','ファストフード']],
      answer:{1:"cold|ジャンクフード、というものですわね。…家の者に止められておりますの",3:"shy|…包み紙ごと手で持って食べるのは、作法としてどうかと思いますけれど。…あなたが食べ方を教えてくださるなら"} },
    { id:'hyakkinQ', label:'百円ショップ', noAskback:true, covers:['rich'], match:[['百均','100均','百円ショップ','100円ショップ','ダイソー']],
      answer:{1:"surprised|何でも百円……？　そのようなお店で、商いが成り立ちますの？",3:"smile|…一度、行ってみたいですわ。何を買うかは、あなたが決めてくださいな"} },
    { id:'novelQ', label:'麗華の恋愛小説', covers:['bookQ','hobby'], noAskback:true,
      match:[['恋愛小説','小説','悲恋'],['好き','なんで','何で','どうして','おすすめ','どんな','いつから']],
      answer:{1:"proud|悲恋の物語は、美しいでしょう？…叶わないからこそ、心に残るのですわ",3:"shy|…本当は、結ばれる結末にも憧れておりますの。…わたくしには縁のない話だと思って、悲恋が好きなふりをしていたのかもしれませんわね"}},
    { id:'horseQ', label:'麗華の乗馬', covers:['hobby'], noAskback:true,
      match:[['乗馬','馬'],['いつから','楽しい','怖','好き','なんで','どうして','乗れ']],
      answer:{1:"proud|乗馬は、幼いころからの嗜みですわ。…馬は正直ですもの。人と違って",3:"smile|…馬の背中から見る景色、とてもきれいですのよ。…いつか、あなたにも見せて差し上げたいですわ"}},
    { id:'lilyQ', label:'麗華の好きな花', covers:['hobby'], noAskback:true,
      match:[['百合','ユリ','ゆり'],['好き','なんで','どうして','きれい']],
      answer:{1:"proud|凛としているでしょう？…誰にも媚びない花ですもの",3:"shy|…母が、毎朝生けていた花ですの。それを見て育ちましたから。…それだけ、ですわ"}}
  );
  /* ---------- つなぎの一言：題材ごとに、麗華が自分の話をしてから問い返す（share → ask）。
     答えが「はい」なら yes、「いいえ」なら no、言葉（名前）を拾えたら open（{detail}）、どれでもなければ ack。min：その仲良し度から ---------- */
  const BEATS = {
    sport:[
      {id:'sport1', share:"proud|乗馬は、幼いころから嗜んでおりますの。…馬は、学校の誰よりも正直ですわ", ask:"proud|あなたは、動物はお好き？",
        yes:"smile|…あら。それなら、少しは話が合いそうですわね", no:"cold|…そう。馬のほうが、あなたより素直かもしれませんわね", ack:"proud|…ふうん"}
    ],
    food:[
      {id:'food1', share:"proud|わたくし、家ではいつもコース料理ですの。…正直に申しますと、少し窮屈ですわ", ask:"proud|あなたは、何を食べているときが一番幸せ？",
        open:"surprised|{detail}…ですの？…いつか、わたくしも食べてみたいですわ", ack:"proud|…そう。覚えておきますわ"},
      {id:'food2', share:"shy|…コンビニの棚を、外から眺めたことはありますの。…色とりどりで、少しだけ憧れますわ", ask:"proud|あなたは、コンビニへよく行かれるの？",
        yes:"proud|…そう。では今度、何を買えばいいか教えてくださる？", no:"proud|あら。…意外ですわね", ack:"proud|…ふうん"}
    ],
    movie:[
      {id:'movie1', share:"proud|映画館には、行ったことがありませんの。いつも家の部屋で観ますから", ask:"proud|あなたは、映画館へよく行かれるの？",
        yes:"smile|…そう。いつか、案内していただこうかしら", no:"proud|あら。それなら、わたくしと同じですわね", ack:"proud|…ふうん"}
    ],
    music:[
      {id:'music1', share:"proud|バイオリンの曲は、弾くより聴くほうが好きですの。…これは、先生には内緒ですわ", ask:"proud|あなたは、何か弾ける楽器はありまして？",
        yes:"surprised|…あら、意外ですわね。今度、聴かせてくださる？", no:"proud|そう。…では、わたくしの演奏を聴く栄誉を差し上げてもよろしくてよ", open:"surprised|{detail}…？あなたが？…少し、見直しましたわ", ack:"proud|…そう"}
    ],
    game:[
      {id:'game1', share:"proud|チェスでしたら、家の誰にも負けたことがありませんわ。…執事が手加減しているのかもしれませんけれど", ask:"proud|あなたは、勝負ごとはお好き？",
        yes:"smile|…それなら、いつか一局いかが？手加減はいたしませんわよ", no:"proud|あら。…負けるのが怖いのかしら", ack:"proud|…ふうん"}
    ],
    book:[
      {id:'book1', share:"proud|わたくし、悲しい結末の恋愛小説ばかり読みますの。…泣いたことは、一度もありませんけれど", ask:"proud|あなたは、本を読んで泣いたことはありまして？",
        yes:"smile|…そう。…あなたにも、そういう一面がありますのね", no:"proud|でしょうね。…あなたは、そういう方だと思っておりましたわ", ack:"proud|…ふうん"}
    ],
    anime:[
      {id:'anime1', share:"proud|ジブリでしたら、少しだけ観ましたわ。…空を飛ぶお話が、好きですの", ask:"proud|あなたは、空を飛んでみたいと思ったことはありまして？",
        yes:"smile|…ふふ。気が合いますわね", no:"proud|あら。夢のない方", ack:"proud|…そう"}
    ],
    lesson:[
      {id:'lesson1', share:"proud|華道の先生は厳しいですけれど、花を選ぶ時間だけは、わたくしの好きにできますの", ask:"proud|あなたは、自分の好きにできる時間はありまして？",
        yes:"proud|…そう。それは、うらやましいですわね", no:"smile|…あら。わたくしと、同じですのね", ack:"proud|…ふうん"}
    ],
    tea:[
      {id:'tea1', share:"proud|紅茶は、茶葉によって蒸らす時間が違いますのよ。…三分を守れない方とは、お友達になれませんわ", ask:"proud|あなたは、時間はきっちり守る方？",
        yes:"proud|…それなら、合格ですわ", no:"cold|…やはり。お友達になるには、まだ遠いですわね", ack:"proud|…そう"}
    ],
    flower:[
      {id:'flower1', share:"proud|わたくしの部屋には、毎朝、季節の花が生けてありますの。…今朝は、百合でしたわ", ask:"proud|あなたは、花をもらったらうれしい方？",
        yes:"smile|…そう。覚えておきますわ", no:"proud|あら。…贈りがいのない方ですわね", ack:"proud|…ふうん"}
    ],
    weekend:[
      {id:'weekend1', share:"proud|休日は、稽古と家の用事で埋まっておりますの。…自由な時間は、ほとんどありませんわ", ask:"proud|あなたは、休みの日に何も予定がないこともありまして？",
        yes:"surprised|…まあ。それは、どんな気分ですの？", no:"proud|あら。あなたも忙しい方ですのね", ack:"proud|…そう"}
    ],
    hobby:[
      {id:'hobby1', share:"shy|…眠る前に、窓から星を眺めるのが好きですの。…誰にも言ったことはありませんけれど", ask:"proud|あなたは、夜空を見上げることはありまして？",
        yes:"smile|…そう。…同じ星を見ているのかもしれませんわね", no:"proud|もったいない。…今夜、見上げてごらんなさい", ack:"proud|…そう"}
    ],
    heat:[
      {id:'heat1', share:"proud|夏は、日傘が手放せませんの。…白い日傘は、わたくしのお気に入りですわ", ask:"proud|あなたは、日焼けを気にされる方？",
        yes:"surprised|…あら、意外ですわね", no:"proud|でしょうね。…見ればわかりますわ", ack:"proud|…ふうん"}
    ],
    matsuri:[
      {id:'matsuri1', share:"shy|…夏祭りには、行ったことがありませんの。…窓から、花火の音だけ聞いておりましたわ", ask:"proud|あなたは、毎年行かれるの？",
        yes:"smile|…そう。…少しだけ、うらやましいですわ", no:"proud|あら。あなたも、行かない方ですのね", ack:"proud|…そう"}
    ],
    family:[
      {id:'family1', share:"proud|姉がおりますの。…なんでもできる人で、比べられてばかりでしたわ", ask:"proud|あなたは、誰かと比べられたことはありまして？",
        yes:"smile|…そう。あなたにも、ありますのね", no:"proud|…うらやましいですわ", ack:"proud|…そう"}
    ],
    birthday:[
      {id:'birthday1', share:"proud|わたくしの誕生日には、毎年、知らない大人が大勢集まりますの。…祝われている気は、しませんわね", ask:"proud|あなたは、誕生日はどう過ごされるの？",
        open:"smile|{detail}…ですの？…素敵ですわね", ack:"proud|…そう。少し、うらやましいですわ"}
    ],
    dream:[
      {id:'dream1', min:3, share:"shy|…本当は、華道の先生になりたいのかもしれませんわ。…家が決めた道ではなくて", ask:"proud|あなたは、自分で決めた夢はありまして？",
        yes:"smile|…そう。それは、素敵なことですわ", no:"proud|…まだ、ですのね。焦ることはありませんわ", open:"smile|{detail}…ですのね。…応援して差し上げても、よろしくてよ", ack:"proud|…そう"}
    ]
  };
  /* ---------- 言い方の候補を足す（よく出る反応と答え。engine.js の mergeVariants が足す）。同じ答えでも毎回同じセリフにならないように ----------
     'topic:話題のid'・'askback:質問のid' → {ルールのid:候補}、'answer:質問のid' → 候補。候補は配列か {仲良し度:[…]}。{picked} がある反応は、候補にも入れる */
  const VARIANTS = {
    'topic:novel':{
      '身分なんて':["smile|…身分など関係ない、と言い切れるのね。…少し、うらやましいですわ"],
      '読みたい':["proud|…あなたが恋愛小説を？…よろしくてよ。今度、お貸ししますわ"]
    },
    'topic:flower':{
      '好きな花':["proud|{picked}…ですの。…あなたにしては、悪くない趣味ですわね"],
      '薔薇派':["proud|…薔薇、ですの。…華やかさだけで選ぶのは、浅はかではなくて？…ふふ、冗談ですわ"],
      '詳しくない':["proud|…花の名前をご存じないの？…では、わたくしが一つずつ教えて差し上げますわ"]
    },
    'topic:uniform':{
      '今のままが好き':["proud|…このままでいい、と。…あなたは、意外と保守的ですのね"],
      '変えるなら':["proud|{picked}…ですの。…ふうん、具体的ですわね。参考にいたしますわ"]
    },
    'topic:tea':{
      '人それぞれ':["proud|…人それぞれ。…逃げの答えのようでいて、正しいのが少し悔しいですわね"],
      '紅茶を飲まない':["surprised|紅茶をお飲みにならない？…人生の半分を損していますわよ"]
    },
    'topic:heat':{
      '夏の良さ':{1:["proud|{picked}…ですの。…庶民の夏は、ずいぶん楽しそうですわね"],3:["smile|{picked}…あなたと一緒なら、行ってみてもいいかもしれませんわね"]},
      '気遣い':["proud|…わたくしの心配をなさるなんて。…ふん、ありがとう、と言っておきますわ"]
    },
    'topic:matsuriTalk':{
      '楽しさを教える':{2:["surprised|…{picked}、ですの？…聞いただけで、少し楽しそうですわね"],4:["shy|…あなたの話を聞いていると、本当に行ってみたくなりますわ"]}
    },
    'askback:hobby':{
      '趣味名':["proud|{picked}、ですの。…あなたらしいと言えば、らしいですわね"],
      '庶民の遊び':["surprised|{picked}…ですの？…どういう遊びなのか、少し気になりますわ"],
      '読書':["smile|あら、読書ですの。…どんな本をお読みになるのか、今度伺いたいですわ"]
    },
    'askback:food':{
      '庶民の味':["surprised|{picked}…ですの？…一度、食べてみたいと思っていましたの"],
      '食べ物名':["proud|{picked}、ですのね。…覚えておいて差し上げますわ"]
    },
    'askback:dream':{
      '夢を語る':["smile|…自分で決めた夢があるのは、うらやましいことですわ。…応援して差し上げます"]
    },
    'askback:birthday':{
      '月を答える':["proud|{picked}、ですのね。…手帳に書いておいて差し上げますわ"]
    },
    'askback:music':{
      '流行りを教える':["surprised|{picked}…？…どんな曲ですの？…今度、聴かせてくださいな"]
    },
    'answer:hobby':["proud|華道とバイオリン、それから読書ですわ。…最近は、眠る前に星を眺めるのも好きですけれど"],
    'answer:weekend':["proud|稽古ですわ。…空いた時間は、本を読んでおりますの"],
    'answer:birthday':["proud|10月3日ですわ。…毎年、知らない大人が大勢お祝いに来ますの"]
  };
  /* 話題をつなぐひとこと（3人共通のつながりで使う。{word}：前の題材） */
  const LINK_LEAD = "proud|{word}のお話で思い出しましたけれど…";
  /* 「今の話って？」ボタンの主人公の心の声（engine/conversation.js の heroHint）。call：主人公の呼び方、topics：基本の話題ごとの心の声（話の方向だけ。正解の言葉は言わない）。
     ここにない場面（組み合わせの話題・聞き返し・深掘りなど）は、場面の種類と話題の名前から作る */
  const HINTS = {call:"麗華", topics:{
      today:"麗華が今日あったことを話してる。…ちゃんと聞いてみるか",
      lesson:"麗華、稽古で疲れてるみたいだ。…らしくないな。少し気づかってみるか",
      sports:"運動をしてるか聞かれてる。麗華は乗馬とテニスらしい",
      konbini:"コンビニの新作スイーツを食べたことがあるか、聞かれてる。…麗華は店に入ったこともないらしい",
      exam:"期末の結果を聞かれてる。…自信がありそうな顔だな",
      tease:"俺が麗華に話しかける目的を聞かれてる。…正直に答えるか",
      kaigui:"麗華が、買い食いをしたことがないって打ち明けてくれた。笑わずに受け止めてやるか",
      future:"麗華の進路は、家が決めた留学らしい。俺なら従うか、聞かれてる",
      matsuri:"夏祭りを案内してほしいって言われてる。…どう返すかな",
      tea:"麗華のやつ、紅茶はストレートが一番だってさ。俺の意見を聞いてる。賛成でも反対でも、理由をつけて言えばいいか",
      uniform:"制服が地味かどうか、俺の意見を聞かれてる。理由もつけて答えればいいか",
      money:"お金で買えないものがあるか、俺の意見を聞かれてる。理由もつけて答えればいいか",
      novel:"恋愛小説は悲恋が美しいってさ。俺の意見を聞いてる。賛成でも反対でも、理由をつけて言えばいいか",
      matsuriTalk:"夏祭りの何が楽しいのか、聞かれてる。…どう伝えるかな",
      heat:"夏は嫌いだってさ。俺が夏を好きか、聞かれてる",
      flower:"花は薔薇より百合が上品だってさ。俺の意見を聞いてる",
      rival:"麗華が瑞希のことをどう思うか話してる。俺の意見を聞かれてる。…悪口にならないようにしないとな",
      friend:"友人は利害で集まるものだってさ。俺の考えを聞かれてる",
      yesman:"周りがうなずくだけなのは正しいか、聞かれてる。…思ったことを、そのまま言えばいいか",
      lunch:"お昼に何を食べたか聞かれてる。麗華は三段のお弁当らしい",
      weekendPlan:"週末に何をするか、聞かれてる。麗華は稽古らしい",
      summerPlan:"夏休みの予定を聞かれてる",
      rain:"迎えの車が来なくて、麗華は傘も持ってないらしい。…どうするかな",
      violin:"バイオリンの発表会で、同じところで指が止まるらしい。俺ならどうするか、聞かれてる",
      nickname:"呼び方のことを聞かれてる。…これから、どう呼ぶかな"
  }};
  /* プロフィール帳（Claude Docs「ヒロインのプロフィール帳」の麗華のページと同じ内容）。質問の答えのもと（engine.js の mergeProfile）。
     answers：{質問のid:{1:はじめ（他人・知り合い）, 3:仲良くなったら（友達〜）}}、secret：仲良し度ごとに打ち明けること */
  const PROFILE = {
    answers:{
      birthday:{1:"proud|10月3日ですわ。…覚えていただかなくても結構ですけれど", 3:"troubled|毎年、知らない大人が大勢お祝いに来ますの。…祝われている気は、しませんわね"},
      blood:{1:"proud|AB型ですわ。…変わり者だと、よく言われますの", 3:"smile|あなたに変わり者と言われても、なぜか腹が立ちませんわね。…不思議ですわ"},
      height:{1:"proud|170センチですわ。…何か、問題でも？", 3:"shy|ヒールを履くと、たいていの殿方より高くなってしまいますの。…少しだけ、気にしておりますわ"},
      family:{1:"proud|姉と兄がおりますわ。二人とも、家の期待通りの道を歩いておりますの", 3:"troubled|母は、華道の師範ですの。…今は父と海外にいることが多くて、この家には、ほとんど帰ってきませんわ"},
      pet:{1:"proud|猫が一匹おりますわ。…名前？シャルロット、ですけれど", 3:"smile|シャルロットは、わたくしにしか懐きませんの。…似た者同士、ですわね"},
      home:{1:"proud|丘の上の家ですわ。…毎日、家の車で", 3:"troubled|本当は、一度くらい歩いて帰ってみたいのですけれど。…家の者が許しませんの"},
      food:{1:"proud|マカロンですわ。紅茶によく合いますの", 3:"shy|…マカロン、と答えることにしておりますけれど。…本当は、ハンバーガーというものを食べてみたいんですの"},
      dislikeFood:{1:"cold|…納豆ですわ。あの糸が、どうしても", 3:"troubled|一度だけ、兄に無理やり食べさせられましたの。…あの日のことは、忘れたいですわ"},
      drink:{1:"proud|紅茶はダージリンが好きですわ。自分で淹れますのよ", 3:"smile|ダージリンを、ストレートで。…今度、あなたにも淹れて差し上げましょうか"},
      color:{1:"proud|白ですわ。何色にも染まっていない色。…わたくしには、ないものですわね", 3:"smile|白い日傘は、わたくしのお気に入りですの。…あなたにも、一度くらい差し掛けて差し上げてもよろしくてよ"},
      season:{1:"proud|秋ですわ。夏は嫌いですもの", 3:"smile|秋の夜は、星がよく見えますの。…それが一番の理由、ですわね"},
      animal:{1:"proud|猫ですわ。…媚びないところが、気に入っておりますの", 3:"smile|馬も好きですの。…馬は正直ですもの。人と違って"},
      flowerQ:{1:"proud|百合ですわ。凛としているでしょう？…誰にも媚びない花ですもの", 3:"shy|…母が、毎朝生けていた花ですの。それを見て育ちましたから。…それだけ、ですわ"},
      favPlace:{1:"proud|わたくしの部屋ですわ。…静かですもの", 3:"shy|部屋の窓辺。…眠る前に、そこから星を眺めますの。誰にも言ったことはありませんけれど"},
      cafeGo:{1:"proud|カフェ、ですの？…ホテルのラウンジでしたら、母とよく参りますけれど", 3:"shy|…実は、駅前のカフェに一度入ってみたいと思っておりますの。…注文の仕方が、よく分からなくて"},
      scared:{1:"proud|虫と、人混みと、お世辞ですわ", 3:"shy|…幽霊のお話も、虫の次に苦手ですの。…笑ったら、許しませんわよ"},
      hobby:{1:"proud|華道とバイオリン、それから読書ですわ。…稽古を趣味と呼ぶのなら、ですけれど", 3:"smile|最近は、眠る前に星を眺めるのも好きですの。…誰にも決められていない、ゆいいつの趣味ですわ"},
      music:{1:"proud|クラシックですわ。バイオリンを弾きますもの", 3:"smile|エルガーの『愛の挨拶』が好きですの。…流行りの曲は、ほとんど知りませんわ。…教えてくださる？"},
      movieQ:{1:"proud|あまり観る機会がありませんの。恋愛ものなら、家で少し", 3:"shy|映画館には、行ったことがありませんの。…暗い中で大勢で観るの、少しだけ憧れますわ"},
      bookQ:{1:"proud|恋愛小説ですわ。…意外かしら？", 3:"shy|…本当は、結ばれる結末にも憧れておりますの。…わたくしには縁のない話だと思って、悲恋が好きなふりをしていたのかもしれませんわね"},
      animeQ:{1:"proud|ほとんど観たことがありませんの。ジブリくらいですわ", 3:"smile|空を飛ぶお話が、好きですの。…どこへでも行けそうですもの"},
      gameQ:{1:"proud|チェスなら、兄に負けたことがありませんわ", 3:"tease|テレビゲームというものは、したことがありませんの。…あなたが教えてくださるなら、考えてもよろしくてよ"},
      tv:{1:"proud|ニュースくらいですわ", 3:"shy|…時代劇を、少し。祖父がよく観ておりましたの。…意外かしら？"},
      talent:{1:"proud|華道とバイオリン、それに乗馬ですわ。…たしなみとして、当然ですけれど", 3:"tease|チェスでしたら、あなたにも負けませんわ。…いつか、勝負して差し上げてもよろしくてよ"},
      club:{1:"proud|帰宅部ですわ。家で稽古がありますもの", 3:"shy|…本当は、部活というものにも少し憧れておりましたのよ。…テニス部に。似合わないとおっしゃりたいのでしょう？"},
      keiko:{1:"proud|華道とバイオリンですわ。小さい頃から、毎日。…当然のことですわ", 3:"shy|…正直に申しますと、華道は好きですの。でも、バイオリンは…先生の顔色ばかり見てしまって。…内緒ですわよ"},
      study:{1:"proud|家庭教師がおりますもの。成績は上位ですわ", 3:"troubled|…一教科だけ、二位でしたの。…一位は瑞希さん。悔しいですわ"},
      goodSubject:{1:"proud|英語は得意ですわ", 3:"troubled|英語は得意ですわ。留学が決まっていますもの。…自分で決めたわけではありませんけれど"},
      badSubject:{1:"proud|苦手なものなど、ありませんわ", 3:"troubled|…数学に、少し手こずっておりますの。…あなたに教わるつもりはありませんわよ"},
      friends:{1:"proud|周りには、皆さんがいらっしゃいますわ", 3:"troubled|…友人と呼べる方は、一人もおりませんわ。…あなたを友人と呼ぶのは、まだ早いですけれど"},
      weekend:{1:"proud|稽古ですわ。…空いた時間は、本を読んでおりますの", 3:"troubled|自由な時間は、ほとんどありませんわ。…あなたの休日を、少しうらやましく思いますの"},
      sleep:{1:"proud|朝は6時に起きますわ。…当然ですけれど", 3:"smile|夜は、窓から星を眺めてから眠りますの。…その時間だけは、誰にも決められていませんのよ"},
      lunchQ:{1:"proud|家のお弁当ですわ。…三段の", 3:"troubled|多すぎて、いつも食べきれませんの。…あなたのパンと取り替えてみたいと、思ったことがありますわ"},
      allowance:{1:"cold|…お金のお話は、好きではありませんわ", 3:"troubled|カードは持たされておりますけれど、使ったことはほとんどありませんの。…何に使えばいいのか、分からなくて"},
      cookQ:{1:"proud|料理？…家の者がおりますもの", 3:"shy|…一度、自分で紅茶に合うお菓子を焼いてみたいのですけれど。台所に入れてもらえませんの"},
      goodPoint:{1:"proud|嘘をつかないことですわ。…お世辞も言いませんけれど", 3:"smile|…あなたも、嘘をつかない方ですわね。そこだけは、認めて差し上げますわ"},
      badPoint:{1:"proud|…ありませんわ", 3:"shy|…素直に謝れないところ、かしら。…今のは、聞かなかったことにしてくださる？"},
      worry:{1:"cold|悩み？…あなたにお話しすることではありませんわ", 3:"troubled|…わたくし、自分で何かを選んだことが、一度もありませんの"},
      stress:{1:"proud|…そのようなものは、必要ありませんわ", 3:"smile|先生のいないときに、バイオリンを思いきり弾きますの。…楽譜どおりではなく、好きなように"},
      childhood:{1:"proud|小さい頃？…稽古ばかりでしたわ", 3:"troubled|…庭の花に名前をつけて、話しかけておりましたの。…それしか、話し相手がいなかったんですわ"},
      middleSchool:{1:"proud|今と変わりませんわ", 3:"troubled|…中学でも、周りに人はいても、友人はおりませんでしたわ。…あなたみたいに言い返してくる方も、いませんでしたけれど"},
      dream:{1:"proud|将来？…卒業したら留学、と決まっておりますわ", 3:"troubled|…留学が決まっておりますの。家の方針で。…わたくしが何になりたいのかは、誰も聞きませんわ"},
      type:{1:"proud|…初対面に近い方に、お話しすることではありませんわ", 3:"proud|わたくしに、きちんと意見をおっしゃる方ですわ。うなずくだけの方は、もう結構ですの"},
      firstLove:{1:"cold|…はしたない質問ですわね", 3:"shy|…物語の中の方ですわ。身分違いの恋をする騎士。…笑わないでくださる？"},
      idealDate:{1:"proud|…そういう仮定のお話は、好みませんわ", 3:"shy|…一緒に寄り道をして、買い食いをして、それから…何を言わせますの"},
      loveExp:{1:"proud|…家柄目当ての方なら、たくさんいらっしゃいますわ", 3:"shy|…わたくし自身を見てくださる方は、一人もいませんでしたわ。…今までは"}
    },
    secret:{1:"proud|秘密？…初対面に近い方に、お話しするとでも？", 3:"shy|…実は、コンビニに入ったことがありませんの。…誰にもおっしゃらないで", 4:"troubled|…卒業したら、留学が決まっていますの。…自分で選んだことなんて、一度もありませんのよ", 5:"shy|…本当は、華道の先生になりたいんですの。家が決めた道ではなくて。…あなたにだけ、お話ししますわ"}
  };
  /* 質問の中身（hard：何が大変／fun：楽しいこと／now：最近どう・今日の〜どうだった／if：もしも）に合わせた答え。_if：種類の分からない「もしも」の質問 */
  const ASPECT_KEIKO = {
    rain:{1:"proud|雨でも、お稽古は休みませんわ。…車ですから、濡れることもありませんし", 3:"troubled|雨の日も、お稽古はありますの。…本当は、雨の音を聞きながら家で本を読んでいたいのですけれど"},
    hard:{1:"proud|毎日ですもの。…休みがないことくらい、慣れておりますわ", 3:"troubled|バイオリンの先生が、とても厳しいんですの。…指先が痛くても、弾き続けなければなりませんわ"},
    fun:{1:"proud|華道で、花がいちばん美しく見える角度を見つけたとき。…少しだけ、うれしくなりますわ", 3:"shy|…華道は、好きですの。花と向き合っていると、家のことを忘れられますから"},
    now:{1:"proud|最近？…来月、華道の展示会がありますの。準備で忙しいですわ", 3:"proud|最近は、展示会に出す作品を考えておりますの。…夏らしい花にしようかしら"},
    if:{1:"proud|稽古がなかったら？…考えたこともありませんわ", 3:"troubled|稽古がなかったら…。…放課後に、あなたたちみたいに寄り道をしてみたかったかもしれませんわね"},
    since:{1:"proud|物心ついたころには、もう習っておりましたわ。華道は四歳、バイオリンは五歳からですの", 3:"troubled|華道は四歳、バイオリンは五歳から。…稽古のない日なんて、覚えていませんわ"},
    who:{1:"proud|先生方？…どなたも一流の方ですわ。厳しいのは当然ですもの", 3:"troubled|バイオリンの先生は、わたくしが笑ったところを見たことがないと思いますわ。…わたくしも、見せたことがありませんけれど"}
  };
  const ASPECTS = {
    keiko:ASPECT_KEIKO,
    keikoWhyQ:ASPECT_KEIKO,
    rich:{if:{1:"proud|お嬢様でなかったら？…考えても仕方のないことですわ", 3:"shy|…普通の家に生まれていたら、放課後に寄り道をして、ハンバーガーを食べてみたかったですわ。…笑わないでくださる？"}},
    dream:{if:{1:"proud|自由に決められるなら？…あなたに教える義理はありませんわ", 3:"shy|…もし自由に選べるなら、華道の先生、ですわ。…笑ったら、許しませんわよ"}},
    club:{if:{1:"proud|部活に入るなら？…茶道部ですわね。もっとも、わたくしに教えられることのほうが多そうですけれど", 3:"shy|…もし入れるなら、テニス部に少し憧れておりましたの。…似合わないとおっしゃりたいのでしょう？"}},
    study:{
      hard:{1:"proud|大変なことなどありませんわ。…ただ、留学の準備で英語の課題が多いだけですわ", 3:"troubled|…留学のための勉強は、正直つらいですわ。行きたいと思ったことは、一度もありませんもの"},
      now:{1:"proud|最近？…家庭教師の先生に、英語の発音をほめられましたわ。当然ですけれど", 3:"proud|最近は、数学に少し手こずっておりますの。…あなたに教わるつもりはありませんわよ"}
    },
    tea:{fun:{1:"proud|香りですわ。お湯を注いだ瞬間の香りが、いちばん好きですの", 3:"smile|紅茶のいいところ？…淹れている間は、誰にも急かされないところ、かしら"}},
    _if:{1:"proud|仮定のお話には、お答えしかねますわ。…あなたはどうお考えなの？", 3:"tease|もしも、ですの？…ふふ、あなたって、ときどき子どもみたいなことをおっしゃるのね"}
  };
  /* 冗談・ヒロインのこと（ほめる・からかう）への返し。tease・praise：話題に答えずに麗華のことを言ったとき（段階ごと）。
     teaseLead・praiseLead・jokeLead：話題に答えていて、反応の前に言うひとこと */
  /* ヒロインの話題の中身を聞かれたとき（2026-10-26。conversation.js の answerTopicQuestion）。any：話題に答えを書いていないとき、back：話題の問いかけをもう一度（{q}） */
  const TOPIC_ASK = {
    any:{1:["proud|…そこが気になりますの？…それは、また別の機会にお話ししますわ"], 3:["shy|…そんなところまで、気にかけてくださいますの？…また今度、お話ししますわ"]},
    back:{1:"proud|…それで、{q}"}
  };
  /* この会話の記録を参照するときのセリフ（2026-10-26。conversation.js の「この会話の記録」）。{word}：さっき話に出た言葉、{thing}：主人公が言った物、{old}：前の答え */
  const RECALL = {
    her:{1:["proud|…{word}のお話、覚えていらしたの。…少しは聞いていたのですわね"], 3:["shy|…{word}のお話、覚えていてくださいましたのね。…悪い気はしませんわ"]},
    self:{1:["proud|ええ、{thing}、でしたわね。…覚えておりますわ"], 3:["tease|{thing}、でしょう？…同じことを何度もおっしゃらなくても、覚えておりますわ"]},
    selfNone:{1:["proud|…ええ、伺っておりましたわ"], 3:["tease|…聞いておりましたわよ。わたくしを何だと思っていらっしゃるの"]},
    again:{1:["proud|{thing}、先ほども伺いましたわ。…よほどお好きなのね"], 3:["tease|また{thing}ですの？…ふふ、本当にお好きなのね"]},
    changed:{1:["surprised|あら？先ほどは{old}とおっしゃっていませんでした？…{thing}もお好きなのね。調子のいい方"], 3:["tease|先ほどは{old}とおっしゃっていましたのに。…{thing}に心変わりですの？"]},
    combine:{1:["proud|{old}に、{thing}。…あなたのお好み、少しずつ分かってまいりましたわ"], 3:["smile|{old}に{thing}。…ふふ、あなたのお好み、覚えてしまいましたわ"]},
    link:{1:["proud|先ほどの{thing}のお話で、思い出しましたけれど…"], 3:["smile|そういえば、先ほど{thing}とおっしゃっていましたわね。…それで思い出しましたの"]},
    beatPre:{1:["proud|{thing}も、結構ですけれど"], 3:["smile|{thing}、よろしいですわね"]},
    request:{1:["proud|{word}を？…考えておいて差し上げますわ"], 3:["shy|{word}、ですの？…ええ、よろしくてよ。今度、ご一緒しましょう"]}
  };
  const HER_REACT = {
    tease:{1:["cold|…わたくしを、からかっていらっしゃるの？", "proud|…ずいぶん失礼な見立てですわね"], 3:["shy|…あなたにだけは、見抜かれたくありませんでしたわ", "tease|…ふふ。言うようになりましたわね"]},
    praise:{1:["proud|…当然のことを言われても、うれしくありませんわ", "cold|…あなたにほめられても、何も出ませんわよ"], 3:["shy|…っ。あなたが言うと、調子が狂いますわ", "shy|…ふん。…今のは、聞かなかったことにしてさしあげますわ"]},
    teaseLead:["proud|…わたくしが、何ですって？", "cold|…聞き捨てなりませんわね"], praiseLead:["shy|…わたくしのこと、ですの？", "proud|…ふん、知っていますわ"],
    jokeLead:["cold|…くだらない", "tease|…ふふ。何をおっしゃっているの", "proud|…あなたらしい、くだらなさですわね"]
  };
  /* フリー会話（会話フェーズのあと。好感度は動かない）のセリフ。choices は主人公の選択肢、endLine は終わるボタンを押したときの主人公のセリフ */
  const FREE_TALK = {
    offer:{1:"proud|…まだ少し、時間がありますわ。…もう少しお話しして差し上げても、よろしくてよ？", 3:"smile|…ねえ。もう少しだけ、お話ししていきませんこと？"},
    choices:['じゃあ、もう少しだけな', '今日はここまでにしとく'],
    start:{1:"proud|…ふん。では、何かおっしゃいなさい", 3:"smile|…ええ。何のお話をいたしましょう？"},
    tired:"surprised|…あら、もうこんな時間。…そろそろ失礼いたしますわ",
    angry:"cold|…そういうことをおっしゃるのね。…失礼いたしますわ",
    endLine:'じゃあ、そろそろ行くわ',
    /* 夏祭りのことを聞かれた・誘われたとき（仲良し度で言い方が変わる。エンディングの決まり方は変えない） */
    festival:{
      ask:{1:"proud|夏祭り？…橘家として顔を出すだけですわ。車で神社まで行って、すぐに帰りますの", 4:"shy|…今年は、少しだけ歩いてみたいと思っていますの。…屋台というものを"},
      invite:{1:"cold|わたくしが、あなたと？…ご冗談を。付き人がおりますから、結構ですわ", 3:"proud|…付き人を、少しの間だけ遠ざけることはできますけれど。…あなたが探しに来るなら、ですわ", 4:"shy|…迎えの車は、帰しておきますわ。…ですから、ちゃんと見つけてくださる？"}},
    /* 分からない質問へのやわらかい返し（意味で読み取るAIがないとき） */
    unknownQ:{1:"proud|…さあ、どうかしら。また今度、お話ししてさしあげますわ",3:"tease|…ふふ、気になりますの？…それは、また今度ですわ"}
  };
  /* 組み合わせの話題を、話題の一覧に加える */
  TOPICS.push(...COMBO_TOPICS);
  return {HERO, START_AFF, QUIRKS, DEEP, FREE_TALK, BEATS, LINK_LEAD, HER_REACT, RECALL, TOPIC_ASK, ASPECTS, PROFILE, HINTS, VARIANTS, DATE_REACT, NG_AFTER, GREET, GREET_MET, QPROMPT_MET, QPROMPT, TOPIC_VOCAB, QUESTION_VOCAB, ANSWER_VERBS, RELATED_REACT, RELATED_DEFAULT, ASKBACK_ACK, NICHE_CAT_REACT, NICHE_PLACE_REACT, NICHE_REACT,
    RELISTEN_REACT, RELISTEN_ASK, RELISTEN_IGNORED, OPINION_REACT, OPINION_BACK, WHY_REACT, GIVEUP_REACT, NOT_ANSWER_REACT, OFFTALK, CROSS_REACT, SPECIAL_REACT, NONCOMMIT_REACT, BOKE,
    VAGUE_ANS_REACT, OPEN_REACT, EMPTY_LIKE_REACT, CONTRA_REACT, FAMOUS_REACT, FAMOUS_Q, PROBE_KNOWN_Q, HERO_LIKES, HERO_SCARED, PROBE_ASK_KNOWN, PROBE_ASK_UNKNOWN, PROBE_RETRY, PROBE_REACT,
    LEARNED_REACT, LEARNED_ASK, UNRELATED_REACT, KNOWN_ASKBACK, TOPIC_SUBJECT, TOPIC_REVEALS, AGAIN_ANSWER, AGAIN_DEFAULT, ALREADY_ANSWERED_FACT, ALREADY_ANSWERED, HURT_LEAD, QPROMPT_HURT,
    SUBJECT_LINKS, TRAIT_GREET, outsideScene, OUTSIDE_HELLO_SAME, OUTSIDE_HELLO, OUTSIDE_SMALLTALK, EPISODES, PROMISES, PAST_ANSWER, PAST_UNKNOWN, TOPIC_RETRY, TOPIC_RETRY_DEFAULT, LATE_BACK,
    TOPIC_LEADS, TOPIC_LEAD_DEFAULT, QPROMPT_MID, FAREWELL_LEADS, FAREWELL, NG_REACT, FALLBACK, STATEMENT, GENERIC_REACT, EVENTS, TOPICS, COMBO_SUBJECTS, COMBO_TEMPLATES, COMBO_SKIP,
    COMBO_BLOCK_BY_QUESTION, COMBO_TOPICS, GEN_NEEDS, GEN_MOODS, MOOD_EXPR, GEN_SUBJECTS, FUN_ASKBACK, QUESTIONS, PERSONALITY, FAMILIAR, MANNER_HINT, OFF_CONSULT, OFF_ASKBACK, PARROT_REACT,
    REPEAT_REACT, REPEAT_REACT2, CONFUSED_REACT, LIST_REACT, ASKED_REACT, COLD_HINT, SPEECH_ACTS, TOPIC_REACT, INVITE_CTX_REACT, INVITE_NOCTX_REACT, SORE_CTX_REACT, VAGUE_NOCTX, MEETINGS, BOND_SCENES};
});

;
/* ===== game/story.js ===== */
/* =========================================================
   お話のデータ：場所・予定表・時計・主人公のセリフ・始まり（中休み・プロローグ）・朝・イベント・週末の誘い・おでかけ・メッセージ・エンディング
   （ヒロインの出会いの会話・3択の会話モード・会話フェーズのセリフは、キャラデータ characters/*.js にある）

   行の書き方
     "n|文"           地の文
     "p|文"           主人公のセリフ（名前の欄は主人公の名前）
     "人物:表情|文"    人物のセリフ。人物は mizuki・miyako・reika・takumi。立ち絵の表情も変わる
     "@bg 背景"        背景を変える（BACKGROUNDS の名前）
     "@show 人物 表情"  立ち絵を出す・表情を変える　／　"@hide 人物"（"@hide *" で全員消す）
     "@bgm 曲"         BGMを変える（"@bgm stop" で止める）　／　"@se 音"　効果音
   {name} は主人公の名前。{place} などは、その場面で差し込む言葉
   ========================================================= */
const STORY = {
  /* ---------- 人物 ---------- */
  CAST: {
    mizuki:{name:'瑞希', full:'花芽 瑞希'},
    miyako:{name:'美也子', full:'四宮 美也子'},
    reika:{name:'麗華', full:'橘 麗華'},
    takumi:{name:'拓海', full:'三上 拓海'}
  },
  HEROES: ['mizuki', 'miyako', 'reika'],

  /* ---------- 日付と時計（画面の左上に出す）。1日目は7月13日の月曜、6日目は7月18日の土曜（仮） ---------- */
  CALENDAR: {1:{date:'7月13日', week:'月'}, 2:{date:'7月14日', week:'火'}, 3:{date:'7月15日', week:'水'},
             4:{date:'7月16日', week:'木'}, 5:{date:'7月17日', week:'金'}, 6:{date:'7月18日', week:'土'}},
  CLOCK: {wake:'7:30', school:'8:10', noon:'12:20', after1:'15:40', after2:'17:20', night:'21:30',
          holidayWake:'9:00', am:'10:00', pm:'14:00', festival:'19:00'},
  /* 時間が流れる演出の文字 */
  TIMEFLOW: {after1:'――そして放課後。', after2:'――少し日が傾いてきた。', night:'――夜。', am:'――土曜日の午前。', pm:'――昼を過ぎた。', festival:'――そして、夏祭りの夜。'},

  /* ---------- 場所（行き先選択に出す10か所）と背景 ----------
     desc は行き先選択で場所を選んだときに出す説明（after：放課後①、evening：放課後②、holiday：土曜の午前、holidayPm：土曜の午後。なければ holiday）。誰がいるかは書かない */
  PLACES: [
    {id:'教室', area:'学校', note:'2年A組', desc:{after:'自分たちの2年A組。放課後は、残っておしゃべりする人がちらほら。誰もいなければ、拓海がうわさを教えてくれる。', evening:'夕方の教室。日直が窓を閉めて回っている。誰もいなければ、拓海がうわさを教えてくれる。'}},
    {id:'図書室', area:'学校', note:'静かな図書室', desc:{after:'冷房の効いた図書室。夏休み前で、本を借りに来る人が多い。', evening:'閉館前の図書室。西日が本棚を照らしている。'}},
    {id:'中庭', area:'学校', note:'噴水とベンチ', desc:{after:'噴水とベンチのある中庭。木陰は風が通って涼しい。', evening:'夕方の中庭。噴水の音だけが響いている。'}},
    {id:'テニスコート', area:'学校', note:'テニス部の練習場所', desc:{after:'テニス部が練習しているコート。夏季大会が近く、ボールの音が絶えない。', evening:'練習の終わりが近いテニスコート。片付けを始める部員もいる。'}},
    {id:'生徒会室', area:'学校', note:'生徒会の部屋', desc:{after:'生徒会の部屋。終業式や夏祭りの準備で、出入りが多い。', evening:'夕方の生徒会室。まだ明かりがついている。'}},
    {id:'駅前', area:'町', note:'学校の最寄り駅', desc:{after:'学校の最寄り駅。帰りの学生で混み合っている。', evening:'夕方の駅前。家路を急ぐ人と、待ち合わせの人。', holiday:'休日の駅前。買い物客でにぎわっている。'}},
    {id:'喫茶店', area:'町', note:'駅前の「喫茶ひだまり」', desc:{after:'駅前の「喫茶ひだまり」。昔ながらの、落ち着いた喫茶店。', evening:'夕方の「喫茶ひだまり」。コーヒーの香りが外まで漂っている。', holiday:'休日の「喫茶ひだまり」。モーニング目当ての常連さんが多い。', holidayPm:'休日の午後の「喫茶ひだまり」。ケーキセットを頼む人でにぎわっている。'}},
    {id:'書店', area:'町', note:'駅ビルの本屋', desc:{after:'駅ビルの中の本屋。新刊と参考書の棚が並ぶ。', evening:'夕方の本屋。立ち読みの学生が多い。', holiday:'休日の本屋。夏休みの課題図書のコーナーができている。'}},
    {id:'花屋', area:'町', note:'商店街の花屋', desc:{after:'商店街の小さな花屋。店先にひまわりが並ぶ。', evening:'夕方の花屋。閉店前に、水やりをしている。', holiday:'休日の花屋。夏祭りの飾りの花を買う人もいる。'}},
    {id:'自分の家', area:'町', note:'今日はもう帰る', home:true, desc:{after:'家に帰る。今日の行動はここで終わり。', evening:'家に帰る。今日の行動はここで終わり。', holiday:'家に帰る。夏祭りの時間まで、家で過ごす。'}}
  ],
  /* 6日目（土曜）は学校の場所を選べない（仮） */
  CLOSED_ON_HOLIDAY: ['教室', '図書室', '中庭', 'テニスコート', '生徒会室'],
  BACKGROUNDS: ['教室', '図書室', '中庭', 'テニスコート', '生徒会室', '駅前', '喫茶店', '書店', '花屋', '自分の部屋', '校庭', '昇降口', '水族館', '映画館', '公園', '夏祭り', 'タイトル', 'ゲームセンター', '駅裏の高架下', 'コンビニの前'],

  /* ---------- 予定表：日 → 時間帯 → ヒロイン → 場所 ----------
     時間帯は after1（放課後①）・after2（放課後②）、6日目は am（午前）・pm（午後）。2人が同じ場所にいる時間帯もわざと作る */
  SCHEDULE: {
    1:{after1:{mizuki:'テニスコート', miyako:'教室', reika:'図書室'},
       after2:{mizuki:'生徒会室', miyako:'喫茶店', reika:'花屋'}},
    2:{after1:{mizuki:'中庭', miyako:'中庭', reika:'図書室'},
       after2:{mizuki:'テニスコート', miyako:'喫茶店', reika:'駅前'}},
    3:{after1:{mizuki:'図書室', miyako:'教室', reika:'中庭'},
       after2:{mizuki:'図書室', miyako:'駅前', reika:'花屋'}},
    4:{after1:{mizuki:'テニスコート', miyako:'中庭', reika:'中庭'},
       after2:{mizuki:'生徒会室', miyako:'喫茶店', reika:'駅前'}},
    5:{after1:{mizuki:'中庭', miyako:'教室', reika:'図書室'},
       after2:{mizuki:'駅前', miyako:'駅前', reika:'花屋'}},
    6:{am:{mizuki:'書店', miyako:'喫茶店', reika:'花屋'},
       pm:{mizuki:'駅前', miyako:'喫茶店', reika:'駅前'}}
  },

  /* ---------- 主人公のセリフ（場面ごとの決まったひとこと）----------
     「主人公セリフシート」の場面と同じ並び。シートに書いてもらったセリフに差し替える。配列は、その中から選んで出す */
  HERO_LINES: {
    /* 朝、目が覚めたとき（何日目か → セリフ） */
    wake:{2:['ふあぁ……。今日も暑くなりそうだな'], 3:['週の真ん中。夏休みまで、あと半分だな'], 4:['夏祭りまであと2日……。そろそろ本気出さないとな'],
          5:['明日はいよいよ夏祭りか。……よし、行くぞ'], 6:['休みだー！……っと、のんびりしてる場合じゃない。今夜は夏祭りだ']},
    /* 家を出て、学校へ向かうとき（何日目か → セリフ） */
    leave:{2:['いってきまーす。……うわ、外、もう暑いな'], 3:['いってきます。……今日もセミが朝からうるさいな'], 4:['いってきまーす。……雲ひとつないな、今日も'],
           5:['いってきます！……金曜日だ、気合い入れていくか']},
    /* 校庭で誰にも会わなかったとき */
    noMeet:['……今日は誰にも会わなかったな。ま、いっか'],
    /* 行き先選択の前（after1：放課後①、after2：放課後②、am：土曜の午前、pm：土曜の午後） */
    preMap:{after1:['さてと、授業も終わったことだし行動するか'], after2:['まだ時間はあるな。どこかに行くか？'],
            am:['せっかくの休みだ。どこかに行ってみるかい？'], pm:['夏祭りまで、もうひと回りできそうだな']},
    /* 誰もいなかったあと、もう一度だけ行き先を選び直すとき */
    repick:['……ここじゃなかったか。まだ間に合う、別の場所に行ってみるか'],
    /* 「自分の家」を選んだとき */
    home:['もう帰るのか？……別に構わんが…'],
    /* 夜、1日が終わるとき */
    night:['ふう、今日も終わりか'],
    /* 拓海のうわさを聞いたあと */
    rumorThanks:['サンキュ、拓海。……なんでそんなことまで知ってるんだ？'],
    /* 誰もいない場所での呟き（声に出す） */
    nobody:{
      '図書室':['図書室だ。寝るにはうってつけの場所だな。'],
      '中庭':['噴水の音って、聞いてると眠くなるよな……'],
      'テニスコート':['誰もいない……。今なら俺もエースになれる気がする'],
      '生徒会室':['「会議中」……。生徒会って、何をそんなに話し合ってるんだ？'],
      '駅前':['人は多いのに、知ってる顔はゼロか。……都会の孤独ってやつだな'],
      '喫茶店':['アイスコーヒー、ひとつ。……一人で飲んでも、うまいもんはうまい'],
      '書店':['この漫画、新刊出てたのか。……いかん、目的を忘れるところだった'],
      '花屋':['俺には、似合わない場所だな。'],
      '教室':['……誰もいない教室って、なんか落ち着かないな']
    },
    /* 会話フェーズの別れ際の返事（ヒロイン → 別れ際の雰囲気 good・normal・bad） */
    farewell:{
      mizuki:{good:['またな。部活がんばれよ', 'おう、また明日な。生徒会もほどほどにな', 'ああ。……今日は話せてよかったよ'], normal:['ああ、じゃあな', 'おう、またな'], bad:['……何かまずいこと言ったかな', '……ちょっと、言い方まずかったか']},
      miyako:{good:['おう。……美也子もバイト、無理すんなよ', 'じゃあな。……また店、行くからな', 'おう。今日はけっこう話せたな'], normal:['ああ、じゃあな', 'おう、またな'], bad:['……何かまずいこと言ったかな', '……ちょっと、言い方まずかったか']},
      reika:{good:['ああ。……ごきげんよう、って言ったほうがいいか？', 'ああ。また明日な、麗華', '……おう。気をつけて帰れよ'], goodBanter:['今日のところは引き分けにしといてやるよ', 'ああ。……また言い合いに来てやるよ'], normal:['ああ、じゃあな', '……ああ、またな'], bad:['……何かまずいこと言ったかな', '……ちょっと、言いすぎたか']}
    },
    /* 3択の会話モードのあと */
    bondPass:['……少しは、距離が縮まった気がするな'],
    bondFail:['……もう少し良く言えなかったのか？俺は'],
    /* 夏祭りで、誰を探すか決めたとき（alone：探さずに屋台を回る） */
    festival:{mizuki:["瑞希なら、生徒会のテントのあたりかな", "生徒会の見回りをしてるって言ってたな。……行ってみるか"], miyako:["美也子は……どこかの屋台を手伝ってそうだな", "美也子のやつ、来てるかな。……人ごみ、苦手そうだけど"], reika:["麗華か……。あいつ、人ごみは嫌いそうだけどな", "麗華のやつ、来てるのか？　……まあ、探すだけ探してみるか"], alone:["……ま、気ままに回るか", "……今年も、一人で屋台めぐりか。ま、それも悪くない"]}
  },

  /* ---------- 始まり：1日目の中休み。拓海との会話（恋愛マスターの助言）→ 3人の顔見せ → プロローグ ---------- */
  INTRO_NOON: [
    "@bg 教室",
    "n|7月13日、月曜日。昼前の中休み。",
    "@show takumi smile",
    "takumi:smile|よっ、{name}。ちょっといいか",
    "p|なんだ拓海か。……その顔、またろくでもない話だろ",
    "takumi:smile|失礼な。情報通の拓海さまが、耳よりな話を持ってきてやったんだぞ",
    "takumi:normal|土曜の夜、夏祭りだろ。今年こそ、誰か誘えよな",
    "p|夏祭りか……。今年こそは、誰かと行きたいよな", "p|(俺の住んでいるこの町——葉月町では、毎年この時期に夏祭りが開催される。）", "p|(葉月神宮と言う社があるんだが、そこを中心に、屋台やら花火大会やらいろんなイベントが開催される大きな夏祭りだ。)", "p|(俺は、去年、一昨年と目の前にいる奴——三上拓海（みかみたくみ）と一緒に行っている。)", "p|(さすがに、今年は違うやつと一緒に行きたいなぁ…)",
    "takumi:troubled|去年は俺と二人だったもんな……",
    "takumi:smile|そこでだ。恋愛マスターの俺から、ありがたい助言がある。……聞くか？"
  ],
  /* 恋愛マスターの助言（遊び方の説明）を聞くかどうか */
  ADVICE: {
    prompt:'拓海の助言を聞く？',
    yes:{text:'聞く', lines:[
      "p|……まあ、聞くだけ聞いてやるよ",
      "takumi:smile|よし。教えてやろう。お前が夏休みまでに取るべき行動を教えていくぞ。", "takumi:smile|まず、放課後に行き先を選んで、そこで会った相手と話す。基本はこれだけだ。",
      "takumi:normal|行き先で誰かと出会うかもしれない。その時はその相手と会話をする事になる。話すときは、ちゃんと「文章」で答えろよ。「うん」とか「別に」だけだと、相手も困るからな。",
      "takumi:smile|相手の話をよく聞いて、気遣って、自分のことも話す。話を広げてやると、向こうももっと聞いてくるぞ",
      "takumi:normal|それと、仲良くなりかけると、「ちょっとした出来事」が起きる。そのときは、相手の本音を考えて答えるんだ",
      "takumi:smile|友達くらい仲良くなったら、話のあとに少し残ってしゃべってみろ。そこで放課後に出かけようって誘えば、祭りの前に二人で出かけられるかもな", "takumi:smile|要は、デートって感じだ。", "takumi:smile|大事なのは「自分でデートに誘う事」だからな。", "takumi:smile|何事も自分から行動するのが大事だぞ。",
      "takumi:normal|で、祭りの夜は、会いたい相手を自分で探すんだ。……ま、仲良くなってなきゃ相手にされないけどな",
      "takumi:smile|誰がどこにいるか分からなくなったら、放課後に教室に来い。俺がうわさを教えてやるぜ",
      "takumi:normal|家に帰ったら、その日はそれで終わり。夏祭りまで6日しかないんだ、大事に使えよ",
      "p|……お前、本当に恋愛マスターなのか？",
      "takumi:troubled|……そこは触れるな"]},
    no:{text:'聞かない', lines:[
      "p|いーやいらない。お前の助言でうまくいった話聞いたことないし",
      "takumi:troubled|ひでえ……。まあいいさ。困ったら、放課後に教室に来いよ。うわさくらいは教えてやる"]}
  },
  /* 3人の顔見せ：1人ずつ登場して、軽い会話・主人公のリアクション・拓海のひとこと */
  INTRO_HEROES: [
    "n|そのとき、教室の前のほうが少しにぎやかになった。",
    "@hide takumi",
    "@show mizuki smile",
    "mizuki:smile|みんな、夏休みの課題、まだの人は今日中に出してね！",
    "p|おっ、瑞希だ……相変わらず、すごい人気だな",
    "takumi:smile|花芽瑞希。生徒会の副会長で、テニス部のエース。成績も学年トップクラス",
    "takumi:normal|誰にでも優しいからな。勘違いして玉砕したやつ、何人いることか", "takumi:normal|お前は、瑞希と仲は良いんだが、いまいち次に進めないって感じだったよな。この機会に誘ったらどうだ？",
    "p|俺は別に…まぁ、瑞希がどう思うかだな。", "mizuki:smile|あ、{name}くん。おはよう。課題、もう出した？",
    "p|おはよう。ああ、朝のうちに出したぜ",
    "mizuki:happy|さすが！ありがとう。……三上くんは？",
    "takumi:troubled|……今から出します",
    "mizuki:tease|ふふ、待ってるね",
    "@hide mizuki",
    "n|瑞希と少し話したあと、突如後ろから、脚のくるぶし辺りを軽く蹴られた。",
    "@show miyako pout",
    "miyako:pout|おい……ちょっと。そこ、ウチの通り道なんだけど",
    "p|痛っ！蹴ることないだろ、美也子",
    "miyako:pout|アンタがぼーっと突っ立ってるからでしょ。……ふん",
    "takumi:smile|四宮美也子。駅前の喫茶店でバイトしてる。口は悪いけど、根はいい奴だ……いわゆるツン——",
    "miyako:pout|拓海、何か言った？", "takumi:surprised|いやっ！別に…", "miyako:pout|なら良いけど。", "takumi:troubled|……", "takumi:normal|お前とは、仲が良いんだか良くないんだか良く分からないな。いっつも小突き合いしてないか？", "p|それは違うぞ。アイツが俺にちょっかい出してくるんだ。俺はそれに応えてあげているだけさ。", "takumi:smile|まぁ、そんな感じ…なのか？", "miyako:cold|……ちょっと、聞こえてるんだけど",
    "takumi:troubled|おっと",
    "@hide miyako",
    "n|窓際の席では、一人だけ空気の違う生徒が、静かに本を閉じた。",
    "@show reika proud",
    "reika:proud|……騒がしいこと。夏ともなれば、お稽古に学業にと忙しくなりますのに……何をそんなに浮かれていらっしゃるのかしら。",
    "p|……今日も近寄りがたいオーラ全開だな",
    "takumi:normal|橘麗華。橘グループのお嬢様だ。華道にバイオリンに、毎日稽古らしいぜ",
    "takumi:troubled|取り巻きは多いけど、本人はいつも一人。……で、お前とは顔を合わせるたびに言い合いになる仲、と", "takumi:troubled|お前、彼女になんかしたのか？",
    "p|ふん、俺はああいう「高飛車なお嬢様」がキライなだけだ。", "p|誰それ構わずふんぞり返ってたから「その態度、どうにかならないのか？」って言ってやったらそれ以降、何故か敵対視されているんだ。", "reika:cold|……あら、{name}さん、何か？",
    "p|なんでも",
    "reika:proud|……そう。用がないのなら、じろじろ見ないでくださる？目障りですわ",
    "p|へいへい。お嬢様は今日もご機嫌ななめだな",
    "reika:proud|……相変わらず、口の減らない方。少しは三上さんを見習ったらいかが？",
    "takumi:smile|お、俺？……褒められてるのか、これ",
    "reika:cold|……褒めてはおりませんわ",
    "@hide reika",
    "@show takumi smile",
    "takumi:troubled|……", "takumi:smile|……ってな感じだ。夏祭りまで6日。誰と行けるかは、お前次第だな",
    "@se チャイム",
    "takumi:surprised|おっと、チャイムだ。席に戻るか", "takumi:smile|ま、頑張れよ。",
    "@hide takumi"
  ],
  /* ---------- プロローグ（全画面の文章。中休みの会話のあと） ---------- */
  PROLOGUE: [
    "@bgm 日常",
    "n|窓の外では、セミが鳴きっぱなしだ。",
    "n|土曜の夜、提灯の下で、誰と笑っているんだろう。",
    "n|夏休み前の、最後の6日間が始まる——"
  ],

  /* ---------- 朝（2〜5日目）：家で目覚める → 校庭で3人の誰かと偶然会う（会わない日もある）→ 教室へ ----------
     MORNING_RATE：会う確率（仮）。会った相手の好感度は MORNING_BONUS だけ上がる（仮） */
  MORNING_RATE: 0.6,
  MORNING_BONUS: 1,
  MORNING_ARRIVE: {
    2:["@bg 校庭", "@se セミ", "n|校門をくぐると、朝の校庭はもう日差しが強かった。"],
    3:["@bg 校庭", "@se セミ", "n|朝の校庭。あちこちから、朝練のかけ声が聞こえる。"],
    4:["@bg 校庭", "@se セミ", "n|校門の前の坂を上ると、朝の校庭が見えてきた。セミの声がうるさい。"],
    5:["@bg 校庭", "@se セミ", "n|金曜日の朝。校庭には、夏休みを待ちきれない空気が流れている。"]
  },
  MORNING_TO_CLASS: ["n|チャイムが鳴る前に、教室へ向かった。"],
  /* 校庭で会ったときの台本：ヒロイン → 段階（1：他人・知り合い、2：友達、3：気になる人・特別な人）→ 台本の候補 */
  MORNING_MEET: {
    mizuki:{
      1:[["n|テニスコートのほうから、瑞希が歩いてきた。", "mizuki:smile|あ、{name}くん。おはよう！", "p|よっ、瑞希。朝から元気だな", "mizuki:smile|朝練だったんだ。今日も暑くなりそうだね", "mizuki:smile|じゃあ、また教室でね"],
         ["n|昇降口の前で、生徒会の腕章をつけた瑞希が、あいさつ運動をしていた。", "mizuki:smile|おはようございまーす！……あ、{name}くん。おはよう", "p|よっ。朝から大変だな", "mizuki:tease|ふふ、あいさつ運動中なの。{name}くんも、元気よくね？", "mizuki:smile|じゃ、またあとで"]],
      2:[["mizuki:happy|{name}くん、おはよ！", "p|よっ、瑞希", "mizuki:smile|ねえねえ、昨日のテレビ見た？……あ、チャイム鳴っちゃう。続きはあとでね！"],
         ["n|水飲み場で、瑞希がタオルで汗をふいていた。", "mizuki:surprised|わっ、{name}くん。……見てた？朝練のあとだから、ちょっと恥ずかしいな", "p|よっ。朝練おつかれ", "mizuki:smile|ふふ、ありがと。今日も一日、がんばろうね"]],
      3:[["mizuki:shy|……あ、{name}くん。おはよう", "p|よっ、瑞希。おはよう", "mizuki:shy|……実はね、{name}くんが来るかなって、ちょっとだけ待ってたんだ", "mizuki:smile|……なんてね。ほら、遅刻しちゃうよ"],
         ["mizuki:happy|{name}くん、おはよう！……ふふ、今日は朝から会えた", "p|よっ。朝から元気だな", "mizuki:shy|なんだか、いい日になりそうな気がする"]]
    },
    miyako:{
      1:[["n|校門の前で、美也子があくびをかみ殺していた。", "miyako:pout|……何見てんの", "p|おう、美也子。……なんか眠そうだな", "miyako:pout|うっさい。昨日バイトで遅かったの。……ほら、さっさと行けば？"],
         ["n|自販機の前で、美也子が小銭を落としていた。", "miyako:troubled|あっ……", "n|足元に転がってきた百円玉を拾って、美也子に渡した。", "p|ほら、落としたぞ", "miyako:pout|……別に、自分で拾えたし。……でも、ありがと"]],
      2:[["miyako:pout|あ、アンタ。……おはよ", "p|おう、美也子。おはよう", "miyako:tease|ねえ、寝ぐせついてるよ。……ふふ、だっさ", "miyako:pout|……直してあげないからね"],
         ["miyako:smile|おはよ。……今日、暑くない？", "p|暑いな。朝からこれは反則だろ", "miyako:pout|……アイス食べたい。……別に、アンタにおごれって言ってないし"]],
      3:[["miyako:shy|……おはよ。……ちょうど今来たとこ。待ってたとかじゃないから", "p|おう、おはよう", "miyako:shy|……一緒に教室行くくらい、いいでしょ"],
         ["miyako:pout|遅い。……あ、いや、なんでもない", "p|……今、遅いって言ったよな？", "miyako:shy|言ってない！……今日も、話しかけてきてもいいけど"]]
    },
    reika:{
      1:[["n|校門の前に黒い車が止まり、麗華が降りてきた。", "reika:proud|……ごきげんよう", "p|よう、麗華。……車で登校か。朝から優雅だな", "reika:cold|……朝から嫌味をどうも。あなたこそ、寝ぐせのまま登校とは、ずいぶん自由な身分ですこと"],
         ["n|中庭の花壇の前で、麗華が花を見ていた。", "reika:normal|……何か？", "p|いや。花、好きなんだなと思ってな", "reika:proud|朝の花は、一番きれいですのよ。……あなたには、一生分からないでしょうけれど"]],
      2:[["reika:tease|あら、ごきげんよう。今朝は珍しく早いのね。槍でも降るのかしら", "p|麗華こそ、朝から口が元気だな", "reika:proud|……あなたの寝ぼけた顔ほどではありませんわ"],
         ["reika:normal|ちょうどよかったわ。昨日のあなたの意見、少し考えてみましたの", "p|お、おう。で？", "reika:smile|……やはり、わたくしの方が正しいと思いますわ。続きは、また今度"]],
      3:[["reika:shy|……ごきげんよう。今日は、車を早めに降りて歩いてみましたの", "p|どういう風の吹き回しだ？", "reika:smile|あなたがいつも歩いている道を、見てみたくて。……笑ったら、許しませんわよ"],
         ["reika:smile|ごきげんよう、{name}さん。……今日も、言い負かして差し上げますわね", "p|朝から宣戦布告かよ", "reika:shy|……楽しみにしている、という意味ですわ"]]
    }
  },

  /* ---------- 誰もいない場所（2通りから選ぶ） ---------- */
  NOBODY: {
    '図書室':[["n|図書室は静かだった。誰もいない机に、窓から日が差し込んでいる。"], ["n|図書委員が一人、カウンターで居眠りしているだけだった。"]],
    '中庭':[["n|中庭のベンチには誰もいない。噴水の音だけが聞こえる。"], ["n|中庭では、知らない後輩たちが楽しそうに話しこんでいた。"]],
    'テニスコート':[["n|テニスコートの練習は、もう終わっていた。ネットも片付けられている。"], ["n|コートは空っぽだった。今日は練習が早く終わったらしい。"]],
    '生徒会室':[["n|生徒会室のドアには「会議中」の札が掛かっていた。中からは、知らない先輩たちの声だけが聞こえる。"], ["n|生徒会室には鍵がかかっていた。ドアには「会議中」の札が掛けっぱなしになっている。"]],
    '駅前':[["n|駅前は帰りの学生で混んでいた。知っている顔は見当たらない。"], ["n|駅前のベンチで少し休んだ。……誰にも会わなかった。"]],
    '喫茶店':[["n|喫茶ひだまりでアイスコーヒーを頼んだ。今日の店員さんは、知らない大学生だった。"], ["n|喫茶ひだまりの窓際の席に座った。店内に、知っている顔はなかった。"]],
    '書店':[["n|書店で新刊の棚を眺めた。……気づけば時間が過ぎていた。"], ["n|参考書の棚の前で、夏休みの課題のことを思い出して、そっと離れた。"]],
    '花屋':[["n|花屋の店先には、ひまわりが並んでいた。客は自分だけだった。"], ["n|店員さんに「贈り物ですか？」と聞かれて、なんとなく店を出た。"]],
    '教室':[["n|教室には誰も残っていなかった。黒板には、終業式までの日数が書いてある。"]]
  },
  /* 家に帰る */
  HOME: ["@bg 自分の部屋", "n|今日はもう、家に帰ることにした。"],

  /* ---------- 親友のうわさ（誰もいない教室で） ---------- */
  RUMOR: {
    open:[
      ["@show takumi smile", "takumi:smile|お、{name}。まだ残ってたのか。誰か探してるんだろ？"],
      ["@show takumi normal", "takumi:normal|よう。……その顔、誰か探してるな？"],
      ["@show takumi smile", "takumi:smile|情報通の拓海さまに、何か用か？"]
    ],
    /* {when} はいつ、{place} は場所 */
    hero:{
      mizuki:["takumi:normal|瑞希なら、{when}は{place}にいるって話だぜ", "takumi:smile|あいつ、生徒会と部活でいつも走り回ってるからな。つかまえるなら今のうちだ"],
      miyako:["takumi:normal|美也子？{when}は{place}だろうな", "takumi:smile|ああ見えて、あいつ、お前のことよく見てるぞ。……いや、俺の勘だけどな"],
      reika:["takumi:normal|麗華なら、{when}は{place}に行くらしい", "takumi:troubled|……お前ら、会うたびに言い合ってるのに、気になるのか？"]
    },
    none:["takumi:smile|今日はもう、みんな帰ったんじゃないか？……夏祭り、楽しみだな"],
    /* 誰のうわさを聞くか（{hero}：名前） */
    pick:{prompt:'誰のことを聞く？', option:'{hero}のこと', any:'誰でもいい'},
    /* 恋愛マスターの助言を聞かなかったときだけ、1回 */
    inviteHint:["takumi:smile|あ、そうだ。仲良くなったら、話のあとに少し残って、放課後のおでかけに誘ってみろよ。祭りの前に二人で出かけられるかもしれないぞ", "takumi:normal|祭りの夜は、会いたい相手を自分で探すんだな。……仲良くなってればの話だけど"],
    close:["@hide takumi"]
  },

  /* ---------- 2人が同じ場所にいるとき ---------- */
  BOTH: {
    lines:["n|{a}と{b}が、少し離れたところにいる。"],
    prompt:'どちらと話す？',
    /* 選ばなかったほうは、先に行ってしまう */
    left:["n|{other}は、こちらに気づかずに行ってしまった。"]
  },

  /* ---------- 通常イベント（行き先選択に割り込む）----------
     when：何日目のどの時間帯に、どのヒロインがいる場所へ行くと起きるか。choice の delta はそのヒロインの好感度 */
  EVENTS: [
    {id:'yudachi', title:'夕立', hero:'mizuki', when:{day:3, slot:'after2'}, endsDay:true,
      lines:[
        "@bg 昇降口",
        "@se 雨",
        "n|図書室にいる間に、雨が降り始めていたらしい。",
        "n|昇降口まで来ると、開いた扉の向こうで、雨粒が白く跳ねていた。朝にはあんなに晴れていた空が、すっかり暗くなっている。",
        "n|その手前に、外を見つめている瑞希の姿があった。",
        "@cg ev_yudachi",
        "mizuki:troubled|あ、{name}くん……。すごい雨だね。",
        "p|よう、瑞希。傘、持ってないのか？",
        "mizuki:troubled|うん……。朝は晴れてたから、つい。生徒会の資料も持ってるし、濡らしたくないんだけど。",
        "n|瑞希は、胸元に抱えた資料を見下ろした。",
        "p|それ、家でも作業するのか？",
        "mizuki:normal|明日までに、少し見ておこうと思って。",
        "p|家ぐらいは、休んだ方が良いぜ。息が詰まっちゃう。",
        "mizuki:troubled|……あはは。気をつけます。",
        "n|瑞希は笑ってから、もう一度空を見上げた。",
        "n|雨は、しばらく弱まりそうにない。",
        "n|自分の鞄を探ると、底のほうに、入れたまま忘れていた折りたたみ傘が一本入っていた。"
      ],
      choice:{prompt:"傘をどうする？", options:[
        {text:"「よかったら、一緒に入っていくか？」", delta:6, lines:[
          "mizuki:surprised|え……。",
          "p|折りたたみだから、ちょっと狭いけど。それでもよければ。",
          "mizuki:surprised|……",
          "mizuki:shy|……い、いいの？",
          "p|ああ。ここにいても、いつ止むか分からないしな。",
          "mizuki:surprised|……",
          "mizuki:tease|……",
          "p|な、なんだよその顔は！！",
          "mizuki:tease|なんでもないよ～",
          "mizuki:shy|じゃあ、お言葉に甘えて。資料、濡れないように抱えてるね。",
          "n|傘を開いて外に出ると、すぐに雨音が頭の上に移った。",
          "n|隣に入ってきた瑞希の肩が、そっと腕に触れる。",
          "mizuki:shy|……ごめんね。やっぱり、ちょっと近いね。",
          "p|離れたら濡れるだろ。そのくらいでいいよ。",
          "mizuki:shy|……うん。",
          "n|瑞希はうなずいたものの、まだ傘の端のほうに寄っている。",
          "n|そちらへ傘を傾けると、今度は俺の肩に雨が当たった。",
          "mizuki:troubled|あ、待って。{name}くん、そっち濡れてる。",
          "p|ん？これくらい平気だって。",
          "mizuki:troubled|でも、それじゃ入れてもらってるの、私だけになっちゃうよ。",
          "n|瑞希の手が、傘の柄にそっと添えられた。",
          "n|傘を二人の真ん中に戻してから、瑞希はこちらを見上げる。",
          "mizuki:shy|……もう少し、そっちに寄ってもいい？",
          "p|ああ。もちろん。",
          "n|さっきよりも、肩が近くなった。",
          "n|歩き出すと、瑞希も俺に合わせて、ゆっくりと足を進める。",
          "mizuki:smile|……これなら、二人とも入れるね。",
          "p|そうだな。",
          "n|時々、歩く拍子に肩が触れた。",
          "n|瑞希はそのたびにこちらを見たけれど、もう「ごめんね」とは言わなかった。代わりに、小さく笑っていた。"
        ]},
        {text:"「この傘、使っていいよ。俺は走って帰るから」", delta:3, lines:[
          "mizuki:surprised|え、だめだよ！　こんな雨の中を走ったら、びしょ濡れになっちゃう。",
          "p|でも、その資料、濡らせないんだろ？",
          "mizuki:troubled|そうだけど……。だからって、{name}くんが濡れていいわけじゃないよ。",
          "n|傘を差し出しても、瑞希は受け取ろうとしなかった。",
          "n|資料を抱え直して、俺の顔を見る。",
          "mizuki:smile|……でも、ありがとう。その気持ちだけで、すごくうれしい。",
          "p|……分かった。じゃあ、俺は雨が弱まるまで待ってから帰る。それならどうだ？",
          "mizuki:troubled|でも、私のせいで待たせちゃうし……。",
          "p|さっき本も借りてきたから。それ読んでるよ。",
          "n|鞄から本を少し出して見せると、瑞希はようやく、差し出した傘に目を向けた。",
          "mizuki:normal|……ほんとに、走って帰らない？",
          "p|走らない。ちゃんと待ってる。",
          "mizuki:normal|……約束だよ？",
          "p|ああ。",
          "n|瑞希は少しためらってから、傘を受け取った。",
          "mizuki:smile|じゃあ、借りるね。ありがとう。明日、ちゃんと返すから。",
          "p|急がなくていいよ。足元、気をつけてな。",
          "mizuki:smile|うん。……{name}くんも、帰るときは気をつけてね。",
          "n|瑞希は傘を開き、資料が濡れないことを確かめてから、雨の中へ踏み出した。",
          "n|少し歩いたところで振り返り、小さく手を振ってくる。",
          "n|こちらも手を上げてから、約束どおり、昇降口で本を開いた。"
        ]},
        {text:"「止むまで、ここで待とうか」", delta:2, lines:[
          "mizuki:smile|うん。……なんか、こういうのも夏っぽいね。",
          "p|雨に降られて、帰れなくなるのが？",
          "mizuki:smile|ふふ。それもあるけど。こんなふうに、雨の音だけ聞いてるの、久しぶりだなって。",
          "n|瑞希は扉から少し離れ、雨の吹き込まない場所に立った。",
          "n|俺もその隣で、外を見る。",
          "mizuki:normal|さっきまで、帰ったらこの資料を確認して、それから明日の用意をして……って考えてたんだけど。",
          "p|もう帰ってからの予定まで決まってたのか。",
          "mizuki:troubled|うん。でも、今は雨が止むまでしょうがないなって。",
          "n|そう言って、瑞希は抱えていた資料を鞄にしまった。",
          "mizuki:smile|……ちょっと、のんびりしようかな。",
          "p|そうしよう。急いでも濡れるだけだしな。",
          "n|しばらく、軒先から落ちる雨だれを眺めていた。",
          "p|そういえば、さっきの資料って、何の準備なんだ？",
          "mizuki:normal|夏祭りの分だよ。もう少しで開催されるから、当日の仕事をもう一度確認しておこうと思って。",
          "p|ふうん……瑞希は、何を担当するんだ？",
          "mizuki:normal|私たちは、迷子の子を預かったり、会場を見回ったり。ごみ拾いとか、通路に物が置かれてないか確認するのも、生徒会で手伝うんだ。",
          "p|結構、色々やるんだな。",
          "mizuki:smile|うん。だから、どこに何があるかとか、困ったときは誰に連絡するかとか、ちゃんと覚えておかないとね。",
          "p|それで、家でも資料を見ようとしてたのか。",
          "mizuki:troubled|……うん。特に、迷子の子のことがちょっと気になっててね。",
          "p|まぁ泣かれたら大変そうだもんな。",
          "mizuki:troubled|そうなんだよね。知らない場所で、お父さんもお母さんも見つからなかったら、不安だろうし……。私まで慌てちゃわないようにしないと。",
          "n|瑞希は一度しまった鞄に目を落とし、口元に小さく力を入れた。",
          "p|でも、親が見つかるまでは、瑞希達生徒会が一緒にいてくれるんだろ？",
          "mizuki:normal|うん。それは、もちろん。",
          "p|だったら、少しは安心できるんじゃないか。一人で待ってるより、ずっと。",
          "mizuki:normal|……そっか。",
          "n|瑞希はこちらを見て、ゆっくりとうなずいた。",
          "mizuki:smile|うん。そうだね。まずは、安心して待っててもらえるようにしよう。",
          "p|仕事ばっかりで、祭りが終わらないといいけどな。",
          "mizuki:smile|休憩もあるから、そのときに少し回れたらいいな。せっかくだもん。私も、屋台とか見たいし。",
          "p|食べたいものは、もう決まってるのか？",
          "mizuki:smile|かき氷は食べたいな～。美也子ちゃんが喫茶店の屋台を手伝うんだけど、大盛りのかき氷作ってくれるみたいなんだよね。",
          "p|おお、それは良いな。",
          "mizuki:shy|……楽しみもあったほうが、頑張れるでしょ？",
          "n|瑞希は少し照れくさそうに笑ったあと、ふと思いついたように俺を見た。",
          "mizuki:normal|{name}くんは、お祭り来る？",
          "p|行く予定だよ。瑞希が働いてるところも見ていくか。",
          "mizuki:smile|うん。見かけたら、声かけてね。",
          "p|忙しくても大丈夫か？",
          "mizuki:smile|お話しできるかは、そのとき次第だけど……。知ってる顔が見えたら、嬉しいと思うから。",
          "p|そっか。じゃあ、行ったときはな。",
          "mizuki:tease|迷子になったときも、遠慮なく来てね。ちゃんと保護してあげるから。",
          "p|お、サンキュ。",
          "p|……って、まてまて！俺まで保護するつもりかよ！",
          "mizuki:smile|ふふ。念のためです。",
          "n|そこから、夏祭りで食べたいものや、図書室で読んでいた本の話になった。",
          "n|話題が途切れても、雨の音を聞いているうちに、またどちらからともなく話し始めた。",
          "n|瑞希は鞄から手を離して、こちらに向き直った。",
          "mizuki:smile|今日はお話しできてよかった。一緒に待ってくれて、ありがとう。",
          "p|俺も、退屈しなくて助かったよ。",
          "n|瑞希は嬉しそうに笑って、また外へ目を向けた。",
          "n|いつの間にか、雨の向こうの校門が、さっきよりはっきりと見えるようになっていた。"
        ]}
      ]},
      after:["@cg off", "@hide mizuki", "n|家に着くころには、雨はすっかり上がっていた。", "n|雲の切れ間から差す夕日が、濡れた道を照らしている。"]},
    {id:'kuruma', title:'迎えの車が来ない', hero:'reika', when:{day:4, slot:'after2'},
      lines:[
        "@bg 駅前",
        "n|駅前のロータリーで、麗華が一人、腕時計を見ていた。",
        "n|いつも周りにいる取り巻きの姿はない。時計から顔を上げると、今度は車の列をにらむように見つめている。",
        "reika:troubled|……遅い。もう三十分も過ぎているのに。",
        "p|よう、麗華。迎えの車、まだ来ないのか。",
        "@cg ev_kuruma",
        "reika:proud|……見れば分かるでしょう。渋滞ですって。笑いに来たのなら、お帰りくださる？",
        "p|聞いただけで、ずいぶんな言い方だな。",
        "reika:cold|あなたのことですもの。わたくしが困っているのを、面白がっているのでしょう？",
        "p|……俺を何だと思ってるんだ？",
        "n|麗華はふん、と顔をそらし、また腕時計に目を落とした。",
        "reika:troubled|このままでは、お稽古に遅れてしまいます……。"
      ],
      choice:{prompt:"どうする？", options:[
        {text:"「歩いて行けばいいんじゃないか？」", delta:6, lines:[
          "reika:surprised|歩いて……？",
          "p|稽古の場所、ここから遠いのか？",
          "n|麗華が口にしたのは、駅の反対側にある建物の名前だった。",
          "p|そこなら、駅を抜けていけばすぐだぞ。車を待ってるより早いんじゃないか？",
          "reika:proud|……なぜわたくしが歩いていかなければいけませんの？",
          "p|道はつながってるんだから、行けるだろ。",
          "reika:pout|そういうことを言っているのではありません！",
          "n|言い返してから、麗華は車道と駅の入口を交互に見た。",
          "reika:normal|……本当に、すぐなんですの？",
          "p|ああ。俺もそっちに帰るから、道くらいは教えてやれるよ。",
          "reika:proud|……そこまでおっしゃるなら、案内してくださいな。",
          "p|……頼む側の態度かよ、それ。",
          "reika:pout|嫌なら結構。",
          "p|で、結局どうするんだ？",
          "reika:pout|……歩きますわよ。",
          "n|麗華は携帯を取り出すと、歩いて向かうことを迎えの人に伝えた。",
          "n|その連絡を待って、俺たちはロータリーを離れた。",
          "@cg off",
          "n|駅を抜け、通りに出る。",
          "n|しばらく歩いたところで、背後から少し不満そうな声がした。",
          "reika:pout|……ちょっと。歩くのが速いですわ。",
          "n|振り返ると、麗華は二、三歩後ろにいた。",
          "p|車に乗り過ぎで、足が鈍ってるんじゃないのか？",
          "n|歩幅を緩めると、麗華が隣まで追いついてきた。",
          "n|なぜか、そのまま俺の顔を見ている。",
          "p|なんだよ。",
          "reika:normal|……あなたも、一言多いのではなくて？",
          "p|当たり前のことを言っただけだが……",
          "reika:normal|……そう。",
          "n|麗華は前を向いた。",
          "n|さっきまでのように、せかせかと時計を見ることはなくなっていた。",
          "reika:normal|この辺りに、こんなお店があったのね。",
          "p|気になるのか？",
          "reika:proud|ただ、知らなかっただけですわ。車では、大通りを回りますから。",
          "n|そう言いつつも、麗華は通り沿いの店の看板や、店先に並んだ品物に目を向けていた。",
          "p|待ってるよりは、退屈しないだろ。",
          "reika:normal|……それは、まあ。認めて差し上げますわ。",
          "p|素直に認めることはできないのかよ。",
          "reika:proud|認めたでしょう、今。",
          "n|稽古場の建物が見えてきたところで、麗華の携帯が鳴った。",
          "n|迎えの人かららしい。麗華は足を止めて電話に出た。",
          "reika:normal|……ええ。もう着きますわ。帰りのお迎えだけ、お願いできます？",
          "n|電話の向こうで、何か言われたらしい。",
          "n|麗華は一度、俺のほうを見た。",
          "reika:normal|……慌てなくて結構ですわ。こちらは、間に合いそうですから。",
          "n|電話を切った麗華と、目が合った。",
          "reika:proud|……何ですの、その顔は。",
          "p|いや。別に。",
          "reika:shy|……道案内のことは、一応、お礼を申し上げておきますわ。",
          "p|ああ。じゃあな。",
          "n|そのまま歩き出すと、後ろから声が追いかけてきた。",
          "reika:normal|……あなたも、お気をつけて。",
          "n|振り返る前に、麗華は建物の入口へ向かっていた。"
        ]},
        {text:"「来るまで、一緒に待ってるよ」", delta:4, lines:[
          "reika:surprised|……あなたが？",
          "p|一人で待ってたら、暇だろ。",
          "reika:proud|……わたくしの機嫌を取ろうとする魂胆なら、やめてくださらない？",
          "p|誰が機嫌を取るって言ったんだよ。話し相手くらいにはなるだろ。",
          "reika:normal|……。",
          "n|麗華は俺の顔を見てから、車道へ目を戻した。",
          "reika:proud|……お好きになさい。",
          "n|ロータリーのベンチに腰を下ろすと、麗華も少し間を空けて隣に座った。",
          "n|膝の上に鞄を置き、背筋を伸ばす。こんなところで待っていても、座り方まできっちりしている。",
          "n|やがて、麗華の携帯が鳴った。",
          "reika:normal|……ええ。今、どちらですの？",
          "n|迎えの人かららしい。",
          "n|相手の話を聞くうちに、麗華の眉が寄っていく。",
          "reika:cold|まだ、そんなところに？　渋滞だというお話は、先ほども伺いましたわ。",
          "reika:cold|……言い訳は結構です。こちらにも予定があるのですから、早くいらして。",
          "n|麗華は電話を切り、小さく息を吐いた。",
          "reika:proud|まったく。迎えひとつに、いつまで――",
          "p|……今の、ちょっと言い方きつくないか？",
          "reika:surprised|……何ですって？",
          "p|渋滞なら、運転してる人だって困ってるだろ。言い訳って決めつけなくてもさ。",
          "reika:pout|……あなたに、そんなことを言われる筋合いはありませんわ。",
          "n|言い返す声は強かったが、麗華の指は携帯を握ったまま止まっていた。",
          "n|それから、膝の上の鞄を置き直し、背筋を伸ばす。",
          "reika:proud|……わたくしは、いつもどおりにしているだけです。",
          "p|いつもどおり？",
          "reika:normal|誰に見られても、きちんとしていなければなりませんの。曖昧な態度を取ったり、みっともなく取り乱したり……そんなことは出来ません。橘家の娘として。",
          "n|そこで言葉が止まった。",
          "n|麗華はスカートの膝のあたりを指でなぞった。しわなど、見当たらなかった。",
          "p|……ずっとそうやって気を張ってて、疲れないか？",
          "reika:proud|慣れておりますわ。",
          "n|すぐに返ってきた声は、妙にはっきりしていた。",
          "p|困ったって言うくらい、普通にしていいんじゃないか。……少なくとも、俺の前では。",
          "reika:normal|……簡単におっしゃいますのね。",
          "reika:normal|あなたは、わたくしが橘家の娘だと知っていて、そうおっしゃるのかしら？",
          "p|家柄は関係ない。俺は、麗華に言ってるんだ。",
          "reika:normal|……そうですの。",
          "n|それきり、麗華は何も言わなかった。",
          "n|駅から流れてくるアナウンスと、ロータリーを行き交う車の音が聞こえる。",
          "n|俺も返事を急かさず、隣で車を待った。",
          "@se 車が止まる",
          "n|やがて、迎えの車がロータリーに入ってきた。",
          "n|車を降りた運転手が、麗華に向かって深く頭を下げる。",
          "n|麗華は立ち上がり、遅れた事情を説明する相手を見た。",
          "n|今度は、途中で口を挟まなかった。",
          "reika:normal|……分かりましたわ。渋滞の中、ご苦労さまでした。",
          "n|運転手は少し驚いたように顔を上げてから、車のドアへ回った。",
          "n|麗華はその場に残って、俺のほうを向いた。",
          "reika:normal|……あなた。",
          "p|なんだ？",
          "reika:normal|……何でもありません。",
          "n|それで終わりかと思ったが、麗華はまだ動かなかった。",
          "n|鞄の持ち手を握り直し、一度だけ視線を落とす。",
          "reika:shy|……待っていてくださって、ありがとう。……ごきげんよう。",
          "n|背筋を伸ばしたまま、麗華はほんの少し頭を下げた。",
          "p|……おう。またな。",
          "@se 車のドア",
          "n|走り出した車を見送り、俺も帰り道に足を向けた。"
        ]},
        {text:"「タクシーを呼べばいいんじゃないか」", delta:1, lines:[
          "reika:normal|タクシー……。",
          "p|乗り場、すぐそこだぞ。待ってる車もあるし。",
          "n|麗華はタクシー乗り場を見てから、携帯の画面に目を落とした。",
          "reika:proud|……そうですわね。このまま待つよりは、よさそうですわ。",
          "p|迎えの人にも、連絡しとけよ。",
          "reika:pout|それくらい、承知しています。",
          "n|麗華は短く連絡を済ませると、鞄を持ち直した。",
          "reika:proud|……あなたにしては、まともな提案でしたわね。",
          "p|いちいち一言多いんだよ。",
          "reika:normal|では、ごきげんよう。",
          "n|麗華はタクシーに乗り込むと、そのまま走り去っていった。",
          "n|夕方の駅前に、電車の発車ベルが響いていた。"
        ]}
      ]},
      after:["@cg off"]},
    /* 美也子：金曜の放課後①、教室でうたた寝（答える前の場面をCGにする） */
    {id:'utatane', title:'放課後のうたた寝', hero:'miyako', when:{day:5, slot:'after1'},
      lines:[
        "@bg 教室",
        "n|放課後の教室。窓ぎわの席で、美也子が机に突っ伏していた。",
        "@cg ev_utatane",
        "n|……寝てる。",
        "n|窓から入る風で、カーテンがふわりと揺れた。その裾が腕に触れるたびに、美也子の指が小さく動く。",
        "n|机の上には、開いたままのノートと一本のペン。ページの上のほうに、『夏メニュー案』と書かれていた。",
        "p|（店のメニュー、学校でも考えてるのか）",
        "n|美也子は腕に顔を埋め直して、また動かなくなった。"
      ],
      choice:{prompt:"どうする？", options:[
        {text:"起こさないように、そっと窓を閉める", delta:6, lines:[
          "n|窓に手をかけ、音を立てないようにゆっくりと閉めた。",
          "n|カーテンの揺れが収まると、美也子の眉間に寄っていたしわが、少しずつほどけていく。",
          "p|（……もうちょっと、寝かせとくか）",
          "n|自分の席に戻り、鞄の中を整理する。",
          "n|ほどなくして、窓ぎわから椅子のきしむ音がした。",
          "miyako:normal|……ん……。",
          "@cg off",
          "miyako:surprised|……あれ。アンタ、いつからいたの？",
          "p|今来たとこだよ。",
          "n|美也子はまだ眠そうな目でこちらを見てから、急に顔を上げた。",
          "miyako:shy|……寝顔、見てないよね。",
          "p|誰が見るか。",
          "miyako:pout|……怪しいんだけど。",
          "n|美也子は髪を手ぐしで整えながら、窓のほうを見た。",
          "miyako:normal|……あれ。窓、閉まってる。",
          "p|風でカーテンが当たってたからな。気になったんで閉めた。",
          "miyako:shy|……そう。",
          "n|美也子は窓から俺へ視線を戻したあと、机の上のペンを拾った。",
          "miyako:normal|……別に、毎日こんなふうに寝てるわけじゃないからね。昨日、ちょっと寝るのが遅くなっただけ。",
          "p|バイトか？",
          "miyako:normal|それもあるけど。店で試してみたいやつがあってさ、帰ってからも考えてたら、つい。",
          "p|新しいメニューでも考えてるのか？",
          "miyako:normal|……うん。ここを変えたら、もうちょっとよくなるかもって思うと、気になるんだよね。",
          "n|美也子は開いたノートへ目を落とした。",
          "n|ペンを持つ手がページの上へ動きかけて、途中で止まる。",
          "miyako:shy|……って、何話してんだろ。まだ決まってもないのに。",
          "p|完成したら、食べに行っていいか？",
          "miyako:surprised|……え？",
          "p|店に出すんだろ。そのうち。",
          "miyako:shy|……店長が許可してくれたらね。出せるものになるか、まだ分かんないし。",
          "p|じゃあ、決まったら教えてくれ。",
          "miyako:shy|……う、うん。",
          "n|美也子はノートを閉じ、鞄へしまった。",
          "n|時計を確かめて立ち上がりかけたところで、もう一度こちらを見る。",
          "miyako:shy|ありがとね、気にかけてくれて。アンタのそういうトコ、悪くないよ。",
          "p|そういって、俺に惚れるなよ～",
          "miyako:pout|……！",
          "miyako:pout|うぬぼれるな！！",
          "p|痛った！",
          "n|美也子は肩にパンチをお見舞いし、ズカズカと帰って行った。",
          "@hide miyako",
          "p|と、教室では静かにな……"
        ]},
        {text:"「美也子、風邪ひくぞ」と声をかける", delta:3, lines:[
          "p|おーい、風邪ひくぞ。",
          "@cg off",
          "miyako:surprised|わっ……！　な、なに！？",
          "n|美也子が勢いよく顔を上げた。",
          "n|こちらを見て、窓を見て、それからようやく状況が分かったらしい。",
          "miyako:pout|……びっくりさせないでよ。",
          "p|悪い。そんなに驚くとは思わなかった。",
          "miyako:normal|……今、何時？",
          "n|壁の時計を見た美也子の顔から、眠気が引いていく。",
          "miyako:surprised|あ、やば。今日、早めに店に入るって言ってたんだった。",
          "p|間に合うか？",
          "miyako:normal|今なら。……ちょっと目を閉じるだけのつもりだったんだけど。",
          "n|美也子はノートを閉じ、ペンと一緒に鞄へしまい込んだ。",
          "p|店、忙しいのか？",
          "miyako:normal|忙しいのもあるけど……。今、試したいことも色々あってさ。",
          "p|それで、学校じゃ眠くなると。",
          "miyako:pout|……今日だけだってば。",
          "n|言い返しながらも、美也子は手早く帰り支度を進めていく。",
          "n|鞄を持つと、机の周りに忘れ物がないか確かめ、俺のほうを向いた。",
          "miyako:shy|……でも、起こしてくれて助かった。このままだったら、ほんとに遅れてたかも。",
          "p|おう。気をつけてな。",
          "miyako:pout|……次に起こすときは、もうちょっと静かに起こしてよね。",
          "n|そう言い残して、美也子は足早に教室を出ていった。"
        ]},
        {text:"メモをのぞいてみる", delta:1, lines:[
          "n|少し身をかがめ、開かれたページへ目を向けた。",
          "n|『はちみつレモンのパウンドケーキ』『ひまわりパフェ（夏祭り用？）』……。",
          "n|小さな絵の周りに、材料や分量らしい数字が書き込まれている。何度も消して、書き直した跡があった。",
          "p|（ずいぶん色々、考えてるんだな）",
          "miyako:cold|……ちょっと。",
          "@cg off",
          "n|顔を上げると、美也子と目が合った。",
          "miyako:cold|見世物じゃないんだけど？",
          "p|……おっと悪い。店のメニューかと思って、気になったんだ。",
          "miyako:pout|まぁ、そんな感じ。",
          "n|美也子はノートを引き寄せ、すぐに閉じた。",
          "n|表紙に手を置いたまま、少しだけ視線を落とす。",
          "miyako:shy|……まだ、全然まとまってないんだから。思いついたこと、書いてるだけだし。",
          "p|楽しそうだな。",
          "miyako:normal|……嫌いではないかな？",
          "n|美也子はノートを鞄の奥へしまい、その上に教科書を重ねた。",
          "miyako:normal|……ウチはもう行くから。",
          "p|おう。",
          "n|美也子は鞄を持つと、教室を出ていった。"
        ]}
      ]},
      after:["@cg off", "@hide miyako", "n|美也子がいなくなった教室は、また静かになった。", "n|窓の向こうから、運動部のかけ声が聞こえてくる。", "p|（……俺も、そろそろ行くか）"]},
    /* 瑞希と美也子：火曜の放課後①、中庭。主人公は話に入らず、二人の会話を見ているだけ（watch。選択肢なし。終わったら、ほかの場所を1回だけ選び直せる） */
    {id:'futari', title:'中庭の二人', hero:'mizuki', watch:true, when:{day:2, slot:'after1'},
      lines:[
        "@bg 中庭",
        "n|中庭に出ると、ベンチのほうから話し声が聞こえた。",
        "n|瑞希と美也子だ。……なんとなく声をかけそびれて、植えこみの陰で足が止まった。",
        "p|（あの二人、よく一緒にいるよな。普段はどんな話をしてるんだろう）",
        "@cg ev_futari",
        "mizuki:smile|美也子ちゃん、夏祭りの日って、喫茶店も屋台を出すんだよね？",
        "miyako:normal|……出すけど。どうして？",
        "mizuki:smile|商店街の出店の一覧、生徒会にも回ってくるんだ。『喫茶ひだまり　アイスコーヒーとかき氷』って。",
        "miyako:pout|……いちいち覚えてなくてもいいのに。",
        "mizuki:happy|えー、覚えちゃうよ。私、かき氷好きだもん。見回りのとき、寄ってもいい？",
        "miyako:pout|……勝手にすれば。……瑞希は、祭りの日も仕事なわけ？",
        "mizuki:troubled|うん。生徒会のテントで、迷子の案内と落とし物の係なんだ。……ほんとは、屋台も色々回ってみたいんだけどね。",
        "miyako:normal|休憩はあるんでしょ？",
        "mizuki:troubled|あるよ。ただ、忙しそうだと、抜けないほうがいいかなって思っちゃって。",
        "miyako:normal|アンタ、ほんとまじめだよね。",
        "mizuki:smile|美也子ちゃんだって、お祭りの日もお店でしょ？　おんなじだよ。",
        "miyako:shy|……ウチは、好きでやってるだけだし。",
        "n|美也子は少し考えるように、視線を上げた。",
        "miyako:normal|ウチの作ったものをその場で食べて、おいしいって言ってくれる人がいるじゃん。",
        "miyako:shy|そういうの見ると……嬉しい、かも。",
        "n|話しているうちに、美也子の口元が少し緩んだ。瑞希は、その顔をにこにこと見ていた。",
        "mizuki:smile|ふふ。じゃあ私も、生徒会のことは好きでやってるってことにしとこうかな。",
        "mizuki:smile|困ってた人がほっとした顔になると、私も嬉しいから。……ちょっと似てるかもって。",
        "miyako:normal|……そっか。",
        "miyako:normal|……かき氷は、ちゃんと休憩のときに来てよね。大盛りにしとくから。",
        "mizuki:happy|ほんと？　ふふ、何味にしようかな。",
        "miyako:normal|いちごでしょ、アンタは。",
        "mizuki:surprised|あれ。覚えててくれたんだ？",
        "miyako:shy|……いつもそれ頼むじゃん。覚えるつもりなくても、覚えるって。",
        "n|瑞希が笑うと、美也子もつられたように、ふっと笑った。",
        "mizuki:smile|じゃあ、いちごのかき氷、食べに行くね。",
        "miyako:normal|……うん。待ってる。",
        "@hide *",
        "@cg off",
        "p|（……二人とも、夏祭りは忙しいんだな）",
        "n|俺はまだ、当日の予定も決めていない。",
        "n|けれど、二人の話を聞いていたら、かき氷が少し気になってきた。",
        "p|（美也子、店のことを話すときは、あんな顔するんだな）"
      ],
      after:["p|（……邪魔しちゃ悪いな。別のところに行ってみるか）", "n|二人の声を背に、俺はそっと中庭をあとにした。"]}
  ],

  /* ---------- デートに誘う：フリー会話の中で、自分の言葉で誘う（仕様書 07章）。2026-10-20 に変更：デートは平日の放課後②（夕方）。
     条件：仲良し度が友達以上・火〜木曜（2〜4日目）・まだ約束していない（約束は同時に1つまで。デートが終われば、また誘える）。
     いつ行くか：誘った次の日〜金曜から選ぶ（文に「明日」「水曜」などがあればその日）。その日の放課後②は、行き先を選ばずにおでかけになる ---------- */
  OUTING_PLACES: ['水族館', '映画館', '公園'],
  INVITE: {
    /* 誘いを受けたときの返事（{place}：行き先） */
    reply:{
      mizuki:["@show mizuki surprised", "mizuki:surprised|え、{when}の放課後に……{place}？", "mizuki:happy|うん、行きたい！生徒会の仕事、その日は早めに片づけちゃうね", "p|無理しなくていいからな", "mizuki:smile|ふふ、無理じゃないよ。楽しみにしてるね"],
      miyako:["@show miyako surprised", "miyako:surprised|は？……{place}？ウチと？", "miyako:pout|……{when}なら、店長に言ってシフト替えてもらうし。別にいいけど", "miyako:shy|……遅れたら許さないから"],
      reika:["@show reika surprised", "reika:surprised|{place}……ですって？あなたと？", "reika:proud|……仕方ありませんわね。あなたがどうしてもと言うなら、付き合ってさしあげてもよろしくてよ", "reika:shy|……{when}の放課後なら、稽古はお休みにいたしますわ。……遅れたら、帰りますわよ"]
    },
    /* 約束をしたときのお知らせ（{when}：明日・水曜日など） */
    notice:'{when}の放課後、{hero}と{place}へ行く約束をした',
    /* フリー会話での誘い：行き先を聞く（ask）・3つ以外の場所（other）・選ぶのをやめた（skipped）・断る（no：仲良し度が足りない lv、
       もうほかの子と約束している promised、このヒロインともう約束している promisedSelf、今日が土曜 sat、まだ週の始め early） */
    free:{
      prompt:'どこに誘う？',
      /* いつ行くか（誘った次の日〜金曜。1日しかないときは聞かない） */
      whenPrompt:'いつにする？',
      whenOption:'「{when}の放課後はどう？」',
      when:{
        mizuki:["mizuki:smile|{place}かあ、いいね！……いつにする？"],
        miyako:["miyako:pout|……{place}ね。……で、いつ？"],
        reika:["reika:proud|{place}、ですのね。……それで、いつになさるの？"]
      },
      option:'「{place}はどう？」',
      skip:'やっぱり、また今度にする',
      otherPlaces:['遊園地', '動物園', 'カラオケ', 'ゲーセン', 'カフェ', 'プール', '海', '買い物', 'ショッピング', '祭り', '花火'],
      ask:{
        mizuki:["mizuki:surprised|え、デート…？……え、えっと、どこに行くの？"],
        miyako:["miyako:surprised|は？デ、デート？……ど、どこによ"],
        reika:["reika:surprised|……わたくしを、誘っていますの？……それで、どちらへ？"]
      },
      other:{
        mizuki:["mizuki:troubled|{place}かあ…。放課後だけだと、ちょっと難しいかも。…ほかのところならどう？"],
        miyako:["miyako:pout|{place}？…放課後しか空いてないんだけど。…もうちょっと近場にしなさいよ"],
        reika:["reika:proud|{place}、ですの？…放課後だけですもの、もう少し近いところになさって"]
      },
      skipped:{
        mizuki:["mizuki:smile|そっか。…じゃあ、また今度ね"],
        miyako:["miyako:pout|…なにそれ。…別に、いいけど"],
        reika:["reika:cold|……そう。少し、期待してしまいましたわ"]
      },
      no:{
        lv:{
          mizuki:["mizuki:surprised|え、デート？…ふふ、それはもうちょっと仲良くなってからね"],
          miyako:["miyako:pout|は？…なに言ってんの。もうちょっと、ちゃんと話してからにしなさいよ"],
          reika:["reika:proud|わたくしを誘うには、まだ早いですわ。…出直していらっしゃい"]
        },
        promised:{
          mizuki:["mizuki:troubled|あれ、もう誰かと出かける約束してるんじゃなかった？…約束は大事にしなきゃだよ"],
          miyako:["miyako:pout|…もう誰かと約束してんでしょ。…知ってるし"],
          reika:["reika:cold|もうどなたかと、お出かけのお約束があるのではなくて？…感心しませんわね"]
        },
        promisedSelf:{
          mizuki:["mizuki:smile|ふふ、{when}の放課後は{place}に行く約束でしょ？…楽しみにしてるね"],
          miyako:["miyako:shy|…もう約束したじゃん。{when}、{place}。…忘れてないよね？"],
          reika:["reika:proud|もうお約束しましたでしょう？{when}の放課後、{place}。…お忘れにならないで"]
        },
        sat:{
          mizuki:["mizuki:smile|ふふ、うれしいけど、今日はもうあんまり時間がないんだ。…また今度ね"],
          miyako:["miyako:pout|…今日？無理。このあとバイトだし"],
          reika:["reika:proud|今日はもう予定が詰まっておりますの。…また次の機会に"]
        },
        /* 金曜：次の日（土曜）は夏祭りなので、平日の放課後が残っていない */
        fri:{
          mizuki:["mizuki:smile|ふふ、うれしいけど…放課後に出かけられるのは、もう今日でおしまいだよ？明日は夏祭りだし。…また今度ね"],
          miyako:["miyako:pout|…今日、金曜なんだけど。明日は祭りだし。…誘うの、遅すぎ"],
          reika:["reika:proud|平日の放課後は、もう今日で終わりですわよ。明日は夏祭りですもの。…誘うのが遅すぎますわ"]
        },
        early:{
          mizuki:["mizuki:smile|まだ週の始めだよ？…ふふ、また誘ってくれたら考えるね"],
          miyako:["miyako:pout|…気が早すぎ。…まだ月曜なんだけど"],
          reika:["reika:proud|まだ週の始めですわよ。…気の早い方"]
        }
      }
    }
  },

  /* ---------- おでかけ（約束した日の放課後②。2026-10-20 に土曜の午前から変更）。「@cg id」の行でCGを出す（どの答えでも見られる場面）。
     「@bg」の行は使わない（game.js の dateOuting が場所の背景を出す） ---------- */
  OUTINGS: {
    mizuki:{
      '水族館':{
        lines:[
          "n|夕方の水族館は、思っていたより人が少なかった。学校帰りの制服姿が、ちらほら見えるくらいだ。",
          "mizuki:smile|わあ……！　入った瞬間から、ちょっと涼しいね。",
          "p|外、まだ暑いもんな。",
          "mizuki:smile|ねえねえ、順番に回ろう？　パンフレットに、おすすめのコースが書いてあるんだよ。",
          "n|瑞希はパンフレットを広げて、館内図を指でなぞった。いつの間にか、赤ペンで丸までつけてある。",
          "p|……下調べしてきたのか？",
          "mizuki:shy|だ、だって、せっかく誘ってもらったから。時間もあんまりないし、効率よく回らないと。",
          "p|生徒会の仕事みたいだな。",
          "mizuki:troubled|うっ……。言われてみれば、そうかも。",
          "n|大きな水槽の前を抜けて、順路の先へ進む。小さな魚の群れが、光を受けてきらきらと向きを変えた。",
          "n|次の角を曲がったところで、瑞希の足が止まった。",
          "mizuki:surprised|……あ。",
          "@cg out_mizuki_aquarium",
          "mizuki:happy|見て見て、{name}くん！　ペンギン！　歩き方、かわいい……！",
          "n|岩場の上を、ペンギンがよちよちと歩いている。瑞希はガラスに手をつきそうなくらい近づいて、一羽ずつ目で追いかけていた。",
          "mizuki:happy|あの子、さっきからずっと転びそうになってる。……がんばれ、がんばれ。",
          "p|瑞希、さっきからずっとペンギンの前だな。",
          "mizuki:shy|……あ。",
          "n|瑞希はようやく我に返ったように、ガラスから少し離れた。パンフレットの丸は、もう三つも飛ばしている。",
          "mizuki:shy|……学校じゃ、こんなにはしゃげないもん。",
          "p|そうなのか？",
          "mizuki:troubled|うん。副会長だし、みんなの前ではちゃんとしてなきゃって。……先生にも、後輩にも、頼られてるから。",
          "mizuki:smile|でも、今日はいいよね？　ここには、生徒会の人いないし。"
        ],
        choice:{prompt:"どう答える？", options:[
          {text:"「今日は副会長じゃなくて、ただの瑞希でいいんじゃないか？」", delta:10, lines:[
            "mizuki:surprised|……ただの、私？",
            "p|ああ。ペンギンの前ではしゃいでる瑞希も、別に悪くないと思うぞ。",
            "mizuki:shy|……そっか。",
            "n|瑞希はパンフレットを閉じて、鞄にしまった。",
            "mizuki:smile|じゃあ、コースはもういいや。見たいところを、見たいだけ見る。",
            "p|急に大胆になったな。",
            "mizuki:tease|ふふ。ただの私は、けっこうわがままなんだよ？　次はクラゲ！　その次は、もう一回ペンギン！",
            "p|またペンギンかよ。",
            "mizuki:happy|だって、あの子が転ばずに歩けるか、まだ見てないもん。",
            "@cg off",
            "n|それから、瑞希は館内を行ったり来たりした。クラゲの水槽の前では黙ってじっと見入って、タッチプールでは小さなヒトデに指先でそっと触れた。",
            "n|どの水槽の前でも、瑞希は楽しそうだった。学校で見る、きちんとした笑い方とは少し違う顔だった。"
          ]},
          {text:"「副会長でも、はしゃいでいいと思うぞ」", delta:7, lines:[
            "mizuki:surprised|副会長でも？",
            "p|はしゃいだからって、仕事ができなくなるわけじゃないだろ。",
            "mizuki:smile|……そうかな。ふふ、{name}くんがそう言うなら、そういうことにしとこうかな。",
            "n|瑞希はパンフレットを見直して、飛ばした丸を指で数えた。",
            "mizuki:normal|でも、コースはちゃんと回りたいかも。せっかく調べたし。",
            "p|真面目だな。",
            "mizuki:shy|……これは、もう性格だから。",
            "@cg off",
            "n|順番どおりに水槽を回りながら、瑞希はひとつずつ説明板を読み上げた。ときどき「へえ」と、自分で感心している。",
            "n|最後にもう一度ペンギンの前を通ったとき、瑞希はまた少しだけ足を止めた。",
            "mizuki:smile|……やっぱり、ここがいちばん好きかも。"
          ]},
          {text:"「生徒会の誰かに見られたら、どうするんだ？」", delta:4, lines:[
            "mizuki:surprised|えっ。",
            "n|瑞希は慌てて周りを見回した。近くにいるのは、知らない家族連れだけだ。",
            "mizuki:troubled|……い、いないよね？　もう、びっくりさせないでよ。",
            "p|冗談だって。",
            "mizuki:pout|……冗談でも、ちょっとどきっとしたんだから。",
            "@cg off",
            "n|それからの瑞希は、少しだけおとなしくなった。説明板を読みながら、ときどき周りを気にしている。",
            "n|けれど、最後にもう一度ペンギンの前を通ったとき、瑞希はガラスの向こうに小さく手を振っていた。",
            "mizuki:shy|……今のは、見なかったことにして。"
          ]}
        ]},
        after:["n|閉館のアナウンスが流れ始めたころ、二人で出口に向かった。", "n|外に出ると、空はもう夕焼けの色になっていた。", "mizuki:smile|……あっという間だったね。", "mizuki:shy|今日は誘ってくれてありがとう、{name}くん。……すごく、楽しかった。", "p|俺も。ペンギン、気に入ったみたいでよかったよ。", "mizuki:tease|ふふ。次に来るときまでに、あの子の名前、調べておくね。"],
        messages:[["今日はありがとう！　あんなにはしゃいだの、久しぶりかも。\n……ただの私も、悪くなかったかな？\n次はクラゲの前で、もっとゆっくりしたいな。"], ["今日はありがとう。おすすめのコース、全部回れたね！\n説明板、読みすぎてたらごめんね。……でも、すごく楽しかったよ。"], ["今日はありがとう。……生徒会の人、いなかったよね？\n思い出したら、まだちょっとどきどきする。でも、楽しかったよ。"]]},
      '映画館':{
        lines:[
          "n|駅前の映画館は、学校帰りの学生でそこそこにぎわっていた。",
          "mizuki:smile|映画館、久しぶりかも。いつもは家で、配信のを観ちゃうから。",
          "p|何観るか、決めてきたのか？",
          "mizuki:troubled|それが……決めきれなくて。",
          "@cg out_mizuki_cinema",
          "n|瑞希は上映中のポスターの前で、二枚を交互に見比べた。片方は、海辺の町が舞台の恋愛もの。もう片方は、爆発と炎が目立つアクションだ。",
          "mizuki:smile|恋愛ものとアクション、どっちにする？　私、どっちも好きなんだ。",
          "p|瑞希がアクションも観るの、ちょっと意外だな。",
          "mizuki:tease|ふふ、よく言われる。でも、すっきりするんだよ。悪い人が最後にちゃんとやっつけられるところとか。",
          "p|瑞希は、どっちが観たいんだ？",
          "mizuki:troubled|うーん……。どっちも気になるから、{name}くんが決めて？",
          "n|上映開始まで、あと十分。瑞希は、二枚のポスターの前から動かない。"
        ],
        choice:{prompt:"どっちにする？", options:[
          {text:"「じゃあアクションで。終わったら、感想を言い合おうぜ」", delta:10, lines:[
            "mizuki:happy|うん！　感想会、やろうやろう！",
            "@cg off",
            "n|スクリーンの中では、二時間ずっと何かが爆発していた。映画の主人公が危なくなるたびに、瑞希はひじかけをぎゅっと握っていた。",
            "n|映画のあとは、近くのファストフード店に入った。",
            "mizuki:happy|最後の、橋の上のところ！　あそこ、絶対落ちると思ったよね！？",
            "p|思った思った。瑞希、あのとき息止めてただろ。",
            "mizuki:shy|……見てたの？　スクリーン見ててよ、もう。",
            "n|ポテトをつまみながら、気がつけば一時間も話しこんでいた。",
            "mizuki:smile|こういうの、やってみたかったんだ。観たあとに、すぐ誰かと話すの。"
          ]},
          {text:"「どっちでもいいよ」", delta:7, lines:[
            "mizuki:pout|もう、それ一番困るやつ。……じゃあ、恋愛もの！",
            "@cg off",
            "n|恋愛ものは、思っていたよりずっと泣ける話だった。",
            "n|エンドロールが流れ終わって明るくなると、瑞希はハンカチで目元を押さえていた。",
            "mizuki:shy|……見ないで。今、絶対ひどい顔してるから。",
            "p|そんなに泣くとは思わなかった。",
            "mizuki:troubled|だって、最後の手紙のところ、ずるいよ……。",
            "n|映画館を出てからも、瑞希はしばらく鼻をすすっていた。",
            "mizuki:smile|……でも、観てよかった。{name}くんが決めてくれなかったから、こっちになったんだよ？　ちゃんと感謝してね。"
          ]},
          {text:"「両方観ればいいだろ」", delta:4, lines:[
            "mizuki:surprised|えっ、両方？　……今からだと、帰るのすごく遅くなっちゃうよ。",
            "p|冗談だって。",
            "mizuki:troubled|もう。……でも、ちょっと本気で迷っちゃった。",
            "n|結局、瑞希はポスターの前でたっぷり五分迷ってから、恋愛ものを選んだ。予告編はもう始まっていて、暗い客席を二人で身をかがめて進んだ。",
            "@cg off",
            "n|映画は、思っていたより泣ける話だった。隣で瑞希が、何度かそっと目元をぬぐっていた。",
            "mizuki:shy|……最初の五分、見逃しちゃったね。……今度は、ちゃんと最初から観よう？"
          ]}
        ]},
        after:["n|外に出ると、駅前の空はもう暗くなりかけていた。", "mizuki:smile|今日、誘ってくれてありがとう。すごく楽しかった。", "p|また何か観たいのがあったら、言えよ。", "mizuki:shy|……うん。次は、私が決めるね。……ちゃんと、迷わずに。"],
        messages:[["今日はありがとう！\n感想会、楽しかったね。橋の上のところ、まだドキドキしてる。\n次の映画も、観たらすぐ話そうね。"], ["今日はありがとう。……泣き顔のことは、忘れてね？\nでも、あの映画を一緒に観られてよかった。"], ["今日はありがとう。最初の五分、気になって調べちゃった。\n次は、ちゃんと最初から観ようね。"]]},
      '公園':{
        lines:[
          "n|待ち合わせの公園には、大きな芝生の広場があった。夕方の風が、木の葉を揺らしている。",
          "mizuki:smile|お待たせ、{name}くん！",
          "n|瑞希は、肩から細長いケースを下げていた。",
          "p|何だそれ。テニスのラケット……じゃないよな。",
          "@cg out_mizuki_park",
          "mizuki:happy|じゃーん！　バドミントン、持ってきちゃった。",
          "p|テニス部のエースが相手か……。手加減してくれよ。",
          "mizuki:tease|ふふ、どうしよっかな。……あ、でも私、テニス以外はけっこう下手なんだよ？",
          "p|本当か？",
          "mizuki:troubled|本当だよ。ラケットが軽すぎて、つい振りすぎちゃうの。体育のとき、シャトルを木に引っかけたこともあるし。",
          "n|瑞希はケースからラケットを二本取り出して、一本をこちらに差し出した。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「本気で来いよ。俺も本気でいくから」", delta:10, lines:[
            "mizuki:happy|言ったね？　……よーし、負けないよ！",
            "@cg off",
            "n|最初の何球かこそ大きく空振りしていたが、瑞希はすぐにコツをつかんだらしい。気がつけば、瑞希のスマッシュが芝生に突き刺さっていた。",
            "p|おい、全然下手じゃないだろ！",
            "mizuki:tease|あれ？　おかしいなあ。今日は調子いいのかも。",
            "n|負けじと打ち返すうちに、二人とも汗だくになっていた。日が沈むまで、何十回もシャトルを打ち合った。",
            "mizuki:smile|あー、楽しかった！　……部活以外で、こんなに思いっきり動いたの、久しぶりかも。",
            "p|部活でも動いてるだろ。",
            "mizuki:shy|部活は、勝たなきゃって思っちゃうから。……今日は、勝っても負けても楽しかった。"
          ]},
          {text:"「じゃあ、軽く打ち合うくらいにしようぜ」", delta:7, lines:[
            "mizuki:smile|うん、そうだね。……ふふ、のんびりもいいね。",
            "@cg off",
            "n|夕焼けの中、ゆっくりとシャトルを打ち合った。ラリーが続くたびに、瑞希は声に出して数を数えている。",
            "mizuki:happy|二十八、二十九……さんじゅう！　すごい、三十回続いた！",
            "p|数えるの、好きだな。",
            "mizuki:shy|……つい。目標があると、がんばれるから。",
            "n|次は五十回、と言い出した瑞希に付き合って、結局、日が沈むまで打ち合った。"
          ]},
          {text:"「どうせ下手って言いながら、上手いんだろ？」", delta:4, lines:[
            "mizuki:pout|もう、疑ってるの？　ほんとに下手なんだってば。",
            "@cg off",
            "n|最初の一球は、瑞希の言ったとおり、大きく空振りだった。二球目は、シャトルが真上に上がって、瑞希の頭に落ちてきた。",
            "mizuki:troubled|……ね？　言ったでしょ。",
            "p|……ほんとに下手だったんだな。",
            "mizuki:pout|……笑わないでよ。",
            "n|笑いをこらえながらコツを教えると、瑞希は少しずつ打ち返せるようになった。日が沈むころには、ラリーが十回続くようになっていた。",
            "mizuki:smile|……ちょっとだけ、上手くなったかも。"
          ]}
        ]},
        after:["n|ベンチで水を飲みながら、二人で一息ついた。空は、もう茜色から藍色に変わり始めている。", "mizuki:smile|今日はありがとう。……暗くなってきたし、そろそろ帰ろっか。", "p|ああ。ラケット、持とうか？", "mizuki:shy|ううん、大丈夫。……また、こうやって遊ぼうね。"],
        messages:[["今日はありがとう！\n久しぶりに、思いっきり動いた気がする。\n……次も、本気で来てね？"], ["今日はありがとう。三十回、続いたね！\n次は五十回、目指そうね。"], ["今日はありがとう。……下手なところ、見られちゃった。\nでも、教えてくれてうれしかった。次はもっと続けるからね。"]]}
    },
    miyako:{
      '水族館':{
        lines:[
          "n|平日の夕方の水族館は、人もまばらで静かだった。",
          "miyako:pout|……言っとくけど、水族館とか子どもっぽいって思ってないから。",
          "p|誰もそんなこと言ってないだろ。",
          "miyako:pout|アンタが言いそうな顔してた。",
          "n|美也子はそう言うと、さっさと順路を歩き出した。……かと思えば、入り口のすぐ先の水槽で、もう足が止まっている。",
          "miyako:normal|……チンアナゴ。",
          "p|好きなのか？",
          "miyako:pout|別に。……引っ込むの、見てただけ。",
          "n|砂から顔を出した細長い魚が、人の影に驚いて、するすると砂の中へ戻っていく。美也子は、それがもう一度出てくるまで待っていた。",
          "n|順路を進むと、館内がふっと暗くなった。天井まで届く大きな水槽の中を、大きな影がゆっくりと横切っていく。",
          "miyako:surprised|……！",
          "@cg out_miyako_aquarium",
          "n|サメだった。美也子は水槽の前で立ち止まったまま、動かなくなった。",
          "miyako:surprised|……ねえ、今の見た？　めっちゃ近く来た！",
          "p|見た見た。でかいな。",
          "miyako:normal|泳ぐとき、ほとんど体を動かしてないんだよ。尾びれだけで、すーって。……ずっと見てられる。",
          "n|美也子はガラスの前の手すりに両手を置いて、サメが水槽をひと回りしてくるのを待っている。三周目に入っても、離れる気配はなかった。",
          "p|……美也子、もしかしてサメ好き？",
          "miyako:shy|……。",
          "miyako:pout|……ちょっとだけ。ちょっとだけだからね。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「気が済むまで見てていいぞ。俺も見てるから」", delta:10, lines:[
            "miyako:surprised|……いいの？　アンタ、退屈じゃない？",
            "p|退屈だったら言うよ。それに、こんなに近くでサメ見るの、俺も初めてだしな。",
            "miyako:shy|……そっか。",
            "n|二人で手すりの前に並んで、しばらく黙って水槽を見ていた。",
            "miyako:normal|……あの子、さっきから同じところで曲がるんだよ。たぶん、お気に入りの道なんだと思う。",
            "p|よく見てるな。",
            "miyako:shy|……店でも、常連さんのいつもの席とか、すぐ覚えちゃうんだよね。",
            "miyako:shy|……って、何の話してんだろ。",
            "p|いいだろ。そういうの、美也子らしいよ。",
            "miyako:pout|……らしいって何。",
            "n|言い返しながらも、美也子の口元はゆるんでいた。",
            "@cg off",
            "n|結局、サメの水槽の前に二十分はいた。そのあとのイルカの水槽でも、美也子は小さく「おお」と声をあげていた。"
          ]},
          {text:"「イルカのショー、そろそろ始まるらしいぞ」", delta:7, lines:[
            "miyako:surprised|え、ほんと？",
            "miyako:pout|……べ、別に楽しみとかじゃないし。せっかく来たから、見とくだけだし。",
            "@cg off",
            "n|屋外のプールに出ると、夕方の風が涼しかった。今日の最後の回らしい。",
            "n|イルカが高く跳ねるたびに、美也子は小さく歓声をあげた。水しぶきが前の席まで飛んできて、慌てて身をかがめている。",
            "miyako:surprised|わっ……！　今、ちょっとかかった！",
            "p|前の席に座るからだろ。",
            "miyako:pout|……だって、近くで見たかったんだもん。",
            "n|美也子はハンカチで制服の袖を拭きながら、まだプールのほうを見ていた。",
            "miyako:normal|……来てよかったかも。サメも、イルカも。"
          ]},
          {text:"「サメって、なんか怖くないか？」", delta:4, lines:[
            "miyako:cold|……は？　怖くないし。",
            "p|いや、歯とか、すごいだろ。",
            "miyako:pout|見た目だけで決めつけないでよ。このサメ、おとなしい種類なんだから。説明に書いてあるじゃん。",
            "n|美也子が指さした説明板には、確かに「性格はおとなしい」と書いてあった。",
            "p|……ほんとだ。悪かった。",
            "miyako:pout|……分かればいいけど。",
            "@cg off",
            "n|それからしばらく、美也子はほかの水槽の前でも説明板を読み上げてくれた。……サメの説明だけ、やけにくわしかった。"
          ]}
        ]},
        after:["n|出口の手前に、小さなカフェがあった。美也子はメニューの看板の前で、また足を止める。", "miyako:normal|……『海のゼリーソーダ』。青いゼリーに、ソーダか。", "p|飲んでいくか？", "miyako:shy|……見てただけ。見た目、きれいだなって。店でもこういうの、できたらいいなって思って。", "n|美也子は看板を、スマホでこっそり一枚撮った。", "miyako:pout|……今日のこと、クラスのやつに言ったら怒るからね。", "miyako:shy|……でも、楽しかった。"],
        messages:[["……今日のサメ、まだ思い出してる。\nアンタ、ずっと付き合ってくれたよね。……ありがと。\n次は、ほかの水槽もちゃんと見るから。"], ["……袖、まだちょっと湿ってる。\nイルカ、思ったより迫力あった。……別に、また行きたいとか言ってないけど。"], ["……サメはおとなしいって、覚えた？\n今度、見た目だけで決めつけたら怒るから。……でも、今日は楽しかった。"]]},
      '映画館':{
        lines:[
          "n|映画館のロビーで、美也子は上映スケジュールの画面を見上げていた。",
          "miyako:pout|ホラーにしよ。ウチ、こういうの全然平気だから。",
          "p|へえ。じゃあ、これにするか。",
          "n|美也子が指さしたのは、ポスターからしていちばん怖そうな一本だった。",
          "p|……本当に平気なのか？",
          "miyako:pout|平気だってば。アンタこそ、途中で叫んだりしないでよね。",
          "n|売店でジュースを買って、暗い客席に座った。予告編が終わり、本編が始まる。",
          "n|古い洋館に、雨の音。……始まって五分で、美也子の肩がびくっと跳ねた。",
          "p|……平気なんじゃなかったか。",
          "miyako:pout|……い、今のは音が大きかっただけ。",
          "n|物語が進むにつれて、驚かせる場面が増えていった。そのたびに、隣の座席がかすかに揺れる。",
          "@cg out_miyako_cinema",
          "n|気づけば、自分の袖を、美也子の指がぎゅっとつまんでいた。",
          "n|美也子は画面をにらんだまま、こちらを見ようとしない。指先だけが、小さく震えていた。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"何も言わずに、そのままにしておく", delta:10, lines:[
            "n|気づかないふりをして、スクリーンに目を戻した。",
            "n|袖をつまむ指は、映画が終わるまで離れなかった。怖い場面が来るたびに、少しだけ力がこもる。",
            "@cg off",
            "n|エンドロールが終わって、客席が明るくなった。美也子は、ぱっと手を離した。",
            "miyako:shy|……さっきのは、その……寒かっただけだから。",
            "p|ああ。冷房、効いてたもんな。",
            "miyako:shy|……そう。冷房。",
            "n|美也子はそれ以上何も言わず、ジュースのストローをくわえた。耳が、少し赤かった。"
          ]},
          {text:"「怖いなら、出ようか？」", delta:7, lines:[
            "miyako:pout|は！？　怖くないし！　最後まで観るし！",
            "n|小声で言い返すと、美也子は袖から手を離して、腕を組んだ。",
            "@cg off",
            "n|それからの美也子は、意地でも画面から目をそらさなかった。……ときどき、目をつぶっていた気もするが。",
            "n|映画が終わって明るくなると、美也子は大きく息を吐いた。",
            "miyako:pout|……ほら。最後まで観たでしょ。",
            "p|ああ。えらいえらい。",
            "miyako:pout|子ども扱いすんな。"
          ]},
          {text:"「やっぱり怖いんじゃないか」と小声でからかう", delta:4, lines:[
            "miyako:cold|……うるさい。",
            "n|袖をつまんでいた指が、ぎゅっとつねる形に変わった。",
            "p|いてっ……！",
            "miyako:pout|……静かにしなよ。映画館なんだから。",
            "@cg off",
            "n|それきり、美也子は袖から手を離して、腕を組んでしまった。驚く場面のたびに、肩だけが小さく跳ねていた。",
            "n|映画が終わっても、美也子はしばらく口をきいてくれなかった。"
          ]}
        ]},
        after:["n|映画館を出ると、外はもう夕暮れだった。駅前の人通りに、少しほっとする。", "miyako:normal|……次は、アンタが選んでいいよ。", "p|次？", "miyako:pout|……次があればね。……別に、ホラーじゃなくてもいいし。", "miyako:shy|……今日は、ありがと。"],
        messages:[["……今日の映画、夢に出そう。\nさっきのは、ほんとに寒かっただけだから。\n……でも、ありがと。"], ["……最後まで観たからね。ちゃんと見てたでしょ。\n次は、もうちょっと明るいやつでもいいけど。"], ["……袖つねったの、謝らないから。\nアンタが悪いんだからね。……でも、映画は面白かった。"]]},
      '公園':{
        lines:[
          "n|夕方の公園は、犬の散歩をする人と、ジョギングをする人がちらほらいるくらいだった。",
          "n|池のそばのベンチで、美也子は紙袋を膝にのせて待っていた。",
          "miyako:pout|……遅い。",
          "p|時間どおりだろ。",
          "miyako:pout|ウチが早く来ただけ。……別に、待ってたわけじゃないけど。",
          "n|隣に座ると、美也子は紙袋をがさがさといじり始めた。開けては閉じて、また開ける。",
          "p|それ、何だ？",
          "miyako:normal|……。",
          "@cg out_miyako_park",
          "miyako:pout|これ、店長が持ってけって。……余り物のクッキー。",
          "n|美也子はそっぽを向いたまま、紙袋をこちらに突き出した。",
          "n|中のクッキーは、形が少しずつ違っていて、どう見ても手作りだった。ひとつだけ、端が焦げているのもある。",
          "n|ひとつ食べてみると、さくっとした歯ざわりのあとに、バターの香りが広がった。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「うまいな。これ、美也子が焼いたのか？」", delta:10, lines:[
            "miyako:surprised|は！？　ち、違うし！　店長が……",
            "p|形、ばらばらだぞ。店のなら、もっとそろってるだろ。",
            "miyako:troubled|……。",
            "n|美也子はしばらく黙っていたが、やがて観念したように、小さくうなずいた。",
            "miyako:shy|……昨日、店が終わってから、厨房借りて焼いた。……試作。",
            "p|試作？",
            "miyako:shy|……ウチ、いつか自分の店、持ちたいんだ。小さくていいから、常連さんがいるような。",
            "miyako:pout|……笑わないでよ。",
            "p|笑わないよ。うまかったし。",
            "miyako:shy|……ありがと。",
            "n|美也子はクッキーをひとつつまんで、自分でもかじった。……焦げたやつだった。",
            "miyako:troubled|……にが。"
          ]},
          {text:"「店長さんに、お礼言っといて」", delta:7, lines:[
            "miyako:normal|……うん。言っとく。",
            "n|美也子は少しだけ間を置いてから、ぼそっとつぶやいた。",
            "miyako:pout|……（……ウチが焼いたんだけど）",
            "p|ん？　何か言ったか？",
            "miyako:pout|なんでもない！　……全部食べていいから。",
            "n|結局、袋の中のクッキーは二人で全部食べた。美也子は、こちらが一枚食べるたびに、ちらっと横目で見ていた。"
          ]},
          {text:"「焦げてるのがあるぞ」", delta:4, lines:[
            "miyako:surprised|……っ！",
            "miyako:pout|……それは、たまたま。ほかのはちゃんとしてるでしょ。",
            "p|店長さんでも、焦がすことあるんだな。",
            "miyako:cold|……うるさい。嫌なら食べなくていいし。",
            "n|美也子は紙袋を取り返そうとしたが、こちらがもう一枚取って食べると、手を止めた。",
            "p|いや、うまいよ。焦げてないのは。",
            "miyako:pout|……一言多い。"
          ]}
        ]},
        after:["@cg off", "n|ベンチでクッキーを食べ終わるころには、空はすっかり夕焼けの色になっていた。", "n|美也子は空になった紙袋を、きれいにたたんで鞄にしまった。", "miyako:normal|……次は、もうちょっとうまく焼くから。", "p|次？", "miyako:shy|……なんでもない。……じゃ、ウチ、帰るから。今日は、ありがと。"],
        messages:[["……クッキー、全部食べてくれてありがと。\nお店のこと、笑わないでくれて、ちょっとうれしかった。\n……次は、焦がさないから。"], ["……今日はありがと。\nクッキー、おいしかったなら、それでいいし。\n……店長には、ちゃんと言っとく。"], ["……焦げてたのは、一枚だけだから。\n次はちゃんと焼くし。……べ、別にアンタのためじゃないけど。"]]}
    },
    reika:{
      '水族館':{
        lines:[
          "n|水族館の入り口で、麗華は腕を組んで待っていた。",
          "reika:proud|……遅いですわ。わたくしを待たせるなんて、いい度胸ですこと。",
          "p|五分前に着いてるだろ。麗華が早すぎるんだよ。",
          "reika:pout|待ち合わせの十五分前に着くのは、当然の礼儀ですわ。",
          "p|誰に教わったんだ、それ。",
          "reika:proud|……家庭教師に。",
          "n|冗談かと思ったが、麗華の顔は真剣だった。",
          "n|館内に入ると、夕方の水族館は、学校帰りの学生や家族連れでにぎわっていた。",
          "reika:surprised|……人が、こんなに。",
          "p|平日の夕方だし、これでも少ないほうだと思うぞ。",
          "reika:proud|……水族館なら、何度も来たことがありますわ。……貸し切りで。",
          "p|貸し切り？",
          "reika:normal|父の会社の催しで。……ほかのお客様がいない水族館しか、知りませんの。",
          "n|麗華は人の流れに押されるように、順路を進んだ。いつもの背筋は伸びたままだが、足取りは少しぎこちない。",
          "n|大水槽のある広間に出ると、ガラスの前には人だかりができていた。",
          "reika:troubled|……前が、見えませんわ。",
          "@cg out_reika_aquarium",
          "n|麗華は人ごみの後ろで背伸びをして、大きな水槽を見上げていた。エイがゆっくりと、頭の上を横切っていく。",
          "reika:troubled|……少し、お待ちになって。……もう少しで、見えそうですのに。",
          "n|前にいた子どもが、父親に肩車をしてもらって歓声をあげた。麗華は、さらに背伸びをする。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「こっち、空いてる。混んでる水族館も悪くないだろ」", delta:10, lines:[
            "n|人だかりの端に、ちょうど二人分ほどの隙間があった。手招きすると、麗華は少しためらってから、人の間をすり抜けてきた。",
            "reika:surprised|……！",
            "n|ガラスの目の前を、魚の群れが渦を巻くように泳いでいく。麗華は声を出しかけて、口元を手で押さえた。",
            "reika:happy|……すごい。……近いですわ。",
            "p|貸し切りより、いいだろ。",
            "reika:proud|……比べるものではありませんわ。",
            "n|そう言いながら、麗華は周りを見回した。隣では、さっきの子どもが「エイ！　エイ！」とはしゃいでいる。",
            "reika:smile|……知らない方たちと一緒に見る魚は、なんだか違って見えますわね。",
            "p|違うって？",
            "reika:normal|貸し切りのときは、案内の方がずっと説明してくださって……とても静かで、きれいでしたわ。でも、今日のほうが……",
            "n|麗華は言葉を探すように、少し黙った。",
            "reika:shy|……にぎやかで、楽しいですわ。",
            "@cg off"
          ]},
          {text:"「貸し切りか、さすがお嬢様だな」", delta:7, lines:[
            "reika:cold|……皆さん、そうおっしゃいますわ。あなたまで。",
            "p|……悪い。からかうつもりじゃなかった。",
            "reika:proud|……分かっておりますわ。あなたはいつも、言い方が下手なだけですもの。",
            "p|一言多いのは、お互いさまだろ。",
            "reika:pout|……ふん。",
            "n|麗華はそっぽを向いた。けれど、人だかりが少しずつ動いて前が空いてくると、そちらへ一歩近づいた。",
            "@cg off",
            "n|ガラスの前まで来ると、麗華はしばらく黙って水槽を見上げていた。",
            "reika:normal|……貸し切りの水族館は、静かで、きれいでしたわ。でも、こんなふうに、魚より人を見ているほうが多い水族館は、初めてですの。",
            "p|それ、楽しいのか？",
            "reika:proud|……悪くはありませんわね。"
          ]},
          {text:"「肩車でもしてやろうか？」", delta:4, lines:[
            "reika:surprised|……は？",
            "reika:cold|……あなた、わたくしを何歳だとお思いですの？",
            "p|冗談だって。あの子どもが、楽しそうだったから。",
            "reika:pout|冗談にも、品というものがございますわ。",
            "n|麗華はぷいと顔をそむけると、人だかりの反対側へ回りこんだ。しばらくして、隙間を見つけたらしい。ガラスの前で、ひとりで水槽を見上げている。",
            "@cg off",
            "n|少し離れたところから見ていると、エイが目の前を通るたびに、麗華の肩が小さく揺れた。……笑いをこらえているようにも見えた。",
            "reika:proud|……何を見ていらっしゃるの。魚をご覧なさい。"
          ]}
        ]},
        after:["n|閉館の時間が近づき、二人で出口へ向かった。", "n|ロータリーには、もう迎えの車が待っていた。運転手が、麗華に向かって頭を下げる。", "reika:normal|……迎えの車が参りましたわ。", "n|車へ向かう前に、麗華はこちらを振り返った。", "reika:shy|……本日は、その。……お誘い、ありがとう存じますわ。", "p|おう。また誘っても怒らないか？", "reika:proud|……誘い方によりますわね。", "n|そう言って、麗華は車に乗りこんだ。窓が閉まる直前、ほんの少しだけ、口元が笑っていた。"],
        messages:[["本日は、ありがとう存じました。\n人の多い水族館も、悪くありませんでしたわ。\n次は、あの大水槽の前に、最初から並ぶことにいたします。"], ["本日の水族館、悪くありませんでしたわ。\n……言い方が下手なのは、お互いさまだそうですわね。覚えておきますわ。"], ["……肩車の件は、まだ許しておりませんわ。\nけれど、水族館は楽しゅうございました。……一応、お礼を申し上げておきますわ。"]]},
      '映画館':{
        lines:[
          "n|映画館のロビーに入ると、麗華は足を止めて、あたりを見回した。",
          "reika:proud|……ずいぶん、にぎやかな場所ですのね。",
          "p|映画館、来たことないのか？",
          "reika:normal|家に、上映室がございますもの。",
          "p|……さすがだな。",
          "reika:pout|何ですの、その顔は。",
          "n|上映まで少し時間があったので、売店の列に並んだ。メニューの看板を見上げた麗華が、ぴたりと固まる。",
          "@cg out_reika_cinema",
          "reika:surprised|これが、ポップコーン……？　こんなに大きな容器で売っていますの？",
          "p|Lサイズだとな。二人で食べるなら、それくらいだろ。",
          "reika:surprised|……バケツですわ、これは。",
          "p|塩とキャラメル、どっちにする？",
          "reika:troubled|……選べませんわ。どちらも初めてですもの。",
          "n|麗華は看板の写真を、真剣な顔で見比べている。後ろの列が、少しずつ伸び始めていた。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「半分ずつにしよう。二つとも試せるだろ」", delta:10, lines:[
            "reika:surprised|……そんな頼み方が、できますの？",
            "p|ハーフ＆ハーフってやつだ。ほら、看板にも書いてある。",
            "reika:happy|……あなた、天才ですの？",
            "p|大げさだな。",
            "@cg off",
            "n|上映中、麗華は塩とキャラメルを、ひとつずつ交互に口に運んでいた。真剣な顔で、どちらがおいしいか確かめているらしい。",
            "n|映画が終わるころには、容器のキャラメルのほうだけが、きれいになくなっていた。",
            "p|キャラメル派か。",
            "reika:shy|……塩も、悪くありませんでしたわ。キャラメルが、少しだけ上だっただけです。"
          ]},
          {text:"「麗華の好きなほうでいいよ」", delta:7, lines:[
            "reika:pout|……わたくしは、あなたの考えを聞いていますのよ。",
            "p|俺はどっちでもいいからさ。",
            "reika:proud|……では、塩にしますわ。……上品そうですもの。",
            "@cg off",
            "n|上映中、麗華はポップコーンを一粒ずつ、丁寧に口に運んでいた。",
            "n|映画が終わって明るくなると、麗華は空になりかけた容器を、じっと見つめた。",
            "reika:normal|……次は、キャラメルも試してみますわ。"
          ]},
          {text:"「迷ってると、後ろの人に迷惑だぞ」", delta:4, lines:[
            "reika:cold|……分かっておりますわ。急かさないでくださる？",
            "n|麗華は後ろの列をちらりと見ると、少しむっとした顔で、看板のいちばん端を指さした。",
            "reika:proud|……では、あれを。",
            "n|指さしたのは、ポップコーンではなく、ホットドッグだった。",
            "p|……ポップコーンはいいのか？",
            "reika:pout|……これでいいのですわ。",
            "@cg off",
            "n|上映中、麗華はナイフとフォークがないことに戸惑いながら、ホットドッグを少しずつかじっていた。……隣でこちらが食べるポップコーンを、何度か横目で見ていた気がする。"
          ]}
        ]},
        after:["n|映画館を出ると、ロータリーにはもう迎えの車が来ていた。", "reika:proud|……悪くない映画でしたわ。", "p|そりゃよかった。また来るか？", "reika:proud|……あなたがどうしてもとおっしゃるなら、考えて差し上げてもよろしくてよ。", "n|車に乗りこむ前、麗華はもう一度だけ、映画館の看板を振り返った。"],
        messages:[["本日は、ありがとう存じました。\nハーフ＆ハーフというもの、覚えましたわ。\n……キャラメルの件は、どなたにもおっしゃらないでくださいませ。"], ["本日の映画、悪くありませんでしたわ。\n次は、キャラメルというものも試してみるつもりです。……あなたの考えも、次はお聞かせなさい。"], ["本日は、ありがとう存じました。\nホットドッグとは、手で食べるものなのですわね。勉強になりましたわ。\n……次は、ポップコーンにいたします。"]]},
      '公園':{
        lines:[
          "n|夕方の公園は、昼間の暑さがやわらいで、風が心地よかった。",
          "reika:normal|公園……。子どものころ、車の窓から眺めるだけでしたわ。",
          "p|入ったことないのか？",
          "reika:proud|ありますわよ。……ガーデンパーティーの会場として、でしたけれど。",
          "p|それ、たぶん公園の使い方として違うぞ。",
          "n|遊歩道を歩くと、麗華はすれ違う犬や、ベンチで将棋をさしているお年寄りを、珍しそうに目で追っていた。",
          "n|やがて、大きな池のほとりに出た。",
          "@cg out_reika_park",
          "n|池には、手こぎのボートが並んでいる。夕日を受けた水面の上を、何艘かがのんびりと進んでいた。",
          "reika:normal|……あれは、どなたが漕いでいらっしゃるの？",
          "p|乗ってる人が、自分で漕ぐんだよ。",
          "reika:surprised|……自分で？　船頭の方は、いらっしゃらないの？",
          "n|麗華は池のほとりに立ったまま、ボートが行き来するのをじっと眺めていた。"
        ],
        choice:{prompt:"どうする？", options:[
          {text:"「ボート、乗ってみるか？　俺が漕いでやるよ」", delta:10, lines:[
            "reika:surprised|……わたくしが、あれに？",
            "p|嫌ならいいけど。",
            "reika:proud|……嫌とは、申しておりませんわ。",
            "n|乗り場でボートを借りて、麗華に手を貸す。麗華は一瞬ためらってから、こちらの手を取って乗りこんだ。",
            "@cg off",
            "reika:surprised|わ、揺れますわ……！",
            "p|じっとしてれば大丈夫だって。",
            "n|オールを動かすと、ボートはゆっくりと池の真ん中へ進んでいった。水面に、夕日がまぶしく映っている。",
            "reika:smile|ふふ……あはは！　なんですの、これ。進んでいますわ。わたくしたち、進んでいますわ！",
            "n|麗華が声をあげて笑うのを、初めて聞いた。",
            "reika:shy|……何ですの。じろじろ見て。",
            "p|いや。麗華も、そんなふうに笑うんだなって。",
            "reika:pout|……わたくしだって、笑うことくらいありますわ。……たまには。"
          ]},
          {text:"「ベンチで休もうか」", delta:7, lines:[
            "reika:normal|ええ。……少し、歩き疲れましたわ。",
            "@cg off",
            "n|池の見えるベンチに並んで座った。麗華は背筋を伸ばしたまま、ボートを目で追っている。",
            "reika:smile|……夕方の風は、思ったより涼しいですのね。",
            "p|昼間はもっと暑いぞ。",
            "reika:normal|存じておりますわ。……車の中は、いつも涼しいものですから。",
            "n|しばらく、二人で黙って池を眺めていた。ボートが一艘、ゆっくりと岸へ戻ってくる。",
            "reika:proud|……次は、乗ってみてもよろしくてよ。あなたが漕ぐのでしたら。"
          ]},
          {text:"「麗華が漕いでみるか？」", delta:4, lines:[
            "reika:surprised|……わたくしが？",
            "reika:pout|……よろしいですわ。それくらい、できますもの。",
            "n|乗り場でボートを借りると、麗華はオールを握って、勢いよく水をかいた。……ボートは、その場でくるりと回った。",
            "@cg off",
            "reika:troubled|……なぜ、前に進みませんの。",
            "p|左右で同じように漕がないと、回るんだよ。",
            "reika:pout|……先に、それを教えてくださる？",
            "n|結局、ボートは池の端で三回転したあと、乗り場まで戻ってきた。麗華はオールを返すと、乱れた髪を手で整えた。",
            "reika:proud|……今日のところは、引き分けにして差し上げますわ。",
            "p|ボートとか？",
            "reika:pout|……あなたとですわ。"
          ]}
        ]},
        after:["n|公園の出口まで来ると、もう迎えの車が待っていた。", "n|車へ向かう前に、麗華はもう一度、池のほうを振り返った。", "reika:shy|……また来たいですわ。", "n|小さな声だったが、ちゃんと聞こえた。", "p|ああ。また来ようぜ。", "reika:proud|……聞こえていたのなら、聞こえなかったふりをなさい。"],
        messages:[["本日は、ありがとう存じました。\nボートというもの、とても楽しゅうございました。\n……わたくしが笑っていたことは、忘れなさい。"], ["本日は、ありがとう存じました。\n夕方の公園は、静かでよいところですわね。\n……次は、ボートに乗せていただきますわよ。"], ["……ボートの漕ぎ方を、調べておきましたわ。\n次は、まっすぐ進んでみせます。……覚悟なさい。"]]}
    }
  },

  /* ---------- 夜：届くメッセージ（その日に会った・仲良し度が知り合い以上） ----------
     MESSAGES：ヒロイン → 仲良し度 → 候補（前の夜と同じものは選ばない）
     MESSAGES_MORNING：その日は朝に会っただけのとき　／　MESSAGES_BOND：その日に3択の会話モードに合格したとき */
  MESSAGES: {
    mizuki:{
      2:['今日はありがとう。また明日ね！', '今日は話せてよかった。また声かけてね', '部活終わったー！……今日、話しかけてくれてうれしかったよ'],
      3:['今日、話せて楽しかったよ。{name}くんって、話しやすいね', 'さっきの話の続き、また聞かせてね', '今日もおつかれさま！明日も話そうね'],
      4:['今日のこと、思い出して笑っちゃった。明日も会えるかな？', '……なんかね、今日はずっと楽しかった。{name}くんのおかげかな', '明日も、会えたらいいな。……おやすみ'],
      5:['おやすみ、{name}くん。……なんだか、声が聞きたくなっちゃった', '今日も一日、ありがとう。……{name}くんがいてくれてよかった', '……ねえ、明日も一番に会いに行ってもいい？']},
    miyako:{
      2:['……別に。用はないけど。おやすみ', '……今日、ちょっとしゃべりすぎた。……忘れて', '……アンタ、宿題やった？……別に、聞いただけ'],
      3:['今日の話、ちょっとは面白かった。……ちょっとだけね', '……明日、寝坊すんなよ。……別に、心配とかじゃないし', 'バイト終わった。……つかれた。……なんでアンタに送ってんだろ'],
      4:['アンタさ、明日もヒマ？……べ、別に深い意味はないし', '……今日、楽しかった、かも。……かもだから', '……ねえ、まだ起きてる？……なんでもない。おやすみ'],
      5:['……おやすみ。今日、楽しかった。……一回しか言わないから', '……アンタの声、ちょっと聞きたくなった。……今の、なし', '……明日も、会えるよね。……返事、早くして']},
    reika:{
      2:['……本日のお話、思っていたより悪くありませんでしたわ。……それだけですわ', '……あなた、今日は少しだけ話の分かる方でしたわね。……少しだけ', '……今日は、言い返す隙がありませんでしたわ。……明日は、そうはいきませんわよ'],
      3:['あなたの意見、少しは参考になりましたわ。……少しだけ', '……本日のお話、思ったより退屈しませんでしたわ。……勘違いなさらないでね', '稽古が終わりましたわ。……別に、あなたに報告する必要はありませんけれど'],
      4:['……今日のお話の続き、明日聞かせてくださる？……気になって、眠れませんの', '……あなたと話していると、時間が早く過ぎますわね。……不思議ですこと', '……明日も、遠慮なく意見してくださる？……わたくし、待っていますわ'],
      5:['おやすみなさい。……あなたと話していると、わたくしのままでいられますわ', '……あなたの声を聞くと、なぜか安心しますの。……腹立たしいことに', '……明日も、わたくしの隣にいてくださいね']}
  },
  /* その日の会話が言い合いになったとき（からかった・意見に反対した）の夜のメッセージ（game.js の messageFor。なければ MESSAGES） */
  MESSAGES_BANTER: {
    reika:{
      2:['本日の言い合いは、わたくしの勝ちでしたわね。……それだけですわ', '……本日は、引き分けにしておいて差し上げますわ', 'あなたの減らず口、明日も聞くことになるのかしら。……やれやれですわ'],
      3:['……今日の言い合い、少しだけ楽しかったですわ。……少しだけ', 'あなたの意見、少しは参考になりましたわ。……少しだけ'],
      4:['……今日のお話の続き、明日聞かせてくださる？言い負かされたままでは、眠れませんの', '……明日も、遠慮なく意見してくださる？……わたくし、待っていますわ'],
      5:['おやすみなさい。……あなたと言い合っていると、わたくしのままでいられますわ', '……明日も、わたくしの隣で言い返してくださいね']}
  },
  MESSAGES_MORNING: {
    mizuki:['朝、会えてよかった！今日もおつかれさま', '今朝はあいさつだけだったね。明日はもっと話そ！'],
    miyako:['……朝のアンタ、眠そうだった。……人のこと言えないけど', '……朝、ちょっとしか話せなかったし。……別に、だから何ってわけじゃないけど'],
    reika:['……今朝は、ごきげんよう。……それだけですわ', '朝のひとことだけでは、言い足りませんでしたわ。……明日は覚悟なさって']
  },
  MESSAGES_BOND: {
    mizuki:['今日は本当にありがとう。……{name}くんに話せて、よかった', '……今日、{name}くんがいてくれてよかった。なんだか、ほっとしちゃった'],
    miyako:['……今日のこと、誰にも言わないでよ。……ありがと', '……今日の、なしにしないから。……アンタも忘れないでよ'],
    reika:['……本日のこと、一応お礼を申し上げておきますわ。……一応、ですわよ', '……本日は、少しだけ素直になりすぎましたわ。……忘れてくださって結構ですわよ']
  },
  /* その日の最後の会話の別れ際が悪かったとき */
  MESSAGES_BAD: {
    mizuki:['……今日、なにか気にさわること言っちゃったかな。……また明日ね', '今日は、ちょっとうまく話せなかったね。……明日は、もっとちゃんと話したいな'],
    miyako:['……今日のアンタ、ちょっと感じ悪かった。……明日は普通にしなさいよ', '……別に、怒ってないし。……ちょっとムカついただけ'],
    reika:['……本日のあなた、少し品がありませんでしたわね。……明日に期待しておりますわ', '……今日のことは、聞かなかったことにして差し上げますわ。……一度だけ、ですわよ']
  },
  /* その日に通常イベントがあったとき（イベントのid → 選んだ答えの番号ごとの候補） */
  MESSAGES_EVENT: {
    yudachi:[["今日は傘に入れてくれてありがとう。資料も無事でした！\n……肩、濡れてなかった？　私ばっかり入れてもらってなかったかな。\n次は私も、ちゃんと傘を持っていくね。そのときは、{name}くんも入ってね。"], ["傘、貸してくれてありがとう。すごく助かりました。\nあのあと、ちゃんと雨が弱まってから帰った？　風邪ひいてないといいんだけど。\n傘は乾かして、明日返すね。"], ["今日は雨やどりに付き合ってくれてありがとう。\n帰れなくて困ってたはずなのに、なんだか楽しかったね。\n話してたら、雨が弱まるまであっという間でした。"]],
    utatane:[["……今日は、窓閉めてくれてありがと。おかげで少し休めた。\nでも、寝てたことは誰にも言わないでよ。\n……寝顔も、忘れなさいよ。"], ["……今日は起こしてくれて、助かった。バイト、ちゃんと間に合ったし。\nでも、次はもうちょっと静かに起こしてよね。ほんとにびっくりしたんだから。"], ["……メモのこと、誰にも言わないでよ。\nまだ、ちゃんと形になってないんだから。"]],
    kuruma:[["あの道は、覚えました。次は、車を待たずに向かうこともできます。\n案内については、感謝しています。\nただし、次に誰かと歩くときは、最初から歩く速さに気を付けなさい。"], ["車を待つ時間が、今日はあまり長く感じませんでした。\nお付き合いには、一応お礼を申し上げておきます。\nため息の回数は、忘れるように。"], ["タクシーで、無事に着きました。\nあなたの提案にしては、悪くありませんでした。\n一応、ご報告まで。"]]
  },
  /* その日にデートの約束をしたとき（{place}：行き先、{when}：明日・水曜日など） */
  MESSAGES_PROMISE: {
    mizuki:['{when}、楽しみにしてるね！……{place}で何するか、もう考えちゃってる', '……{when}のこと、思い出すたびにそわそわしちゃう。おやすみ！'],
    miyako:['……{when}、遅れたら帰るから。……{place}、楽しみとか言ってないし', '……{when}の{place}。……制服のまま行くから。別に、服で悩んだりしてないし'],
    reika:['……{when}の{place}、稽古はお休みにいたしましたわ。……遅刻は許しませんわよ', '……殿方と出かけるのは、初めてですの。……べ、別に緊張などしておりませんわ']
  },
  /* 夏祭りの約束をした日の夜（2026-10-25。game.js の onFestivalInvite が dayNote.festival を立てる） */
  MESSAGES_FESTIVAL: {
    mizuki:['夏祭りのこと、ちゃんと覚えててね？\n見回り、早めに抜けられるように、がんばる！', '……夏祭りの約束、思い出すたびににやけちゃう。\n浴衣、何色にしようかな。おやすみ！'],
    miyako:['……夏祭り。屋台、早めに上がれるか店長に聞いた。\n……べつに、アンタのためじゃないから', '……鳥居のとこね。\n来なかったら、たこ焼き全部ひとりで食べるから'],
    reika:['夏祭りのこと、お父様には内緒にしておきますわ。\n……あなたこそ、遅れないでくださる？', '……屋台というものを、歩いて見て回るのは初めてですの。\n……ちゃんと、案内してくださいませ']
  },
  /* 夜のメッセージへの返事（2026-10-25）：1日のまとめで、届いたメッセージに3つの返事から1つ選んで返せる（返さなくてもよい）。
     ヒロインごとに好きな返事が違う（like：好感度 +1 か 0。上限で入らない分は持ち越し）。reply：ヒロインの返事（仲良し度 2＝知り合いまで、3＝友達から） */
  MESSAGE_REPLY: {
    choices:[{id:'thanks', text:'今日はありがとな。おやすみ'}, {id:'tomorrow', text:'また明日な。明日も話そうぜ'}, {id:'stamp', text:'（スタンプを送る）'}],
    like:{mizuki:{thanks:1, tomorrow:0, stamp:0}, miyako:{thanks:0, tomorrow:0, stamp:1}, reika:{thanks:0, tomorrow:1, stamp:0}},
    /* 別れ際が悪かった日（MESSAGES_BAD が届いた日）だけ、いちばん上に出る返事。だれでも好感度 +1、次に会うときの気まずい出会い（after:'bad'）もなくなる */
    sorry:{id:'sorry', text:'今日はごめん。……明日、また話してくれるか？'},
    reply:{
      mizuki:{
        thanks:{2:'うん、こちらこそ！\nおやすみ、{name}くん', 3:'ふふ、どういたしまして。\n……{name}くんも、ありがとね。おやすみ'},
        tomorrow:{2:'うん、また明日！\n話したいこと、考えとくね', 3:'うん！　明日も、楽しみにしてる'},
        stamp:{2:'（ネコのスタンプが返ってきた）', 3:'（ネコが「おやすみ」と手を振るスタンプ）\nふふ、私も同じの持ってる！'},
        sorry:{2:'ううん、私のほうこそ。\nもちろん！　明日、また話そうね', 3:'……よかった。ちょっと気にしてたんだ。\nうん、また明日ね。おやすみ'}},
      miyako:{
        thanks:{2:'……べつに、お礼言われることしてないし。\nおやすみ', 3:'……なにそれ。急に素直じゃん。\n……おやすみ'},
        tomorrow:{2:'……明日も？\n……気が向いたらね', 3:'……はいはい。\n……明日も、店来れば'},
        stamp:{2:'（無言で、眠そうなネコのスタンプが返ってきた）', 3:'（眠そうなネコのスタンプ）\n……それ、ウチも使ってる。おやすみ'},
        sorry:{2:'……べつに、そこまで怒ってないし。\n……明日、普通にしてくれればいいから', 3:'……謝るなら、最初から言わないでよ。\n……もういいって。明日ね'}},
      reika:{
        thanks:{2:'お礼を言われる筋合いはありませんわ。\n……でも、受け取っておきます', 3:'……どういたしまして。\nあなたも、早くお休みなさい'},
        tomorrow:{2:'ええ、明日こそ言い負かしてさしあげますわ。\nおやすみなさい', 3:'……ええ。明日も、楽しみにしていますわ。\n……今のは、言葉のあやですのよ'},
        stamp:{2:'……絵だけ、ですの？\n言葉で返すのが礼儀ですわよ', 3:'……また絵だけ。\nまあ、あなたらしいですわね。おやすみなさい'},
        sorry:{2:'……謝罪は、受け取っておきますわ。\n明日、お話くらいはして差し上げます', 3:'……あなたから謝るなんて、珍しいこと。\n……ええ。明日、また。おやすみなさい'}}
    }
  },
  /* デートをした日の夜（{place}：行き先） */
  MESSAGES_DATE: {
    mizuki:['今日はほんとにありがとう！{place}、すっごく楽しかった。……また誘ってね', '……今日のこと、思い出しながら寝るね。おやすみ、{name}くん'],
    miyako:['……今日の{place}、まあまあ楽しかった。……まあまあね', '……今日のこと、クラスのやつに言ったら怒るから。……でも、ありがと'],
    reika:['……本日の{place}、悪くありませんでしたわ。……また、誘ってくださってもよろしくてよ', '……今日は、ありがとう存じました。……おやすみなさいませ']
  },
  /* 3択に合格した次の日以降、はじめて会ったときのひとこと（engine の書き方：「表情|セリフ」。合格した段階 → セリフ） */
  BOND_THANKS: {
    mizuki:{3:["smile|あ、{name}くん！この前は生徒会の仕事、手伝ってくれてありがとう。先生にもほめられちゃった"],
      4:["shy|……あ、{name}くん。この前の卵焼きのこと、ほんとに内緒だからね？……ふふ"],
      5:["shy|{name}くん。……この前は、話を聞いてくれてありがとう。なんだか、背中を押してもらえた気がする"]},
    miyako:{3:["pout|……この前、店に来たこと。クラスのやつに言ってないでしょうね"],
      4:["shy|……この前は、その……送ってくれて、ありがと。……あの道でのことは、全部忘れなさいよ"],
      5:["shy|……この前の話、聞いてくれてありがと。……ずっと、言いたかったんだ"]},
    reika:{3:["proud|……先日のからあげ、また食べてみたいと思っておりましたの。……べ、別に、誘っているわけではありませんわ"],
      4:["shy|……先日は、付き合ってくださってありがとう。……あんなに笑ったのは、久しぶりでしたわ"],
      5:["shy|……先日は、話を聞いてくださって、ありがとう。……父と、電話で話しましたの。まだ答えは出ていませんけれど、最後まで、わたくしの言葉で話しましたわ"]}
  },
  /* デートをした次の日に、その相手に会ったとき（{hero}：名前、{place}：行き先） */
  AFTER_OUTING: ["n|昨日の放課後は、{hero}と{place}で過ごした。"],
  /* デートの日の放課後②の始まり（{hero}：名前、{place}：行き先） */
  DATE_OPEN: ["n|約束の放課後。{hero}と待ち合わせて、{place}に来た。"],
  /* メモ帳の画面：はじめから知っていること（1日目の拓海の紹介） */
  MEMO_INTRO: {
    mizuki:'生徒会の副会長で、テニス部のエース。成績も学年トップクラス。誰にでも優しい',
    miyako:'駅前の喫茶店「ひだまり」でバイトしている。口は悪いけど、根はいいやつ……らしい',
    reika:'橘グループのお嬢様。華道とバイオリンの稽古で毎日いそがしい。俺とは顔を合わせるたびに言い合いになる'
  },
  /* 2周目から：始まり（中休み・顔見せ・プロローグ）を飛ばしたときの文 */
  INTRO_SKIP: ["@bgm 日常", "n|7月13日、月曜日。夏休み前の、最後の6日間が始まる——"],
  NIGHT: ["@bg 自分の部屋", "@hide *"],

  /* ---------- 6日目の夜：夏祭り ---------- */
  FESTIVAL: [
      "@bg 夏祭り",
      "@bgm 夏祭り",
      "@hide *",
      "@se 祭り",
      "n|7月18日、土曜日。葉月町の夏祭りの夜。",
      "n|神社へ続く参道には、提灯の明かりがずらりと並んでいた。",
      "n|焼きそばのソースのにおい。金魚すくいの水の音。遠くで鳴る、太鼓の音。",
      "n|浴衣姿の人たちが、楽しそうに笑いながら、すぐ横を通り過ぎていく。",
      "p|……すごい人だな。",
      "p|夏休み前の6日間か。……あっという間だったな。"
    ],
  /* この6日間でいちばん多く話した相手（朝の遭遇は数えない）。{hero} はその名前 */
  FESTIVAL_REFLECT: "n|この6日間のことを思い出す。……いちばんたくさん話したのは、{hero}だった。",
  /* 誰を探すか（{hero} はヒロインの名前） */
  FESTIVAL_PICK: {prompt:'誰を探す？', option:'{hero}を探す', alone:'探さずに、屋台を回る'},
  /* 夏祭りの約束（2026-10-25）：会話フェーズ・フリー会話で夏祭りに誘って、友達以上なら約束になる（1人だけ。あとの約束で取りかえ）。
     夏祭りでは、その相手の選択肢が option になり、選ぶと lead のあとエンディングへ。約束した相手は、仲良し度が下がっていても一緒に回れる（normal 以上） */
  FESTIVAL_PROMISE: {
    option:'{hero}との約束の場所へ',
    lead:'n|約束を思い出して、{hero}と待ち合わせた場所へ向かう。',
    notice:'夏祭りの約束：{hero}と一緒に回る（夏祭りの夜、約束の場所で会える）',
    changed:'夏祭りの約束：{hero}と一緒に回る（{prev}との約束は取り消し）',
    notYet:'{hero}は、まだ誘いを受けてくれなかった。もう少し仲良くなってから、また誘ってみよう',
    /* 約束した相手とは別の人を探しに行ったとき（約束を破った）。{hero}：約束した相手 */
    broke:['n|……ふと、{hero}との約束を思い出した。今ごろ、約束の場所で待っているかもしれない。', 'p|（……あとで、ちゃんと謝らないとな）']
  },
  /* 探した相手がまだ「知り合い」のとき：少し話して別れる → 親友との夏祭り（alone） */
  FESTIVAL_MISS: {
    mizuki:[
      "@noshow",
      "n|生徒会のテントの近くで、浴衣姿の瑞希を見つけた。腕には、生徒会の腕章をつけている。",
      "mizuki:smile|あ、{name}くん。こんばんは！",
      "p|見回りか？",
      "mizuki:smile|うん。迷子とか、落とし物とか。……今日は、ずっと当番なんだ。",
      "n|瑞希のうしろから、生徒会の仲間が「瑞希ー、次こっちお願い！」と呼んでいる。",
      "mizuki:troubled|あ、ごめんね。行かなきゃ。",
      "mizuki:smile|楽しんでいってね！",
      "p|……ま、そうだよな。"
    ],
    miyako:[
      "@noshow",
      "n|金魚すくいの屋台の前で、美也子を見つけた。クラスの女子たちと一緒だ。",
      "miyako:pout|……あ、アンタ。来てたんだ。",
      "p|よう。友達とか？",
      "miyako:pout|……見ればわかるでしょ。ウチ、友達と来てるから。",
      "n|うしろで、女子たちが「美也子ー、行くよー」と手を振っている。",
      "miyako:pout|……じゃ。",
      "p|……だよな。"
    ],
    reika:[
      "@noshow",
      "n|神社の鳥居の前に、人だかりができていた。その真ん中に、麗華がいた。",
      "reika:proud|……あら、あなた。こんなところでまで顔を合わせるなんて。",
      "n|麗華のうしろには、黒い服の付き人が控えている。町内会の大人たちが、次々と麗華に頭を下げていた。",
      "reika:cold|家の者と、挨拶回りの途中ですの。……あなたのお相手をしている時間は、ありませんわ。",
      "reika:proud|……ごきげんよう。",
      "p|……相変わらずだな。"
    ],
    after:["n|一人で屋台の間を歩いていると、聞き慣れた声に呼び止められた。"]
  },

  /* ---------- エンディング（夏祭りで探した相手の仲良し度で決まる：気になる人以上＝good、友達＝normal、知り合い・探さない＝alone） ---------- */
  ENDINGS: {
    mizuki_good:{title:'来年も、一緒に', lines:[
      "@noshow",
      "mizuki:happy|{name}くん！　……よかった、会えた。",
      "n|人ごみの向こうから、浴衣姿の瑞希が小走りでやってきた。白地に朝顔の柄の浴衣。髪には、ピンクの花の髪かざりが揺れている。",
      "p|瑞希。……見回りは？",
      "mizuki:shy|……早めに抜けてきちゃった。会長に「今日くらい行ってきな」って、背中を押されて。",
      "mizuki:troubled|……副会長、失格かな。",
      "p|今日くらい、いいだろ。",
      "mizuki:smile|……うん。今日は、ただの私でいたいな。",
      "n|瑞希は少し照れくさそうに、浴衣の袖をつまんでみせた。",
      "mizuki:shy|……どう、かな。浴衣。",
      "p|……似合ってる。すごく。",
      "mizuki:shy|……っ。……ありがと。……{name}くんに、一番に見せたかったんだ。",
      "n|二人で、屋台の並ぶ参道を歩いた。",
      "n|金魚すくいでは、瑞希が三回続けてポイを破って、四回目でむきになって袖をまくり上げた。",
      "mizuki:troubled|……もう一回！　次は絶対すくえるから！",
      "p|意外と負けず嫌いだよな、瑞希って。",
      "mizuki:tease|……知らなかった？　じゃんけんでも本気なんだよ、私。",
      "n|五回目でやっと、小さな赤い金魚が一匹すくえた。瑞希は金魚の入った袋を、宝物みたいに目の高さに持ち上げた。",
      "n|それから、たこ焼きを半分こして、いちご味のかき氷を食べて——",
      "n|気づけば、鳥居の前の広場に出ていた。提灯の明かりが、石段の下まで続いている。",
      "mizuki:smile|……ここ、毎年見回りで通るんだけど。花火がいちばんきれいに見える場所なんだ。",
      "mizuki:shy|……誰かと見たいなって、ずっと思ってた。",
      "@se 花火",
      "n|ひゅう、と細い音がして、夜空に最初の花火が開いた。",
      "@cg end_mizuki_good",
      "mizuki:shy|……ねえ、{name}くん。",
      "n|花火の光に照らされて、瑞希がこちらを向いた。胸の前で、両手をそっと重ねている。",
      "mizuki:shy|この6日間ね、すごく楽しかった。……{name}くんの前だと、「ちゃんとしなきゃ」って思わなくていいの。",
      "mizuki:troubled|ため息も、焦げた卵焼きも。……かっこ悪いところ、いっぱい見せちゃったのに。",
      "mizuki:smile|……でも、{name}くんは、笑わないで聞いてくれた。",
      "mizuki:shy|……だからね。",
      "mizuki:shy|来年も、一緒に来ようね。……約束。",
      "p|……ああ。約束だ。来年も、その次も。",
      "mizuki:happy|……ふふ。欲ばりだなあ。",
      "mizuki:shy|……でも、うれしい。",
      "@se 花火",
      "n|夜空に、ひときわ大きな花火が開いた。",
      "n|となりで、瑞希の手が、そっと重なってきた。"
    ]},
    mizuki_normal:{title:'生徒会テントの夜', lines:[
      "@noshow",
      "n|参道の途中に、白いテントが立っていた。長机の前で、浴衣に腕章をつけた瑞希が、地図を広げて誰かに道を教えている。",
      "mizuki:smile|あ、{name}くん！　来てたんだ。",
      "p|当番か？",
      "mizuki:troubled|うん。迷子の案内と、落とし物の係。……今日は、ずっとここなんだ。",
      "n|テントの奥では、小さな男の子が、ジュースを片手にしゃくりあげていた。瑞希は「お母さん、すぐ来るからね」と、その子の頭をなでた。",
      "mizuki:troubled|ごめんね。せっかく来てくれたのに、一緒に回れなくて。",
      "p|いいよ。似合ってるぞ、それ。……腕章も、浴衣も。",
      "mizuki:surprised|え……。",
      "mizuki:shy|……もう。ここ、本部なんだからね。そういうこと言わないの。",
      "n|そのとき、人ごみの中から女の人が駆けてきた。男の子が、泣き顔のまま走っていく。",
      "mizuki:happy|……よかった。",
      "n|瑞希は、自分のことみたいにうれしそうに笑った。……なんだか、先生みたいだと思った。",
      "mizuki:smile|あ、そうだ。",
      "@cg end_mizuki_normal",
      "mizuki:smile|これ、生徒会で配ってるうちわ。一枚どうぞ。",
      "n|受け取ったうちわの裏には、瑞希の字で「よい夏を」と書いてあった。",
      "mizuki:shy|……全部に書いてるわけじゃないからね。それ、一枚だけ。",
      "p|……ありがとな。",
      "mizuki:smile|来年は……当番、代わってもらおうかな。",
      "mizuki:shy|……なんてね。楽しんでいってね、{name}くん。",
      "n|テントを離れてから、うちわであおいでみた。夏の夜の風が、少しだけ涼しかった。",
      "@cg off",
      "@se 花火",
      "n|しばらく歩いたところで、背中のほうから、どーんと大きな音がした。",
      "n|振り返ると、白いテントの前で、瑞希が空を見上げていた。",
      "n|こちらに気づいたのか、瑞希は手に持ったうちわを、ぱたぱたと大きく振った。",
      "n|俺も、もらったうちわを振り返した。……来年は、あのテントの外で、一緒に見られたらいい。"
    ]},
    miyako_good:{title:'ふたりの花火', lines:[
      "@noshow",
      "miyako:pout|……遅い。何分待ったと思ってんの。",
      "n|鳥居の下で、浴衣姿の美也子が腕を組んでいた。紺地に、赤い金魚が泳いでいる浴衣。髪には、赤い花の髪かざり。",
      "p|待っててくれたのか。",
      "miyako:shy|べ、別に！　……たまたま、ここにいただけだし。",
      "miyako:pout|……バイト、早めに上がらせてもらったの。店長が、「今日は行ってきな」って。",
      "p|店長、いい人だな。",
      "miyako:pout|……知ってる。",
      "n|美也子は、浴衣の袖をつまんで、ちらっとこちらを見た。",
      "miyako:pout|……なんか言うことないわけ。",
      "p|……似合ってる。金魚、かわいいな。",
      "miyako:shy|……金魚の話じゃないし。……バカ。",
      "n|屋台を回っていると、美也子は射的の前で足を止めた。並んだ景品の中に、猫のぬいぐるみがある。",
      "miyako:pout|……ちょっと見てて。",
      "n|美也子は一発目で、猫のぬいぐるみを棚から落とした。屋台のおじさんが「お嬢ちゃん、うまいねえ」と目を丸くする。",
      "miyako:happy|……ふふん。13体目。",
      "p|13体目？",
      "miyako:surprised|……！　な、なんでもない！",
      "n|それから、美也子に手を引かれて、人ごみを抜けた。",
      "miyako:pout|……こっち。ウチだけの、穴場。",
      "n|川沿いの土手の上。祭りのざわめきが、少し遠くに聞こえる。草の上に、二人で並んで座った。",
      "miyako:shy|……毎年、ここで一人で見てたの。どーんって音が、お腹に響くのが好きで。",
      "@se 花火",
      "n|ひゅう、と細い音が空にのぼって——夜空いっぱいに、花火が咲いた。",
      "@cg end_miyako_good",
      "n|美也子はひざを抱えて、花火を見上げていた。その横顔が、花火の色に染まっていく。",
      "miyako:shy|……ねえ。",
      "miyako:shy|……花火、アンタと見たかったの。ずっと前から。",
      "p|……ずっと前？",
      "miyako:shy|……ずっと、だよ。アンタが思ってるより、ずっと前から。",
      "p|……そっか。",
      "miyako:pout|……「そっか」だけ？",
      "p|俺も、美也子と見たかった。",
      "miyako:shy|……っ。",
      "miyako:shy|……今の、聞かなかったことにしなくていいから。……ウチのも、アンタのも。",
      "@se 花火",
      "n|二つ目の花火が上がった。美也子は前を向いたまま、こちらの袖の端を、きゅっとつまんだ。",
      "miyako:shy|……暗くないけど。……つかんでても、いいでしょ。",
      "p|ああ。",
      "n|夜空いっぱいに、花火が咲いていた。"
    ]},
    miyako_normal:{title:'ひだまりの屋台', lines:[
      "@noshow",
      "miyako:pout|いらっしゃいませー……って、アンタか。",
      "n|参道の端に、紅白の幕を張った屋台が出ていた。のれんには、「喫茶ひだまり」の文字。",
      "n|浴衣にたすきをかけた美也子が、クーラーボックスから氷をすくっていた。",
      "p|店の屋台か。",
      "miyako:pout|……毎年、出してるの。今年はウチも手伝い。……店長が、腰を痛めちゃって。",
      "n|屋台の奥では、白髪まじりの店長が、パイプ椅子に座って「いらっしゃい」と笑っていた。",
      "p|アイスコーヒー、一つ。",
      "miyako:pout|……三百円。",
      "n|美也子は手早くカップに氷を入れて、コーヒーを注いだ。それから店長に背中を向けて、こっそりマジックを取り出した。",
      "@cg end_miyako_normal",
      "miyako:pout|……これ、サービス。店長には内緒ね。",
      "p|サービスって、三百円払ったぞ。",
      "miyako:pout|……シロップ、二個入れといたから。……それがサービス。",
      "p|ありがとな、美也子。",
      "miyako:shy|……別に。",
      "miyako:shy|……バイト、九時に終わるから。……そのあと、もし、まだいたら……",
      "miyako:pout|……なんでもない！　ほら、次のお客さん来てるから！",
      "n|追い払われるように屋台を離れてから、カップを見た。",
      "n|マジックで小さく、「おつかれ」と書いてあった。",
      "@cg off",
      "n|……九時まで、あと少しだった。",
      "n|気がつくと、屋台の見える石段に腰を下ろして、氷の溶けかけたコーヒーを飲んでいた。",
      "n|九時を少し過ぎたころ、たすきを外した美也子が、のれんの奥から出てきた。",
      "miyako:surprised|……まだいたの。",
      "p|コーヒー、まだ残ってたからな。",
      "miyako:pout|……とっくに氷、溶けてるでしょ、それ。",
      "miyako:shy|……ちょっとだけなら、付き合ってあげてもいいけど。屋台、もう半分くらい閉まってるし。",
      "n|片付けの始まった参道を、二人で少しだけ歩いた。提灯の明かりが、一つずつ消えていく。",
      "miyako:normal|……来年は、もうちょっと早く上がれるように、店長に言っとく。",
      "p|そうしてくれ。",
      "miyako:shy|……アンタのためじゃないから。ウチが、回りたいだけ。"
    ]},
    reika_good:{title:'初めての夏', lines:[
      "@noshow",
      "reika:shy|……お待たせしましたわ。",
      "n|鳥居の脇に、浴衣姿の麗華が立っていた。藤色の地に、白い百合の柄。金色の帯に、紺のリボンと真珠の髪かざり。",
      "n|いつもそばにいる付き人も、迎えの車も、どこにも見当たらなかった。",
      "p|……一人か？",
      "reika:proud|ええ。車は、帰しましたの。",
      "reika:proud|今日は、家の者は誰もいませんわ。……わたくしが、自分で来たかったから。",
      "p|へえ。俺に会いに来た、ってわけじゃないんだな。",
      "reika:tease|……自惚れないでくださる？",
      "reika:shy|……半分だけ、正解ですわ。",
      "n|麗華は、少し落ち着かない様子で、帯に手をやった。",
      "reika:troubled|……着付けは、自分でいたしましたの。……おかしくありませんこと？",
      "p|……悪くない。いや、すごく似合ってる。",
      "reika:shy|……最初から、そうおっしゃいなさいな。",
      "n|参道は、人であふれていた。麗華は最初こそ肩をこわばらせていたが、すぐに屋台の一つ一つに足を止めるようになった。",
      "reika:surprised|……あれは何ですの？　あの、赤くて丸い、光っているもの。",
      "p|りんご飴だよ。食べてみるか？",
      "reika:proud|……わたくしが、自分で選びますわ。",
      "n|麗華は、ずらりと並んだりんご飴をじっくりと見比べて、いちばん小さくて、いちばん赤いものを選んだ。財布から小銭を出して、屋台のおばさんに「お願いいたします」と頭を下げる。",
      "reika:proud|……お会計も、もう慣れたものですわ。",
      "@cg end_reika_good",
      "n|麗華は、りんご飴を一口かじった。",
      "reika:happy|……甘いですわ。思っていたより、ずっと。",
      "reika:smile|……ふふ。くちびるが、べたべたしますわ。こんな食べ物、家では絶対に出てきませんもの。",
      "@se 花火",
      "n|そのとき、夜空に最初の花火が上がった。麗華が、りんご飴を持ったまま、空を見上げる。",
      "reika:smile|……きれい。",
      "reika:shy|……ねえ、{name}さん。",
      "reika:shy|……いいえ。{name}。",
      "p|……今、呼び捨てにしたか？",
      "reika:proud|……お嫌でしたら、戻しますけれど。",
      "p|いや。そっちのほうがいい。",
      "reika:shy|……そう。",
      "reika:smile|わたくしが自分で選んだ、初めての夏ですわ。……となりにいる方も、わたくしが選びましたのよ。",
      "n|花火の光が、りんご飴と、麗華の笑顔を照らしていた。"
    ]},
    reika_normal:{title:'窓越しの夏祭り', lines:[
      "@noshow",
      "n|神社の前の道に、黒い車が止まっていた。祭りのにぎわいの中で、そこだけが静かだった。",
      "n|通り過ぎようとしたとき、後ろの窓が、少しだけ開いた。",
      "@cg end_reika_normal",
      "reika:normal|……ごきげんよう。",
      "p|麗華？　何してるんだ、こんなところで。",
      "reika:proud|今夜は、家の会食がありますの。……その途中ですわ。",
      "n|窓の向こうの麗華は、紺のワンピースに、真珠のネックレスをつけていた。",
      "reika:proud|運転手に、少しだけ寄り道をお願いしましたの。……五分だけ、という約束で。",
      "reika:normal|……本当は、あなたのように、歩いて回ってみたかったのですけれど。",
      "reika:proud|でも、少しだけ、屋台の明かりを見てみたかったのですわ。",
      "n|麗華の目は、窓越しに、参道の提灯の列を追っていた。",
      "p|……次は歩いて回れよ。屋台の案内くらい、するからさ。",
      "reika:surprised|……あなたが？",
      "reika:tease|……あなたの案内では、迷子になりそうですわ。",
      "p|言ってろ。",
      "reika:smile|……ええ。そのときは、案内させて差し上げますわ。",
      "reika:proud|……約束、ですわよ。",
      "n|窓が静かに閉まって、車は走り去っていった。……テールランプが角を曲がるまで、なんとなく見送っていた。",
      "@cg off",
      "n|祭りの人ごみに戻って、しばらくしたころ、携帯が短く震えた。",
      "n|麗華からのメッセージだった。",
      "n|『先ほどの約束、お忘れにならないように。来年の夏祭りの日は、会食を入れないよう、もう家の者に伝えてありますわ』",
      "n|……五分の寄り道のあいだに、そこまで決めていたらしい。",
      "p|（……案内の道順、考えとかないとな）"
    ]},
    alone:{title:'親友と、いつもの夏', lines:[
      "@show takumi smile",
      "takumi:smile|よっ、{name}。……やっぱり今年も、俺とか。",
      "p|お前もだろ。",
      "takumi:troubled|……言うなよ。恋愛マスターにも、調子の悪い年はあるんだ。",
      "p|毎年じゃないか？",
      "takumi:smile|うるせえ。……ほら、行くぞ。焼きそば、たこ焼き、かき氷。今年も全部制覇だ。",
      "p|……まあ、悪くないかもな。",
      "n|焼きそばの屋台に並んで、たこ焼きを熱いまま口に放りこんで、二人してはふはふ言った。",
      "n|かき氷は、拓海がブルーハワイで、こっちはいちご。……これも、去年と同じだった。",
      "takumi:smile|……なあ、{name}。",
      "takumi:normal|来年こそは、誰か誘えよな。俺の助言、ちゃんと聞いてさ。",
      "p|お前もな。",
      "takumi:smile|……おう。",
      "@se 花火",
      "n|ひゅう、と音がして、夜空に花火が上がった。",
      "@cg end_alone",
      "n|拓海は焼きそばのパックを持ったまま、口を開けて花火を見上げていた。",
      "takumi:smile|……たーまやー！",
      "p|……声、でかいって。",
      "n|二人で、夜空を見上げた。……来年こそは。"
    ]}
  },
  ENDING_ORDER: ['mizuki_good', 'mizuki_normal', 'miyako_good', 'miyako_normal', 'reika_good', 'reika_normal', 'alone']
};

;
/* ===== game/bridge.js ===== */
/* =========================================================
   ゲームの画面とのつなぎ
   ① STAGE：画面に出すものの「順番待ちの列」。ゲームの進行と会話エンジンは、出したいもの（命令）を列に積むだけ。
      画面の側（通しで遊べる版の play.html、ティラノ版の host-tyrano.js）が、列の先頭から1つずつ取り出して表示し、
      表示し終わったら（クリックされたら・選ばれたら）STAGE.done で知らせる。
   ② 会話エンジンが使う画面の関数（say・addPlayer・addSys・setState など）を、STAGE への命令に置きかえる

   命令の種類（type）と中身
     scene   {bg, time, label}            背景を変える
     show    {who, face}                   立ち絵を出す・表情を変える　／　hide {who}（'*' で全員）
     line    {who, name, face, text, hints, typed}   文章。who は 'n'（地の文）・'p'（主人公）・人物のid
     notice  {text, kind}                  お知らせ（仲良し度が上がった、約束をした など）
     choose  {options, prompt, kind}       選択肢 → 選んだ番号を返す
     input   {mode, prompt, left, total, hero}   自由入力（会話フェーズ）→ 入力した文を返す。mode が 'free'（フリー会話）のときは、
                                           画面に「終わる」ボタンを出し、押されたら {end:true} を返す
     map     {day, week, slot, places, retry, snapshot} 行き先選択 → 場所のidを返す（places[].tried は選べない場所。retry は選び直し）
     summary {day, week, heroes, messages}  夜の1日のまとめ（heroes[].prog：今の段階の中での伸び 0〜1、ready：きっかけ待ち）
     ending  {id, title}                    エンディングを見終えた
     cg      {id, title, file, debug}　／　{off:true}   スチルCG（game/art.js の CG_LIST）を立ち絵の上・メッセージ枠の下に出す・消す。
                                           debug はデバッグのワープ中（思い出に登録しない）
     warpEnd {id, title}                    デバッグのワープ（debugWarp）の場面が終わった
     freeMap {day, clock, place, heroes, …} デバッグの自由行動（debugFree）の操作の板 → {act:'go'|'talk'|'title', …}
     bgm {name}　／　se {name}　／　wait {ms}
   ========================================================= */
const STAGE = {
  q: [],
  /* 画面の側が、新しい命令が来たことを知るための関数（なくてもよい） */
  onPush: null,
  /* 命令を列に積む。表示し終わると、結果（選んだ番号・入力した文など）で解決する */
  push(type, data){
    const cmd = Object.assign({type}, data || {});
    const p = new Promise(res => { cmd._resolve = res; });
    this.q.push(cmd);
    if(this.onPush) this.onPush(cmd);
    return p;
  },
  /* 列の先頭の命令を取り出す（なければ null） */
  take(){ return this.q.length ? this.q.shift() : null; },
  peek(){ return this.q[0] || null; },
  /* 表示し終わった */
  done(cmd, result){ if(cmd && cmd._resolve){ const r = cmd._resolve; cmd._resolve = null; r(result); } },
  clear(){ this.q.length = 0; }
};
/* 判定の記録などを見たいとき（テスト用の表示）。画面の側が関数を入れる */
const DEBUG_VIEW = {log:null, status:null};
const tick = () => new Promise(r => setTimeout(r, 0));

/* ---------- 会話エンジンの画面の関数（engine/conversation.js の冒頭にある一覧） ---------- */
let LOOP_DONE = null, PENDING_CHOICES = null, TYPED_NEXT = false;
/* 会話エンジンの台本の行（playLine）が、次に画面に出す文章の行に付ける src（文章を直す・デバッグ）。1回使ったら消える */
let LINE_SRC = null;
function setLineSrc(src){ LINE_SRC = src || null; }
function takeLineSrc(){ const s = LINE_SRC; LINE_SRC = null; return s; }
function charaName(id){ return id === 'p' ? S.name : id === 'n' ? '' : ((STORY.CAST[id] || {}).name || id); }
function say(spec, vars, hints, exprOverride){
  const src = takeLineSrc();
  const ln = prepLine(spec, vars, hints, exprOverride);
  if(!ln) return Promise.resolve();
  const shown = S.hints ? ln.hints : [];
  tpush({t:'h', id:++S.tid, e:ln.expr, text:ln.text, hints:shown.slice()});
  STAGE.push('show', {who:CURRENT_CHARACTER, face:ln.expr});
  return STAGE.push('line', {who:CURRENT_CHARACTER, name:HERO.given, face:ln.expr, text:ln.text, hints:shown, src});
}
function addPlayer(text){
  const typed = TYPED_NEXT; TYPED_NEXT = false;
  tpush({t:'p', text});
  return STAGE.push('line', {who:'p', name:S.name, text, typed, src:takeLineSrc()});
}
/* 会話エンジンのお知らせを、ゲームの言い方にする（数字や仕組みの名前は出さない） */
function addSys(text, cls){
  tpush({t: cls === 'divider' ? 'loop' : 'sys', text});
  if(cls === 'narr') return STAGE.push('line', {who:'n', name:'', text, src:takeLineSrc()});
  if(cls === 'cap') return pushCapNotice();
  if(cls === 'bond'){ const b = S.loop && S.loop.bond; return STAGE.push('notice', {kind:'bond', text:b ? `― ${b.scene.title} ―` : text}); }
  if(cls === 'up' || cls === 'down'){
    const m = /：(.+?) → (.+?)(（|$)/.exec(text);
    const t = m ? `${HERO.given}との仲：${m[1]} → ${m[2]}` : text;
    return STAGE.push('notice', {kind:cls, text:t});
  }
  if(cls === 'date') return STAGE.push('notice', {kind:'date', text:`${HERO.given}と、デートの約束をした`});
  return Promise.resolve();
}
/* 「もっと仲良くなれそう」のお知らせは、ヒロインごと・仲良し度の段階ごとに1回だけ出す。
   会話の途中で届いたときは、会話が終わってから出す（ゲームの進行が flushCapNotice を呼ぶ） */
let PENDING_CAP = null;
function pushCapNotice(){
  if(typeof GS !== 'undefined' && GS){
    const key = `${CURRENT_CHARACTER}:${S.lv}`;
    GS.capNotes = GS.capNotes || {};
    if(GS.capNotes[key]) return Promise.resolve();
    GS.capNotes[key] = true;
  }
  const note = {kind:'cap', text:`${HERO.given}ともっと仲良くなれそう。次に会ったとき、何か起きるかも`};
  if(LOOP_DONE){ PENDING_CAP = note; return Promise.resolve(); }
  return STAGE.push('notice', note);
}
function flushCapNotice(){
  if(!PENDING_CAP) return;
  const note = PENDING_CAP; PENDING_CAP = null;
  STAGE.push('notice', note);
}
function addLog(title, ctxLabel, input, notes, delta, before, after, lvB, lvA){
  const e = {t:'judge', title, ctx:ctxLabel, input, notes:notes.slice(), delta, before, after, lvB, lvA, hero:CURRENT_CHARACTER};
  tpush(e);
  if(DEBUG_VIEW.log) DEBUG_VIEW.log(e);
}
function setState(st){
  const L = S.loop; if(!L) return;
  L.state = st;
  if(st === 'reply' || st === 'question'){ L.lastState = st; setTimeout(() => askInput(st), 0); }
  else if(st === 'free') setTimeout(() => askInput(st), 0);
  else if(st === 'choice') setTimeout(askChoice, 0);
}
async function askInput(st){
  const L = S.loop;
  if(!L || L.state !== st) return;
  const text = await STAGE.push('input', {mode:st, hero:CURRENT_CHARACTER, left:L.inputsLeft, total: st === 'free' ? L.freeTurns || FREE_TURNS : INPUTS_PER_LOOP,
    prompt: st === 'free' ? `${HERO.given}と自由に話そう（好感度は動かない）` : st === 'question' ? `${HERO.given}に聞きたいことを書こう` : `${HERO.given}への返事を書こう`});
  while(S.loop && S.loop.busy) await tick();
  if(S.loop !== L || L.state !== st) return;
  /* フリー会話の「終わる」ボタン */
  if(text && typeof text === 'object' && text.end){ await freeEnd(); return; }
  TYPED_NEXT = true;
  const ok = await submitText(text);
  if(!ok){ TYPED_NEXT = false; if(S.loop === L && L.state === st) askInput(st); }
}
async function askChoice(){
  const L = S.loop;
  if(!L || L.state !== 'choice') return;
  const i = await STAGE.push('choose', {options:(PENDING_CHOICES || []).slice(), kind:L.choiceKind === 'free' ? 'free' : 'bond', prompt:''});
  while(S.loop && S.loop.busy) await tick();
  if(S.loop !== L || L.state !== 'choice') return;
  TYPED_NEXT = true;
  await onChoice(i);
}
function showChoices(texts){ PENDING_CHOICES = texts.slice(); }
function hideChoices(){ PENDING_CHOICES = null; }
function setFace(e){ if(CURRENT_CHARACTER) STAGE.push('show', {who:CURRENT_CHARACTER, face:e || 'normal'}); }
function renderStatus(){ if(DEBUG_VIEW.status) DEBUG_VIEW.status(); }
function renderTurns(){}
function renderMemos(){}
function renderMiss(){}
function save(){}
function tpush(entry){ S.transcript.push(entry); if(S.transcript.length > 3000) S.transcript.splice(0, 500); return entry; }
function refreshLogText(){}
function showLoopResult(r){ tpush({t:'result', text:`会話終了：好感度 ${r.startAff} → ${r.aff}／Lv${r.startLv} → Lv${r.lv}／別れ際の雰囲気：${r.mood}${r.bond ? '／3択の会話モード：' + r.bond : ''}`}); }
function afterLoop(r){ const f = LOOP_DONE; LOOP_DONE = null; if(f) f(r); }

/* 1回の会話（出会いの会話 → 会話フェーズか3択 → 別れ際）をして、終わるまで待つ */
function runLoop(opts){
  return new Promise(resolve => { LOOP_DONE = resolve; startLoop(opts); });
}

;
/* ===== game/game.js ===== */
/* =========================================================
   ゲームの進行：6日間の流れ（仕様書の3〜5章・10〜11章）
     1日目：中休み（拓海との会話・恋愛マスターの助言・3人の顔見せ）→ プロローグ → 放課後
     2〜5日目：朝（家で目覚める → 校庭で3人の誰かと偶然会う日もある → 教室）→ 放課後（デートの約束の日は、放課後②がおでかけ）
     6日目（土曜）：家で目覚める → 午前 → 午後 → 夏祭り（誰を探すか選ぶ）→ エンディング
     放課後・午前・午後：時間が流れる演出 → 主人公のひとこと → 行き先選択 → 場所に着いたときの判定 → 夜のまとめ
     行った場所に誰もいなかったときは、同じ時間帯のまま1回だけ選び直せる（教室で拓海のうわさを聞いたときは除く）
   ・画面に出すものは STAGE（game/bridge.js）に積む。会話は会話エンジンの startLoop を使う（runLoop）
   ・セーブできる区切りは「行き先選択の直前」。そのときの状態を snapshot() で取り、resumeGame(状態) で続きから始める
   ========================================================= */
const GAME_VERSION = 3;
const DAYS = 6;
const WEEK = ['', '月', '火', '水', '木', '金', '土'];
/* 時間帯：平日は放課後に2回、6日目（土曜）は午前と午後。id は時計（STORY.CLOCK）と時間が流れる演出（STORY.TIMEFLOW）の名前と同じ */
function slotsOf(day){
  return day < DAYS
    ? [{id:'after1', label:'放課後①', time:'放課後'}, {id:'after2', label:'放課後②', time:'夕方'}]
    : [{id:'am', label:'午前', time:'午前'}, {id:'pm', label:'午後', time:'午後'}];
}
const CLOCK_LABEL = {wake:'朝', school:'朝', noon:'中休み', after1:'放課後', after2:'放課後', night:'夜', holidayWake:'朝', am:'午前', pm:'午後', festival:'夜'};
/* ゲームの状態（ヒロインごとの好感度・仲良し度・記憶は、会話エンジンの S と S.chars にある） */
let GS = null;
function newGameState(name){
  return {v:GAME_VERSION, name, day:1, slot:0, promise:null, done:{}, met:[], metToday:[], ending:null, seq:0,
    clock:'noon', bg:'教室', time:'中休み', morning:1, atMap:false, advice:null, lastMorning:null,
    tried:[], lastMsg:{}, bondToday:[], lastHero:{}, inviteHinted:false,
    /* dayNotes：その日のヒロインごとの出来事（夜のメッセージを選ぶ）{event:{id, choice}, promise, mood}。bank：上限で入らなかった点数（次の段階に上がったら足す）。
       thanks：3択に合格した段階と日（次の日以降に会ったとき、お礼のひとこと） */
    dayNotes:{}, bank:{}, thanks:{},
    /* dates：行ったデート [{hero, place, day}]。cgOn：今CGを出しているか。warp：デバッグのワープ中（CGのid） */
    dates:[], cgOn:false, warp:null,
    /* festival：夏祭りの約束 {hero, day}（1人だけ）。replied：その夜にメッセージへ返事をしたヒロイン */
    festival:null, replied:[]};
}

/* ---------- ヒロインの切り替えと状態 ---------- */
function switchHero(id){
  if(CURRENT_CHARACTER !== id) useCharacter(id);
  if(!S.session) S.session = newSession({loopNo:0});
}
function heroState(id){
  if(id === CURRENT_CHARACTER) return {aff:S.aff, lv:S.lv, bondPassed:S.bondPassed};
  return (S.chars || {})[id] || freshHeroineState(characterData(id));
}
function heroLevel(id){ const st = heroState(id); return st.lv || lvFromAff(st.aff); }
/* 3人の状態を、はじめからにする */
function resetHeroes(){
  S.chars = {};
  STORY.HEROES.forEach(id => { S.chars[id] = freshHeroineState(characterData(id)); });
  const first = STORY.HEROES[0];
  CURRENT_CHARACTER = null;
  useCharacter(first);
  Object.assign(S, S.chars[first]);
  S.loop = null; S.transcript = []; S.tid = 0; S.recent = [];
}
/* 台本の場面で、ヒロインの好感度を動かす（上限で止まる。仲良し度の上下はお知らせする） */
function giveHero(id, delta){
  switchHero(id);
  const res = applyDelta(delta);
  /* 今の段階の上限で止まって入らなかった分は、次の段階に上がったときに足す（イベント・おでかけの答えがむだにならないように。15点まで） */
  const lost = delta > 0 ? delta - (res.after - res.before) : 0;
  if(lost > 0 && GS){ GS.bank = GS.bank || {}; GS.bank[id] = Math.min(15, (GS.bank[id] || 0) + lost); }
  addLog('イベント', '台本の場面', '', [`好感度 ${sign(delta)}`].concat(lost > 0 ? [`上限で入らなかった ${lost} 点は、次の段階に上がったときに足す`] : []), delta, res.before, res.after, res.lvB, res.lvA);
  if(res.lvA !== res.lvB) STAGE.push('notice', {kind:res.lvA > res.lvB ? 'up' : 'down', text:`${HERO.given}との仲：${LV_NAMES[res.lvB]} → ${LV_NAMES[res.lvA]}`});
  else if(lost >= 2) STAGE.push('notice', {kind:'cap', text:`${HERO.given}に気持ちは伝わった。仲良くなるきっかけがあれば、この分も届くはず`});
  else if(atCap() && delta > 0) pushCapNotice();
  return res;
}
/* 3択に合格して次の段階に上がったら、持ち越していた点数を足す */
function payBank(id){
  const b = GS && GS.bank ? GS.bank[id] || 0 : 0;
  if(b <= 0) return;
  GS.bank[id] = 0;
  switchHero(id);
  const res = applyDelta(b);
  addLog('イベント', '持ち越した気持ち', '', [`前の出来事で上限を超えていた ${b} 点を足す`], b, res.before, res.after, res.lvB, res.lvA);
  if(atCap()) pushCapNotice();
}
const dayNote = id => { GS.dayNotes = GS.dayNotes || {}; return (GS.dayNotes[id] = GS.dayNotes[id] || {}); };
function markMet(id, place, slotId){
  const sl = slotsOf(GS.day)[GS.slot];
  GS.met.push({day:GS.day, slot:slotId || (sl ? sl.id : ''), hero:id, place});
  if(!GS.metToday.includes(id)) GS.metToday.push(id);
}
const everMet = id => GS.met.some(m => m.hero === id);
/* メモ帳の画面（ティラノ版のメニュー）の中身：ヒロインごとに、はじめから知っていること・聞いたこと（答えの文）・まだ聞いていないこと・仲良し度・約束 */
function memoBook(){
  return STORY.HEROES.map(id => {
    const st = id === CURRENT_CHARACTER ? S : ((S.chars || {})[id] || {}), book = st.book || {}, d = characterData(id);
    const told = (book.told || []).map(x => String(x).split(':')[0]);
    const answers = Object.entries(book.answers || {}).map(([qid, a]) => ({id:qid, label:a.label, text:a.text}));
    const prof = Object.keys(((d.PROFILE || {}).answers) || {}), love = ['type', 'firstLove', 'idealDate', 'loveExp'];
    /* 軽い話題（趣味・好きな食べ物など）から先に並べる */
    const order = ['hobby', 'food', 'music', 'movieQ', 'bookQ', 'animal', 'drink', 'season', 'color', 'weekend', 'favPlace', 'pet', 'talent', 'goodSubject', 'badSubject', 'dislikeFood', 'scared', 'birthday', 'family', 'friends'];
    const rank = q => { const i = order.indexOf(q); return i < 0 ? 99 : i; };
    const notAsked = prof.filter(q => !told.includes(q) && !(book.answers || {})[q] && (heroLevel(id) >= 3 || !love.includes(q))).sort((a, b) => rank(a) - rank(b)).slice(0, 8)
      .map(q => (typeof HINT_WORDS !== 'undefined' && HINT_WORDS[q]) || q);
    return {id, name:STORY.CAST[id].name, full:STORY.CAST[id].full, lv:heroLevel(id), lvName:LV_NAMES[heroLevel(id)], met:everMet(id),
      intro:(STORY.MEMO_INTRO || {})[id] || '', answers, notAsked, promise:GS && GS.promise && GS.promise.hero === id ? `${whenLabel(GS.promise.day)}の放課後、${GS.promise.place}` : null,
      festival:!!(GS && GS.festival && GS.festival.hero === id)};
  });
}
/* 会話エンジンの話題の条件：雨の日（3日目の放課後②＝夕立のイベントの時間）だけ雨の話題を出す。デートの約束をした相手は週末の予定を聞かない */
function isRainy(){ return !!GS && GS.day === 3 && (slotsOf(GS.day)[GS.slot] || {}).id === 'after2'; }
function hasPromise(){ return !!(GS && GS.promise && GS.promise.hero === CURRENT_CHARACTER); }

/* ---------- 時計と場面 ---------- */
/* 画面の左上の時計（日付・曜日・時刻）を変える */
function setClock(key){
  GS.clock = key;
  const c = STORY.CALENDAR[GS.day] || {date:'', week:''};
  STAGE.push('clock', {day:GS.day, date:c.date, week:c.week, time:STORY.CLOCK[key] || '', label:CLOCK_LABEL[key] || ''});
}
/* 背景を変える（今いる場所と時間帯を覚えておく） */
function setScene(bg, time, label, extra){
  GS.bg = bg; GS.time = time || GS.time;
  STAGE.push('scene', Object.assign({bg, time:GS.time, label:label || ''}, extra || {}));
}
/* 時間が流れる演出（画面が暗くなり、時計が進み、チャイムが鳴る）。終わったら時計を進める */
async function timeflow(key){
  const c = STORY.CALENDAR[GS.day] || {date:'', week:''};
  /* key：どの時間帯へ進むか（放課後①のときだけ、学校のチャイムが鳴る。host.js の flowC） */
  await STAGE.push('timeflow', {key, from:STORY.CLOCK[GS.clock] || '', to:STORY.CLOCK[key] || '', caption:STORY.TIMEFLOW[key] || '', date:c.date, week:c.week, label:CLOCK_LABEL[key] || ''});
  setClock(key);
}
const placeLabel = (sl, place) => `${(STORY.CALENDAR[GS.day] || {}).date || ''}（${WEEK[GS.day]}）${sl ? sl.label : ''}${place ? '・' + place : ''}`;

/* ---------- セーブ（行き先選択の直前の状態） ---------- */
function snapshot(){
  const chars = Object.assign({}, S.chars || {});
  if(CURRENT_CHARACTER) chars[CURRENT_CHARACTER] = Object.fromEntries(HEROINE_STATE_KEYS.map(k => [k, S[k]]));
  GS.seq++;
  return JSON.parse(JSON.stringify({v:GAME_VERSION, gs:GS, cur:CURRENT_CHARACTER, chars, name:S.name, hints:S.hints, saved:Date.now()}));
}
function restore(snap){
  const d = JSON.parse(JSON.stringify(snap));
  GS = Object.assign(newGameState(d.name), d.gs);
  S.name = d.name || GS.name; S.hints = d.hints !== false; S.gate = true; S.meetOn = true; S.deepOn = true; S.beatOn = true; S.freeOn = true;
  S.chars = d.chars || {};
  const cur = d.cur || STORY.HEROES[0];
  CURRENT_CHARACTER = null;
  useCharacter(cur);
  Object.assign(S, S.chars[cur] || freshHeroineState(characterData(cur)));
  S.loop = null; S.transcript = []; S.tid = 0;
}
/* セーブの一覧に出す説明 */
function snapshotLabel(snap){
  const g = snap.gs, sl = slotsOf(g.day)[g.slot] || {label:''}, c = STORY.CALENDAR[g.day] || {date:''};
  return `${c.date}（${WEEK[g.day]}）${sl.label}`;
}

/* ---------- 文章の行を流す ----------
   opt（省略できる）：skipBg「@bg」の行を飛ばす（背景はゲームの進行が出すとき）、hero 主人公の決まったひとこと（heroSays）、single 1つの文（obj[key]）。
   文章の行には src（台本のどの並びの何番目か）を付ける。ティラノ版の「文章を直す（デバッグ）」が使う（台本の並びを、写しではなくそのまま渡すこと） */
async function playLines(lines, vars, opt){
  const v = Object.assign({name:S.name}, vars || {});
  opt = opt || {};
  let last = Promise.resolve();
  const list = lines || [];
  /* 「@noshow」のあとは、この場面の終わりまで立ち絵を出さない（浴衣の場面など、立ち絵の服と合わないとき。CGだけを見せる。2026-10-27） */
  let noShow = false;
  for(let idx = 0; idx < list.length; idx++){
    const raw = list[idx];
    const ln = fill(raw, v);
    const src = opt.hero ? Object.assign({fmt:'hero'}, opt.hero) : opt.single ? Object.assign({fmt:'story', single:true, raw}, opt.single) : {arr:list, i:idx, raw, fmt:'story', batch:true};
    let m;
    if((m = /^@bg\s+(.+)$/.exec(ln))){ if(!opt.skipBg) setScene(m[1].trim()); continue; }
    if(/^@noshow$/.test(ln)){ noShow = true; continue; }
    if((m = /^@show\s+(\w+)\s+(\w+)$/.exec(ln))){ if(!noShow) STAGE.push('show', {who:m[1], face:m[2]}); continue; }
    if((m = /^@hide\s+(\S+)$/.exec(ln))){ STAGE.push('hide', {who:m[1]}); continue; }
    if((m = /^@bgm\s+(.+)$/.exec(ln))){ STAGE.push('bgm', {name:m[1].trim()}); continue; }
    if((m = /^@se\s+(.+)$/.exec(ln))){ STAGE.push('se', {name:m[1].trim()}); continue; }
    if((m = /^@cg\s+(\S+)$/.exec(ln))){ if(m[1] === 'off') cgOff(); else showCg(m[1]); continue; }
    /* 人物のセリフ（主人公・ヒロイン・拓海など）は、会話の記録（S.transcript）にも残す。地の文は残さない */
    if((m = /^([np])\|(.*)$/.exec(ln))){ last = STAGE.push('line', {who:m[1], name:charaName(m[1]), text:m[2], src}); if(m[1] === 'p') tpush({t:'p', text:m[2]}); continue; }
    if((m = /^(\w+):(\w+)\|(.*)$/.exec(ln))){
      if(!noShow) STAGE.push('show', {who:m[1], face:m[2]});
      last = STAGE.push('line', {who:m[1], name:charaName(m[1]), face:m[2], text:m[3], src});
      tpush({t:'s', who:m[1], name:charaName(m[1]), e:m[2], text:m[3]});
      continue;
    }
    last = STAGE.push('line', {who:'n', name:'', text:ln, src});
  }
  return last;
}

/* ---------- 文章を直す（デバッグ。ティラノ版の「✎ 文章を直す」） ----------
   画面に出した行の src：{arr（台本の並び）, i, raw（台本に書いてあるとおりの行）, fmt, batch}。fmt：'story'（"人物:表情|文"・"n|"・"p|"）・'char'（ヒロインの台本 "表情|文"）・'hero'（主人公のひとことの候補）。
   batch：その場面の行がもう全部、画面の順番待ちに入っている（game.js の playLines）。入っていないのは会話エンジンの台本（1行ずつ流す）。
   single：並びではない1つの文（{obj, key}）。直すことだけできる。
   流れ：画面が textEditPrepare で op（台本に書きこむ内容）を作る → 開発用のサーバー（tools/dev-server.js）が台本のファイルに書きこむ →
   textEditApply で、今遊んでいるゲームの台本も同じように直す（次にその場面を見たときから反映。後ろに足した行は、すぐ次に出す） */
function textEditIndex(src){
  const a = src && src.arr;
  if(!a) return -1;
  if(a[src.i] === src.raw) return src.i;
  let best = -1;
  a.forEach((x, k) => { if(x === src.raw && (best < 0 || Math.abs(k - src.i) < Math.abs(best - src.i))) best = k; });
  return best;
}
function textEditPrepare(src, type, lines){
  if(!src) return null;
  const op = {type, raw:src.raw, lines:(lines || []).map(String), fmt:src.fmt};
  if(src.single){ op.single = true; return op; }
  const i = textEditIndex(src);
  if(i < 0) return null;
  op.prev = i > 0 ? src.arr[i - 1] : null;
  op.next = i < src.arr.length - 1 ? src.arr[i + 1] : null;
  /* 並び全体（前後の行が同じ場所が何か所もあるとき、台本のどこかを見分けるのに使う） */
  op.list = src.arr.slice();
  return op;
}
/* 今遊んでいるゲームの台本を直す。返り値：すぐに画面に出す命令（場面の行がもう順番待ちに入っているとき、後ろに足した行の分） */
function textEditApply(src, op){
  if(src.single){ if(op.type === 'edit'){ src.obj[src.key] = op.lines[0]; src.raw = op.lines[0]; } return []; }
  const i = textEditIndex(src), a = src.arr;
  if(i < 0) return [];
  if(op.type === 'edit'){ a[i] = op.lines[0]; src.raw = op.lines[0]; src.i = i; return []; }
  if(op.type === 'after'){ a.splice(i + 1, 0, ...op.lines); src.i = i; return src.batch ? textEditCmds(a, i + 1, op.lines.length) : []; }
  if(op.type === 'before'){ a.splice(i, 0, ...op.lines); src.i = i + op.lines.length; return []; }
  if(op.type === 'delete'){ a.splice(i, 1); src.i = i - 1; src.deleted = true; }
  return [];
}
/* 後ろに足した行を、すぐに画面に出す命令にする（playLines と同じ書き方。画面の側が順番待ちの先頭に入れる） */
function textEditCmds(a, start, n){
  const v = {name:S.name}, out = [];
  for(let k = start; k < start + n; k++){
    const raw = a[k], ln = fill(raw, v), src = {arr:a, i:k, raw, fmt:'story', batch:true};
    let m;
    if(/^@/.test(ln)) continue;
    if((m = /^([np])\|(.*)$/.exec(ln))) out.push({type:'line', who:m[1], name:charaName(m[1]), text:m[2], src});
    else if((m = /^(\w+):(\w+)\|(.*)$/.exec(ln))){ out.push({type:'show', who:m[1], face:m[2]}); out.push({type:'line', who:m[1], name:charaName(m[1]), face:m[2], text:m[3], src}); }
    else out.push({type:'line', who:'n', name:'', text:ln, src});
  }
  return out;
}
/* 台本に書きこめなかった直し（サーバーの pending）や、元に戻した直しを、今遊んでいるゲームの台本に当てる。
   台本（STORY と3人のキャラデータ）の中から、op の行と前後が合う並びを探して直す。reverse：元に戻す（直したあとの形から、直す前の形にする） */
function textEditReplay(op, reverse){
  const before = op.type === 'edit' ? [op.raw] : op.type === 'after' ? [op.raw] : op.type === 'before' ? [op.raw] : [op.raw];
  const after = op.type === 'edit' ? [op.lines[0]] : op.type === 'after' ? [op.raw].concat(op.lines) : op.type === 'before' ? op.lines.concat([op.raw]) : [];
  const find = reverse ? after : before, put = reverse ? before : after;
  const seen = new Set();
  const visit = x => {
    if(!x || typeof x !== 'object' || seen.has(x)) return false;
    seen.add(x);
    if(Array.isArray(x)){
      for(let i = 0; i + find.length <= x.length; i++){
        if(op.single || !find.length) break;
        if(!find.every((f, k) => x[i + k] === f)) continue;
        const prev = i > 0 ? x[i - 1] : null, next = i + find.length < x.length ? x[i + find.length] : null;
        if(op.prev !== undefined && prev !== op.prev) continue;
        if(op.next !== undefined && next !== op.next) continue;
        x.splice(i, find.length, ...put);
        return true;
      }
      return x.some(visit);
    }
    if(op.single) for(const k of Object.keys(x)) if(x[k] === find[0]){ x[k] = put[0]; return true; }
    return Object.values(x).some(visit);
  };
  /* 消した行を戻すとき（reverse の delete）は、前後の行のあいだに入れる */
  if(reverse && op.type === 'delete'){
    const visitDel = x => {
      if(!x || typeof x !== 'object' || seen.has(x)) return false;
      seen.add(x);
      if(Array.isArray(x)){
        for(let i = 0; i <= x.length; i++){
          const prev = i > 0 ? x[i - 1] : null, next = i < x.length ? x[i] : null;
          if(prev === op.prev && next === op.next && (prev !== null || next !== null)){ x.splice(i, 0, op.raw); return true; }
        }
        return x.some(visitDel);
      }
      return Object.values(x).some(visitDel);
    };
    return [STORY].concat(STORY.HEROES.map(h => characterData(h))).some(visitDel);
  }
  return [STORY].concat(STORY.HEROES.map(h => characterData(h))).some(visit);
}
const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- スチルCG（game/art.js の CG_LIST）。画面の側は 'cg' の命令で、立ち絵の上・メッセージ枠の下に絵を重ねる ---------- */
function showCg(id){
  const c = typeof cgArt === 'function' ? cgArt(id) : null;
  if(GS) GS.cgOn = true;
  STAGE.push('cg', {id, title:c ? c.title : id, file:c ? c.file : '', debug:!!(GS && GS.warp)});
}
function cgOff(){
  if(!GS || !GS.cgOn) return;
  GS.cgOn = false;
  STAGE.push('cg', {off:true});
}
/* 3択に合格した瞬間（会話エンジンの finishBond から呼ばれる）：on なら、上がった先の段階のCGを出す。終わったら消す */
function onBondCg(lv, on){ if(on) showCg(`bond_${CURRENT_CHARACTER}_${lv}`); else cgOff(); }
/* 会話エンジンの台本の「@cg」（3択の台本の中で使うとき） */
function onSceneCg(arg){ if(arg === 'off') cgOff(); else showCg(arg); }
/* 会話エンジンの台本の「@se 名前」（3択の台本の中で効果音を鳴らすとき。「@se stop」でくり返しの音を止める） */
function onSceneSe(name){ STAGE.push('se', {name}); }
/* ヒロインの曲（BGM）：会っている間（出会いの会話・会話・3択・イベント・おでかけ・エンディング）は、そのヒロインの曲を流す。
   場所の曲より先に流れる（ティラノ版の host.js の HK.bgm）。null で場所の曲に戻す */
function heroBgm(id){ STAGE.push('bgm', {hero:id || null}); }
/* 場面の曲（BGM）：エンディング・3択の会話モード。ヒロインの曲・場所の曲より先に流れる（曲のファイルがまだないときは、画面の側が今までどおりの曲を流す）。
   null で戻す。同じなら命令を出さない */
function sceneBgm(name){
  if(!GS || (GS.sceneBgm || null) === (name || null)) return;
  GS.sceneBgm = name || null;
  STAGE.push('bgm', {scene:GS.sceneBgm});
}
/* デバッグのワープ中は、3択の正解に印を付ける（会話エンジンの askBond から呼ばれる） */
function debugMarkOk(){ return !!(GS && (GS.warp || (GS.free && GS.free.mark))); }
/* デートの日の言い方：今日・明日・水曜日 */
function whenLabel(day){ return !GS || day == null ? '' : day === GS.day ? '今日' : day === GS.day + 1 ? '明日' : `${WEEK[day]}曜日`; }
/* 主人公の決まったひとこと（STORY.HERO_LINES の候補から選ぶ）。同じ候補の中で前に選んだものは続けて選ばない。
   最後の日（土曜）は「明日」が入るものを選ばない */
function heroSays(list, vars){
  if(!list || !list.length) return Promise.resolve();
  let pool = GS && GS.day === DAYS ? list.filter(t => !t.includes('明日')) : list.slice();
  if(!pool.length) pool = list.slice();
  const key = list[0], last = GS && GS.lastHero ? GS.lastHero[key] : null;
  const fresh = pool.filter(t => t !== last);
  const t = pickOne(fresh.length ? fresh : pool);
  if(GS && GS.lastHero) GS.lastHero[key] = t;
  return playLines(['p|' + t], vars, {hero:{arr:list, i:list.indexOf(t), raw:t}});
}
const byDay = (v, day) => Array.isArray(v) ? v : (v || {})[day] || [];
/* 選択肢つきの台本の場面（イベント・おでかけ）。選んだ答えの好感度を、そのヒロインに足す */
async function playChoiceScene(hero, sc, vars, opt){
  await playLines(sc.lines, vars, opt);
  if(sc.choice){
    const opts = sc.choice.options;
    const i = await STAGE.push('choose', {options:opts.map(o => fill(o.text, Object.assign({name:S.name}, vars))), prompt:sc.choice.prompt || '', kind:'scene'});
    const o = opts[i] || opts[0];
    await playLines(o.lines, vars);
    if(o.delta) giveHero(hero, o.delta);
    await playLines(sc.after, vars);
    return opts[i] ? i : 0;
  }
  await playLines(sc.after, vars);
  return -1;
}

/* ---------- ゲームの始まり：1日目の中休み → プロローグ ---------- */
async function newGame(name, opts){
  GS = newGameState(name || '悠斗');
  S.name = GS.name; S.gate = true; S.meetOn = true; S.deepOn = true; S.beatOn = true; S.freeOn = true; S.hints = true;
  resetHeroes();
  setClock('noon');
  setScene('教室', '中休み', placeLabel({label:'中休み'}, '教室'));
  /* 2周目から：始まり（中休み・拓海の助言・顔見せ・プロローグ）を飛ばす。助言は聞いたことにする */
  if(opts && opts.skipIntro){
    GS.advice = true;
    setScene('教室', '中休み', 'プロローグ', {full:true});
    await playLines(STORY.INTRO_SKIP);
    return mainLoop();
  }
  await playLines(STORY.INTRO_NOON);
  const A = STORY.ADVICE;
  const i = await STAGE.push('choose', {options:[A.yes.text, A.no.text], prompt:A.prompt, kind:'advice'});
  GS.advice = i === 0;
  await playLines(i === 0 ? A.yes.lines : A.no.lines);
  await playLines(STORY.INTRO_HEROES);
  setScene('教室', '中休み', 'プロローグ', {full:true});
  await playLines(STORY.PROLOGUE);
  return mainLoop();
}
async function resumeGame(snap){
  restore(snap);
  return mainLoop();
}

/* ---------- 朝：家で目覚める → 校庭で3人の誰かと偶然会う（会わない日もある）→ 教室へ。土曜は家で目覚めるだけ ---------- */
async function morning(){
  if(GS.day === 1) return;
  const holiday = GS.day === DAYS;
  STAGE.push('hide', {who:'*'});
  setClock(holiday ? 'holidayWake' : 'wake');
  setScene('自分の部屋', '朝', placeLabel({label:'朝'}, '自分の部屋'));
  await heroSays(STORY.HERO_LINES.wake[GS.day]);
  if(holiday) return;
  await heroSays(byDay(STORY.HERO_LINES.leave, GS.day));
  setClock('school');
  setScene('校庭', '朝', placeLabel({label:'朝'}, '校庭'));
  await playLines(byDay(STORY.MORNING_ARRIVE, GS.day), null, {skipBg:true});
  if(Math.random() < STORY.MORNING_RATE){
    const hero = pickOne(STORY.HEROES);
    const opts = STORY.MORNING_MEET[hero][meetBand(heroLevel(hero))];
    /* 前の朝と同じ台本は避ける */
    const fresh = opts.filter((x, k) => GS.lastMorning !== `${hero}${meetBand(heroLevel(hero))}${k}`);
    const k = opts.indexOf(pickOne(fresh.length ? fresh : opts));
    GS.lastMorning = `${hero}${meetBand(heroLevel(hero))}${k}`;
    heroBgm(hero);
    await playLines(opts[k]);
    giveHero(hero, STORY.MORNING_BONUS);
    markMet(hero, '校庭', 'morning');
    STAGE.push('hide', {who:'*'});
    heroBgm(null);
  } else {
    await heroSays(STORY.HERO_LINES.noMeet);
  }
  await playLines(STORY.MORNING_TO_CLASS);
}

/* ---------- 1日の流れ（6日目の夜まで） ---------- */
async function mainLoop(){
  while(GS.day <= DAYS){
    const slots = slotsOf(GS.day);
    if(!GS.atMap && GS.slot === 0 && GS.morning !== GS.day){ await morning(); GS.morning = GS.day; }
    let wentHome = false;
    while(GS.slot < slots.length){
      const sl = slots[GS.slot];
      if(GS.atMap){
        /* セーブした行き先選択から再開：時計と背景だけ戻す */
        setClock(sl.id);
        setScene(GS.bg, sl.time, placeLabel(sl));
      } else {
        await timeflow(sl.id);
        /* デートの約束の日の放課後②：行き先を選ばずに、おでかけ */
        if(sl.id === 'after2' && GS.promise && GS.promise.day === GS.day){
          await dateOuting(sl);
          GS.slot++;
          continue;
        }
        /* 前の版のセーブ（約束に日がない）：6日目の午前におでかけ */
        if(GS.day === DAYS && sl.id === 'am' && GS.promise && !GS.promise.day && !GS.done.outing){
          await dateOuting(sl);
          GS.done.outing = true; GS.slot++;
          continue;
        }
        if(sl.id === 'after1') setScene('教室', sl.time, placeLabel(sl, '教室'));
        else setScene(GS.bg, sl.time, placeLabel(sl, GS.bg === '自分の部屋' ? '' : GS.bg));
        STAGE.push('hide', {who:'*'});
        await heroSays(STORY.HERO_LINES.preMap[sl.id]);
      }
      GS.atMap = true;
      const snap = snapshot();
      const place = await STAGE.push('map', {day:GS.day, week:WEEK[GS.day], date:(STORY.CALENDAR[GS.day] || {}).date, time:STORY.CLOCK[sl.id], slot:sl, places:placesFor(GS.day, sl), retry:GS.tried.length > 0, snapshot:snap, label:snapshotLabel(snap)});
      GS.atMap = false;
      const r = await arrive(place, sl);
      if(r === 'home'){ GS.tried = []; wentHome = true; break; }
      /* 誰もいなかった・二人の話を見ていただけ：同じ時間帯のまま、1回だけ選び直せる（行った場所は選べない） */
      if((r === 'nobody' || r === 'watched') && !GS.tried.length){
        GS.tried.push(place);
        if(r === 'nobody') await heroSays(STORY.HERO_LINES.repick);
        GS.atMap = true;
        continue;
      }
      GS.tried = [];
      GS.slot++;
    }
    if(GS.day === DAYS) break;
    await night();
    GS.day++; GS.slot = 0; GS.metToday = []; GS.bondToday = []; GS.dayNotes = {};
  }
  return festival();
}
/* 行き先選択に出す場所（場所を選ぶと、絵と説明が出る）。tried：選び直しのとき、さっき行った（誰もいなかった）場所 */
function placesFor(day, sl){
  const key = day === DAYS ? (sl && sl.id === 'pm' ? 'holidayPm' : 'holiday') : sl && sl.id === 'after2' ? 'evening' : 'after';
  const tried = (GS && GS.tried) || [];
  /* デートの約束の日の放課後①は、家に帰れない（放課後②がおでかけのため） */
  const dateToday = !!(GS && GS.promise && GS.promise.day === day && sl && sl.id === 'after1');
  return STORY.PLACES.filter(p => (day < DAYS || !STORY.CLOSED_ON_HOLIDAY.includes(p.id)) && !(dateToday && p.home)).map(p => ({
    id:p.id, area:p.area, note:p.note, home:!!p.home, img:p.home ? '自分の部屋' : p.id, tried:tried.includes(p.id),
    desc:(p.desc || {})[key] || (key === 'holidayPm' && (p.desc || {}).holiday) || (p.desc || {}).after || p.note}));
}
/* その時間帯に、その場所にいるヒロイン */
function heroesAt(day, slotId, place){
  const s = (STORY.SCHEDULE[day] || {})[slotId] || {};
  return STORY.HEROES.filter(h => s[h] === place);
}

/* ---------- 場所に着いたときの判定（仕様書5章） ---------- */
async function arrive(place, sl){
  const P = STORY.PLACES.find(p => p.id === place) || {id:place};
  if(P.home){
    STAGE.push('hide', {who:'*'});
    await playLines(STORY.HOME);
    await heroSays(STORY.HERO_LINES.home);
    return 'home';
  }
  setScene(place, sl.time, placeLabel(sl, place));
  STAGE.push('hide', {who:'*'});
  /* 割り込みイベント：その時間帯に、そのヒロインがいる場所へ行ったとき */
  const ev = STORY.EVENTS.find(e => !GS.done[e.id] && e.when.day === GS.day && e.when.slot === sl.id && heroesAt(GS.day, sl.id, place).includes(e.hero));
  if(ev) return runEvent(ev, place);
  const here = heroesAt(GS.day, sl.id, place);
  if(!here.length){
    if(place === '教室'){ await rumor(sl); return 'ok'; }
    await playLines(pickOne(STORY.NOBODY[place] || [["n|誰もいなかった。"]]));
    await heroSays(STORY.HERO_LINES.nobody[place]);
    return 'nobody';
  }
  let hero = here[0];
  if(here.length >= 2){
    const names = here.map(h => STORY.CAST[h].name);
    /* 2人を並べて見せる（ティラノ版は自動で左右に並ぶ） */
    here.forEach(h => STAGE.push('show', {who:h, face:'normal'}));
    await playLines(STORY.BOTH.lines, {a:names[0], b:names[1]});
    const i = await STAGE.push('choose', {options:here.map(h => `${STORY.CAST[h].name}と話す`), prompt:STORY.BOTH.prompt, kind:'who'});
    hero = here[i] || here[0];
    const other = here.find(h => h !== hero);
    STAGE.push('hide', {who:other});
    await playLines(STORY.BOTH.left, {other:STORY.CAST[other].name});
    STAGE.push('hide', {who:'*'});
  }
  /* デートをした次の日に、その相手に会った（1回だけ） */
  const last = (GS.dates || [])[(GS.dates || []).length - 1];
  if(last && last.hero === hero && last.day === GS.day - 1 && !last.told){
    last.told = true;
    await playLines(STORY.AFTER_OUTING, {hero:STORY.CAST[hero].name, place:last.place});
  }
  await talk(hero, place, sl);
  return 'ok';
}
/* イベントの場面：選択肢つき（答えの好感度をそのヒロインに足す）か、見ているだけ（watch：主人公は話に入らない。会ったことにしない）。
   CGは台本の「@cg」で出し、場面の終わりで消す */
async function runEvent(ev, place){
  GS.done[ev.id] = true;
  if(ev.watch){
    await playChoiceScene(ev.hero, ev);
    cgOff();
    STAGE.push('hide', {who:'*'});
    return 'watched';
  }
  markMet(ev.hero, place);
  heroBgm(ev.hero);
  const ci = await playChoiceScene(ev.hero, ev);
  cgOff();
  dayNote(ev.hero).event = {id:ev.id, choice:Math.max(0, ci)};
  STAGE.push('hide', {who:'*'});
  heroBgm(null);
  return ev.endsDay ? 'home' : 'ok';
}

/* ヒロインと会う：出会いの会話 → 会話フェーズか3択の会話モード →（フリー会話）→ 別れ際（会話エンジン）→ 主人公の返事。
   週末の誘いは、フリー会話の中で自分の言葉でする（onDateInvite）
   別れ際の前のひとことは、場面に合わせる（学校の放課後①：after、放課後②：evening、町の場所：town、土曜：holiday） */
async function talk(id, place, sl, extra){
  switchHero(id);
  heroBgm(id);
  S.session.loopNo++;
  markMet(id, place);
  S.lastDay = GS.day === DAYS;
  const P = STORY.PLACES.find(p => p.id === place) || {};
  const slot = GS.day === DAYS ? 'holiday' : P.area === '学校' ? (sl.id === 'after2' ? 'evening' : 'after') : 'town';
  /* 3択に合格した次の日以降、はじめて会ったとき：出会いの会話のあとにお礼のひとこと（3択の会話になるときは言わない） */
  const th = (GS.thanks || {})[id], thanks = th && th.day < GS.day ? ((STORY.BOND_THANKS || {})[id] || {})[th.lv] : null;
  if(th && th.day < GS.day) delete GS.thanks[id];
  /* extra：会話エンジンに渡す設定を足す（デバッグの自由行動：すぐフリー会話・フリー会話の回数） */
  const res = await runLoop(Object.assign({scene:`${GS.day}日目・${sl.time}の${place}`, place, mode:'random', topic:'random', slot, afterMeet:thanks || null}, extra || {}));
  dayNote(id).mood = res.mood;
  /* その日の会話が言い合いになった（からかった・意見に反対した）：夜のメッセージを MESSAGES_BANTER から選ぶ */
  if(res.banter) dayNote(id).banter = true;
  if(res.bond === '合格'){ GS.thanks = GS.thanks || {}; GS.thanks[id] = {lv:heroLevel(id), day:GS.day}; payBank(id); }
  const HL = STORY.HERO_LINES;
  if(res.bond) await heroSays(res.bond === '合格' ? HL.bondPass : HL.bondFail);
  else if(!res.playerBye){
    /* 話がうまくいって、言い合いにもなった日は goodBanter（麗華の「引き分けにしといてやるよ」など）があればそちら */
    const fw = HL.farewell[id] || {};
    await heroSays((res.mood === 'good' && res.banter && fw.goodBanter) || fw[res.mood] || []);
  }
  /* 「もっと仲良くなれそう」のお知らせは、会話が終わってから出す */
  flushCapNotice();
  if(res.bond === '合格' && !GS.bondToday.includes(id)) GS.bondToday.push(id);
  STAGE.push('hide', {who:'*'});
  sceneBgm(null);
  heroBgm(null);
  return res;
}
/* 3択の会話モードの始まり（会話エンジンの startLoop から呼ばれる）。
   場面の場所（scene.place）が今いる場所と違えば、つなぎの文（土曜は moveHoliday があればそちら）を流して、背景と場所の表示を移す。
   その場所でこのヒロインに前にも会っていて、2回目以降の始まり（introAgain）があれば、その行の並びを返す */
async function onBondStart(scene, place){
  /* 3択の場面の曲（その会話の終わりまで。talk の終わりで戻す） */
  sceneBgm('3択');
  const id = CURRENT_CHARACTER, sl = slotsOf(GS.day)[GS.slot] || {id:'', time:GS.time, label:''};
  const to = scene.place || place;
  const before = GS.met.some(m => m.hero === id && m.place === to && !(m.day === GS.day && m.slot === sl.id));
  if(to !== place){
    await playLines((GS.day === DAYS && scene.moveHoliday) || scene.move || [], {from:place});
    setScene(scene.bg || to, sl.time, placeLabel(sl, to));
    STAGE.push('hide', {who:'*'});
    markMet(id, to);
    if(S.loop) S.loop.place = to;
  } else if(scene.bg){
    /* 同じ場所でも、場面の背景が別にあれば（駅前 → 駅裏の高架下）そちらにする */
    setScene(scene.bg, sl.time, placeLabel(sl, to));
    STAGE.push('hide', {who:'*'});
  }
  return before && scene.introAgain ? scene.introAgain : null;
}
/* 台本の「@bg 場所」（3択の問題の途中で場所が変わるとき。会話エンジンの playLine から呼ばれる） */
function onSceneBg(name){
  /* すでにその背景なら何もしない（3択で、どの問題が出ても場所が変わるように、2つの問題に同じ「@bg」を書くことがある） */
  if(GS.bg === name) return;
  const sl = slotsOf(GS.day)[GS.slot] || {time:GS.time, label:''};
  setScene(name, sl.time || GS.time, placeLabel(sl, name));
}
/* フリー会話でデートに誘われたとき（会話エンジンの handleFree から呼ばれる）。
   条件：仲良し度が友達以上・2〜4日目（火〜木曜）・まだ約束がない（約束は同時に1つまで。デートが終われば、また誘える）。
   満たさないときは、理由ごとの言い方でやんわり断る（点数は変わらない）。
   行き先：文に入っていればそのまま（「映画」は映画館）。入っていなければ「どこ行くの？」、3つ以外の場所なら「そこはちょっと…」と言って、3つから選ぶ。
   いつ：誘った次の日〜金曜（文に「明日」「水曜」などがあればその日。選べる日が1日だけなら聞かない）。その日の放課後②がおでかけになる。
   返り値 {ok, place, day, note}（note は判定の記録に残す説明） */
async function onDateInvite(text){
  const id = CURRENT_CHARACTER, F = STORY.INVITE.free, t = String(text || '').normalize('NFKC');
  const why = GS.promise ? (GS.promise.hero === id ? 'promisedSelf' : 'promised') : GS.day >= DAYS ? 'sat' : heroLv() < 3 ? 'lv' : GS.day < 2 ? 'early' : GS.day >= DAYS - 1 ? 'fri' : null;
  if(why){
    await playLines(F.no[why][id], {place:GS.promise ? GS.promise.place : '', when:GS.promise ? whenLabel(GS.promise.day) : ''});
    const label = {promisedSelf:'このヒロインともう約束している', promised:'もうほかのヒロインと約束している', sat:'今日が土曜日', lv:'仲良し度が友達より下', early:'まだ1日目', fri:'今日が金曜日（平日の放課後が残っていない）'}[why];
    return {ok:false, note:`デートの誘い：断られた（${label}）。点数は変わらない`};
  }
  const places = STORY.OUTING_PLACES;
  let place = places.find(p => t.includes(p)) || (/映画/.test(t) ? '映画館' : null);
  if(!place){
    const other = F.otherPlaces.find(w => t.includes(w));
    await playLines(other ? F.other[id] : F.ask[id], {place:other || ''});
    const options = places.map(p => fill(F.option, {place:p})).concat([F.skip]);
    const i = await STAGE.push('choose', {options, prompt:F.prompt, kind:'invite'});
    addPlayer(options[i == null ? options.length - 1 : i]);
    if(i == null || i >= places.length){ await playLines(F.skipped[id]); return {ok:false, note:'デートの誘い：行き先を選ばずにやめた'}; }
    place = places[i];
  }
  /* いつ行くか */
  const days = [];
  for(let d = GS.day + 1; d < DAYS; d++) days.push(d);
  const wm = /([月火水木金])曜/.exec(t);
  let day = /明日/.test(t) ? GS.day + 1 : wm ? WEEK.indexOf(wm[1]) : null;
  if(!days.includes(day)) day = null;
  if(day == null){
    if(days.length === 1) day = days[0];
    else {
      await playLines(F.when[id], {place});
      const options = days.map(d => fill(F.whenOption, {when:whenLabel(d)}));
      const i = await STAGE.push('choose', {options, prompt:F.whenPrompt, kind:'inviteDay'});
      day = days[i] != null ? days[i] : days[0];
      addPlayer(options[days.indexOf(day)]);
    }
  }
  GS.promise = {hero:id, place, day};
  dayNote(id).promise = true;
  await playLines(STORY.INVITE.reply[id], {place, when:whenLabel(day)});
  STAGE.push('notice', {kind:'promise', text:fill(STORY.INVITE.notice, {hero:STORY.CAST[id].name, place, when:whenLabel(day)})});
  return {ok:true, place, day, note:`デートの約束：${WEEK[day]}曜日の放課後②に${place}`};
}
/* 親友のうわさ：まだ今日会っていないヒロインから1人選び、次の時間帯（なければ明日）にいる場所を教える */
async function rumor(sl){
  await playLines(pickOne(STORY.RUMOR.open));
  const slots = slotsOf(GS.day), next = slots[GS.slot + 1];
  let when = null, day = GS.day, slotId = null;
  if(next){ when = '今日このあと'; slotId = next.id; }
  else if(GS.day < DAYS){ day = GS.day + 1; slotId = slotsOf(day)[0].id; when = day === DAYS ? '明日の午前' : '明日の放課後すぐ'; }
  if(!slotId){ await playLines(STORY.RUMOR.none); await playLines(STORY.RUMOR.close); return; }
  /* 誰のうわさを聞くか選ぶ（「誰でもいい」なら、今日まだ会っていない人から） */
  const RP = STORY.RUMOR.pick;
  const pi = RP ? await STAGE.push('choose', {options:STORY.HEROES.map(h => fill(RP.option, {hero:STORY.CAST[h].name})).concat([RP.any]), prompt:RP.prompt, kind:'rumor'}) : null;
  const cands = STORY.HEROES.filter(h => !GS.metToday.includes(h));
  const hero = STORY.HEROES[pi] || pickOne(cands.length ? cands : STORY.HEROES);
  const place = STORY.SCHEDULE[day][slotId][hero];
  await playLines(STORY.RUMOR.hero[hero], {when, place});
  if(!GS.advice && !GS.inviteHinted){ GS.inviteHinted = true; await playLines(STORY.RUMOR.inviteHint); }
  await heroSays(STORY.HERO_LINES.rumorThanks);
  await playLines(STORY.RUMOR.close);
}
/* おでかけ（デートの約束の日の放課後②）。行き先の背景を出して台本を流す（台本の「@bg」は使わない）。
   CGは台本の「@cg」で出し、おでかけの終わりで消す。終わったら約束を消す（また誘える） */
async function dateOuting(sl){
  const {hero, place} = GS.promise;
  const sc = STORY.OUTINGS[hero][place];
  STAGE.push('hide', {who:'*'});
  setScene(place, sl.time, `${placeLabel(sl)}・${STORY.CAST[hero].name}と${place}`);
  markMet(hero, place);
  heroBgm(hero);
  await playLines(STORY.DATE_OPEN, {hero:STORY.CAST[hero].name, place});
  const ci = await playChoiceScene(hero, sc, {place}, {skipBg:true});
  cgOff();
  STAGE.push('hide', {who:'*'});
  dayNote(hero).date = place;
  dayNote(hero).dateChoice = Math.max(0, ci);
  GS.dates = (GS.dates || []).concat([{hero, place, day:GS.day}]);
  GS.promise = null;
  heroBgm(null);
}
/* 夜のメッセージを選ぶ：3択に合格した日 → MESSAGES_BOND、朝に会っただけの日 → MESSAGES_MORNING、ほかは仲良し度ごとの候補。
   前の夜と同じものは選ばない */
function messageFor(h){
  const talked = GS.met.some(m => m.hero === h && m.day === GS.day && m.slot !== 'morning');
  /* 選ぶ順：イベントがあった日 → デートをした日 → 約束をした日 → 夏祭りの約束をした日 → 3択に合格した日 → 別れ際が悪かった日 → 朝に会っただけの日 → 仲良し度ごと */
  const note = (GS.dayNotes || {})[h] || {}, ev = note.event && (STORY.MESSAGES_EVENT || {})[note.event.id];
  /* デートの日：そのおでかけに答えごとのメッセージ（OUTINGS の messages）があればそれ、なければ MESSAGES_DATE */
  const om = note.date && ((STORY.OUTINGS[h] || {})[note.date] || {}).messages;
  /* 3択に合格した日：その場面のメッセージ（BOND_SCENES[上がった段階].messages）があればそれ、なければ MESSAGES_BOND */
  const bm = GS.bondToday.includes(h) && ((characterData(h).BOND_SCENES || {})[heroLevel(h)] || {}).messages;
  const list = ev ? (ev[note.event.choice] || ev[0]) : om && om.length ? (om[note.dateChoice] || om[0]) : note.date && STORY.MESSAGES_DATE ? STORY.MESSAGES_DATE[h]
    : note.promise && STORY.MESSAGES_PROMISE ? STORY.MESSAGES_PROMISE[h]
    : note.festival && STORY.MESSAGES_FESTIVAL ? STORY.MESSAGES_FESTIVAL[h]
    : GS.bondToday.includes(h) ? (bm && bm.length ? bm : STORY.MESSAGES_BOND[h]) : note.mood === 'bad' && STORY.MESSAGES_BAD ? STORY.MESSAGES_BAD[h]
    : !talked ? STORY.MESSAGES_MORNING[h]
    : (note.banter && ((STORY.MESSAGES_BANTER || {})[h] || {})[heroLevel(h)]) || STORY.MESSAGES[h][heroLevel(h)];
  /* 別れ際が悪かった日のメッセージなら、1日のまとめで「ごめん」の返事を出せるように覚えておく（replyMessage の sorry） */
  (GS.msgBad = GS.msgBad || {})[h] = !!STORY.MESSAGES_BAD && list === STORY.MESSAGES_BAD[h];
  const all = Array.isArray(list) ? list : [list];
  const fresh = all.filter(t => t !== GS.lastMsg[h]);
  const text = pickOne(fresh.length ? fresh : all);
  GS.lastMsg[h] = text;
  return text;
}
/* 今の仲良し度の中での伸び（0〜1）と、上限に届いて「きっかけ待ち」か */
function heartProgress(h){
  const lv = heroLevel(h), aff = heroState(h).aff;
  if(lv >= 5) return {prog:1, ready:false};
  const lo = lv > 1 ? LV_CAP[lv - 1] : 0, hi = LV_CAP[lv];
  return {prog:Math.max(0, Math.min(1, (aff - lo) / (hi - lo))), ready:aff >= hi};
}
/* 夜：1日のまとめと、その日に会った（仲良し度が知り合い以上の）ヒロインからのメッセージ */
async function night(){
  await timeflow('night');
  setScene('自分の部屋', '夜', placeLabel({label:'夜'}, '自分の部屋'));
  await playLines(STORY.NIGHT, null, {skipBg:true});
  await heroSays(STORY.HERO_LINES.night);
  const heroes = STORY.HEROES.map(h => Object.assign({id:h, name:STORY.CAST[h].name, full:STORY.CAST[h].full, lv:heroLevel(h), lvName:LV_NAMES[heroLevel(h)], aff:heroState(h).aff, met:everMet(h), today:GS.metToday.includes(h)}, heartProgress(h)));
  /* メッセージの {place}：その日にデートした場所、なければ約束の行き先。{when}：約束の日（明日・水曜日など） */
  const vars = h => ({name:S.name, place:((GS.dayNotes || {})[h] || {}).date || (GS.promise ? GS.promise.place : ''), when:GS.promise ? whenLabel(GS.promise.day) : ''});
  /* 返事の候補（replies）：別れ際が悪かった日だけ、いちばん上に「ごめん」（STORY.MESSAGE_REPLY.sorry） */
  const R = STORY.MESSAGE_REPLY || {}, choices = R.choices || [];
  GS.msgBad = {};
  const messages = GS.metToday.filter(h => heroLevel(h) >= 2).map(h => {
    const text = fill(messageFor(h), vars(h));
    return {hero:h, name:STORY.CAST[h].name, text, bad:!!GS.msgBad[h], replies:GS.msgBad[h] && R.sorry ? [R.sorry].concat(choices) : choices};
  });
  const c = STORY.CALENDAR[GS.day] || {};
  GS.replied = [];
  await STAGE.push('summary', {day:GS.day, week:WEEK[GS.day], date:c.date, heroes, messages, promise:GS.promise ? {name:STORY.CAST[GS.promise.hero].name, place:GS.promise.place, when:whenLabel(GS.promise.day)} : null,
    replies:choices, festival:GS.festival ? {name:STORY.CAST[GS.festival.hero].name} : null});
}
/* 夜のメッセージへの返事（1日のまとめの画面から直接呼ぶ。1人に1回だけ）。k：STORY.MESSAGE_REPLY.choices の id。
   ヒロインごとに好きな返事なら好感度 +1（上限で入らない分は持ち越し。お知らせは出さない）。返り値 {text：ヒロインの返事, hero：主人公の返事} か null */
function replyMessage(h, k){
  const R = STORY.MESSAGE_REPLY;
  /* 「ごめん」（sorry）は、別れ際が悪かった日のメッセージにだけ返せる。だれでも +1、次に会うときの気まずい出会いもなくなる */
  const sorry = !!(R && R.sorry && k === R.sorry.id && GS && (GS.msgBad || {})[h]);
  const ch = R && (sorry ? R.sorry : R.choices.find(x => x.id === k));
  if(!GS || !ch || !STORY.HEROES.includes(h) || (GS.replied || []).includes(h)) return null;
  GS.replied = (GS.replied || []).concat([h]);
  if(sorry){ switchHero(h); if(S.book && S.book.lastMood === 'bad') S.book.lastMood = 'normal'; }
  const d = sorry ? 1 : ((R.like || {})[h] || {})[k] || 0;
  if(d > 0){
    switchHero(h);
    const res = applyDelta(d);
    const lost = d - (res.after - res.before);
    if(lost > 0){ GS.bank = GS.bank || {}; GS.bank[h] = Math.min(15, (GS.bank[h] || 0) + lost); }
    addLog('メッセージ', '夜のメッセージへの返事', ch.text, [sorry ? `気まずい日に謝った ${sign(d)}` : `好きな返事 ${sign(d)}`].concat(lost > 0 ? ['上限で入らない分は持ち越し'] : []), d, res.before, res.after, res.lvB, res.lvA);
  }
  const line = ((R.reply || {})[h] || {})[k] || {};
  return {hero:ch.text, text:fill(line[heroLevel(h) >= 3 ? 3 : 2] || line[2] || '', {name:S.name}), like:d > 0};
}
/* 6日目の夜：夏祭りとエンディング（仕様書11章）。
   夏祭りで探した相手の仲良し度で決まる：気になる人以上＝good、友達＝normal、知り合い（少し話して別れる）・探さない＝alone。
   夏祭りの約束をした相手（GS.festival）は、そのあと仲良し度が知り合いに下がっていても一緒に回れる（normal） */
function endingFor(pick){
  if(!pick) return 'alone';
  const lv = heroLevel(pick), promised = !!(GS && GS.festival && GS.festival.hero === pick);
  return lv >= 4 ? `${pick}_good` : lv === 3 || promised ? `${pick}_normal` : 'alone';
}
/* 夏祭りに誘った（会話エンジンから。会話フェーズの質問の番・フリー会話）。友達以上なら約束になる（1人だけ。あとの約束で取りかえ）。
   知り合いまでは断られる（ヒロインの言い方は FREE_TALK.festival.invite）。lv：誘ったときの仲良し度 */
function onFestivalInvite(lv){
  if(!GS) return;
  const id = CURRENT_CHARACTER, FP = STORY.FESTIVAL_PROMISE, name = STORY.CAST[id].name;
  if(!FP) return;
  if(lv < 3){ STAGE.push('notice', {kind:'cap', text:fill(FP.notYet, {hero:name})}); return; }
  const prev = GS.festival;
  if(prev && prev.hero === id) return;
  GS.festival = {hero:id, day:GS.day};
  dayNote(id).festival = true;
  STAGE.push('notice', {kind:'promise', text:fill(prev ? FP.changed : FP.notice, {hero:name, prev:prev ? STORY.CAST[prev.hero].name : ''})});
}
async function festival(){
  STAGE.push('hide', {who:'*'});
  await timeflow('festival');
  setScene('夏祭り', '夜', placeLabel({label:'夜'}, '夏祭り'));
  await playLines(STORY.FESTIVAL, null, {skipBg:true});
  /* ふり返り：この6日間でいちばん多く話した相手（朝の遭遇は数えない） */
  const counts = STORY.HEROES.map(h => ({h, n:GS.met.filter(m => m.hero === h && m.slot !== 'morning').length, aff:heroState(h).aff})).sort((a, b) => b.n - a.n || b.aff - a.aff);
  if(counts[0].n > 0) await playLines([STORY.FESTIVAL_REFLECT], {hero:STORY.CAST[counts[0].h].name}, {single:{obj:STORY, key:'FESTIVAL_REFLECT'}});
  /* 誰を探すか */
  const F = STORY.FESTIVAL_PICK, FP = STORY.FESTIVAL_PROMISE, P = GS.festival;
  /* 夏祭りの約束をした相手は「約束の場所へ」（並びは変えない） */
  const opts = STORY.HEROES.map(h => fill(P && P.hero === h && FP ? FP.option : F.option, {hero:STORY.CAST[h].name})).concat([F.alone]);
  const i = await STAGE.push('choose', {options:opts, prompt:F.prompt, kind:'festival'});
  const pick = STORY.HEROES[i] || null;
  GS.festivalPick = pick;
  await heroSays(STORY.HERO_LINES.festival[pick || 'alone']);
  if(P && pick === P.hero && FP) await playLines([FP.lead], {hero:STORY.CAST[pick].name});
  /* 約束した相手とは別の人を探しに行った（拓海と回るときも）：約束を思い出す（STORY.FESTIVAL_PROMISE.broke） */
  if(P && pick !== P.hero && FP && FP.broke) await playLines(FP.broke, {hero:STORY.CAST[P.hero].name});
  const id = endingFor(pick);
  if(pick && id === 'alone'){ await playLines(STORY.FESTIVAL_MISS[pick]); await playLines(STORY.FESTIVAL_MISS.after); }
  GS.ending = id;
  /* エンディングの曲（7つのエンディングすべて。タイトルに戻るまで） */
  sceneBgm('エンディング');
  if(id !== 'alone') heroBgm(pick);
  await playLines(STORY.ENDINGS[id].lines);
  cgOff();
  STAGE.push('hide', {who:'*'});
  await STAGE.push('ending', {id, title:STORY.ENDINGS[id].title});
  return id;
}

/* ---------- デバッグ：CGの場面へワープ（タイトルの「CGの場面へワープ」。ゲームの進み具合とは関係なく、その場面だけを流して確かめる） ----------
   おでかけ：金曜の放課後②（時間が流れる演出から）・イベント：その日時の場所に着いたところから・3択：仲良し度が上限に届いた状態で会うところから
   （正解の選択肢に「★正解」の印）・エンディング：夏祭りの夜から。終わったら 'warpEnd' を出す（画面の側が、もう一度・一覧・タイトルを選ばせる）。
   ワープ中に見たCG・エンディングは、思い出に登録しない（cg の命令の debug） */
function cgWarpList(){
  return (typeof CG_LIST !== 'undefined' ? CG_LIST : []).map(c => ({id:c.id, kind:c.kind, kindName:(typeof CG_KINDS !== 'undefined' ? CG_KINDS : {})[c.kind] || c.kind, hero:c.hero, title:c.title, scene:c.scene, file:c.file}));
}
/* 仲良し度をその段階にする（atCap：その段階の上限まで。次に会うと3択になる） */
function setHeroLevel(id, lv, atCapNow){
  switchHero(id);
  S.lv = lv;
  S.aff = atCapNow ? LV_CAP[lv] : (lv > 1 ? LV_CAP[lv - 1] + 5 : 10);
  S.bondPassed = [];
  for(let k = 3; k <= lv; k++) S.bondPassed.push(k);
}
async function debugWarp(id){
  const cg = typeof cgArt === 'function' ? cgArt(id) : null;
  if(!cg) return null;
  GS = newGameState('悠斗');
  GS.advice = true; GS.warp = id;
  S.name = GS.name; S.gate = true; S.meetOn = true; S.deepOn = true; S.beatOn = true; S.freeOn = true; S.hints = true;
  resetHeroes();
  STAGE.push('notice', {kind:'date', text:`ワープ（デバッグ）：${cg.title}`});
  const goSlot = (day, slotId) => {
    GS.day = day; GS.morning = day;
    const slots = slotsOf(day);
    GS.slot = Math.max(0, slots.findIndex(x => x.id === slotId));
    GS.clock = GS.slot > 0 ? slots[GS.slot - 1].id : day === DAYS ? 'holidayWake' : 'school';
    return slots[GS.slot];
  };
  if(cg.kind === 'outing'){
    const sl = goSlot(DAYS - 1, 'after2');
    setHeroLevel(cg.hero, 3);
    GS.promise = {hero:cg.hero, place:cg.place, day:GS.day};
    await timeflow(sl.id);
    await dateOuting(sl);
  } else if(cg.kind === 'event'){
    const ev = STORY.EVENTS.find(e => e.id === cg.event);
    const sl = goSlot(ev.when.day, ev.when.slot);
    const place = STORY.SCHEDULE[ev.when.day][ev.when.slot][ev.hero];
    await timeflow(sl.id);
    setScene(place, sl.time, placeLabel(sl, place));
    STAGE.push('hide', {who:'*'});
    await runEvent(ev, place);
  } else if(cg.kind === 'bond'){
    const sl = goSlot(4, 'after2');
    setHeroLevel(cg.hero, cg.lv - 1, true);
    const scene = (characterData(cg.hero).BOND_SCENES || {})[cg.lv] || {};
    const place = scene.place || '教室';
    await timeflow(sl.id);
    setScene(place, sl.time, placeLabel(sl, place));
    STAGE.push('hide', {who:'*'});
    await talk(cg.hero, place, sl);
  } else if(cg.kind === 'ending'){
    goSlot(DAYS, 'pm');
    const type = cg.ending.split('_')[1];
    if(cg.hero !== 'takumi') setHeroLevel(cg.hero, type === 'good' ? 4 : 3);
    await timeflow('festival');
    setScene('夏祭り', '夜', placeLabel({label:'夜'}, '夏祭り'));
    STAGE.push('hide', {who:'*'});
    if(cg.hero !== 'takumi') heroBgm(cg.hero);
    sceneBgm('エンディング');
    await playLines(STORY.ENDINGS[cg.ending].lines);
  }
  cgOff();
  STAGE.push('hide', {who:'*'});
  await STAGE.push('warpEnd', {id, title:cg.title});
  return id;
}

/* ---------- デバッグ：自由行動（タイトルの「自由行動（デバッグ）」。ゲームの進み具合とは関係なく、好きな日・時間帯・場所へ行ける） ----------
   ・場所・日・時間帯を選ぶと、すぐそこへ行く（時間が流れる演出なし）。背景の絵・BGM・時計を確かめられる
   ・今いる場所にヒロインを呼んで会える（本編の talk と同じ。出会い → 会話フェーズか3択 → フリー会話 → 別れ際）。会っている間はヒロインの曲
   ・仲良し度・好感度・記憶は、会う前に画面の板から debugFreeSet で決める。会話で動いた分はそのまま残る（セーブはしない）
   画面の側（ティラノ版の host.js の HK.showFreeMap）は 'freeMap' の命令で右に操作の板を出し、選んだことを返す：
     {act:'go', day, clock, place}：その日・時間帯・場所へ行く／{act:'talk', hero, mode}：今いる場所でヒロインに会う
     （mode：'normal' いつもどおり・'free' すぐフリー会話＝3択にもならない）／{act:'title'}：終わる */
/* 選べる時間帯（id は時計 STORY.CLOCK の名前。time は背景の絵と色を選ぶ名前） */
function debugFreeTimes(day){
  return day < DAYS
    ? [{id:'school', time:'朝', label:'朝'}, {id:'noon', time:'中休み', label:'中休み'}, {id:'after1', time:'放課後', label:'放課後①'}, {id:'after2', time:'夕方', label:'放課後②'}, {id:'night', time:'夜', label:'夜'}]
    : [{id:'holidayWake', time:'朝', label:'朝'}, {id:'am', time:'午前', label:'午前'}, {id:'pm', time:'午後', label:'午後'}, {id:'festival', time:'夜', label:'夜'}];
}
/* 選べる場所：行き先選択の場所（学校・町）＋背景の絵がある、そのほかの場所（校庭・おでかけ先・3択の場面など） */
function debugFreePlaces(){
  const main = STORY.PLACES.filter(p => !p.home).map(p => ({id:p.id, area:p.area}));
  const extra = Object.keys(typeof BG_ART !== 'undefined' ? BG_ART : {}).filter(k => k !== 'タイトル' && k !== '自分の家' && !main.some(p => p.id === k)).map(id => ({id, area:'そのほか'}));
  return main.concat(extra);
}
/* 板に出す今の状態 */
function debugFreeState(){
  return {day:GS.day, clock:GS.clock, time:GS.time, place:GS.bg, days:Object.keys(STORY.CALENDAR).map(Number).filter(d => d <= DAYS).map(d => ({day:d, date:STORY.CALENDAR[d].date, week:WEEK[d]})),
    times:debugFreeTimes(GS.day), places:debugFreePlaces(), lvNames:LV_NAMES, mark:!!GS.free.mark, turns:GS.free.turns, freeTurns:FREE_TURNS,
    heroes:STORY.HEROES.map(id => {
      const st = heroState(id), lv = heroLevel(id), next = (characterData(id).BOND_SCENES || {})[lv + 1];
      return {id, name:STORY.CAST[id].name, lv, lvName:LV_NAMES[lv], aff:st.aff, min:lv > 1 ? LV_CAP[lv - 1] : 0, cap:LV_CAP[lv],
        atCap:lv < 5 && st.aff >= LV_CAP[lv], bondName:next ? LV_NAMES[lv + 1] : '', bondPlace:next ? next.place || '' : '', met:GS.met.filter(m => m.hero === id).length};
    })};
}
/* 板から直接呼ぶ（会話していない間だけ）：仲良し度（lv）・好感度（aff）・記憶を消す（reset）・3択の正解の印（mark）・フリー会話の回数（turns）。今の状態を返す */
function debugFreeSet(id, o){
  o = o || {};
  if(o.mark != null) GS.free.mark = !!o.mark;
  if(o.turns != null) GS.free.turns = o.turns;
  if(id){
    switchHero(id);
    if(o.reset){
      /* 仲良し度と好感度はそのまま、覚えたこと（メモ帳・聞いた話・会った回数）だけをはじめにもどす */
      const keep = {aff:S.aff, lv:S.lv, bondPassed:(S.bondPassed || []).slice()};
      Object.assign(S, freshHeroineState(characterData(id)), keep);
      S.session = newSession({loopNo:0});
      GS.met = GS.met.filter(m => m.hero !== id);
      if(GS.thanks) delete GS.thanks[id];
    }
    if(o.lv){
      S.lv = Math.max(1, Math.min(5, o.lv));
      S.bondPassed = passedUpTo(S.lv);
      const min = S.lv > 1 ? LV_CAP[S.lv - 1] : 0;
      if(S.aff < min || S.aff > LV_CAP[S.lv]) S.aff = Math.min(LV_CAP[S.lv], min + 5);
    }
    if(o.aff != null){ const min = S.lv > 1 ? LV_CAP[S.lv - 1] : 0; S.aff = Math.max(min, Math.min(LV_CAP[S.lv], Math.round(o.aff))); }
  }
  return debugFreeState();
}
/* その日・時間帯・場所へ行く。平日と土曜で時間帯の名前が違うので、日を変えたときは近い時間帯に合わせる */
const FREE_TIME_SWAP = {school:'holidayWake', holidayWake:'school', noon:'am', am:'noon', after1:'pm', after2:'pm', pm:'after1', night:'festival', festival:'night'};
function debugFreeGo(day, key, place){
  GS.day = Math.max(1, Math.min(DAYS, day || GS.day)); GS.morning = GS.day;
  const times = debugFreeTimes(GS.day), t = times.find(x => x.id === key) || times.find(x => x.id === FREE_TIME_SWAP[key]) || times[0];
  /* 放課後①②・午前・午後は、本編の時間帯（GS.slot）にも合わせる（雨の話題・3択の場所の移動などが本編と同じになる） */
  GS.slot = Math.max(0, slotsOf(GS.day).findIndex(x => x.id === t.id));
  setClock(t.id);
  STAGE.push('hide', {who:'*'});
  setScene(place || GS.bg, t.time, placeLabel({label:t.label}, place || GS.bg));
}
async function debugFree(name){
  GS = newGameState(name || '悠斗');
  GS.advice = true; GS.free = {mark:true, turns:FREE_TURNS};
  S.name = GS.name; S.gate = true; S.meetOn = true; S.deepOn = true; S.beatOn = true; S.freeOn = true; S.hints = true;
  resetHeroes();
  STAGE.push('notice', {kind:'date', text:'自由行動（デバッグ）：好きな場所へ行けます'});
  debugFreeGo(2, 'after1', '教室');
  for(;;){
    const r = await STAGE.push('freeMap', debugFreeState());
    if(!r || r.act === 'title') break;
    if(r.act === 'go') debugFreeGo(r.day, r.clock, r.place);
    else if(r.act === 'talk' && STORY.HEROES.includes(r.hero)){
      const t = debugFreeTimes(GS.day).find(x => x.id === GS.clock) || {label:''};
      const sl = slotsOf(GS.day).find(x => x.id === GS.clock) || {id:GS.clock === 'night' || GS.clock === 'festival' ? 'after2' : 'after1', time:GS.time, label:t.label};
      await talk(r.hero, GS.bg, sl, {freeOnly:r.mode === 'free', freeTurns:GS.free.turns});
    }
  }
  STAGE.push('hide', {who:'*'});
  return 'title';
}

;
/* ===== game/art.js ===== */
/*
  立ち絵の絵（本番の絵・仮の絵）。絵のファイルは images/chara/人物のid/ に置く。表情ごとに、全身の立ち絵を1枚ずつ用意する（2026-10-16 から）
  ・faces：表情の名前 → ファイル名。ない表情は normal の絵で代わりに出す。どの表情の絵も同じ大きさ・同じ位置にする（切り替えたときに体が動かないように）
  ・size：絵の元の大きさ [横, 縦]（px）
  ・h：画面の高さに対する、表示する絵の高さ（1.33 なら画面の1.33倍。はみ出した下の部分は画面の外）
  ・top：画面の上の端から、絵の上の端まで（画面の高さに対する割合）
  ・thumb：顔の真ん中 [横, 縦]（絵の大きさに対する割合）。立ち絵の確認の「表情の一覧」と「顔を拡大」で使う（なければ [0.5, 0.22]）
  ここにない人物は仮の絵（play.html は顔文字、ティラノ版は tools/make-placeholders.js の SVG）。
  play.html と tools/build-tyrano.js（ティラノ版に絵を写して登録する）が使う。絵を足したり直したりしたら  node tools/build-tyrano.js  を実行する
*/
const CHARA_ART = {
  /* 3人とも同じ縮め方（元の絵の0.625倍）で顔の大きさをそろえる。身長は瑞希158・美也子157・麗華170センチなので、麗華は頭を画面の上の端に、2人は少し下（top 0.06）に出して、麗華が背が高く見えるようにする */
  /* 仮の絵（2026-10-16）。制服。通常・笑顔・大喜び（kagayaki）・困り・驚き・照れ。2026-10-20 にイジり・悲しい（kanashi）・冷たい（tsumetai）を追加（イジりの絵だけ 1087×1447 だが、同じ大きさに縮めて出すので見た目は変わらない） */
  mizuki:{faces:{normal:'mizuki_normal.webp', smile:'mizuki_egao.webp', happy:'mizuki_kagayaki.webp', troubled:'mizuki_komari.webp', surprised:'mizuki_odoroki.webp', shy:'mizuki_tere.webp',
    tease:'mizuki_iziri.webp', sad:'mizuki_kanashi.webp', cold:'mizuki_tsumetai.webp'},
    size:[1086, 1448], h:1.257, top:0.06, thumb:[0.49, 0.255]},
  /* 仮の絵（2026-10-16）。制服。通常・ツン・照れ・イジり。2026-10-20 に笑顔（大喜びにも使う）・驚き・冷たい（tumetai）・困り（komari）を追加。悲しいは冷たいの絵を使う（ユーザーの指定） */
  miyako:{faces:{normal:'miyako_normal.webp', pout:'miyako_tun.webp', shy:'miyako_tere.webp', tease:'miyako_iziri.webp',
    smile:'miyako_egao.webp', happy:'miyako_egao.webp', surprised:'miyako_odoroki.webp', cold:'miyako_tumetai.webp', troubled:'miyako_komari.webp', sad:'miyako_tumetai.webp'}, size:[1024, 1536], h:1.333, top:0.06, thumb:[0.53, 0.23]},
  /* 仮の絵（2026-10-17）。制服。笑顔・大喜び・照れ・困り・イジり・驚き・ツン・すまし。通常の絵はないので、すまし顔を通常にも使う。
     2026-10-20 に悲しい（kanashi）・冷たい（tumetai。元のファイル名は reina_tumetai.png だったので reika_ に直して写した）を追加 */
  reika:{faces:{normal:'reika_sumashi.webp', proud:'reika_sumashi.webp', smile:'reika_egao.webp', happy:'reika_yorokobi.webp', shy:'reika_tere.webp', troubled:'reika_komari.webp',
    tease:'reika_iziri.webp', surprised:'reika_odoroki.webp', pout:'reika_tun.webp', sad:'reika_kanashi.webp', cold:'reika_tumetai.webp'}, size:[1024, 1536], h:1.333, top:0, thumb:[0.54, 0.23]},
  /* 仮の絵（2026-10-17）。制服。通常・笑顔・困り・泣き（悲しい）・驚き。男子なので麗華よりさらに少し上（頭の上の余白が多い絵なので top をマイナスに） */
  takumi:{faces:{normal:'takumi_normal.webp', smile:'takumi_egao.webp', troubled:'takumi_komari.webp', sad:'takumi_naki.webp', surprised:'takumi_odoroki.webp'},
    size:[1024, 1536], h:1.333, top:-0.04, thumb:[0.53, 0.22]}
};
/* 立ち絵の確認（タイトルのデバッグ）で使う：人物の並び・表情の名前（この順に並べる）・人物ごとに選べる表情（拓海は5つ。ティラノ版は仮の絵の3つ＋絵のある表情を登録する） */
const CHARA_CHECK = {
  cast:['mizuki', 'miyako', 'reika', 'takumi'],
  names:{normal:'通常', smile:'笑顔', happy:'大喜び', tease:'イジり', shy:'照れ', surprised:'驚き', troubled:'困り', sad:'悲しい', cold:'冷たい', pout:'ツン', proud:'すまし'},
  only:{takumi:['normal', 'smile', 'troubled', 'sad', 'surprised']}
};
/* 人物と表情に合う絵のファイル（恋愛ゲームフォルダからの場所）。絵がない人物は null */
function charaArt(who, face){
  const a = CHARA_ART[who];
  if(!a) return null;
  const file = a.faces[face] || a.faces.normal;
  return file ? `images/chara/${who}/${file}` : null;
}

/* 背景の絵（2026-10-18、ユーザーがAIで作成。1672×941）。絵は images/bg/ に置く。
   場所の名前 → 時間帯ごとのファイル名。day：昼（中休み・放課後・午前・午後）、evening：夕方、morning：朝、night：夜、any：時間帯を問わずこの絵。
   その時間帯の絵がないときは day → morning → evening → night の順にある絵を使い、ゲームが時間帯の色をかぶせる（exact:false）。
   ここにない場所は仮の絵（play.html は色と絵文字、ティラノ版は SVG）。play.html と tools/build-tyrano.js（ティラノ版に写す）が使う */
const BG_ART = {
  '教室':{day:'classroom_day.webp', evening:'classroom_evening.webp'},
  '図書室':{day:'library_day.webp', evening:'library_evening.webp'},
  '中庭':{day:'courtyard_day.webp', evening:'courtyard_evening.webp'},
  'テニスコート':{day:'tennis_day.webp', evening:'tennis_evening.webp'},
  '生徒会室':{day:'council_day.webp', evening:'council_evening.webp'},
  '駅前':{day:'station_day.webp', evening:'station_evening.webp'},
  '喫茶店':{day:'cafe_day.webp', evening:'cafe_evening.webp'},
  '書店':{day:'bookstore_day.webp', evening:'bookstore_evening.webp'},
  '花屋':{day:'florist_day.webp', evening:'florist_evening.webp'},
  '自分の部屋':{morning:'room_morning.webp', night:'room_night.webp'},
  '校庭':{morning:'schoolyard_morning.webp'},
  '昇降口':{any:'entrance_rain.webp'},
  '水族館':{day:'aquarium.webp'},
  '映画館':{day:'cinema.webp'},
  '公園':{day:'park.webp'},
  '夏祭り':{any:'festival_night.webp'},
  /* タイトルの背景（2026-10-20、ユーザーがAIで作成。元は 1448×1086 の 4:3 なので、上を80px・下を192px切って 1448×814（16:9）にした。左が白く光っていて、ティラノ版はそこにメニューを置く） */
  'タイトル':{any:'title.webp'},
  /* 3択の場面の中だけで使う場所（キャラデータの BOND_SCENES の bg、台本の「@bg 場所」） */
  'ゲームセンター':{any:'arcade.webp'},
  '駅裏の高架下':{any:'underpass_evening.webp'},
  'コンビニの前':{any:'konbini_evening.webp'}
};
const BG_SLOT = {'夕方':'evening', '夜':'night', '朝':'morning'};
/* 場所と時間帯に合う背景の絵。{file, exact（その時間帯の絵か）}。絵のない場所は null */
function bgArt(place, time){
  const a = BG_ART[place];
  if(!a) return null;
  if(a.any) return {file:a.any, exact:true};
  const want = BG_SLOT[time] || 'day';
  if(a[want]) return {file:a[want], exact:true};
  const f = a.day || a.morning || a.evening || a.night;
  return f ? {file:f, exact:false} : null;
}

/* スチルCG（一枚絵）の一覧（2026-10-20 に決定。29枚）。絵ができたら images/cg/ に置き、file にファイル名を書く（空のあいだは仮の絵が出る）。
   kind：outing おでかけ（ヒロイン×行き先）・event いつもの日のイベント・bond 仲良し度の3択に合格した瞬間（lv＝上がった先の段階）・ending 夏祭りのエンディング。
   title：思い出の画面とワープの一覧に出す名前。scene：絵にする場面（絵を作るときの説明・仮の絵に書く）。
   出し方：台本の「@cg id」で出し、「@cg off」か場面の終わりで消す（game/game.js の showCg・cgOff）。3択は合格した瞬間に onBondCg が出す */
const CG_KINDS = {outing:'おでかけ', event:'いつもの日のイベント', bond:'仲良し度の3択', ending:'夏祭りのエンディング'};
const CG_LIST = [
  {id:'out_mizuki_aquarium', kind:'outing', hero:'mizuki', place:'水族館', title:'瑞希と水族館', scene:'ペンギンの水槽の前で、子どもみたいにはしゃぐ瑞希', file:'out_mizuki_aquarium.webp'},
  {id:'out_mizuki_cinema', kind:'outing', hero:'mizuki', place:'映画館', title:'瑞希と映画館', scene:'映画のポスターの前で、どっちを観るか迷う瑞希', file:'out_mizuki_cinema.webp'},
  {id:'out_mizuki_park', kind:'outing', hero:'mizuki', place:'公園', title:'瑞希と公園', scene:'夕方の公園で、バドミントンのラケットを見せて「じゃーん！」と笑う瑞希', file:'out_mizuki_park.webp'},
  {id:'out_miyako_aquarium', kind:'outing', hero:'miyako', place:'水族館', title:'美也子と水族館', scene:'サメの水槽の前から動かない美也子（口では興味ないふり）', file:'out_miyako_aquarium.webp'},
  {id:'out_miyako_cinema', kind:'outing', hero:'miyako', place:'映画館', title:'美也子と映画館', scene:'ホラー映画の暗い客席で、主人公の袖をぎゅっとつまむ美也子の指', file:'out_miyako_cinema.webp'},
  {id:'out_miyako_park', kind:'outing', hero:'miyako', place:'公園', title:'美也子と公園', scene:'公園のベンチで、そっぽを向きながら手作りクッキーの紙袋を差し出す美也子', file:'out_miyako_park.webp'},
  {id:'out_reika_aquarium', kind:'outing', hero:'reika', place:'水族館', title:'麗華と水族館', scene:'人ごみの中で背伸びをしながら、大きな水槽を見上げる麗華', file:'out_reika_aquarium.webp'},
  {id:'out_reika_cinema', kind:'outing', hero:'reika', place:'映画館', title:'麗華と映画館', scene:'映画館の売店で、大きなポップコーンの容器に目を丸くする麗華', file:'out_reika_cinema.webp'},
  {id:'out_reika_park', kind:'outing', hero:'reika', place:'公園', title:'麗華と公園', scene:'夕方の公園の池のほとりで、手こぎボートを眺める麗華', file:'out_reika_park.webp'},
  {id:'ev_futari', kind:'event', hero:'mizuki', event:'futari', title:'中庭の二人（瑞希と美也子）', scene:'中庭のベンチで話す瑞希と美也子。主人公は植えこみの陰から見ている', file:'ev_futari.webp'},
  {id:'ev_yudachi', kind:'event', hero:'mizuki', event:'yudachi', title:'夕立（瑞希）', scene:'昇降口で、ひどい夕立を見上げて困っている瑞希', file:'ev_yudachi.webp'},
  {id:'ev_kuruma', kind:'event', hero:'reika', event:'kuruma', title:'迎えの車が来ない（麗華）', scene:'夕方の駅前のロータリーで、一人で腕時計を見ている麗華', file:'ev_kuruma.webp'},
  {id:'ev_utatane', kind:'event', hero:'miyako', event:'utatane', title:'放課後のうたた寝（美也子）', scene:'夕日の差す放課後の教室で、机に突っ伏して眠る美也子', file:'ev_utatane.webp'},
  {id:'bond_mizuki_3', kind:'bond', hero:'mizuki', lv:3, title:'瑞希：生徒会の仕事を手伝う', scene:'生徒会室で、仕事を片づけて「終わったー！」と伸びをする瑞希', file:'bond_mizuki_3.webp'},
  {id:'bond_mizuki_4', kind:'bond', hero:'mizuki', lv:4, title:'瑞希：料理が苦手な秘密', scene:'中庭で「このこと、二人だけの秘密ね」と照れる瑞希', file:'bond_mizuki_4.webp'},
  {id:'bond_mizuki_5', kind:'bond', hero:'mizuki', lv:5, title:'瑞希：先生になりたい夢', scene:'図書室で夢を打ち明けて、「応援してくれる？」と見つめる瑞希', file:'bond_mizuki_5.webp'},
  {id:'bond_miyako_3', kind:'bond', hero:'miyako', lv:3, title:'美也子：バイト先に行く', scene:'喫茶店のカウンターで、ラテを出して「また、来れば」と照れる美也子', file:'bond_miyako_3.webp'},
  {id:'bond_miyako_4', kind:'bond', hero:'miyako', lv:4, title:'美也子：暗い道を一緒に帰る', scene:'高架下を抜けた先の、夕方の家の前で、「今日は、ありがと」と照れる美也子', file:'bond_miyako_4.webp'},
  {id:'bond_miyako_5', kind:'bond', hero:'miyako', lv:5, title:'美也子：去年、バイト先で助けてもらったこと', scene:'喫茶店で「アンタじゃなきゃ、ヤだ」と打ち明ける美也子', file:'bond_miyako_5.webp'},
  {id:'bond_reika_3', kind:'bond', hero:'reika', lv:3, title:'麗華：初めてのコンビニ', scene:'コンビニの前で、初めてのからあげを手に得意げな麗華', file:'bond_reika_3.webp'},
  {id:'bond_reika_4', kind:'bond', hero:'reika', lv:4, title:'麗華：稽古を休む日', scene:'稽古を休んで遊んだ帰り道、「自分で選んだ、初めての一日」と笑う麗華', file:'bond_reika_4.webp'},
  {id:'bond_reika_5', kind:'bond', hero:'reika', lv:5, title:'麗華：家の方針で決められた留学', scene:'駅前で「家の者と、きちんと話してみます」と決意する麗華', file:'bond_reika_5.webp'},
  {id:'end_mizuki_good', kind:'ending', hero:'mizuki', ending:'mizuki_good', title:'瑞希：来年も、一緒に', scene:'夏祭りの夜、浴衣の瑞希が花火を背に「来年も、一緒に来ようね」', file:'end_mizuki_good.webp'},
  {id:'end_mizuki_normal', kind:'ending', hero:'mizuki', ending:'mizuki_normal', title:'瑞希：生徒会テントの夜', scene:'生徒会のテントで、浴衣の瑞希がうちわを差し出す', file:'end_mizuki_normal.webp'},
  {id:'end_miyako_good', kind:'ending', hero:'miyako', ending:'miyako_good', title:'美也子：ふたりの花火', scene:'穴場の土手に並んで座り、浴衣の美也子と花火を見上げる', file:'end_miyako_good.webp'},
  {id:'end_miyako_normal', kind:'ending', hero:'miyako', ending:'miyako_normal', title:'美也子：ひだまりの屋台', scene:'喫茶ひだまりの屋台で、美也子が「おつかれ」と書いたカップを差し出す', file:'end_miyako_normal.webp'},
  {id:'end_reika_good', kind:'ending', hero:'reika', ending:'reika_good', title:'麗華：初めての夏', scene:'浴衣の麗華が、初めての屋台で自分で選んだりんご飴を手にする', file:'end_reika_good.webp'},
  {id:'end_reika_normal', kind:'ending', hero:'reika', ending:'reika_normal', title:'麗華：窓越しの夏祭り', scene:'神社の前に停まった黒い車。少しだけ開いた後ろの窓から、屋台の明かりを見る麗華', file:'end_reika_normal.webp'},
  {id:'end_alone', kind:'ending', hero:'takumi', ending:'alone', title:'親友と、いつもの夏', scene:'拓海と並んで、屋台の焼きそばを手に花火を見上げる', file:'end_alone.webp'}
];
/* CGの情報 {id, kind, title, scene, file}。ない id は null */
function cgArt(id){ return CG_LIST.find(c => c.id === id) || null; }

/* ---------- 効果音（2026-10-25。音は「効果音ラボ」https://soundeffect-lab.info の音。無料・商用利用可・クレジット表記は不要。
   ゲームへの組み込みはよいが、音そのものの再配布は禁止。元のファイルは sounds/se/（配布元は sounds/se/SOURCES.txt）、ティラノ版は data/sound/se/ に写す）
   名前 → file：ファイル名、vol：音の大きさ（0〜1。設定の「効果音の音量」にかける）、loop：くり返す環境音（背景が変わると止まる）、dur：長い音を何秒で切るか、gap：同じ音を続けて鳴らさない間（ミリ秒）
   台本では「@se 名前」で鳴らし、「@se stop」でくり返しの音を止める。画面の音（決定・カーソル・付せんなど）は host.js が鳴らす */
const SE_LIST = {
  /* 画面の音 */
  /* 決定：2026-10-25 にユーザーの指定で「決定ボタンを押す53」に替えた（前の decision3.mp3 より少し大きいので vol を下げて、聞こえる大きさをそろえた） */
  '決定':{file:'decision53.mp3', vol:.38}, 'カーソル':{file:'cursor1.mp3', vol:.22}, '押せない':{file:'beep1.mp3', vol:.4},
  'ページ':{file:'page1.mp3', vol:.6}, '付せん':{file:'card-turn-over1.mp3', vol:.55}, '書く':{file:'mechanical-pencil-write1.mp3', vol:.45, dur:.7},
  '時計':{file:'clock-hand3.mp3', vol:.6},
  /* お知らせの音 */
  '通知':{file:'decision40.mp3', vol:.5}, '仲良しアップ':{file:'shine2.mp3', vol:.5, dur:4}, '約束':{file:'kira1.mp3', vol:.5}, 'もっと仲良く':{file:'kira2.mp3', vol:.45},
  /* 場面の音（台本の「@se 名前」） */
  'チャイム':{file:'school-chime1.mp3', vol:.4, dur:8, gap:8000}, '花火':{file:'fireworks1.mp3', vol:.6}, 'ドアベル':{file:'bell1.mp3', vol:.5},
  '電車':{file:'train-pass3.mp3', vol:.45}, '猫':{file:'cat-cry1.mp3', vol:.5}, '自動ドア':{file:'autodoor-open1.mp3', vol:.5},
  '車が止まる':{file:'car-stop1.mp3', vol:.5}, '車のドア':{file:'car-door-close1.mp3', vol:.5},
  /* くり返しの環境音 */
  '雨':{file:'rain1.mp3', vol:.35, loop:true}, '祭り':{file:'downtown-night1.mp3', vol:.28, loop:true}, 'セミ':{file:'hyalessa-maculaticollis-thickets1.mp3', vol:.2, loop:true},
  /* 場所の環境音（2026-10-25。PLACE_SE で場所に流す。host.js の startAmbient）。vol は、BGMより十数dB小さくなるように、音の大きさを測って決めた。
     loop：くり返す（つなぎ目は2秒重ねる）／rally：2つの音を交互に打ち合う（far は向こう側の大きさ、gap は打つ間、len は続く回数、rest は休み。ミリ秒）／every：ほかの音をときどき鳴らす（gap の間をあけて） */
  '教室のざわめき':{file:'high-school-class-room1.mp3', vol:.26, loop:true}, '静かな教室':{file:'class-room-quiet1.mp3', vol:.9, loop:true},
  'グラウンド':{file:'high-school-ground1.mp3', vol:.6, loop:true}, '駅前のざわめき':{file:'station-square1.mp3', vol:.25, loop:true},
  '喫茶店の話し声':{file:'restaurant1.mp3', vol:.25, loop:true}, '住宅街':{file:'quiet-residential-area1.mp3', vol:.62, loop:true},
  '公園':{file:'park1.mp3', vol:.26, loop:true}, '車の通る道':{file:'town1.mp3', vol:.42, loop:true},
  '朝のスズメ':{file:'sparrow-morning1.mp3', vol:.5, loop:true}, '夜の虫':{file:'summer-night-country1.mp3', vol:.4, loop:true},
  'ヒグラシ':{file:'summer-mountain2.mp3', vol:.44, loop:true}, '水槽の泡':{file:'water-bukubuku1.mp3', vol:.22, loop:true},
  'ラケット1':{file:'tennis-racket1.mp3', vol:.45}, 'ラケット2':{file:'tennis-racket2.mp3', vol:.4},
  'テニスのラリー':{rally:['ラケット1', 'ラケット2'], far:.5, gap:[850, 1250], len:[4, 10], rest:[2500, 5500]},
  'ページをめくる音':{every:'ページ', vol:.3, gap:[5000, 12000]}, '高架の電車':{every:'電車', vol:.6, gap:[25000, 45000]},
  /* 合う音がない場所は、話し声で代わり（2026-10-25、ユーザーの指示）：ゲームセンター＝にぎやかな人のざわめき（夏祭りと同じ音）、映画館＝ロビーの話し声（教室のざわめきを小さく） */
  'にぎやかな話し声':{file:'downtown-night1.mp3', vol:.24, loop:true}, 'ロビーの話し声':{file:'high-school-class-room1.mp3', vol:.15, loop:true}
};
/* 場所の環境音：場所（背景の名前）→ 音の名前（SE_LIST）。時間帯で変えるときは {朝, 中休み, 放課後, 夕方, 夜, 午前, 午後, 昼（中休み・放課後・午前・午後）, any}。
   ない場所・時間帯は鳴らさない（昇降口は「夕立」の雨の音が台本にある） */
const PLACE_SE = {
  '教室':{朝:'教室のざわめき', 中休み:'教室のざわめき', 放課後:'静かな教室', 夕方:'静かな教室'},
  '中庭':{昼:'セミ', 夕方:'ヒグラシ', 夜:'夜の虫'},
  'テニスコート':{昼:'テニスのラリー', 夕方:'テニスのラリー'},
  '生徒会室':{昼:'静かな教室', 夕方:'静かな教室'},
  '校庭':{朝:'セミ', 昼:'グラウンド', 夕方:'グラウンド'},
  '図書室':{昼:'ページをめくる音', 夕方:'ページをめくる音'},
  '駅前':{any:'駅前のざわめき'}, '喫茶店':{any:'喫茶店の話し声'}, '書店':{any:'ページをめくる音'}, '花屋':{any:'住宅街'}, 'コンビニの前':{any:'車の通る道'},
  '公園':{朝:'朝のスズメ', 昼:'公園', 夕方:'公園', 夜:'夜の虫'},
  '水族館':{any:'水槽の泡'}, '駅裏の高架下':{any:'高架の電車'}, '夏祭り':{any:'祭り'},
  'ゲームセンター':{any:'にぎやかな話し声'}, '映画館':{any:'ロビーの話し声'},
  '自分の部屋':{朝:'朝のスズメ', 夜:'夜の虫'}, '自分の家':{朝:'朝のスズメ', 夜:'夜の虫'}
};
const PLACE_SE_SLOT = {'中休み':'昼', '放課後':'昼', '午前':'昼', '午後':'昼'};
function placeSe(bg, time){ const p = PLACE_SE[bg]; return p ? p[time] || p[PLACE_SE_SLOT[time]] || p.any || null : null; }

/* ---------- BGM（2026-10-25。曲は「甘茶の音楽工房」https://amachamusic.chagasi.com の曲（作曲：甘茶）。商用・個人を問わず無料、著作権表示は不要。
   ゲームのBGMとして使うのはよいが、音楽だけを売ったり再配布したりするのは禁止。元のファイルは sounds/bgm/（配布元は sounds/bgm/SOURCES.txt）、ティラノ版は data/bgm/ に写す）
   名前 → file：ファイル名、title：曲名、vol：音の大きさ（0〜1。設定の「BGMの音量」にかける）
   流れる曲（host.js の updateBgm）：ヒロインと話しているときはそのヒロインの曲（mizuki・miyako・reika）→ 台本の「@bgm 名前」→ 場所の曲（placeBgm）。
   ただし PLACE_BGM_FIRST の場所（おでかけ先・3択やイベントだけの場所）では、ヒロインと一緒でも場所の曲を流す
   追加の曲（2026-10-25、ユーザーが用意。ファイル名 BGM_〜。これも甘茶の音楽工房の曲）：タイトル・図書室・昇降口・水族館・映画館・公園・駅裏の高架下・ゲームセンター・美也子・麗華。
   美也子・麗華の前の曲（子猫のお散歩・紅茶の時間）は sounds/bgm/ に残してある（戻すときは file を書きかえる） */
const BGM_LIST = {
  '学校':{file:'natsuironocampus.mp3', title:'夏色のキャンパス', vol:.5},
  '町':{file:'hidamari.mp3', title:'陽だまり', vol:.5},
  'タイトル':{file:'BGM_title.mp3', title:'静止した宇宙', vol:.5},
  '部屋':{file:'houkagonoyuzora.mp3', title:'放課後の夕空', vol:.5},
  '夏祭り':{file:'natsuirojojou.mp3', title:'夏色叙情', vol:.5},
  '図書室':{file:'BGM_toshosshitsu.mp3', title:'水槽に沈む月', vol:.5},
  '昇降口':{file:'BGM_shoukouguchi.mp3', title:'2つのヴァイオリン', vol:.5},
  '水族館':{file:'BGM_suizokukan.mp3', title:'静かの海', vol:.5},
  '映画館':{file:'BGM_eigakan.mp3', title:'夜空に舞う鳥', vol:.5},
  '公園':{file:'BGM_kouen.mp3', title:'ネオンパープル', vol:.5},
  '駅裏の高架下':{file:'BGM_ekiura.mp3', title:'宵闇のシーサイド', vol:.5},
  'ゲームセンター':{file:'BGM_game_center.mp3', title:'フルーツパフェ', vol:.5},
  /* 場面の曲（2026-10-25、ユーザーが用意。game.js の sceneBgm）。ヒロインの曲・場所の曲より先に流れる。file が空の曲は流さない（今までどおりの曲のまま）：
     エンディング＝夏祭りで誰を探すか決めたあと〜エンディングの名前の画面（7つのエンディングすべて。曲の名前と作者は、曲の情報に書いていない）／
     3択＝3択の会話モードの始まりから、その会話の終わりまで（ユーザーのファイル名「BGM_3mon」＝3問。合格・不合格どちらでも） */
  'エンディング':{file:'BGM_ending.mp3', title:'エンディングの曲', vol:.5},
  '3択':{file:'BGM_3mon.mp3', title:'ステラと塔の物語', vol:.5},
  mizuki:{file:'aoisorawomiteita.mp3', title:'青い空を見ていた', vol:.5},
  miyako:{file:'BGM_miyako.mp3', title:'ウィンター・トランペット', vol:.5},
  reika:{file:'BGM_reika.mp3', title:'雨の恋人たち', vol:.5}
};
/* 曲の別の呼び方（台本の「@bgm 日常」など） */
const BGM_ALIAS = {'日常':'学校'};
/* 場所（背景の名前）→ 曲。学校の場所＝学校、町の場所＝町、自分の部屋・家＝部屋、自分だけの曲がある場所はその曲。ない場所は '町' */
const PLACE_BGM = {
  '教室':'学校', '中庭':'学校', 'テニスコート':'学校', '生徒会室':'学校', '校庭':'学校', '昇降口':'昇降口',
  '図書室':'図書室', '駅前':'町', '喫茶店':'町', '書店':'町', '花屋':'町', 'コンビニの前':'町',
  'ゲームセンター':'ゲームセンター', '駅裏の高架下':'駅裏の高架下', '水族館':'水族館', '映画館':'映画館', '公園':'公園',
  '自分の部屋':'部屋', '自分の家':'部屋', 'タイトル':'タイトル', '夏祭り':'夏祭り'
};
function placeBgm(bg){ return PLACE_BGM[bg] || '町'; }
/* ヒロインの曲より場所の曲を先に流す場所：おでかけ先・3択の場面だけの場所・イベントだけの場所（昇降口＝瑞希の「夕立」）。
   ヒロインと一緒のときにしか行かないので、ヒロインの曲が先だと場所の曲が流れる時がない */
const PLACE_BGM_FIRST = ['水族館', '映画館', '公園', '駅裏の高架下', 'ゲームセンター', '昇降口'];
function placeBgmFirst(bg){ return PLACE_BGM_FIRST.includes(bg); }
/* 曲の名前（別の呼び方も読む）→ BGM_LIST の名前。'stop' は止める。ない名前・ファイルがまだない曲は null */
function bgmName(name){ if(name === 'stop') return 'stop'; const n = BGM_ALIAS[name] || name; return BGM_LIST[n] && BGM_LIST[n].file ? n : null; }

;
/* 意味で読み取るAI：あとから読み込む見本の文（characters/*-examples.js）と engine/sem-ai.js が使えるように、外に出しておく */
window.SEM = SEM; window.registerExamples = registerExamples; window.registerQuestionExamples = registerQuestionExamples;
window.HOUKAGO = {
  STAGE, S, STORY, LV_NAMES, LV_CAP, DEBUG_VIEW,
  newGame, resumeGame, snapshot, snapshotLabel, heroState, heroLevel, slotsOf, charaName, heroHint,
  /* メニューの「メモ帳」の中身（game/game.js の memoBook） */
  memoBook,
  /* デバッグ：入力欄の「好感度が上がる・下がる・変わらない返事」（engine/conversation.js の debugSample） */
  debugSample,
  /* UIの見本（タイトルのデバッグ）で、行き先選択の見本を作るのに使う */
  placesFor, WEEK,
  get GS(){ return GS; }, get CURRENT(){ return CURRENT_CHARACTER; },
  BG_FILES: {"教室":"hk/classroom.svg","図書室":"hk/library.svg","中庭":"hk/courtyard.svg","テニスコート":"hk/tennis.svg","生徒会室":"hk/council.svg","駅前":"hk/station.svg","喫茶店":"hk/cafe.svg","書店":"hk/bookstore.svg","花屋":"hk/florist.svg","自分の部屋":"hk/room.svg","校庭":"hk/schoolyard.svg","昇降口":"hk/entrance.svg","水族館":"hk/aquarium.svg","映画館":"hk/cinema.svg","公園":"hk/park.svg","夏祭り":"hk/festival.svg","タイトル":"hk/title.svg","自分の家":"hk/room.svg"},
  /* 立ち絵の絵の一覧と、立ち絵の確認（タイトルのデバッグ）で使うもの（game/art.js） */
  CHARA_ART, CHARA_CHECK, charaArt,
  /* 背景の絵の一覧と、場所・時間帯から絵を選ぶ関数（game/art.js） */
  BG_ART, bgArt,
  /* スチルCGの一覧（game/art.js）と、デバッグのワープ（game/game.js の debugWarp。タイトルの「CGの場面へワープ」） */
  CG_LIST, CG_KINDS, cgArt, cgWarpList, debugWarp,
  /* デバッグの自由行動（game/game.js。タイトルの「自由行動」）：始める・仲良し度などを決める・今の状態 */
  debugFree, debugFreeSet, debugFreeState,
  /* 夜のメッセージへの返事（game/game.js。1日のまとめの画面から呼ぶ） */
  replyMessage,
  /* 効果音の一覧（game/art.js。data/sound/se/ の音） */
  SE_LIST, placeSe,
  /* BGMの一覧・場所の曲・曲の名前（game/art.js。data/bgm/ の曲） */
  BGM_LIST, placeBgm, placeBgmFirst, bgmName,
  /* 文章を直す（デバッグ。game/game.js）：画面の行の src から直す内容を作る・今のゲームの台本を直す・書きこめなかった直しを当てる */
  textEditPrepare, textEditApply, textEditReplay,
  /* 立ち絵の絵がある人物の、画面の上から絵の上の端までの位置（px。main.ks の chara_show が使う。ない人物は '' で、画面の下にそろえる） */
  CHARA_TOP: {"mizuki":43,"miyako":43,"reika":0,"takumi":-29}
};
})();
