;ゲーム本編
;ゲームの進行（HOUKAGO）が積んだ命令を、HK.take() で1つずつ取り出して表示する。
;命令の種類ごとに *c_種類 のラベルへ飛び、表示し終わったら HK.done() で知らせて *loop に戻る。
;会話の入力欄・行き先選択・1日のまとめ・エンディングは host.js が画面に重ねて出し、終わったら *loop（行き先選択は *after_map）から再開する。

*start
[cm]
[clearfix]
[start_keyconfig]
;メニューのボタンは、会話の途中でも出しておく（履歴・設定・メモ帳を開けるように。セーブは行き先選択のときだけ押せる：host.js の HK.svSetup）
[showmenubutton]
@layopt layer="message0" visible=true
[call target="*msg_normal"]

*loop
[iscript]
tf.c = HK.take();
tf.to = tf.c ? HK.label(tf.c) : '*idle';
[endscript]
[jump target="&tf.to"]

;まだ次の命令がないとき（ゲームの進行が考えている間）は、少し待つ
*idle
[wait time=40]
[jump target="*loop"]

;---------- 背景（切り替えの終わりは待たない：画面が隠れていると、終わりの合図が来ないことがあるため） ----------
*c_scene
[iscript]
tf.bg = HK.bgFile(tf.c);
HK.setWhere(tf.c);
[endscript]
[bg storage="&tf.bg" time=400 wait=false]
[call target="*msg_full" cond="tf.c.full"]
[call target="*msg_normal" cond="!tf.c.full"]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- 立ち絵（出し方は下の *show_chara・*hide_chara） ----------
*c_show
[call target="*show_chara"]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

*c_hide
[call target="*hide_chara"]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;立ち絵を出す・表情を変える（tf.c = {who, face}）。立ち絵の確認（chara_check.ks）からも呼ぶ
*show_chara
[iscript]
tf.act = HK.showAction(tf.c);
tf.top = HK.charaTop(tf.c);
[endscript]
[chara_show name="&tf.c.who" face="&tf.c.face" top="&tf.top" time=250 wait=false cond="tf.act=='show'"]
[chara_mod name="&tf.c.who" face="&tf.c.face" time=150 wait=false cond="tf.act=='mod'"]
[return]

;立ち絵を消す（tf.c.who が '*' なら全員）
*hide_chara
[iscript]
tf.act = HK.hideAction(tf.c);
[endscript]
[chara_hide_all time=200 wait=false cond="tf.act=='all'"]
[chara_hide name="&tf.c.who" time=200 wait=false cond="tf.act=='one'"]
[return]

;---------- 文章（ヒロインのセリフの心の声は、小さい字で下に出す） ----------
*c_line
[iscript]
HK.flipCard();
tf.who = HK.speaker(tf.c);
tf.text = HK.text(tf.c);
tf.hint = HK.hint(tf.c);
[endscript]
@layopt layer="message0" visible=true
[cm]
[chara_ptext name="&tf.who"]
[emb exp="tf.text"]
[if exp="tf.hint != ''"]
[r][font size=20 color="0xc9b8ff"][emb exp="tf.hint"][resetfont]
[endif]
;自分で入力した言葉は、クリックを待たずに進める
[if exp="tf.c.typed"]
[wait time=500]
[else]
[l]
[endif]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- 左上の時計（日付・時刻） ----------
*c_clock
[iscript]
HK.clock(tf.c);
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- 時間が流れる演出（終わったら host.js が *loop から再開する） ----------
*c_timeflow
[cm]
@layopt layer="message0" visible=false
[iscript]
HK.showTimeflow(tf.c);
[endscript]
[s]

