;一番最初に呼び出されるファイル（放課後リプライ）

[title name="サマーリプライ"]

[stop_keyconfig]

;ティラノスクリプトが標準で用意している便利なライブラリ群（コンフィグ・CG・回想モード）
@call storage="tyrano.ks"

;放課後リプライの部品：会話エンジンとゲームの進行（tools/build-tyrano.js で作る）、ティラノ版の画面
[loadjs storage="houkago/engine.js"]
[loadjs storage="houkago/host.js"]
[loadcss file="./data/others/houkago/houkago.css"]
;メニュー・セーブ・ロードの画面を、ノート風のひな形（data/others/houkago/sysview/）に差し替える
[sysview type="menu" storage="./data/others/houkago/sysview/menu.html"]
[sysview type="save" storage="./data/others/houkago/sysview/save.html"]
[sysview type="load" storage="./data/others/houkago/sysview/load.html"]
[sysview type="backlog" storage="./data/others/houkago/sysview/backlog.html"]

;メッセージ枠（画面の下）と、名前の欄
[position layer="message0" left=40 top=488 width=1200 height=212 color="0x1a1426" opacity=220 page=fore visible=false]
[position layer="message0" page=fore margint=52 marginl=60 marginr=60 marginb=30]
[ptext name="chara_name_area" layer="message0" color="0xffd3e3" size=26 bold=true x=70 y=498]
[chara_config ptext="chara_name_area" talk_focus="brightness" pos_mode="true"]

;立ち絵の登録（tools/build-tyrano.js で作る）
@call storage="hk_chara.ks"

@layopt layer="message" visible=false
[hidemenubutton]

;タイトル画面へ
@jump storage="title.ks"

[s]
