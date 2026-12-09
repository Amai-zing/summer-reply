/* =========================================================
   特設サイトの設定（決まったら、'' の中に書きこむ）
   空のままの項目は、サイトに出ません（ボタンは「公開準備中」になります）
   ========================================================= */
window.SITE = {
  // 作者名・サークル名（例：'○○工房'）
  author: '亜鳴 仁求',

  // ゲームの zip をダウンロードする場所の URL（例：GitHub のリリースの URL）
  //   空にすると、ダウンロード版は「準備中！」になり、ダウンロードできない（ブラウザ版がいちばん上のボタンになる）
  //   2026-12-10 から空（いまはブラウザ版だけ）。前の URL は https://github.com/Amai-zing/summer-reply/releases/download/v1.0/SummerReply_v1.0.zip
  downloadUrl: '',

  // ブラウザ版の場所（サイトの中の play/ フォルダ。空にすると「ブラウザで遊ぶ」ボタンを出さない）
  playUrl: 'play/',

  // 公開日（例：'2026年11月1日'）
  release: '',

  // X のプロフィールの URL（例：'https://x.com/xxxx'）
  x: '',

  // note の URL（例：'https://note.com/xxxx'）
  note: '',

  // 問い合わせ先（URL か メールアドレス）
  contact: '',

  // エンディングの曲の作者（分かったら書く）
  endingMusic: '稿屋 隆「いつかの夢」（OpenTracks）',

  // 遊んだ人の数を数える道具 GoatCounter のコード（https://○○.goatcounter.com の ○○。空なら数えない）
  //   サイトとブラウザ版（build-web.js が play/ に入れる）の両方で数える。cookie は使わず、入力した文章も送らない
  goatcounter: 'summer-reply-game'
};