;---------- お知らせ（仲良し度が上がった・約束をした など） ----------
*c_notice
[iscript]
HK.toast(tf.c);
[endscript]
[wait time=700]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- 選択肢（4つまで） ----------
*c_choose
[iscript]
tf.o = tf.c.options;
tf.n = tf.o.length;
tf.p = tf.c.prompt || '';
tf.y0 = 458 - tf.n * 70;
[endscript]
[if exp="tf.p != ''"]
@layopt layer="message0" visible=true
[cm]
[chara_ptext name=""]
[emb exp="tf.p"]
[endif]
[glink color="btn_01_white" size=24 width=760 x=260 y="&tf.y0" text="&tf.o[0]" target="*ch0" cond="tf.n>0"]
[glink color="btn_01_white" size=24 width=760 x=260 y="&tf.y0+70" text="&tf.o[1]" target="*ch1" cond="tf.n>1"]
[glink color="btn_01_white" size=24 width=760 x=260 y="&tf.y0+140" text="&tf.o[2]" target="*ch2" cond="tf.n>2"]
[glink color="btn_01_white" size=24 width=760 x=260 y="&tf.y0+210" text="&tf.o[3]" target="*ch3" cond="tf.n>3"]
[s]
*ch0
[iscript]
HK.done(tf.c, 0);
[endscript]
[jump target="*loop"]
*ch1
[iscript]
HK.done(tf.c, 1);
[endscript]
[jump target="*loop"]
*ch2
[iscript]
HK.done(tf.c, 2);
[endscript]
[jump target="*loop"]
*ch3
[iscript]
HK.done(tf.c, 3);
[endscript]
[jump target="*loop"]

;---------- 会話フェーズの入力（送ったら host.js が *loop から再開する） ----------
*c_input
[iscript]
HK.showInput(tf.c);
[endscript]
[s]

;---------- 行き先選択（ここでだけセーブできる。自動セーブもここ） ----------
*c_map
[iscript]
HK.prepareMap(tf.c);
[endscript]
[cm]
@layopt layer="message0" visible=false
[autosave]
[iscript]
HK.showMap(tf.c);
[endscript]
[s]
*after_map
[jump target="*loop"]

;---------- 夜：1日のまとめ ----------
*c_summary
[cm]
@layopt layer="message0" visible=false
[iscript]
HK.showSummary(tf.c);
[endscript]
[s]

;---------- エンディング（見終わったら host.js がタイトルへ） ----------
*c_ending
[cm]
@layopt layer="message0" visible=false
[iscript]
HK.showEnding(tf.c);
[endscript]
[s]

;---------- スチルCG（レイヤー2に重ねる：立ち絵より上、メッセージ枠より下。host.js の HK.cg。{off:true} で消す） ----------
*c_cg
@layopt layer="2" visible=true
[iscript]
HK.cg(tf.c);
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- デバッグのワープの終わり（もう一度・一覧・タイトルを host.js が選ばせる） ----------
*c_warpEnd
[cm]
@layopt layer="message0" visible=false
[iscript]
HK.showWarpEnd(tf.c);
[endscript]
[s]

;---------- デバッグの自由行動（右に操作の板。行き先・ヒロインを選んだら host.js が *loop から再開する。game.js の debugFree） ----------
*c_freeMap
[cm]
@layopt layer="message0" visible=false
[iscript]
HK.showFreeMap(tf.c);
[endscript]
[s]

;---------- BGM（HK.bgm が流す。曲は game/art.js の BGM_LIST）・効果音（HK.se が鳴らす。音は game/art.js の SE_LIST）・待つ ----------
*c_bgm
[iscript]
HK.bgm(tf.c);
HK.done(tf.c);
[endscript]
[jump target="*loop"]

*c_se
[iscript]
HK.se(tf.c);
HK.done(tf.c);
[endscript]
[jump target="*loop"]

*c_wait
[wait time="&tf.c.ms || 300"]
[iscript]
HK.done(tf.c);
[endscript]
[jump target="*loop"]

;---------- メッセージ枠の形 ----------
*msg_normal
[position layer="message0" left=40 top=488 width=1200 height=212 color="0x1a1426" opacity=220 page=fore]
[position layer="message0" page=fore margint=52 marginl=60 marginr=60 marginb=30]
[return]

*msg_full
[position layer="message0" left=80 top=60 width=1120 height=600 color="0x0c0916" opacity=230 page=fore]
[position layer="message0" page=fore margint=240 marginl=120 marginr=120 marginb=60]
[return]
