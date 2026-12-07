;タイトル画面（ボタンは host.js の HK.showTitle で出す：はじめから・つづきから・思い出）

*top
[cm]
@clearstack
[hidemenubutton]
@layopt layer="message0" visible=false
[chara_hide_all time=0]
[bg storage="bg/title.webp" time=300 wait=false]

*start
[iscript]
HK.showTitle();
[endscript]
[s]
