;立ち絵の確認・UIの見本（タイトルのデバッグ）
;操作の板は host.js の HK.checkOpen（UIの見本は HK.uiOpen）が画面の右に出す。板で選んだことは命令（HK.checkTake）になり、ここで1つずつ表示する。
;立ち絵の出し方は本編と同じ（main.ks の *show_chara・*hide_chara を呼ぶ）

*start
[cm]
[clearfix]
[hidemenubutton]
[call storage="main.ks" target="*msg_normal"]
@layopt layer="message0" visible=false
[chara_hide_all time=0]
[iscript]
HK.checkOpen();
[endscript]

*loop
[iscript]
tf.c = HK.checkTake();
tf.to = tf.c ? '*k_' + tf.c.type : '*idle';
[endscript]
[jump target="&tf.to"]

*idle
[wait time=60]
[jump target="*loop"]

;背景
*k_bg
[bg storage="&tf.c.file" time=200 wait=false]
[jump target="*loop"]

;立ち絵を出す・表情を変える
*k_show
[call storage="main.ks" target="*show_chara"]
[jump target="*loop"]

;立ち絵を全員消す（すぐに出し直すので、消え終わるまで待つ）
*k_hide
[call storage="main.ks" target="*hide_chara"]
[wait time=260]
[jump target="*loop"]

;話している人（ほかの人は少し暗くなる）とメッセージ枠（tf.c.on は 'true' か 'false' の文字）
*k_msg
[cm]
@layopt layer="message0" visible="&tf.c.on"
[chara_ptext name="&tf.c.who"]
[if exp="tf.c.on=='true'"]
[nowait]
[emb exp="tf.c.text"]
[endnowait]
[endif]
[jump target="*loop"]

;選択肢の見本（UIの見本）。どれかを選ぶか、板で別の画面にすると、くり返しに戻る
*k_choice
[cm]
@layopt layer="message0" visible=true
[chara_ptext name="&tf.c.who"]
[nowait]
[emb exp="tf.c.text"]
[endnowait]
[glink color="btn_01_white" size=24 width=760 x=260 y=248 text="&tf.c.o[0]" target="*k_choice_end"]
[glink color="btn_01_white" size=24 width=760 x=260 y=318 text="&tf.c.o[1]" target="*k_choice_end"]
[glink color="btn_01_white" size=24 width=760 x=260 y=388 text="&tf.c.o[2]" target="*k_choice_end"]
[s]

*k_choice_end
[cm]
[iscript]
HK.uiChoiceDone();
[endscript]
[jump target="*loop"]

;タイトルへ戻る
*k_title
[cm]
[chara_ptext name=""]
@layopt layer="message0" visible=false
[jump storage="title.ks" target="*top"]
