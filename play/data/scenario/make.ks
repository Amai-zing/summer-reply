;このファイルは削除しないでください！
;
;make.ks はデータをロードした時に呼ばれる特別なKSファイルです。
;Fixレイヤーの初期化など、ロード時点で再構築したい処理をこちらに記述してください。
;
;放課後リプライ：メニュー・セーブ・ロードの画面のひな形（前のセーブを読んでも、ノート風の画面のままにする）
[sysview type="menu" storage="./data/others/houkago/sysview/menu.html"]
[sysview type="save" storage="./data/others/houkago/sysview/save.html"]
[sysview type="load" storage="./data/others/houkago/sysview/load.html"]
[sysview type="backlog" storage="./data/others/houkago/sysview/backlog.html"]
;放課後リプライ：セーブしたときのゲームの状態（f.hk_snap）から、行き先選択を始め直す（host.js の HK.onLoad）
[iscript]
if(window.HK) HK.onLoad();
[endscript]

;make.ks はロード時にcallとして呼ばれるため、return必須です。
[return]
