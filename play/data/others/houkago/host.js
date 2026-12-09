/* =========================================================
   ティラノ版の画面（ゲームの進行とティラノスクリプトのつなぎ）
   ・ゲームの進行（engine.js の HOUKAGO）は、出したいもの（命令）を HOUKAGO.STAGE に積む
   ・main.ks のくり返しが HK.take() で命令を1つ取り出し、背景・立ち絵・文章・選択肢はティラノのタグで表示する
   ・会話の入力欄・行き先選択・1日のまとめ・お知らせ・タイトル・思い出は、ティラノの画面の上に重ねてここで作る
   ・セーブ：行き先選択の画面でだけできる。そのときのゲームの状態を f.hk_snap に入れておき、
     ロードしたら（make.ks から HK.onLoad）その状態から続きを始める
   ========================================================= */
(function(){
  const H = window.HOUKAGO;
  const kag = () => TYRANO.kag;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  /* セーブの説明（ティラノは $(説明).text() で読むので、文字だけだと空になる。span で包む。2026-10-27） */
  const saveTitle = t => `<span>${esc(t)}</span>`;
  /* ゲームの見た目：UIの案 C（ノート・手帳風。2026-10-17 に決定）。houkago.css の #tyrano_base.hk-ui-c の見た目が、ゲーム全体に効く。
     UIの見本（タイトルのデバッグ）では A・B・前の見た目にも切り替えられ、見本を閉じるとこの案に戻る */
  const GAME_THEME = 'c';
  /* 開発中だけのデバッグ機能（タイトルの自由行動・ワープ・立ち絵の確認・UIの見本、左上のBGMボタン、文章を直す、入力欄の返事ボタンなど）。
     開発用のサーバー（ゲームを起動.bat。localhost:8766）で開いたときだけ出す。exe・ブラウザ版では出ない（2026-10-27）。
     開発用のサーバーでも、URLの後ろに ?release を付けると、配る形の見た目で確かめられる */
  const DEV_TOOLS = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port === '8766' && !/[?&]release/.test(location.search);
  /* スマホ・タブレット（指で操作する画面）か（2026-12-08、ブラウザ版をスマホで遊べるように）。そのときだけ下の mobileSetup がスマホ用の作りにする。PC では何も変わらない */
  const TOUCH = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
  /* ゲームの版（タイトルの右下・説明書。Config.tjs の game_version と合わせる） */
  const GAME_VER = '1.0';
  /* 宣伝（2026-12-09）：感想の投稿に入れるURL（特設サイト）と、遊んだ人の数を数える道具（GoatCounter）。
     数える道具はブラウザ版だけ（build-web.js が play/index.html に入れる。PC版・開発用のサーバーには入らないので、track は何もしない）。
     送るのは「ゲームを始めた・エンディングを見た・感想ボタンを押した」の回数だけ。入力した文章や名前は送らない */
  const SHARE_URL = 'https://amai-zing.github.io/summer-reply/';
  function track(name){ try { if(window.goatcounter && window.goatcounter.count) window.goatcounter.count({path:'event-' + name, title:name, event:true}); } catch(e){} }
  const applyTheme = () => $('#tyrano_base').removeClass('hk-ui-a hk-ui-b hk-ui-c').addClass('hk-ui-' + GAME_THEME);
  /* 背景の絵の場所（data/bgimage/ から）：絵（game/art.js の BG_ART。data/bgimage/bg/）があればその時間帯の絵、なければ仮の絵（hk/*.svg） */
  const bgPath = (name, time) => { const a = H.bgArt ? H.bgArt(name, time) : null; return a ? 'bg/' + a.file : (H.BG_FILES[name] || H.BG_FILES['教室']); };
  let shown = {};      // 表示中の立ち絵：人物 → 表情
  let current = null;  // 表示中の命令
  /* 立ち絵の確認（タイトルのデバッグ）の状態。q：chara_check.ks に渡す命令の列 */
  const chk = {who:null, face:'normal', zoom:false, msg:false, other:'', otherTalk:false, bg:'教室', fold:false, timer:null, q:[]};
  /* UIの見本（タイトルのデバッグ）の状態。立ち絵の確認と同じ chara_check.ks で動かす（命令の列は chk.q を使う）。mode：'chara' か 'ui' */
  const ui = {mode:'chara', theme:GAME_THEME, screen:'talk', waiting:false, line:0};
  /* デバッグの自由行動（タイトルのデバッグ）の状態。on：自由行動の間（左上に今の曲を出す）。c：今の板の命令（game.js の debugFreeState の中身）。mode：会い方（'normal'・'free'）。fold：板をたたむ */
  const fr = {on:false, c:null, mode:'normal', hero:null, fold:false};
  /* UIの見本の「会話」で、画面のクリックか「次のセリフ」で進めるセリフ（[話している人, 文]） */
  const UI_LINES = [['miyako', '……で、何。用がないなら帰るけど。……べつに、急いでるわけじゃないけどさ。'], ['悠斗', '……いや、ちょっと話したかっただけだよ。'],
    ['miyako', 'は？　なにそれ。……まあ、今日はバイトも休みだし。少しくらいなら、いいけど。'], ['', '美也子は、そっぽを向いたまま、カバンを机に置き直した。']];
  const UI_THEMES = {
    a:{name:'A 夕焼け', desc:'放課後の夕焼け：あたたかいクリーム色とコーラル（夕焼けのオレンジ）。角の丸いやわらかい枠で、名前と時刻は明朝体。'},
    b:{name:'B アプリ', desc:'メッセージアプリ風：タイトルの「リプライ」に合わせて、白い吹き出しのメッセージ枠と、スマホの上の帯のような時計。'},
    c:{name:'C ノート', desc:'【今のゲームの見た目】ノート・手帳風：罫線のノートの紙を2枚重ねたメッセージ枠（セリフが進むたびに入れ替わる）、三角の名前の札、右上の帯の時計、時間が進む演出。'},
    now:{name:'前の見た目', desc:'案を入れる前の見た目（くらべる用）。'}
  };
  const UI_SCREENS = [['talk', '会話'], ['input', '入力欄'], ['choice', '選択肢'], ['map', '行き先選択'], ['summary', '1日のまとめ'], ['flow', '時間が進む'], ['flow2', '日をまたぐ']];
  let root = null;

  /* 画面の上に重ねるもの（ティラノの画面と一緒に拡大・縮小される） */
  function ensureRoot(){
    if(root && document.body.contains(root[0])) return root;
    root = $('<div id="hk-root"><div class="hk-hud" hidden><div class="hk-hud-date"></div><div class="hk-hud-top"><span class="hk-hud-time"></span><span class="hk-hud-label"></span></div><div class="hk-hud-place"></div></div>'
      + '<div class="hk-toast" hidden></div><div class="hk-panel" hidden></div><div class="hk-modal" hidden></div><div class="hk-thought" hidden aria-live="polite"><div class="hk-thought-quote"></div><div class="hk-thought-think"></div></div><form class="hk-input" hidden autocomplete="off"></form>'
      + '<div class="hk-flow" hidden><div class="hk-flow-date"></div><div class="hk-flow-clock"></div><div class="hk-flow-caption"></div></div><div class="hk-check" hidden></div><div class="hk-uipanel" hidden></div><div class="hk-flowc" hidden></div><div class="hk-free" hidden></div><div class="hk-fr-bgm" hidden></div></div>');
    $('#tyrano_base').append(root);
    applyTheme();
    /* 重ねた画面のクリック・キー入力は、ティラノに渡さない（文章が進んだり、メニューが開いたりしないように） */
    root.on('click mousedown mouseup touchstart touchend', '.hk-panel, .hk-modal, .hk-input, .hk-flow, .hk-flowc, .hk-thought, .hk-check, .hk-uipanel, .hk-tedit-btn, .hk-free, .hk-bgm-dbg', e => e.stopPropagation());
    root.on('keydown keyup keypress', 'input, select, textarea, .hk-titem, .hk-modal', e => e.stopPropagation());
    /* マウスホイールも渡さない（ティラノはホイールで文章を進めたり、履歴を開いたりするので、重ねた画面の上で回すと後ろの文章が流れてしまう）。
       画面の中のスクロール（直す画面・一覧など）はそのまま動く */
    root.on('wheel mousewheel DOMMouseScroll', '.hk-panel, .hk-modal, .hk-input, .hk-flow, .hk-flowc, .hk-thought, .hk-check, .hk-uipanel, .hk-tedit-btn, .hk-free', e => e.stopPropagation());
    /* デバッグ：BGMのオン・オフのボタン（左上。タイトルでもゲームの中でも出す。押したあとはボタンから選択を外す＝Enter キーで文章を進めたときに押されないように） */
    if(DEV_TOOLS){ $('<button type="button" class="hk-bgm-dbg" title="デバッグ：BGMを止める・流す"></button>').appendTo(root).on('click', e => { e.preventDefault(); e.currentTarget.blur(); HK.bgmToggle(); }); drawBgmBtn(); }
    return root;
  }
  const part = sel => ensureRoot().find(sel);
  /* ---------- スマホ（指で操作する画面。TOUCH）のための作り（2026-12-08）。PC では何もしない ----------
     ・縦向きのときは「横向きにしてください」（#hk-rotate。houkago.css）
     ・ページがずれない（入力欄にカーソルが入ると、ブラウザがページを動かすため）。html に hk-touch を付ける（houkago.css で、重い飾りを外す など）
     ・小さい文字を大きくする（houkago.css の 18px より小さい文字を 1.25 倍。スマホではゲームの画面が半分くらいに縮むので）
     ・文字を打つときは、ゲームの外に「セリフ＋入力欄」の板（#hk-mtype）を出し、キーボードが出ても見える所（visualViewport）に置く（mobileType）。
       ゲームの中の入力欄に直接カーソルを入れない（iPhone は 16px より小さい入力欄でページを拡大してしまう）
     ・ティラノの「画面を指で動かさない」（index.html の body の ontouchmove）を、中で動かせる一覧（メモ帳・履歴など）だけ動かせるようにする */
  /* 2026-12-08 の2回目（スマホで遊んで見つかった問題）：
     ・長押しで、ブラウザの「文字を選ぶ・絵を保存する」などが出ないようにする（houkago.css と、下の contextmenu など）
     ・ページの読み込み直しを防ぐ（画面を下に引っぱる・一覧の端で引っぱる・2本の指）。遊んでいる途中で、ページを離れようとしたら確かめる（beforeunload）。
       それでも途中で止まったら、次に開いたタイトルで知らせる（mobAlive。AIを読みこんでいる・使っている間に止まったら、この端末ではAIを止める）
     ・全画面（Android など）：最初に画面を押したときに全画面にして、横向きに固定する。全画面でないときは左上に「全画面」のボタン。
       iPhone はブラウザの表示を消せないので、タイトルの「全画面」で「ホーム画面に追加」のやり方を出す */
  const mob = {ready:false, box:null, o:null, y:0, leaving:false, ai:false, play:false};
  const IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const STANDALONE = !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches));
  const FS_OK = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  const ls = {
    get:k => { try { return localStorage.getItem(k); } catch(e){ return null; } },
    set:(k, v) => { try { localStorage.setItem(k, v); } catch(e){} },
    del:k => { try { localStorage.removeItem(k); } catch(e){} }
  };
  function mobileSetup(){
    if(!TOUCH || mob.ready || !document.body) return;
    mob.ready = true;
    const html = document.documentElement;
    html.classList.add('hk-touch');
    html.classList.toggle('hk-ios', IOS);
    $('body').append('<div id="hk-rotate" aria-live="polite"><div><i></i><p>スマホを横向きにしてください</p><small>このゲームは、横向きで遊びます</small></div></div>');
    /* 指でページを動かさない。中で動かせる一覧（メモ帳・履歴など）だけ動かし、一覧の端まで来たらページには伝えない（ページが動く・読み込み直すのを防ぐ）。2本の指（拡大）も止める */
    document.body.ontouchmove = null;
    document.addEventListener('touchstart', e => { if(e.touches[0]) mob.y = e.touches[0].clientY; }, {passive:true, capture:true});
    document.body.addEventListener('touchmove', e => {
      if(e.touches.length > 1){ if(e.cancelable) e.preventDefault(); return; }
      const y = e.touches[0] ? e.touches[0].clientY : mob.y, dy = y - mob.y;
      mob.y = y;
      for(let el = e.target; el && el !== document.body; el = el.parentElement){
        if(el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)){
          const top = el.scrollTop <= 0, bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
          if(!(dy > 0 && top) && !(dy < 0 && bottom)) return;
          break;
        }
      }
      if(e.cancelable) e.preventDefault();
    }, {passive:false});
    document.addEventListener('gesturestart', e => e.preventDefault());
    /* 長押しのメニュー・文字を選ぶ・絵を引っぱる を止める（打つ欄の中は除く） */
    const typing = t => t && /^(INPUT|TEXTAREA)$/.test(t.tagName);
    ['contextmenu', 'selectstart', 'dragstart'].forEach(n => document.addEventListener(n, e => { if(!typing(e.target)) e.preventDefault(); }, true));
    window.addEventListener('scroll', () => { if(!mob.box && (window.scrollX || window.scrollY)) window.scrollTo(0, 0); });
    if(window.visualViewport){ visualViewport.addEventListener('resize', mobilePlace); visualViewport.addEventListener('scroll', mobilePlace); }
    bumpFonts(0);
    fullSetup();
    mobAlive();
  }
  /* ---------- 全画面 ---------- */
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function goFull(){
    const el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if(!fn || isFull()) return;
    try {
      Promise.resolve(fn.call(el, {navigationUI:'hide'}))
        .then(() => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if(p && p.catch) p.catch(() => {}); } catch(e){} })
        .catch(() => {});
    } catch(e){}
  }
  function fullSetup(){
    const html = document.documentElement;
    const draw = () => html.classList.toggle('hk-full-on', STANDALONE || isFull());
    $('<button type="button" id="hk-full" aria-label="全画面にする"><i></i><span>全画面</span></button>').appendTo('body')
      .on('click', e => { e.preventDefault(); e.stopPropagation(); e.currentTarget.blur(); if(FS_OK) goFull(); else homeGuide(); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, draw));
    draw();
    /* 最初に画面を押したときに、全画面にする（全画面にできるのは、指で押した流れの中だけ） */
    if(FS_OK && !STANDALONE){
      const first = () => { document.removeEventListener('touchend', first, true); goFull(); };
      document.addEventListener('touchend', first, true);
    }
  }
  /* iPhone・iPad：ブラウザの表示を消すには、ホーム画面に追加して開く */
  function homeGuide(){
    HK.modal(`<h2>全画面で遊ぶには</h2>
      <p>iPhone・iPad のブラウザでは、上や下のブラウザの表示を消せません。<br>ホーム画面に追加して、そこから開くと、全画面で遊べます。</p>
      <ol class="hk-howto">
        <li><b>Safari</b>共有ボタン（四角から上向きの矢印）→「ホーム画面に追加」</li>
        <li><b>Chrome</b>アドレスバーの共有ボタン →「ホーム画面に追加」</li>
      </ol>
      <p class="hk-sub">ホーム画面から開いたゲームのセーブは、ブラウザで遊んだセーブとは別になります。</p>`);
  }
  /* ---------- 途中で止まったときの見張り ----------
     画面が見えている間は localStorage の hk_alive に印を置き、ふつうにページを離れたとき（読み込み直し・閉じる）と、裏に回ったときに消す。
     次に開いたときに印が残っていたら、ページが途中で止まった（スマホのメモリが足りなくなったなど）。そのときAIを読みこんでいた・使っていたら、
     この端末ではAIを止める（hk_ai_mode = 'crash'。設定で戻せる）。ふつうに読み込み直したときも、遊んでいる途中だったら知らせる */
  const playing = () => { try { const sc = kag().stat.current_scenario || ''; return !!sc && !/^(first|title|make)\.ks$/.test(sc); } catch(e){ return false; } };
  function mobAlive(){
    const prev = ls.get('hk_alive'), lastPlay = ls.get('hk_last_play') === '1';
    const nav = ((performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}).type;
    let note = null;
    if(prev){
      let p = {}; try { p = JSON.parse(prev) || {}; } catch(e){}
      if(p.ai){ ls.set('hk_ai_mode', 'crash'); note = 'crashAi'; }
      else if(p.play) note = 'crash';
    } else if(nav === 'reload' && lastPlay) note = 'reload';
    ls.del('hk_last_play');
    const mark = () => { if(document.visibilityState === 'visible') ls.set('hk_alive', JSON.stringify({ai:mob.ai, play:mob.play})); };
    const off = () => { ls.del('hk_alive'); ls.set('hk_last_play', mob.play ? '1' : '0'); };
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' ? mark() : off());
    window.addEventListener('pagehide', off);
    mob.mark = mark;
    setInterval(() => {
      mob.play = playing();
      document.documentElement.classList.toggle('hk-at-title', !!$('.hk-title').length);
      mark();
    }, 1500);
    mark();
    /* 遊んでいる途中で、ページを離れようとしたら（画面を引っぱった・戻るボタンなど）、ブラウザに確かめてもらう。
       ティラノの「タイトルに戻りますか？」で「はい」を押したときは確かめない */
    window.addEventListener('beforeunload', e => { if(mob.play && !mob.leaving){ e.preventDefault(); e.returnValue = ''; return ''; } });
    ['click', 'touchend'].forEach(n => document.addEventListener(n, e => {
      if($(e.target).closest('.remodal-confirm').length){ mob.leaving = true; setTimeout(() => { mob.leaving = false; }, 4000); }
    }, true));
    if(!note) return;
    /* タイトルが出て、始まりの動きが終わったら知らせる */
    const auto = () => HK.hasAutoSave() ? '<p>続きは、タイトルの「自動セーブから」で遊べます（最後に行き先を選んだところから）。</p>' : '';
    const text = {
      crashAi:() => `<h2>前回は、途中で止まってしまいました</h2><p>スマホのメモリが足りなくなったおそれがあります。<br>この端末では、会話を読み取るAIを使わずに遊びます（返事は辞書で読み取ります）。AIは「設定」で戻せます。</p>${auto()}`,
      crash:() => `<h2>前回は、途中で止まってしまいました</h2><p>スマホのメモリが足りなくなったおそれがあります。ほかのアプリやタブを閉じると、止まりにくくなります。</p>${auto()}`,
      reload:() => `<h2>ページが読み込み直されました</h2>${auto() || '<p>はじめから遊んでください。</p>'}`
    }[note];
    let n = 0;
    const w = setInterval(() => {
      if(++n > 240){ clearInterval(w); return; }
      if(!HK._introDone || $('#tyrano_base').hasClass('hk-intro-on') || !$('.hk-title').length) return;
      clearInterval(w); HK.modal(text());
    }, 250);
  }
  /* houkago.css の 18px より小さい文字を 1.25 倍にする（first.ks の loadcss で読みこまれるのを待つ） */
  function bumpFonts(tries){
    const sheet = [...document.styleSheets].find(s => /houkago\.css/.test(s.href || ''));
    if(!sheet){ if(tries < 60) setTimeout(() => bumpFonts(tries + 1), 250); return; }
    const walk = rules => {
      for(const r of rules){
        if(r.cssRules && !r.selectorText){ walk(r.cssRules); continue; }
        /* ゲームの外に出す物（文字を打つ板・横向きの案内）は縮まないので、そのまま */
        if(/hk-mt|hk-rotate/.test(r.selectorText || '')) continue;
        const m = r.style && /^([\d.]+)px$/.exec(r.style.fontSize || '');
        if(m && +m[1] < 18) r.style.setProperty('font-size', Math.round(+m[1] * 1.25) + 'px', r.style.getPropertyPriority('font-size'));
      }
    };
    try { walk(sheet.cssRules); } catch(e){}
  }
  /* 文字を打つ板（スマホ）。o：{name, line（上に出すセリフ）, value, placeholder, maxlength, select, submitLabel,
     hint（「今の話って？」→ {quote, think}）, end（フリー会話の「終わる」）, onInput(文), onSubmit(文), onClose(文)}。
     指で押した流れの中で呼ぶ（iPhone は、その中でカーソルを入れないとキーボードが出ない） */
  function mobileType(o){
    mobileClose(true);
    const el = $(`<div id="hk-mtype"><div class="hk-mt-card">
      ${o.line ? `<div class="hk-mt-line">${o.name ? `<b>${esc(o.name)}</b>` : ''}${esc(o.line)}</div>` : ''}
      <div class="hk-mt-thought" hidden></div>
      <form class="hk-mt-form" autocomplete="off"><input type="text" enterkeyhint="send" maxlength="${o.maxlength || 120}" placeholder="${esc(o.placeholder || '')}" aria-label="${esc(o.placeholder || '入力')}">
        <button type="submit" class="main">${esc(o.submitLabel || '送る')}</button>${o.hint ? '<button type="button" data-a="hint">今の話って？</button>' : ''}${o.end ? '<button type="button" data-a="end">終わる</button>' : ''}<button type="button" data-a="close" aria-label="閉じる">×</button></form>
    </div></div>`).appendTo('body');
    mob.box = el; mob.o = o;
    const input = el.find('input').val(o.value || '');
    input[0].focus();
    if(o.select) input[0].select();
    mobilePlace();
    input.on('input', () => { el.find('.hk-mt-thought').prop('hidden', true); if(o.onInput) o.onInput(input.val()); });
    el.find('form').on('submit', e => { e.preventDefault(); const v = input.val(); mobileClose(); o.onSubmit(v); });
    el.on('click', '[data-a]', e => {
      e.preventDefault();
      const a = e.currentTarget.dataset.a;
      if(a === 'close') return mobileClose();
      if(a === 'end'){ mobileClose(); return o.end(); }
      const th = el.find('.hk-mt-thought');
      if(!th.prop('hidden')) th.prop('hidden', true);
      else { const h = o.hint(); if(h) th.html(`${h.quote ? `<q>${esc(h.quote)}</q>` : ''}<p>${esc(h.think)}</p>`).prop('hidden', false); }
      input[0].focus();
      mobilePlace();
    });
    /* キーボードを閉じた（入力欄から外れた）ら、少し待って板を閉じる（板のボタンを押したときは閉じない） */
    input.on('blur', () => setTimeout(() => { if(mob.box === el && !el[0].contains(document.activeElement)) mobileClose(); }, 300));
    el.on('click', e => { if(e.target === el[0]) mobileClose(); });
  }
  function mobileClose(silent){
    if(!mob.box) return;
    const o = mob.o, v = mob.box.find('input').val();
    mob.box.remove(); mob.box = null; mob.o = null;
    if(document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
    window.scrollTo(0, 0);
    if(!silent && o && o.onClose) o.onClose(v);
  }
  /* 板を、今見えている所（キーボードを除いた所）にぴったり置く */
  function mobilePlace(){
    if(!mob.box) return;
    const v = window.visualViewport;
    mob.box.css(v ? {left:v.offsetLeft, top:v.offsetTop, width:v.width, height:v.height} : {left:0, top:0, width:innerWidth, height:innerHeight});
  }
  /* ゲームの中の入力欄を、スマホでは「押すと板が開く」ものにする（カーソルを入れない） */
  function mobileField(box, open){
    box.attr({readonly:'readonly', inputmode:'none'}).addClass('hk-mfield');
    box.on('focus', () => box.blur());
    box.on('click', e => { e.preventDefault(); open(); });
  }
  if(TOUCH){ if(document.body) mobileSetup(); else document.addEventListener('DOMContentLoaded', mobileSetup); }
  /* ---------- 音を作る（2026-12-08）。iPhone・iPad の Safari は、プログラムから音の大きさ（audio.volume）を変えられない（いつも最大）。
     そのときだけ Web Audio の音量のつまみ（GainNode）を通して鳴らし、audio.volume の読み書きをそのつまみにつなぐ
     （下の効果音・環境音・BGM は、そのまま audio.volume を使える）。PC・Android は今までどおり ---------- */
  const VOL_LOCKED = (() => { try { const a = document.createElement('audio'); a.volume = .5; return Math.abs(a.volume - .5) > .01; } catch(e){ return false; } })();
  let actx = null;
  function audioCtx(){
    if(actx) return actx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    actx = new AC();
    /* マナーモードでも鳴らす（今までの audio と同じ） */
    try { if(navigator.audioSession) navigator.audioSession.type = 'playback'; } catch(e){}
    const wake = () => { if(actx.state !== 'running') actx.resume().catch(() => {}); };
    ['pointerdown', 'touchend', 'keydown'].forEach(t => document.addEventListener(t, wake, true));
    return actx;
  }
  function newAudio(src){
    const a = new Audio(src);
    if(!VOL_LOCKED) return a;
    const ctx = audioCtx();
    if(!ctx) return a;
    try {
      const g = ctx.createGain();
      ctx.createMediaElementSource(a).connect(g);
      g.connect(ctx.destination);
      let v = 1;
      Object.defineProperty(a, 'volume', {configurable:true, get:() => v, set:x => { v = Math.max(0, Math.min(1, +x || 0)); g.gain.value = v; }});
    } catch(e){}
    return a;
  }
  /* ---------- 効果音（2026-10-25）。音の一覧は game/art.js の SE_LIST（効果音ラボの音。data/sound/se/）。
     音の大きさは、設定の「効果音の音量」（sf.hk_se_volume、0〜100。はじめは100）× 音ごとの大きさ（vol）。
     くり返しの音（雨・祭り・セミ）は1つだけ鳴らし、背景が変わったら小さくしながら止める ---------- */
  const seVol = () => { const v = (kag().variable.sf || {}).hk_se_volume; return (v == null ? 100 : +v) / 100; };
  let loopSe = null;   // くり返し鳴っている音 {name, audio, bg, base}
  let curBg = '';      // 今の背景（変わったら、くり返しの音を止める）
  const lastSe = {};   // 音ごとの、最後に鳴らした時刻（gap のある音を続けて鳴らさない）
  /* 小さくしながら止める（ふつうのタイマーで動かす。画面が裏に隠れていても止まるように） */
  function fadeSe(a, ms){
    if(!a) return;
    const v0 = a.volume, t0 = performance.now();
    const id = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
      a.volume = Math.max(0, v0 * (1 - t));
      if(t >= 1){ clearInterval(id); a.pause(); }
    }, 40);
  }
  function stopLoopSe(ms){ if(loopSe){ fadeSe(loopSe.audio, ms == null ? 800 : ms); loopSe = null; } }
  function playSe(name){
    const s = (H.SE_LIST || {})[name];
    if(!s) return null;
    const base = s.vol == null ? 1 : s.vol, vol = Math.max(0, Math.min(1, seVol() * base));
    if(s.loop){
      if(amb && amb.name === name) return null;
      if(loopSe && loopSe.name === name){ loopSe.audio.volume = vol; return loopSe.audio; }
      stopLoopSe(600);
    } else if(vol <= 0) return null;
    /* gap：同じ音を続けて鳴らさない間（ミリ秒。チャイムなど長い音。スキップ中に重ならないように） */
    const now = performance.now();
    if(s.gap && now - (lastSe[name] || -1e9) < s.gap) return null;
    lastSe[name] = now;
    try {
      const a = newAudio('./data/sound/se/' + s.file);
      a.volume = vol; a.loop = !!s.loop;
      const p = a.play(); if(p && p.catch) p.catch(() => {});
      if(s.loop) loopSe = {name, audio:a, bg:curBg, base};
      /* 長い音は途中で小さくして止める（シャーペンで書く音など） */
      if(s.dur) setTimeout(() => fadeSe(a, Math.min(900, s.dur * 250)), s.dur * 1000);
      return a;
    } catch(e){ return null; }
  }
  /* ---------- 場所の環境音（2026-10-25）：場所ごとに小さく流す音（テニスのラリー・喫茶店の話し声・夏祭りのざわめきなど）。
     どの場所・時間帯でどの音かは game/art.js の PLACE_SE（placeSe）、音は SE_LIST。背景が変わると setWhere が切り替える（updateAmbient）。
     音の大きさは「効果音の音量」× vol。台本のくり返しの音（loopSe：雨など）とは別に鳴る（同じ音なら2つ重ねない）。
     loop：くり返す。長い音は始まりと終わりが小さくなっていることが多いので、終わりの AMB_XF ミリ秒を次の回と重ねて、つなぎ目で途切れないようにする
     rally：2つの音を交互に打ち合う（テニス）／every：ほかの音をときどき鳴らす（図書室のページ・高架の電車） ---------- */
  let amb = null;        // 鳴っている環境音 {name, base, audios, timers, stopped}
  const AMB_XF = 2000;
  const ambVol = base => Math.max(0, Math.min(1, seVol() * base));
  const rnd = r => r[0] + Math.random() * (r[1] - r[0]);
  /* 大きさを少しずつ変える（to が 0 なら最後に止める）。前の変え方が残っていたら止めてから */
  function rampSe(a, to, ms, done){
    const v0 = a.volume, t0 = performance.now();
    clearInterval(a._hkRamp);
    a._hkRamp = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
      a.volume = Math.max(0, Math.min(1, v0 + (to - v0) * t));
      if(t >= 1){ clearInterval(a._hkRamp); if(to <= 0) a.pause(); if(done) done(); }
    }, 40);
  }
  function stopAmbient(ms){
    if(!amb) return;
    const a = amb; amb = null; a.stopped = true;
    a.timers.forEach(clearTimeout); a.timers.clear();
    a.audios.forEach(x => rampSe(x, 0, ms == null ? 800 : ms));
    freeAmbNote();
  }
  function startAmbient(name){
    const S_ = H.SE_LIST || {}, s = S_[name];
    if(!s) return;
    const a = amb = {name, base:s.vol == null ? 1 : s.vol, audios:new Set(), timers:new Set(), stopped:false};
    const later = (fn, ms) => { const t = setTimeout(() => { a.timers.delete(t); if(!a.stopped) fn(); }, ms); a.timers.add(t); };
    /* 1回だけ鳴らす音（ラリーの1打・ページなど） */
    const once = (n, mul) => {
      const o = S_[n]; if(!o || !o.file) return;
      const v = ambVol((o.vol == null ? 1 : o.vol) * mul);
      if(v <= 0) return;
      const x = newAudio('./data/sound/se/' + o.file);
      x.volume = v; a.audios.add(x);
      x.addEventListener('ended', () => a.audios.delete(x));
      const p = x.play(); if(p && p.catch) p.catch(() => {});
    };
    if(s.loop){
      const one = first => {
        if(a.stopped) return;
        const x = newAudio('./data/sound/se/' + s.file);
        x.volume = 0; a.audios.add(x);
        let next = false;
        x.addEventListener('timeupdate', () => {
          if(next || a.stopped || !isFinite(x.duration)) return;
          /* 短い音は、そのままくり返す */
          if(x.duration * 1000 < AMB_XF * 3){ x.loop = true; next = true; return; }
          if(x.currentTime * 1000 >= x.duration * 1000 - AMB_XF){ next = true; one(false); rampSe(x, 0, AMB_XF, () => a.audios.delete(x)); }
        });
        const p = x.play(); if(p && p.catch) p.catch(() => {});
        rampSe(x, ambVol(a.base), first ? 1200 : AMB_XF);
      };
      one(true);
    } else if(s.rally){
      /* 手前（1つ目の音）と向こう（2つ目の音・far の大きさ）が交互に打つ。len 回続いたら rest だけ休む（来たときは、すぐ打ち合いから） */
      let left = Math.round(rnd(s.len)), side = 0;
      const hit = () => {
        if(left <= 0){ left = Math.round(rnd(s.len)); side = Math.random() < .5 ? 0 : 1; return later(hit, rnd(s.rest)); }
        once(s.rally[side], side ? s.far || .5 : 1);
        side = 1 - side; left--;
        later(hit, rnd(s.gap));
      };
      later(hit, 700);
    } else if(s.every){
      const tick = () => { once(s.every, a.base); later(tick, rnd(s.gap)); };
      later(tick, rnd([800, Math.min(4000, s.gap[0])]));
    }
    freeAmbNote();
  }
  /* 場所・時間帯に合う環境音に切り替える（同じ音なら、そのまま続ける） */
  function updateAmbient(c){
    const want = H.placeSe ? H.placeSe(c.bg, c.time) : null;
    if(amb && amb.name === want) return;
    stopAmbient(900);
    /* 台本で同じ音をくり返していたら（朝の校庭のセミなど）、そちらは止めて環境音にまかせる */
    if(want && loopSe && loopSe.name === want) stopLoopSe(1200);
    if(want) startAmbient(want);
  }
  /* 自由行動（デバッグ）の板に、今の環境音を出す */
  function freeAmbNote(){
    if(!fr.on) return;
    const s = amb ? (H.SE_LIST || {})[amb.name] : null;
    part('.hk-free .hk-fr-amb').text(amb ? `環境音：${amb.name}（${s && s.file ? s.file : s && s.rally ? '打ち合い' : 'ときどき鳴る'}）` : '環境音：なし');
  }
  /* ティラノの選択肢（glink）：カーソルを合わせたとき・押したときの音。
     ティラノは選択肢のクリックをそこで止めるので、押したときの音は、ティラノより先に受け取る（capture） */
  $(document).off('.hkse').on('mouseenter.hkse', '.glink_button', () => playSe('カーソル'));
  if(!window.__hkSeClick){
    window.__hkSeClick = true;
    document.addEventListener('click', e => { if(e.target && e.target.closest && e.target.closest('.glink_button')) playSe('決定'); }, true);
  }
  /* ---------- BGM（2026-10-25）。曲の一覧は game/art.js の BGM_LIST（甘茶の音楽工房の曲。data/bgm/）。
     流れる曲：ヒロインと話しているとき（bgmHero）はそのヒロインの曲 → 台本の「@bgm 名前」（bgmForced。背景が変わるまで）→ 場所の曲（bgmPlace。setWhere が決める）。
     おでかけ先・3択だけの場所（bgmPlaceFirst）では、ヒロインと一緒でも場所の曲を先に流す。
     曲が替わるときは、前の曲を小さくしながら次の曲を大きくしていく。音の大きさは設定の「BGMの音量」（sf.hk_bgm_volume、0〜100。はじめは100）× 曲ごとの vol ---------- */
  const bgmVol = () => { const v = (kag().variable.sf || {}).hk_bgm_volume; return (v == null ? 100 : +v) / 100; };
  let bgm = null;          // 流れている曲 {name, audio, base}
  let bgmPlace = null;     // 場所の曲
  let bgmForced = null;    // 台本で決めた曲（'stop' は止める。背景が変わったら消す）
  let bgmHero = null;      // ヒロインの曲（会話の間）
  let bgmForcedBg = null;  // bgmForced を決めたときの背景
  let bgmPlaceFirst = false; // 今の場所が、ヒロインの曲より場所の曲を先に流す場所か（おでかけ先など。game/art.js の placeBgmFirst）
  let bgmScene = null;       // 場面の曲（エンディング・しっとり。game.js の sceneBgm）。いちばん先に流す。曲のファイルがまだない曲は飛ばす
  const BGM_FADE = 1200;
  /* 大きさを少しずつ変える（ふつうのタイマー。画面が裏でも動く）。to が 0 なら最後に止める */
  function rampBgm(a, to, ms, done){
    const v0 = a.volume, t0 = performance.now();
    clearInterval(a._hkRamp);
    a._hkRamp = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / Math.max(1, ms));
      a.volume = Math.max(0, Math.min(1, v0 + (to - v0) * t));
      if(t >= 1){ clearInterval(a._hkRamp); if(to <= 0) a.pause(); if(done) done(); }
    }, 40);
  }
  /* ブラウザは、まだ一度も画面を押していないと音を出させないことがある。そのときは最初に押したときに流し直す */
  let bgmWaiting = false;
  function bgmPlay(a){
    const p = a.play();
    if(p && p.catch) p.catch(e => {
      if(e && e.name === 'NotAllowedError' && !bgmWaiting){
        bgmWaiting = true;
        const retry = () => { bgmWaiting = false; document.removeEventListener('pointerdown', retry, true); document.removeEventListener('keydown', retry, true); if(bgm && bgm.audio.paused) bgm.audio.play().catch(() => {}); };
        document.addEventListener('pointerdown', retry, true); document.addEventListener('keydown', retry, true);
      }
    });
  }
  /* デバッグのボタンでBGMを止めているか（sf.hk_dbg_bgm_off。次に開いたときも止めたまま。DEV_TOOLS のときだけ効く） */
  const bgmMuted = () => DEV_TOOLS && !!(kag().variable.sf || {}).hk_dbg_bgm_off;
  function drawBgmBtn(){ const off = bgmMuted(); $('.hk-bgm-dbg').text(off ? '♪ BGM：OFF' : '♪ BGM：ON').toggleClass('off', off).attr('aria-pressed', String(!off)); }
  /* その名前の曲のファイルがあるか（これから用意する曲は file が空） */
  const hasBgm = n => !!(n && ((H.BGM_LIST || {})[n] || {}).file);
  function wantBgm(){
    if(bgmMuted()) return null;
    if(hasBgm(bgmScene)) return bgmScene;
    return bgmPlaceFirst ? bgmForced || bgmPlace : bgmHero || bgmForced || bgmPlace;
  }
  /* 場所が変わってすぐヒロインと会うときなど、続けて替わるときは、まとめて1回だけ替える（場所の曲が一瞬だけ流れないように） */
  let bgmTimer = null;
  function updateBgm(){ clearTimeout(bgmTimer); bgmTimer = setTimeout(() => { switchBgm(); freeBgmNote(); }, 150); }
  /* 自由行動（デバッグ）の間だけ、左上と板に今の曲と、なぜその曲か（ヒロインの曲・台本の曲・場所の曲）を出す */
  function freeBgmNote(){
    const tag = part('.hk-fr-bgm');
    if(!fr.on){ tag.prop('hidden', true); return; }
    const name = bgm && bgm.name, b = name ? (H.BGM_LIST || {})[name] : null;
    const why = !name ? '' : name === bgmScene ? '場面の曲' : name === bgmHero ? `${H.charaName(name)}の曲` : name === bgmForced ? '台本の @bgm' : `場所の曲：${name}${bgmHero && bgmPlaceFirst ? '。ヒロインの曲より先' : ''}`;
    const text = bgmMuted() ? '♪ BGM：OFF（デバッグのボタンで止めています）' : b ? `♪ ${b.title}（${why}）` : '♪ BGMなし';
    tag.text(text).prop('hidden', false);
    part('.hk-free .hk-fr-now').text(text);
  }
  function switchBgm(){
    const name = wantBgm(), cur = bgm && bgm.name;
    if(name === cur) return;
    if(bgm){ const old = bgm.audio; rampBgm(old, 0, BGM_FADE); bgm = null; }
    const b = name && name !== 'stop' ? (H.BGM_LIST || {})[name] : null;
    if(!b || !b.file) return;
    const base = b.vol == null ? 1 : b.vol;
    try {
      const a = newAudio('./data/bgm/' + b.file);
      a.loop = true; a.volume = 0;
      bgm = {name, audio:a, base};
      bgmPlay(a);
      rampBgm(a, Math.min(1, bgmVol() * base), BGM_FADE);
    } catch(e){ bgm = null; }
  }
  /* スチルCGの絵の場所：絵（game/art.js の CG_LIST の file。data/image/cg/）があればその絵、なければ仮の絵（data/image/cg/ph/id.svg。build-tyrano.js が作る） */
  const cgPath = id => { const c = H.cgArt ? H.cgArt(id) : null; return './data/image/cg/' + (c && c.file ? c.file : 'ph/' + id + '.svg'); };
  function panel(html){ const p = part('.hk-panel'); p.html(html).prop('hidden', false); return p; }
  function closePanel(){ part('.hk-panel').prop('hidden', true).empty(); }
  /* [s] で止まっている main.ks を、指定したラベルから動かす */
  function resume(target, storage){
    setTimeout(() => {
      kag().cancelStrongStop();
      kag().ftag.startTag('jump', {storage:storage || 'main.ks', target:target || '*loop'});
    }, 0);
  }

  const HK = {
    /* ---------- main.ks のくり返しから呼ぶ ---------- */
    take(){ current = H.STAGE.take(); HK.teditHide(); return current; },
    done(c, result){ H.STAGE.done(c || current, result); },
    /* 命令の種類に対応するラベル */
    label(c){ return '*c_' + c.type; },
    /* 立ち絵：はじめて出すなら 'show'、表情だけ変えるなら 'mod'、同じなら 'none' */
    showAction(c){
      const face = c.face || 'normal', was = shown[c.who];
      shown[c.who] = face;
      return !was ? 'show' : was === face ? 'none' : 'mod';
    },
    /* 立ち絵の上の位置（px）。絵がある人物だけ（game/art.js）。ない人物は '' で、画面の下にそろえる */
    charaTop(c){ const t = (H.CHARA_TOP || {})[c.who]; return t == null ? '' : t; },
    hideAction(c){
      if(c.who === '*'){ const any = Object.keys(shown).length > 0; shown = {}; return any ? 'all' : 'none'; }
      if(!shown[c.who]) return 'none';
      delete shown[c.who];
      return 'one';
    },
    /* メッセージ枠の2枚のカードを入れ替える（案Cの見た目。セリフが出るたびに main.ks の *c_line から呼ぶ） */
    flipCard(){ $('#tyrano_base').toggleClass('hk-card-b'); },
    /* 名前の欄：ヒロインと拓海は登録した名前、主人公は入力した名前、地の文は空 */
    speaker(c){ return c.who === 'n' ? '' : c.who === 'p' ? (H.S.name || '主人公') : c.who; },
    text(c){ HK.teditShow(c); return c.text || ''; },
    hint(c){ return (c.hints || []).join('　'); },
    bgFile(c){ return bgPath(c.bg, c.time); },
    /* 左上の時計：場面（今いる場所）と、日付・時刻 */
    setWhere(c){
      const hud = part('.hk-hud');
      /* 背景が変わったら、くり返しの音（雨・祭り・セミ）を止める */
      if(loopSe && c.bg !== loopSe.bg) stopLoopSe();
      curBg = c.bg || '';
      /* 場所の曲。台本で決めた曲（@bgm）は、背景が変わったら消す */
      if(bgmForced && bgmForcedBg !== curBg) bgmForced = null;
      bgmPlace = H.placeBgm ? H.placeBgm(curBg) : null;
      bgmPlaceFirst = !!(H.placeBgmFirst && H.placeBgmFirst(curBg));
      updateBgm();
      updateAmbient(c);
      /* 画面いっぱいの文章（*msg_full）のときの印。案Cでは、大きな枠に合わせて罫線をずらす */
      $('#tyrano_base').toggleClass('hk-msg-full', !!c.full);
      /* 時間帯の色：背景の絵に、朝・夕方・夜の色をかぶせる（houkago.css の .hk-t-asa・.hk-t-yuu・.hk-t-yoru。夕方・夜の絵ができたら、その絵に替えてもよい） */
      /* その時間帯の絵があるとき（夕方の絵など）は色をかぶせない */
      const art = H.bgArt ? H.bgArt(c.bg, c.time) : null;
      const tint = art && art.exact ? null : {'朝':'asa', '夕方':'yuu', '夜':'yoru'}[c.time];
      $('#tyrano_base').removeClass('hk-t-asa hk-t-yuu hk-t-yoru').addClass(tint && !c.full ? 'hk-t-' + tint : '');
      part('.hk-hud-place').text(c.full ? '' : (c.bg || ''));
      if(c.full) hud.prop('hidden', true);
      else if(part('.hk-hud-time').text()) hud.prop('hidden', false);
      if(c.label && !c.full) kag().stat.current_save_str = saveTitle(c.label);
    },
    clock(c){
      /* 日付は数字と「月」「日」・曜日を分けておく（UIの案Cで数字を大きくするため。ほかの見た目では今までどおり「7月14日（火）」に見える） */
      const m = /^(\d+)月(\d+)日$/.exec(c.date || '');
      const date = m ? `<b>${m[1]}</b><small>月</small><b>${m[2]}</b><small>日</small>` : esc(c.date || '');
      part('.hk-hud-date').html(`${date}<span class="hk-hud-week"><i>（</i>${esc(c.week || '')}<i>）</i></span>`);
      part('.hk-hud-time').text(c.time || '');
      part('.hk-hud-label').text(c.label || '');
      part('.hk-hud').prop('hidden', false);
    },
    /* ---------- 時間が流れる演出（画面が暗くなり、時計が進み、チャイムが鳴る）。終わったら *loop から再開 ---------- */
    showTimeflow(c, preview){
      if(!preview && (!c || c !== current)) return;
      if($('#tyrano_base').hasClass('hk-ui-c')) return HK.flowC(c, preview);
      if(!preview){ stopLoopSe(700); stopAmbient(700); }
      const v = part('.hk-flow'), clock = part('.hk-flow-clock'), cap = part('.hk-flow-caption');
      const toMin = t => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
      const fmt = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
      const a = toMin(c.from), b = toMin(c.to);
      part('.hk-flow-date').text(`${c.date || ''}（${c.week || ''}）`);
      clock.text(c.from || c.to || ''); cap.text(c.caption || '').removeClass('on');
      v.prop('hidden', false);
      requestAnimationFrame(() => v.addClass('on'));
      let finished = false, timer = null;
      const end = () => {
        if(finished) return; finished = true;
        clearInterval(timer); clock.text(c.to || ''); cap.addClass('on');
        if(!preview) playSe('時計');
        setTimeout(() => { v.removeClass('on'); setTimeout(() => { v.prop('hidden', true); if(!preview){ HK.done(c); resume('*loop'); } }, 450); }, 500);
      };
      v.off('click').on('click', end);
      setTimeout(() => {
        HK.chime(c);
        cap.addClass('on');
        if(a != null && b != null && b > a){
          const steps = 24; let k = 0;
          timer = setInterval(() => { k++; clock.text(fmt(Math.round(a + (b - a) * k / steps))); if(k >= steps){ clearInterval(timer); setTimeout(end, 700); } }, 50);
        } else setTimeout(end, 1300);
      }, 500);
    },
    /* 時間が流れる演出（案C）：暗い紺の画面に、細い線が上下に開いて青い帯になり、分の数字が斜めの線に沿って右上から左下へ流れる。
       59分を超えると大きな「時」が切り替わる。c.fromDate があって c.date と違うときは、0時をまたいだところで日付も切り替わる。
       帯の上：日付・曜日・時間帯（c.label）、右下にうっすら「夏祭りまで あと◯日」、最後に c.caption。クリックで飛ばせる */
    flowC(c, preview){
      if(HK._flowStop) HK._flowStop();
      /* 時間が進むので、くり返しの音（朝のセミなど）は止める */
      if(!preview){ stopLoopSe(700); stopAmbient(700); }
      /* HK.flowSlow：確かめるとき用。2 にすると演出が2倍ゆっくりになる（ふだんは 1） */
      const SL = HK.flowSlow || 1;
      const v = part('.hk-flowc');
      const toMin = t => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; };
      let a = toMin(c.from), b = toMin(c.to);
      if(a == null) a = b;
      if(b == null) b = a;
      if(a == null) a = b = 0;
      if(b < a) b += 1440;
      const cal = H.STORY.CALENDAR, DAYS = Object.keys(cal).length;
      const dayOf = d => +((Object.entries(cal).find(([, x]) => x.date === d) || [])[0] || 0);
      const dateHtml = (d, w) => { const m = /^(\d+)月(\d+)日$/.exec(d || ''); return (m ? `<b>${m[1]}</b>月<b>${m[2]}</b>日` : esc(d || '')) + (w ? `<i>${esc(w)}</i>` : ''); };
      const day = dayOf(c.date), left = day ? DAYS - day : null;
      const limit = left == null ? '' : left > 0 ? `<small>夏祭りまで あと</small><b>${left}</b><span>日</span>` : `<small>夏祭り</small><b class="word">当日</b>`;
      v.html(`<div class="hk-fc-band"></div><div class="hk-fc-line"></div>
        <div class="hk-fc-date"><div class="hk-fc-day"><span>${dateHtml(c.fromDate || c.date, c.fromDate ? c.fromWeek : c.week)}</span></div><div class="hk-fc-cap">${esc(c.label || '')}</div></div>
        <div class="hk-fc-hour"><span></span></div><div class="hk-fc-mins"></div><div class="hk-fc-limit">${limit}</div><div class="hk-fc-caption">${esc(c.caption || '')}</div>`);
      /* 分の数字：斜めの線の上の点 P0 が今の分。1分ごとに STEP だけずれる（右上が先の分、左下が過ぎた分） */
      const P0 = [891, 408], STEP = [113, -80], GAP = 44;  // GAP：数字の右の端と線のあいだ
      const mins = v.find('.hk-fc-mins'), hourEl = v.find('.hk-fc-hour span'), dayEl = v.find('.hk-fc-day span');
      const items = Array.from({length:10}, () => $('<div class="hk-fc-min"></div>').appendTo(mins));
      let shownHour = null, flipped = !c.fromDate;
      const restart = (el, cls) => { el.removeClass(cls); void el[0].offsetWidth; el.addClass(cls); };
      const render = m => {
        const base = Math.floor(m);
        items.forEach((el, k) => {
          const val = base - 4 + k, rel = val - m, near = Math.abs(rel);
          el.text(String(((val % 60) + 60) % 60).padStart(2, '0'));
          el.css({left:`${P0[0] + rel * STEP[0] - GAP}px`, top:`${P0[1] + rel * STEP[1]}px`, opacity:Math.max(0, 1 - Math.max(0, near - 3) / 1.2) * (near < .5 ? 1 : .72)});
          el.toggleClass('cur', near < .5);
        });
        const h = String(Math.floor(m / 60) % 24);
        if(h !== shownHour){ const first = shownHour == null; shownHour = h; hourEl.text(h); if(!first) restart(hourEl, 'flip'); }
        if(!flipped && Math.floor(m / 1440) > Math.floor(a / 1440)){ flipped = true; dayEl.html(dateHtml(c.date, c.week)); restart(dayEl, 'flip'); }
      };
      render(a);
      const timers = [];
      let raf = 0, finished = false, closed = false;
      const later = (f, ms) => timers.push(setTimeout(f, ms));
      const stop = () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); v.off('click'); };
      const close = () => {
        if(closed) return; closed = true;
        stop(); v.removeClass('on');
        setTimeout(() => { if(HK._flowStop !== cancel) return; HK._flowStop = null; v.prop('hidden', true).removeClass('open run done').empty(); if(!preview){ HK.done(c); resume('*loop'); } }, 450);
      };
      const finish = hold => {
        if(finished) return; finished = true;
        cancelAnimationFrame(raf); render(b); v.addClass('done');
        /* 着いた時刻で止まるときの音（時計の分針が動く） */
        if(!preview) playSe('時計');
        later(close, hold * SL);
      };
      /* UIの見本で別の画面にしたとき：止めて隠す（ゲームは進めない） */
      const cancel = () => { stop(); closed = true; HK._flowStop = null; v.prop('hidden', true).removeClass('on open run done').empty(); };
      HK._flowStop = cancel;
      v.off('click').on('click', () => { if(!finished){ v.addClass('open run'); finish(700); } else close(); });
      v.prop('hidden', false).removeClass('on open run done');
      requestAnimationFrame(() => v.addClass('on'));
      later(() => v.addClass('open'), 250 * SL);
      later(() => v.addClass('run'), 600 * SL);
      later(() => {
        HK.chime(c);
        const total = b - a, D = (total ? Math.min(2400, Math.max(1000, 700 + total * 8)) : 0) * SL, t0 = performance.now();
        const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        if(!D) return finish(1300);
        const tick = now => {
          const t = Math.min(1, (now - t0) / D);
          render(a + total * ease(t));
          if(t < 1) raf = requestAnimationFrame(tick); else finish(1300);
        };
        raf = requestAnimationFrame(tick);
      }, 950 * SL);
    },
    /* 時間が流れる演出の始まりの音：放課後①へ進むときは学校のチャイム（c.key は game.js の timeflow）。
       UIの見本（c.key がない）では鳴らさない */
    chime(c){ if(c && c.key === 'after1') playSe('チャイム'); },
    /* 効果音（main.ks の *c_se。台本の「@se 名前」。「@se stop」はくり返しの音を止める） */
    se(c){ if(!c) return; if(c.name === 'stop') stopLoopSe(); else playSe(c.name); },
    /* ほかの画面（タイトルなど）から鳴らすとき */
    playSe(name){ return playSe(name); },
    /* BGM（main.ks の *c_bgm）：c.hero があればヒロインの曲（null で終わり。会話の始まりと終わりに game.js が送る）、
       c.name は台本の「@bgm 名前」（'stop' は止める。背景が変わるまで） */
    bgm(c){
      if(!c) return;
      if('hero' in c) bgmHero = c.hero && (H.BGM_LIST || {})[c.hero] ? c.hero : null;
      if('scene' in c) bgmScene = c.scene && (H.BGM_LIST || {})[c.scene] ? c.scene : null;
      if(c.name){ const n = H.bgmName ? H.bgmName(c.name) : c.name; if(n){ bgmForced = n; bgmForcedBg = curBg; } }
      updateBgm();
    },
    /* タイトルなど、ゲームの外の画面の曲（BGM3） */
    titleBgm(){ bgmHero = null; bgmForced = null; bgmScene = null; bgmPlace = 'タイトル'; bgmPlaceFirst = false; updateBgm(); },
    /* デバッグ：BGMを止める・流す（左上のボタン）。止めると今の曲を小さくしながら止め、流すと今の場面の曲から流し直す */
    bgmToggle(){
      const sf = kag().variable.sf;
      sf.hk_dbg_bgm_off = !sf.hk_dbg_bgm_off;
      kag().saveSystemVariable();
      drawBgmBtn();
      clearTimeout(bgmTimer); switchBgm(); freeBgmNote();
    },
    toast(c){
      const t = part('.hk-toast');
      /* お知らせの音：仲良し度が上がった・もっと仲良くなれそう・デートの約束 */
      const snd = {up:'仲良しアップ', cap:'もっと仲良く', promise:'約束'}[c.kind];
      if(snd) playSe(snd);
      t.attr('class', 'hk-toast ' + (c.kind || '')).text(c.text).prop('hidden', false);
      clearTimeout(HK._toast);
      HK._toast = setTimeout(() => t.prop('hidden', true), 2600);
    },

    /* ---------- 会話フェーズの入力欄 ---------- */
    /* preview：UIの見本（送っても進まない。「今の話って？」は c.hint を出す） */
    showInput(c, preview){
      if(!preview && (!c || c !== current)) return;
      const used = c.total - c.left, free = c.mode === 'free';
      const f = part('.hk-input');
      /* フリー会話：「フリー会話」と出し、「終わる」ボタンを出す（押すと {end:true} を返す） */
      /* 残りの回数は丸で出す（デバッグの自由行動でフリー会話の回数を多くしたときは、数字で出す） */
      f.html(`<span class="hk-left">${free ? '<b>フリー会話</b> ' : ''}残り ${c.total > 12 ? `${c.left}回` : Array.from({length:c.total}, (_, i) => `<i class="${i < used ? 'used' : ''}"></i>`).join('')}</span>
        <input type="text" maxlength="120" placeholder="${esc(c.prompt)}" aria-label="${esc(c.prompt)}"><button type="submit">送る</button><button type="button" class="hk-hint" title="主人公の心の声で、今の話を思い出す（回数は減らない）">今の話って？</button>${free ? '<button type="button" class="hk-end">終わる</button>' : ''}`).prop('hidden', false);
      const box = f.find('input'), th = part('.hk-thought').prop('hidden', true);
      /* 「今の話って？」の中身 {quote, think}（ゲームの中の心の声と、スマホの文字を打つ板で使う） */
      const hintData = () => {
        const G = window.HOUKAGO, h = preview ? c.hint : G && G.heroHint ? G.heroHint() : null;
        if(!h) return null;
        const name = preview ? c.hintName : ((G.STORY.CAST || {})[G.CURRENT] || {}).name || '';
        return {quote:h.quote ? `${name}「${h.quote}」` : '', think:h.think};
      };
      /* スマホ：入力欄を押すと、文字を打つ板（セリフ＋入力欄）を開く。PC：すぐカーソルを入れる */
      if(TOUCH && !preview) mobileField(box, () => mobileType({
        name:$('.message0_fore .chara_name_area, .chara_name_area').first().text().trim(), line:$('.message0_fore .message_inner').first().text().trim(),
        value:box.val(), placeholder:c.prompt, hint:hintData, end:free ? () => f.find('.hk-end').trigger('click') : null,
        onInput:v => box.val(v), onClose:v => box.val(v), onSubmit:v => { box.val(v); f.trigger('submit'); }
      }));
      else setTimeout(() => box.trigger('focus'), 50);
      /* 返事を送ったとき：ノートにシャーペンで書く音 */
      const finish = v => { if(typeof v === 'string') playSe('書く'); if(preview){ box.val(''); return; } th.prop('hidden', true); f.prop('hidden', true).off('submit').empty(); HK.done(c, v); resume('*loop'); };
      /* 「今の話って？」：主人公の心の声を出す（もう一度押すか、入力を始めると閉じる。回数・点数は変わらない） */
      f.find('.hk-hint').on('click', e => {
        e.preventDefault();
        if(!th.prop('hidden')){ th.prop('hidden', true); if(!TOUCH) box.trigger('focus'); return; }
        const h = hintData();
        if(!h) return;
        th.find('.hk-thought-quote').text(h.quote).prop('hidden', !h.quote);
        th.find('.hk-thought-think').text(h.think);
        th.prop('hidden', false);
        if(!TOUCH) box.trigger('focus');
      });
      box.on('input', () => th.prop('hidden', true));
      f.off('submit').on('submit', e => {
        e.preventDefault();
        const v = String(box.val() || '').trim();
        if(!v) return;
        finish(v);
      });
      f.find('.hk-end').on('click', e => { e.preventDefault(); finish({end:true}); });
      /* デバッグ：今の場面で判定を試して、好感度が上がる・下がる・変わらない返事を選んで送る（フリー会話は好感度が動かないので、ふつうの話を送る） */
      if(DEV_TOOLS && !preview){
        const dbg = free ? '<button type="button" data-dbg="free">自動で話す</button>'
          : '<button type="button" data-dbg="up">↑ 上がる返事</button><button type="button" data-dbg="same">→ 変わらない返事</button><button type="button" data-dbg="down">↓ 下がる返事</button>';
        f.append(`<div class="hk-dbg"><small>デバッグ</small>${dbg}</div>`);
        f.find('[data-dbg]').on('click', async e => {
          e.preventDefault();
          const kind = $(e.currentTarget).data('dbg');
          if(kind === 'free'){ const t = ['最近、駅前に新しいパン屋ができたんだって', '昨日、夜遅くまで本を読んでたんだ', '夏休み、何しようかなって考えてるんだ'][Math.floor(Math.random() * 3)]; box.val(t); return finish(t); }
          const res = H.debugSample ? await H.debugSample(kind) : null;
          if(!res) return HK.toast({text:'（デバッグ：この場面では使えません）'});
          const label = {up:'上がる', same:'変わらない', down:'下がる'}[kind];
          HK.toast({text:`デバッグ：好感度が${label}返事${res.gain == null ? '' : `（予想 ${res.gain > 0 ? '+' : ''}${res.gain}）`}`});
          box.val(res.text);
          finish(res.text);
        });
      }
    },

    /* ---------- 行き先選択（ここでだけセーブできる） ---------- */
    prepareMap(c){
      if(!c || c !== current) return;
      HK.atMap = true;
      kag().stat.f.hk_snap = c.snapshot;
      kag().stat.current_save_str = saveTitle(`${c.label}・行き先選択`);
    },
    /* 場所を選ぶと、その場所の絵と説明が出る。「ここに行く」で決める */
    /* preview：UIの見本（「ここに行く」を押しても進まない） */
    showMap(c, preview){
      if(!preview && (!c || c !== current)) return;
      if(!preview) kag().stat.current_save_str = saveTitle(`${c.label}・行き先選択`);
      const areas = ['学校', '町'].map(a => ({a, list:c.places.filter(p => p.area === a)})).filter(x => x.list.length);
      const p = panel(`<div class="hk-card hk-map${c.slot && c.slot.id === 'after2' ? ' hk-map-yuu' : ''}">
        <h2>${esc(c.date || '')}（${esc(c.week)}）${esc(c.time || '')}　${esc(c.slot.label)}　どこへ行く？</h2>
        <p class="hk-sub">${c.retry ? 'さっきの場所には、誰もいなかった。もう一度だけ選べる。' : `${c.day === 6 ? '今日は土曜日。学校は休み。' : '放課後。'}${!preview && H.GS && H.GS.promise && H.GS.promise.day === c.day ? `夕方（放課後②）は、${esc(H.STORY.CAST[H.GS.promise.hero].name)}と${esc(H.GS.promise.place)}へ行く約束。` : ''}誰がどこにいるかは、行ってみないと分からない。`}セーブは右下のメニューから。</p>
        <div class="hk-map-layout"><div class="hk-map-grid">${areas.map(x => `<div><h3>${x.a}</h3>${x.list.map(pl =>
          `<button type="button" class="hk-place${pl.home ? ' home' : ''}${pl.tried ? ' tried' : ''}" data-id="${esc(pl.id)}"${pl.tried ? ' disabled' : ''}><b>${esc(pl.id)}</b>${pl.tried ? '<small>誰もいなかった</small>' : ''}</button>`).join('')}</div>`).join('')}</div>
          <div class="hk-preview"></div></div>
      </div>`);
      let sel = null;
      const showPreview = () => {
        const pl = c.places.find(x => x.id === sel), box = p.find('.hk-preview');
        p.find('.hk-place').each(function(){ $(this).toggleClass('sel', $(this).data('id') === sel); });
        if(!pl){ box.html('<div class="hk-preview-empty">行きたい場所を選ぶと、ここに絵と説明が出ます。</div>'); return; }
        const ptime = c.slot && c.slot.id === 'after2' ? '夕方' : '放課後', part0 = H.bgArt ? H.bgArt(pl.img || pl.id, ptime) : null;
        box.html(`<img src="./data/bgimage/${esc(bgPath(pl.img || pl.id, ptime))}" alt=""${ptime === '夕方' && !(part0 && part0.exact) ? ' class="hk-yuu"' : ''}><div class="hk-preview-body"><h3>${esc(pl.id)}</h3><p>${esc(pl.desc || pl.note || '')}</p>
          <button type="button" class="hk-btn main" data-act="go">ここに行く</button></div>`);
        box.find('[data-act="go"]').on('click', () => { playSe('決定'); if(preview) return HK.toast({text:'（見本なので、ここからは進みません）'}); HK.atMap = false; closePanel(); HK.done(c, sel); resume('*after_map'); });
      };
      /* 場所の付せんを選んだとき：付せんをめくる音 */
      p.find('.hk-place:not(:disabled)').on('click', function(){ if(sel !== $(this).data('id')) playSe('付せん'); sel = $(this).data('id'); showPreview(); });
      showPreview();
      /* 行き先選択のノートを開いたとき：ページをめくる音 */
      playSe('ページ');
    },

    /* ---------- 夜：1日のまとめ ---------- */
    /* preview：UIの見本（「次の日へ」を押しても進まない） */
    showSummary(c, preview){
      if(!preview && (!c || c !== current)) return;
      const hearts = lv => '♥'.repeat(lv) + '♡'.repeat(5 - lv);
      /* hk-paste と --i：案Cでは、この順番で1つずつノートに貼られていく（houkago.css の hkPaste）。ほかの見た目では何も起きない */
      let n = 0;
      const at = () => `style="--i:${n++}"`;
      const p = panel(`<div class="hk-card hk-summary">
        <h2 class="hk-paste" ${at()}>${esc(c.date || c.day + '日目')}（${esc(c.week)}）が終わった</h2>
        <p class="hk-sub hk-paste" ${at()}>夏祭りまで、あと${6 - c.day}日。${c.promise ? `${esc(c.promise.when || '')}の放課後は、${esc(c.promise.name)}と${esc(c.promise.place)}へ行く約束。` : ''}${c.festival ? `夏祭りは、${esc(c.festival.name)}と回る約束。` : ''}</p>
        <div class="hk-heroes">${c.heroes.map(h => `<div class="hk-hero hk-paste hk-hero-${esc(h.id || '')}" ${at()}><b>${esc(h.full)}</b>
          <span class="hk-lv">${esc(h.lvName)}</span><span class="hk-hearts">${hearts(h.lv)}</span>
          ${h.lv < 5 ? `<span class="hk-gauge"><i style="width:${Math.round((h.prog || 0) * 100)}%"></i></span><span class="hk-gauge-note${h.ready ? ' ready' : ''}">${h.ready ? '次に会ったとき、何か起きるかも' : '次の段階まで'}</span>` : ''}
          <small>${h.today ? '今日、会った' : '今日は会っていない'}</small></div>`).join('')}</div>
        <h3 class="hk-paste" ${at()}>届いたメッセージ</h3>
        <div class="hk-msgs">${c.messages.length ? c.messages.map(m => `<div class="hk-phone hk-paste hk-msg-${esc(m.hero || '')}" data-h="${esc(m.hero || '')}" ${at()}><b>${esc(m.name)}</b><span class="hk-phone-text">${esc(m.text)}</span>
          ${(m.replies || c.replies || []).length ? `<div class="hk-reply"><small>返事をする</small>${(m.replies || c.replies).map(r => `<button type="button" data-k="${esc(r.id)}"${r.id === 'sorry' ? ' class="hk-reply-sorry"' : ''}>${esc(r.text)}</button>`).join('')}</div><div class="hk-reply-log" hidden></div>` : ''}</div>`).join('') : `<p class="hk-sub hk-paste" ${at()}>今日は誰からも届かなかった。</p>`}</div>
        <div class="hk-foot hk-paste" ${at()}><button type="button" class="hk-btn main">次の日へ</button></div>
      </div>`);
      /* 貼っている途中でカードをクリックすると、全部すぐに出す */
      p.find('.hk-summary').on('click', e => { if(!$(e.target).closest('button').length) $(e.currentTarget).addClass('hk-skip'); });
      /* 夜のメッセージへの返事（2026-10-25）：3つから1つ選んで返す（返さなくてもよい）。返すと、自分の返事とヒロインの返事が付せんの下に出る（game.js の replyMessage） */
      p.find('.hk-reply button').on('click', e => {
        const b = $(e.currentTarget), box = b.closest('.hk-phone'), h = box.data('h'), k = b.data('k');
        if(preview) return HK.toast({text:'（見本なので、返事は送れません）'});
        const r = H.replyMessage ? H.replyMessage(h, k) : null;
        if(!r) return;
        playSe('書く');
        box.find('.hk-reply').remove();
        const log = box.find('.hk-reply-log').prop('hidden', false).html(`<p class="hk-reply-me">${esc(r.hero)}</p>`);
        setTimeout(() => { if(!document.body.contains(log[0])) return; log.append(`<p class="hk-reply-her hk-phone-text">${esc(r.text)}</p>`); playSe('通知'); }, 700);
      });
      p.find('.hk-btn').on('click', () => { playSe('決定'); if(preview) return HK.toast({text:'（見本なので、ここからは進みません）'}); closePanel(); HK.done(c); resume('*loop'); });
      /* まとめのノートを開く音。メッセージがあれば、メッセージの付せんが貼られるころにスマホの通知の音（貼る順番 --i の6番目から。0.22秒ずつ） */
      playSe('ページ');
      if(c.messages.length) setTimeout(() => { if(p.find('.hk-summary').length) playSe('通知'); }, 1450);
    },

    /* ---------- エンディング ---------- */
    showEnding(c){
      if(!c || c !== current) return;
      stopLoopSe(1500); stopAmbient(1500);
      const sf = kag().variable.sf;
      sf.hk_endings = (sf.hk_endings || []).filter(x => x !== c.id).concat([c.id]);
      kag().saveSystemVariable();
      track('ending');
      /* 「感想を X に書く」（ブラウザ版だけ。PC版（file://）はネットを使わないので出さない。2026-12-09 宣伝のため）。
         エンディングの名前はネタバレになるので書かない。見たエンディングの数だけ入れる */
      const web = /^https?:$/.test(location.protocol);
      const p = panel(`<div class="hk-card hk-center"><p class="hk-sub">ENDING</p><div class="hk-end">${esc(c.title)}</div>
        <p class="hk-sub">思い出に登録しました（${sf.hk_endings.length} / ${H.STORY.ENDING_ORDER.length}）</p>
        ${web ? '<p class="hk-sub hk-share-note">よかったら、感想を聞かせてください（#サマーリプライ）</p>' : ''}
        <div class="hk-foot center">${web ? '<button type="button" class="hk-btn hk-share">感想を X に書く</button>' : ''}<button type="button" class="hk-btn main hk-to-title">タイトルへ</button></div></div>`);
      p.find('.hk-to-title').on('click', () => { closePanel(); HK.done(c); resume('*top', 'title.ks'); });
      p.find('.hk-share').on('click', e => {
        e.currentTarget.blur();
        track('share');
        const text = `『サマーリプライ』で、エンディングを見ました！（${sf.hk_endings.length}/${H.STORY.ENDING_ORDER.length}）\n`;
        const q = (k, v) => k + '=' + encodeURIComponent(v);
        const url = 'https://twitter.com/intent/tweet?' + [q('text', text), q('hashtags', 'サマーリプライ'), q('url', SHARE_URL)].join('&');
        window.open(url, '_blank', 'noopener');
      });
    },

    /* ---------- タイトル ---------- */
    showTitle(){
      HK.reset();
      stopLoopSe(300); stopAmbient(300);
      HK.titleBgm();
      /* メニューは左下（背景の絵の白く光っているところ）。カーソルを合わせた項目の後ろに青い帯（.hk-tbar。HK.titleBar が動かす）。
         ロゴは左上（絵：data/others/houkago/img/title_logo.png。2026-10-20、ユーザーがAIで作成。余白は切ってある）。デバッグ用は右下に小さく */
      const p = panel(`<div class="hk-title"><img class="hk-logo" src="./data/others/houkago/img/title_logo.webp" alt="サマーリプライ">
        <div class="hk-tbar"></div>
        <nav class="hk-tmenu hk-title-btns" aria-label="タイトルメニュー">
          <button type="button" class="hk-titem" data-act="new">はじめから</button>
          <button type="button" class="hk-titem" data-act="load">つづきから</button>
          <button type="button" class="hk-titem" data-act="auto" ${HK.hasAutoSave() ? '' : 'disabled'}>自動セーブから</button>
          <button type="button" class="hk-titem" data-act="memory">思い出</button>
        </nav>
        <div class="hk-tdev">${DEV_TOOLS ? '<button type="button" data-act="free">自由行動（デバッグ）</button><button type="button" data-act="warp">CGの場面へワープ（デバッグ）</button><button type="button" data-act="check">立ち絵の確認（デバッグ）</button><button type="button" data-act="ui">UIの見本（デバッグ）</button>' : ''}<span class="hk-ai-status"${DEV_TOOLS ? '' : ' hidden'}>${esc(HK.aiText || '')}</span><span class="hk-ver">Ver.${GAME_VER}</span></div></div>`);
      p.addClass('hk-clear');
      /* 起動して最初のタイトルだけ、始まりの動き（HK.titleIntro）のあとにメニューの帯を動かし始める。ゲームから戻ったときは動きなし */
      const box = p.find('.hk-title');
      if(!HK._introDone){ HK._introDone = true; HK.titleIntro(box, () => HK.titleBar(box)); }
      else HK.titleBar(box);
      p.find('[data-act="new"]').on('click', HK.titleNew);
      p.find('[data-act="load"]').on('click', HK.titleLoad);
      p.find('[data-act="auto"]').on('click', () => { if(HK.hasAutoSave()){ closePanel(); kag().menu.loadAutoSave(); } });
      p.find('[data-act="memory"]').on('click', HK.titleMemory);
      p.find('[data-act="check"]').on('click', HK.titleCheck);
      p.find('[data-act="ui"]').on('click', HK.titleUi);
      p.find('[data-act="warp"]').on('click', () => HK.titleWarp());
      p.find('[data-act="free"]').on('click', () => HK.freeStart());
      /* ワープの終わりで「ワープの一覧」を選んだときは、タイトルに戻ってすぐ一覧を開く */
      if(HK._openWarp){ HK._openWarp = false; HK.titleWarp(); }
    },
    /* タイトルの始まりの動き（2026-10-25、ユーザーが決定）：タイトルの絵が3人のヒロインに1.3倍寄った状態から、左右にかたむきながら6秒かけて画面の大きさに戻る
       （寄り・かたむき・上下の揺れは、終わりに向かって小さくなり、ぴたりと止まる）。そのあとロゴとメニューが出る（houkago.css の .hk-intro-in）。
       絵は背景の絵（data/bgimage/bg/title.png）と同じ物を上に重ねて動かし、止まったら外す（後ろの背景とぴったり重なるので、外しても見た目は変わらない）。
       途中で画面をクリックするかキーを押すと、すぐに最後の形になる。done：メニューが出るころに呼ぶ */
    titleIntro(box, done){
      const T = {dur:6000, s0:1.3, tilt:1.1, bob:4, period:2400};
      box.addClass('hk-intro');
      $('#tyrano_base').addClass('hk-intro-on');
      const wrap = $('<div class="hk-tintro"><img alt=""></div>').prependTo(box), img = wrap.find('img');
      let t0 = null, raf = 0, ended = false;
      const finish = quick => {
        if(ended) return;
        ended = true;
        cancelAnimationFrame(raf);
        $(document).off('keydown.hkintro');
        wrap.remove();
        $('#tyrano_base').removeClass('hk-intro-on');
        box.removeClass('hk-intro').addClass(quick ? 'hk-intro-quick' : 'hk-intro-in');
        setTimeout(done, quick ? 0 : 550);
      };
      const step = now => {
        if(ended || !document.body.contains(wrap[0])) return;
        if(t0 == null) t0 = now;
        /* amp：寄り・揺れの大きさ（1 → 0。はじめは速く、終わりはゆっくり） */
        const t = Math.min(1, (now - t0) / T.dur), amp = Math.pow(1 - t, 3), ph = (now - t0) / T.period * 2 * Math.PI;
        img.css('transform', `translateY(${(T.bob * amp * Math.sin(ph / 2)).toFixed(2)}px) rotate(${(T.tilt * amp * Math.sin(ph)).toFixed(3)}deg) scale(${(1 + (T.s0 - 1) * amp).toFixed(4)})`);
        if(t < 1) raf = requestAnimationFrame(step); else finish(false);
      };
      img.on('load', () => { img.addClass('on'); raf = requestAnimationFrame(step); }).on('error', () => finish(true)).attr('src', './data/bgimage/bg/title.webp');
      wrap.on('pointerdown', e => { e.preventDefault(); finish(true); });
      $(document).off('keydown.hkintro').on('keydown.hkintro', () => finish(true));
    },
    /* ---------- デバッグ：CGの場面へワープ（ゲームの進み具合とは関係なく、そのCGが出る場面だけを流す。game.js の debugWarp） ---------- */
    titleWarp(){
      const list = H.cgWarpList ? H.cgWarpList() : [];
      const kinds = [...new Set(list.map(c => c.kind))];
      const p = panel(`<div class="hk-card hk-warp"><h2>CGの場面へワープ（デバッグ）</h2>
        <p class="hk-sub">選んだCGが出る場面の少し前から始まります。ゲームの進み具合とは関係ありません（ワープで見たCGは思い出に登録しません）。3択は正解に「★正解」の印が付きます。点線のふちは、まだ仮の絵のCGです。</p>
        <div class="hk-warp-body">${kinds.map(k => `<section><h3>${esc((list.find(c => c.kind === k) || {}).kindName || k)}<small>${list.filter(c => c.kind === k).length}枚</small></h3>
          <div class="hk-warp-grid">${list.filter(c => c.kind === k).map(c => `<button type="button" class="hk-warp-item${c.file ? '' : ' ph'}" data-id="${esc(c.id)}" title="${esc(c.scene)}">
            <span class="hk-warp-thumb" style="background-image:url('${esc(cgPath(c.id))}')"></span><b>${esc(c.title)}</b></button>`).join('')}</div></section>`).join('')}</div>
        <div class="hk-foot"><button type="button" class="hk-btn" data-act="back">戻る</button></div></div>`);
      p.removeClass('hk-clear');
      p.find('.hk-warp-item').on('click', e => HK.warpStart($(e.currentTarget).data('id')));
      p.find('[data-act="back"]').on('click', HK.showTitle);
    },
    warpStart(id){
      closePanel();
      HK.reset();
      kag().stat.f.hk_snap = null;
      H.debugWarp(id);
      HK.applyHints();
      resume('*start', 'main.ks');
    },
    /* ワープの場面が終わった：もう一度・ワープの一覧・タイトルへ */
    showWarpEnd(c){
      if(!c || c !== current) return;
      stopLoopSe(800); stopAmbient(800);
      const p = panel(`<div class="hk-card hk-center"><p class="hk-sub">ワープの確認（デバッグ）</p><div class="hk-end">${esc(c.title)}</div>
        <p class="hk-sub">この場面はここまでです。</p>
        <div class="hk-foot center"><button type="button" class="hk-btn" data-act="again">もう一度</button><button type="button" class="hk-btn" data-act="list">ワープの一覧へ</button><button type="button" class="hk-btn main" data-act="title">タイトルへ</button></div></div>`);
      p.find('[data-act="again"]').on('click', () => { closePanel(); HK.done(c); HK.warpStart(c.id); });
      p.find('[data-act="list"]').on('click', () => { closePanel(); HK.done(c); HK._openWarp = true; resume('*top', 'title.ks'); });
      p.find('[data-act="title"]').on('click', () => { closePanel(); HK.done(c); resume('*top', 'title.ks'); });
    },
    /* ---------- デバッグ：自由行動（タイトルの「自由行動（デバッグ）」。ゲームの進み具合とは関係なく、好きな日・時間帯・場所へ行ける。game.js の debugFree） ----------
       右の板で日・時間帯・場所を押すと、すぐそこへ行く（背景・時計・BGMが変わる）。ヒロインの仲良し度・好感度を決めて「〇〇と話す」を押すと、今いる場所で会う。
       会話の間は板を隠す。自由行動の間は、左上に今の曲と、なぜその曲か（ヒロインの曲・場所の曲など）を出す（freeBgmNote）。セーブはできない */
    freeStart(){
      closePanel();
      HK.reset();
      kag().stat.f.hk_snap = null;
      fr.on = true;
      H.debugFree();
      HK.applyHints();
      resume('*start', 'main.ks');
    },
    /* 板を出す（c は game.js の debugFreeState の中身） */
    showFreeMap(c){
      if(!c || c !== current) return;
      fr.c = c;
      const box = part('.hk-free');
      box.off('click input change');
      box.on('click', 'button', e => HK.freeAct($(e.currentTarget)));
      /* 好感度のつまみ：動かしている間は数字だけ変え、離したら決める */
      box.on('input', 'input[type="range"]', e => { const r = $(e.currentTarget); r.closest('.hk-fr-hero').find('.hk-fr-aff').text(r.val()); });
      box.on('change', 'input[type="range"]', e => { const r = $(e.currentTarget); HK.freeSet(r.closest('.hk-fr-hero').data('h'), {aff:+r.val()}); });
      HK.freeDraw();
    },
    freeDraw(){
      const c = fr.c, box = part('.hk-free');
      if(!c) return;
      const btn = (act, v, label, on) => `<button type="button" data-act="${act}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(label)}</button>`;
      const areas = ['学校', '町', 'そのほか'].map(a => ({a, list:c.places.filter(p => p.area === a)})).filter(x => x.list.length);
      const art = H.bgArt ? H.bgArt(c.place, c.time) : null;
      /* ヒロインは1人ずつ選んで、仲良し度・好感度を決める（板が長くならないように） */
      if(!c.heroes.some(h => h.id === fr.hero)) fr.hero = c.heroes[0].id;
      const h = c.heroes.find(x => x.id === fr.hero);
      const heroes = `<div class="hk-cc-btns">${c.heroes.map(x => btn('hero', x.id, `${x.name}　${x.lvName}・${x.aff}`, x.id === h.id)).join('')}</div>
        <div class="hk-fr-hero" data-h="${esc(h.id)}">
          <div class="hk-fr-hname"><b>${esc(h.name)}</b><span>${esc(h.lvName)}　好感度 <i class="hk-fr-aff">${h.aff}</i>（${h.min}〜${h.cap}）</span></div>
          <div class="hk-cc-btns">${[1, 2, 3, 4, 5].map(lv => btn('lv', lv, c.lvNames[lv], lv === h.lv)).join('')}</div>
          <div class="hk-cc-row"><input type="range" min="${h.min}" max="${h.cap}" step="1" value="${h.aff}" aria-label="${esc(h.name)}の好感度">${h.lv < 5 ? '<button type="button" data-act="cap">上限に</button>' : ''}<button type="button" data-act="reset">記憶を消す</button></div>
          ${h.atCap && h.bondName && fr.mode === 'normal' ? `<div class="hk-cc-info hk-fr-bond">上限に届いています。会うと「${esc(h.bondName)}」の3択${h.bondPlace && h.bondPlace !== c.place ? `（${esc(h.bondPlace)}へ移ります）` : ''}</div>` : ''}
          <button type="button" class="hk-fr-talk" data-act="talk">${esc(h.name)}と話す（${esc(c.place)}で）</button></div>`;
      box.toggleClass('fold', fr.fold).prop('hidden', false).html(`<div class="hk-cc-head"><b>自由行動（デバッグ）</b><span><button type="button" data-act="fold">${fr.fold ? 'ひらく' : 'たたむ'}</button><button type="button" data-act="title">タイトルへ</button></span></div>
        <div class="hk-cc-body">
          <div class="hk-fr-now"></div>
          <div class="hk-cc-info hk-fr-amb"></div>
          <div class="hk-cc-info">背景の絵：${art ? esc(art.file) + (art.exact ? '' : '（この時間帯の絵がないので、ほかの時間帯の絵に色をかぶせています）') : '仮の絵'}</div>
          <div class="hk-cc-lab">日</div><div class="hk-cc-btns">${c.days.map(d => btn('day', d.day, `${d.week} ${d.date.replace(/^\d+月/, '')}`, d.day === c.day)).join('')}</div>
          <div class="hk-cc-lab">時間帯</div><div class="hk-cc-btns">${c.times.map(t => btn('clock', t.id, t.label, t.id === c.clock)).join('')}</div>
          ${areas.map(x => `<div class="hk-cc-lab">${esc(x.a)}</div><div class="hk-cc-btns">${x.list.map(p => btn('place', p.id, p.id, p.id === c.place)).join('')}</div>`).join('')}
          <div class="hk-fr-sep">ヒロインと話す<small>今いる場所に呼んで会います。会っている間はヒロインの曲</small></div>
          <div class="hk-cc-lab">会い方<small>（いつもどおり＝出会い → 会話3回か3択 → もう少し話す？ → 別れ際。すぐフリー会話＝出会いのあとフリー会話。3択にならず、好感度は出会いの +2 だけ）</small></div>
          <div class="hk-cc-btns">${btn('mode', 'normal', 'いつもどおり', fr.mode === 'normal')}${btn('mode', 'free', 'すぐフリー会話', fr.mode === 'free')}</div>
          <div class="hk-cc-lab">フリー会話の回数・3択</div>
          <div class="hk-cc-btns">${btn('turns', c.freeTurns, `${c.freeTurns}回（本編）`, c.turns === c.freeTurns)}${btn('turns', 99, '99回', c.turns === 99)}${btn('mark', '', '3択の正解に印', c.mark)}</div>
          <div class="hk-cc-lab">ヒロイン</div>
          ${heroes}
        </div>`);
      freeBgmNote(); freeAmbNote();
    },
    /* 仲良し度・好感度・記憶・回数などを変える（会話していない間だけ。game.js の debugFreeSet が今の状態を返す） */
    freeSet(id, o){
      if(!fr.c || fr.c !== current || !H.debugFreeSet) return;
      Object.assign(fr.c, H.debugFreeSet(id, o));
      HK.freeDraw();
    },
    freeAct(b){
      const c = fr.c, act = b.data('act'), v = b.data('v'), h = b.closest('.hk-fr-hero').data('h');
      if(!c || c !== current) return;
      if(act === 'fold'){ fr.fold = !fr.fold; return HK.freeDraw(); }
      if(act === 'title') return HK.freeEnd();
      if(act === 'mode'){ fr.mode = v; return HK.freeDraw(); }
      if(act === 'hero'){ fr.hero = v; return HK.freeDraw(); }
      if(act === 'turns') return HK.freeSet(null, {turns:+v});
      if(act === 'mark') return HK.freeSet(null, {mark:!c.mark});
      if(act === 'lv') return HK.freeSet(h, {lv:+v});
      if(act === 'cap'){ const x = c.heroes.find(y => y.id === h); return HK.freeSet(h, {aff:x ? x.cap : 0}); }
      if(act === 'reset'){ HK.freeSet(h, {reset:true}); return HK.toast({text:`${H.charaName(h)}の記憶を消しました（仲良し度・好感度はそのまま）`}); }
      if(act === 'talk'){ part('.hk-free').prop('hidden', true); return HK.freeGo({act:'talk', hero:h, mode:fr.mode}); }
      if(act === 'day') return HK.freeGo({act:'go', day:+v, clock:c.clock, place:c.place});
      if(act === 'clock') return HK.freeGo({act:'go', day:c.day, clock:v, place:c.place});
      if(act === 'place'){ playSe('付せん'); return HK.freeGo({act:'go', day:c.day, clock:c.clock, place:v}); }
    },
    /* 選んだことを game.js に返して、続きを流す */
    freeGo(r){
      const c = fr.c;
      fr.c = null;
      HK.done(c, r);
      resume('*loop');
    },
    freeEnd(){
      const c = fr.c;
      HK.done(c, {act:'title'});
      HK.reset();
      resume('*top', 'title.ks');
    },
    /* タイトルのメニューの青い帯：カーソル（またはキーボードの↑↓）を合わせた項目へ動く。
       帯の左端（画面の端）が先に動き、TITLE_LAG ミリ秒おくれて右端が追いかける（動いている間は帯が斜めにゆがむ）。右端は項目の文字の右に合わせる */
    titleBar(box){
      const bar = box.find('.hk-tbar'), items = box.find('.hk-titem'), BAR_H = 62, PAD = 34, TITLE_LAG = 110;
      const pos = el => {
        const b = box[0].getBoundingClientRect(), r = el.getBoundingClientRect(), k = b.width / 1280 || 1;
        return {y:(r.top + r.height / 2 - b.top) / k, x:(r.right - b.left) / k + PAD};
      };
      const first = items.filter(':not(:disabled)')[0];
      if(!first) return;
      const st = {};
      let timer = null, last = performance.now(), started = false;
      const go = el => {
        if(el.disabled) return;
        /* 別の項目に移ったときだけ、カーソルの音 */
        if(!$(el).hasClass('on')) playSe('カーソル');
        items.removeClass('on'); $(el).addClass('on');
        const t = pos(el);
        st.lyT = t.y;
        clearTimeout(timer);
        timer = setTimeout(() => { st.ryT = t.y; st.rxT = t.x; }, TITLE_LAG);
      };
      const tick = now => {
        if(!document.body.contains(bar[0])){ clearTimeout(timer); return; }
        if(!started){
          /* 最初の1回：文字の位置が決まってから、帯を最初の項目に置く（左から伸びてくる） */
          const t = pos(first);
          Object.assign(st, {ry:t.y, ly:t.y, rx:0, ryT:t.y, lyT:t.y, rxT:t.x});
          $(first).addClass('on');
          started = true;
        }
        const dt = Math.min(.05, (now - last) / 1000); last = now;
        const f = tau => 1 - Math.exp(-dt / tau);
        st.ly += (st.lyT - st.ly) * f(.05);
        st.ry += (st.ryT - st.ry) * f(.075);
        st.rx += (st.rxT - st.rx) * f(.075);
        const h = BAR_H / 2;
        bar.css('clip-path', `polygon(0px ${st.ly - h}px, ${st.rx}px ${st.ry - h}px, ${st.rx}px ${st.ry + h}px, 0px ${st.ly + h}px)`);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      items.on('mouseenter focus', e => go(e.currentTarget));
      items.on('click', e => { if(!e.currentTarget.disabled) playSe('決定'); });
      /* キーボードの↑↓で項目を移る（押せない項目はとばす） */
      box.on('keydown', e => {
        if(e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault(); e.stopPropagation();
        const list = items.filter(':not(:disabled)').toArray(), i = list.indexOf(document.activeElement);
        const next = list[(i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length];
        next.focus();
      });
    },
    /* ---------- メニュー・セーブ・ロードの画面（data/others/houkago/sysview/ のひな形。ひな形の中の script から呼ぶ） ----------
       背景は大きなノートを開いた形（2026-10-17 に決定。机の上の形は外した）。
       セーブ・ロード：カーソルを合わせたセーブを右にチェキの写真で大きく出す。いちばん新しいセーブに「!」の印。メニュー：いまの場面を出す */
    svSetup(sel){
      const w = $(sel);
      if(!w.length) return;
      const layer = w.parent();
      /* メニューの上にセーブ・ロードを開いたときは、背景の開く動きをくり返さない */
      if(layer.find('.hk-sv').length > 1) w.addClass('hk-sv-again');
      /* ノートを開く音。項目・セーブの行を押したときは決定の音 */
      playSe('ページ');
      w.find('.hk-sv-mi, .hk-sv-item, .menu_close').on('click', e => { if(!$(e.currentTarget).hasClass('hk-sv-off')) playSe('決定'); });
      /* メニュー：セーブは行き先選択のときだけ（ほかの場面では押せなくする。ティラノが動きを付ける前に menu_save の名前を外す）。
         履歴はティラノの履歴（ひな形は sysview/backlog.html）、メモ帳・設定・遊び方はここで作る画面（.hk-modal） */
      if(w.is('#menu_menu_wrapper')){
        if(!HK.atMap) w.find('.menu_save').removeClass('menu_save').addClass('hk-sv-off').attr('title', 'セーブは行き先選択のときだけできます')
          .on('click', e => { e.stopPropagation(); playSe('押せない'); const b = $(e.currentTarget).removeClass('hk-shake'); void b[0].offsetWidth; b.addClass('hk-shake'); });
        const closeMenu = () => { layer.stop(true, true).hide().empty(); if(kag().stat.visible_menu_button) $('.button_menu').show(); };
        w.find('.hk-mi-log').on('click', e => { e.stopPropagation(); kag().menu.displayLog(); });
        w.find('.hk-mi-memo').on('click', e => { e.stopPropagation(); closeMenu(); HK.memoOpen(); });
        w.find('.hk-mi-config').on('click', e => { e.stopPropagation(); closeMenu(); HK.configOpen(); });
        w.find('.hk-mi-howto').on('click', e => { e.stopPropagation(); closeMenu(); HK.howtoOpen(); });
      }
      /* メニューの「いまの場面」：右上の時計と同じ、日付・時刻・時間帯・今いる所（時計が出ていないときは空 → タイトル画面） */
      const hud = part('.hk-hud'), t = part('.hk-hud-time').text();
      w.find('.hk-sv-now-text').text(hud.prop('hidden') || !t ? '' : `${part('.hk-hud-date').text()}
${t}　${part('.hk-hud-label').text()}${part('.hk-hud-place').text() ? '・' + part('.hk-hud-place').text() : ''}`);
      const items = w.find('.hk-sv-item');
      if(!items.length) return;
      /* まだセーブしていないスロット：ティラノの「まだ、保存されているデータがありません」を消して「― 空き ―」にする（日時が空のもの） */
      items.each(function(){ if(!$(this).find('.save_list_item_date').text().trim()) $(this).find('.save_list_item_text').empty(); });
      /* いちばん新しいセーブ（日時がいちばん後のもの）に印 */
      const mark = () => {
        let best = null, bestT = 0;
        items.removeClass('newest').each(function(){ const t = Date.parse($(this).find('.save_list_item_date').text()) || 0; if(t > bestT){ bestT = t; best = this; } });
        if(best) $(best).addClass('newest');
      };
      /* 右のチェキの写真：合わせたセーブの画面写真・場面・日時 */
      const pv = w.find('.hk-sv-preview');
      const show = el => {
        items.removeClass('sel'); $(el).addClass('sel');
        const img = $(el).find('.hk-sv-thumb img').attr('src'), title = $(el).find('.save_list_item_text').text(), date = $(el).find('.save_list_item_date').text();
        pv.find('.hk-sv-photo').html(img ? `<img src="${esc(img)}" alt="">` : '<span>まだ何もセーブされていません</span>');
        pv.find('.hk-sv-ptitle').text(`No.${(+$(el).data('num') || 0) + 1}　${title || '空き'}`);
        pv.find('.hk-sv-pdate').text(date || '');
        pv.removeClass('pop'); void pv[0].offsetWidth; pv.addClass('pop');
      };
      items.on('mouseenter focus', e => show(e.currentTarget));
      /* セーブしたあと：写真と印を新しくする（ティラノが中身を書きかえてから） */
      items.on('click', e => { const el = e.currentTarget; setTimeout(() => { mark(); show(el); }, 400); });
      mark();
      show(w.find('.hk-sv-item.newest')[0] || items[0]);
    },
    /* 自動セーブ（行き先選択のたびに取る）があるか */
    hasAutoSave(){ try { return !!$.getStorage(kag().config.projectID + '_tyrano_auto_save', kag().config.configSave); } catch(e){ return false; } },
    /* つづきから：ティラノのロード画面を開く。何も読まずに閉じたら、タイトルを出し直す */
    titleLoad(){
      closePanel();
      kag().menu.displayLoad();
      let seen = false;
      const watch = setInterval(() => {
        if(HK._pending || kag().stat.current_scenario !== 'title.ks'){ clearInterval(watch); return; }
        const open = $('.layer_menu').is(':visible') && $('.layer_menu').children().length > 0;
        if(open) seen = true;
        else if(seen){ clearInterval(watch); HK.showTitle(); }
      }, 150);
    },
    titleNew(){
      /* エンディングを1つ以上見ていたら、始まり（1日目の中休み・拓海の助言・顔見せ）を飛ばせる */
      const seen = (kag().variable.sf.hk_endings || []).length > 0;
      const p = panel(`<div class="hk-card hk-center"><h2>主人公の名前</h2><p class="hk-sub">ヒロインがこの名前で呼びます（あとから変えられません）。</p>
        <form class="hk-name"><input value="悠斗" maxlength="8" aria-label="主人公の名前"><button class="hk-btn main" type="submit">はじめる</button></form>
        ${seen ? '<label class="hk-skipintro"><input type="checkbox" checked> 始まり（1日目の中休みの場面）を飛ばす</label>' : ''}
        <div class="hk-foot center"><button type="button" class="hk-btn" data-act="back">戻る</button></div></div>`);
      p.removeClass('hk-clear');
      const box = p.find('.hk-name input');
      /* スマホ：押すと文字を打つ板を開く（決めたら、この欄に入る） */
      if(TOUCH) mobileField(box, () => mobileType({line:'主人公の名前（ヒロインがこの名前で呼びます）', value:box.val(), maxlength:8, select:true, submitLabel:'決める',
        placeholder:'主人公の名前', onClose:v => box.val(v), onSubmit:v => box.val(v)}));
      else setTimeout(() => { box.trigger('focus').trigger('select'); }, 50);
      p.find('form').on('submit', e => {
        e.preventDefault();
        const name = String(box.val() || '').trim() || '悠斗';
        const skipIntro = seen && p.find('.hk-skipintro input').prop('checked');
        closePanel();
        HK.reset();
        kag().stat.f.hk_snap = null;
        H.newGame(name, {skipIntro});
        track('start');
        HK.applyHints();
        resume('*start', 'main.ks');
      });
      p.find('[data-act="back"]').on('click', HK.showTitle);
    },
    /* 思い出：エンディングの一覧とCGの一覧（タブで切り替え）。見たCGは押すと大きく見られる。記録は sf.hk_endings・sf.hk_cg（セーブとは別に残る） */
    titleMemory(tab){
      const sf = kag().variable.sf, got = sf.hk_endings || [], seen = sf.hk_cg || [];
      const cgs = H.CG_LIST || [], kinds = [...new Set(cgs.map(c => c.kind))];
      const ends = `<p class="hk-sub">まだ見ていないエンドは、誰のエンドかだけ出ます。夏祭りの夜に探す相手と、その相手との仲良し度で変わります。</p>
        <div class="hk-list">${H.STORY.ENDING_ORDER.map(id => { const who = id === 'alone' ? '親友' : ((H.STORY.CAST[id.split('_')[0]] || {}).name || ''); return `<div class="hk-row"><span>${got.includes(id) ? esc(H.STORY.ENDINGS[id].title) : `？？？　<small class="hk-who">（${esc(who)}のエンド）</small>`}</span><small>${got.includes(id) ? '見た' : 'まだ'}</small></div>`; }).join('')}</div>`;
      const gallery = `<div class="hk-gal">${kinds.map(k => `<section><h3>${esc((H.CG_KINDS || {})[k] || k)}<small>${cgs.filter(c => c.kind === k && seen.includes(c.id)).length} / ${cgs.filter(c => c.kind === k).length}</small></h3>
        <div class="hk-gal-grid">${cgs.filter(c => c.kind === k).map(c => seen.includes(c.id)
          ? `<button type="button" class="hk-gal-item" data-id="${esc(c.id)}" title="${esc(c.title)}" style="background-image:url('${esc(cgPath(c.id))}')"></button>`
          : `<div class="hk-gal-item locked">？？？</div>`).join('')}</div></section>`).join('')}</div>`;
      const p = panel(`<div class="hk-card hk-memory"><h2>思い出</h2>
        <div class="hk-mem-tabs"><button type="button" class="hk-mem-tab${tab === 'cg' ? '' : ' on'}" data-tab="end">エンディング ${got.length} / ${H.STORY.ENDING_ORDER.length}</button><button type="button" class="hk-mem-tab${tab === 'cg' ? ' on' : ''}" data-tab="cg">CG ${seen.filter(id => cgs.some(c => c.id === id)).length} / ${cgs.length}</button></div>
        ${tab === 'cg' ? gallery : ends}
        <div class="hk-foot"><button type="button" class="hk-btn" data-act="back">戻る</button></div></div>`);
      p.removeClass('hk-clear');
      p.find('.hk-mem-tab').on('click', e => HK.titleMemory($(e.currentTarget).data('tab')));
      p.find('.hk-gal-item[data-id]').on('click', e => HK.cgView($(e.currentTarget).data('id')));
      p.find('[data-act="back"]').on('click', HK.showTitle);
    },
    /* 思い出のCGを大きく見る（どこかを押すと閉じる） */
    cgView(id){
      const c = H.cgArt ? H.cgArt(id) : null;
      const v = $(`<div class="hk-cgview" role="dialog" aria-label="${esc(c ? c.title : '')}"><div class="hk-cgview-img" style="background-image:url('${esc(cgPath(id))}')"></div><p>${esc(c ? c.title : '')}　<small>（押すと閉じる）</small></p></div>`);
      part('.hk-panel').append(v);
      v.on('click', () => v.remove());
    },

    /* ---------- スチルCG（main.ks の *c_cg から呼ぶ）：レイヤー2に絵を重ねる（立ち絵より上、メッセージ枠より下）。{off:true} で消す。
       見たCGは思い出に登録する（デバッグのワープ中は登録しない） ---------- */
    cg(c){
      const layer = kag().layer.getLayer('2', 'fore');
      let el = layer.children('.hk-cg');
      clearTimeout(HK._cgTimer);
      /* CGを出している間は、右上の時計を隠す（絵にかぶらないように） */
      $('#tyrano_base').toggleClass('hk-cg-on', !c.off);
      if(c.off){
        el.removeClass('on');
        HK._cgTimer = setTimeout(() => layer.children('.hk-cg:not(.on)').remove(), 500);
        return;
      }
      if(!el.length) el = $('<div class="hk-cg"></div>').appendTo(layer);
      el.css('background-image', `url("${cgPath(c.id)}")`).attr('data-id', c.id);
      requestAnimationFrame(() => el.addClass('on'));
      if(!c.debug){
        const sf = kag().variable.sf;
        if(!(sf.hk_cg || []).includes(c.id)){ sf.hk_cg = (sf.hk_cg || []).concat([c.id]); try { kag().saveSystemVariable(); } catch(e){} }
      }
    },
    cgClear(){ $('#tyrano_base').removeClass('hk-cg-on'); try { kag().layer.getLayer('2', 'fore').children('.hk-cg').remove(); } catch(e){} },

    /* ---------- メニューから開く画面（メモ帳・設定・遊び方）。行き先選択の上にも重なる。とじると元の場面に戻る ---------- */
    modal(html){
      const m = part('.hk-modal');
      /* 開く音（すでに開いているときに中身を替えた＝メモ帳のタブを替えたときも、ページをめくる音） */
      playSe('ページ');
      m.html(`<div class="hk-card hk-mcard">${html}<button type="button" class="hk-btn hk-mclose" data-act="mclose">とじる　×</button></div>`).prop('hidden', false);
      $('.button_menu').hide();
      m.find('[data-act="mclose"]').on('click', HK.modalClose);
      return m;
    },
    modalClose(){ const m = part('.hk-modal'); if(!m.prop('hidden') && kag().stat.visible_menu_button) $('.button_menu').show(); m.prop('hidden', true).empty(); },
    /* メモ帳：会話で知ったこと（ヒロインが答えてくれたこと）・まだ聞いていないこと・仲良し度・約束（game.js の memoBook） */
    memoOpen(sel){
      const book = H.GS && H.memoBook ? H.memoBook() : null;
      if(!book) return HK.modal('<h2>メモ帳</h2><p class="hk-sub">ゲームを始めると、ヒロインに聞いたことがここに残ります。</p>');
      const cur = book.find(b => b.id === sel) || book.find(b => b.id === H.CURRENT && b.met) || book[0];
      const hearts = lv => '♥'.repeat(lv) + '♡'.repeat(5 - lv);
      const cut = t => { const x = String(t || '').replace(/^…+/, ''); return x.length > 70 ? x.slice(0, 68) + '…' : x; };
      const m = HK.modal(`<h2>メモ帳</h2>
        <div class="hk-memo-tabs">${book.map(b => `<button type="button" class="hk-memo-tab hk-hero-${esc(b.id)}${b.id === cur.id ? ' on' : ''}" data-id="${esc(b.id)}">${esc(b.name)}</button>`).join('')}</div>
        <div class="hk-memo-page hk-hero-${esc(cur.id)}">
          <div class="hk-memo-head"><b>${esc(cur.full)}</b><span class="hk-lv">${esc(cur.lvName)}</span><span class="hk-hearts">${hearts(cur.lv)}</span>${cur.promise ? `<span class="hk-memo-promise">${esc(cur.promise)}へ行く約束</span>` : ''}${cur.festival ? `<span class="hk-memo-promise">夏祭りを一緒に回る約束</span>` : ''}</div>
          <p class="hk-memo-intro"><small>はじめから知っていること</small>${esc(cur.intro)}</p>
          <h3>聞いたこと</h3>
          ${cur.answers.length ? `<ul class="hk-memo-list">${cur.answers.map(a => `<li><b>${esc(a.label)}</b><span>「${esc(cut(a.text))}」</span></li>`).join('')}</ul>`
            : `<p class="hk-sub">${cur.met ? 'まだ、ちゃんと聞けたことはない。質問の番に、いろいろ聞いてみよう。' : 'まだ、ちゃんと話していない。'}</p>`}
          ${cur.notAsked.length ? `<h3>まだ聞いていないこと</h3><p class="hk-memo-todo">${cur.notAsked.map(esc).join('、')}　など</p>` : ''}
        </div>`);
      m.find('.hk-memo-tab').on('click', e => HK.memoOpen($(e.currentTarget).data('id')));
    },
    /* スマホで会話を読み取るAIを使うか（localStorage の hk_ai_mode：'on'・'off'（設定で選んだ）・'crash'（前回AIを使っていて途中で止まった））。
       選んでいなければ、メモリが2GB以下の端末（分かるのは Android の Chrome など）では使わない。パソコンはいつも使う */
    aiOn(){
      if(!TOUCH) return true;
      const m = ls.get('hk_ai_mode');
      if(m === 'on') return true;
      if(m === 'off' || m === 'crash') return false;
      return !(navigator.deviceMemory && navigator.deviceMemory <= 2);
    },
    /* 心の声（小さい字のヒント）を出すか：設定（sf.hk_hints）をゲームの状態に入れる */
    applyHints(){ if(H.S) H.S.hints = kag().variable.sf.hk_hints !== false; },
    /* 設定：文字の速さ・心の声・音量（音はまだ入っていないので、あとで効く） */
    configOpen(){
      const sf = kag().variable.sf, speed = +(kag().config.chSpeed || 30);
      const speeds = [[50, 'ゆっくり'], [30, 'ふつう'], [12, 'はやい'], [1, 'すぐ全部']];
      const near = speeds.reduce((a, b) => Math.abs(b[0] - speed) < Math.abs(a[0] - speed) ? b : a)[0];
      const vol = k => sf[k] == null ? 100 : +sf[k];
      const m = HK.modal(`<h2>設定</h2>
        <div class="hk-cfg-row"><span>文字の速さ</span><div class="hk-cfg-opts">${speeds.map(([v, t]) => `<button type="button" class="hk-cfg-opt${v === near ? ' on' : ''}" data-speed="${v}">${t}</button>`).join('')}</div></div>
        <div class="hk-cfg-row"><span>心の声（ヒロインのセリフの下の小さい字）</span><div class="hk-cfg-opts"><button type="button" class="hk-cfg-opt${sf.hk_hints !== false ? ' on' : ''}" data-hints="1">出す</button><button type="button" class="hk-cfg-opt${sf.hk_hints === false ? ' on' : ''}" data-hints="0">出さない</button></div></div>
        <div class="hk-cfg-row"><span>BGMの音量</span><input type="range" min="0" max="100" step="10" value="${vol('hk_bgm_volume')}" data-vol="hk_bgm_volume"><em>${vol('hk_bgm_volume')}</em></div>
        <div class="hk-cfg-row"><span>効果音の音量</span><input type="range" min="0" max="100" step="10" value="${vol('hk_se_volume')}" data-vol="hk_se_volume"><em>${vol('hk_se_volume')}</em></div>
        <p class="hk-sub">BGM・効果音は、この音量で鳴ります。</p>
        ${TOUCH ? `<div class="hk-cfg-row"><span>会話を読み取るAI（次に開いたときから）</span><div class="hk-cfg-opts"><button type="button" class="hk-cfg-opt${HK.aiOn() ? ' on' : ''}" data-ai="on">使う</button><button type="button" class="hk-cfg-opt${HK.aiOn() ? '' : ' on'}" data-ai="off">使わない</button></div></div>
        <p class="hk-sub">スマホで途中で止まってしまうときは「使わない」にしてください（返事は辞書で読み取ります）。</p>` : ''}`);
      m.find('[data-ai]').on('click', e => {
        ls.set('hk_ai_mode', $(e.currentTarget).data('ai'));
        m.find('[data-ai]').removeClass('on'); $(e.currentTarget).addClass('on');
      });
      const save = () => { try { kag().saveSystemVariable(); } catch(e){} };
      m.find('[data-speed]').on('click', e => {
        const v = +$(e.currentTarget).data('speed');
        kag().stat.ch_speed = ''; kag().config.chSpeed = String(v); sf._config_ch_speed = v; save();
        m.find('[data-speed]').removeClass('on'); $(e.currentTarget).addClass('on');
      });
      m.find('[data-hints]').on('click', e => {
        sf.hk_hints = $(e.currentTarget).data('hints') === 1; HK.applyHints(); save();
        m.find('[data-hints]').removeClass('on'); $(e.currentTarget).addClass('on');
      });
      m.find('[data-vol]').on('input change', e => {
        const el = $(e.currentTarget), v = +el.val(), key = el.data('vol');
        sf[key] = v; el.next('em').text(v); save();
        /* 効果音の音量：鳴っているくり返しの音もすぐ変える。手を離したら、その音量で試しに鳴らす */
        if(key === 'hk_se_volume'){ if(loopSe) loopSe.audio.volume = Math.max(0, Math.min(1, seVol() * loopSe.base)); if(amb && (H.SE_LIST[amb.name] || {}).loop) amb.audios.forEach(x => { clearInterval(x._hkRamp); x.volume = ambVol(amb.base); }); if(e.type === 'change') playSe('決定'); }
        /* BGMの音量：流れている曲の大きさをすぐ変える */
        if(key === 'hk_bgm_volume' && bgm){ clearInterval(bgm.audio._hkRamp); bgm.audio.volume = Math.max(0, Math.min(1, bgmVol() * bgm.base)); }
      });
    },
    /* 遊び方：拓海の助言と同じこと（助言を聞かなかった人も、ここで読める） */
    howtoOpen(){
      HK.modal(`<h2>遊び方</h2>
        <ol class="hk-howto">
          <li><b>行き先を選ぶ</b>放課後に行き先を選ぶと、そこにいる相手と話せます。誰がどこにいるかは、行ってみないと分かりません。教室に誰もいないときは、拓海がうわさを教えてくれます。</li>
          <li><b>自分の言葉で話す</b>返事は自由に書きます。「うん」だけでなく文で答え、自分のことも話すと、相手は喜びます。相手に質問する番もあります。</li>
          <li><b>困ったら「今の話って？」</b>入力欄の右のボタンで、主人公の心の声が今の話を思い出させてくれます（回数は減りません）。</li>
          <li><b>3択の出来事</b>仲良くなりかけると、ちょっとした出来事が起きます。相手の本音を考えて答えると、仲良し度が上がります。</li>
          <li><b>もう少し話す・誘う</b>会話のあとの「もう少し話していく？」では、好きなだけ話せます（仲良し度は動きません）。友達くらい仲良くなったら、ここで放課後のデートに誘えます（火〜木曜。行く日は次の日〜金曜から選べて、その日の夕方がおでかけになります）。</li>
          <li><b>夏祭りの夜</b>6日目の夜は、会いたい相手を自分で探します。仲良くなっているほど、いい夜になります。友達くらい仲良くなってから夏祭りに誘うと、一緒に回る約束ができます。</li>
          <li><b>夜のメッセージ</b>その日に会った相手から、夜にメッセージが届くことがあります。返事を選んで送れます（送らなくてもかまいません）。相手によって、喜ぶ返事がちがいます。気まずく別れた日は、「ごめん」と謝ることもできます。</li>
          <li><b>メニュー</b>右下のメニューから、履歴・メモ帳（聞いたことのまとめ）・設定が開けます。セーブは行き先選択のときだけできます。家に帰ると、その日は終わりです。</li>
        </ol>`);
    },

    /* ---------- 立ち絵の確認（タイトルのデバッグ） ----------
       本番と同じ立ち絵の出し方（main.ks の *show_chara）で、人物・表情・2人並び・背景・メッセージ枠を切り替えて、位置や表情を変えたときのずれを確かめる。
       右の板で選んだことを命令にして chk.q に積み、chara_check.ks のくり返しが HK.checkTake で1つずつ表示する */
    titleCheck(){
      ui.mode = 'chara';
      closePanel();
      HK.reset();
      resume('*start', 'chara_check.ks');
    },
    /* chara_check.ks の始めに呼ぶ：右に操作の板を出して、今の選び方で表示する（UIの見本のときは uiOpen） */
    checkOpen(){
      if(ui.mode === 'ui') return HK.uiOpen();
      const C = H.CHARA_CHECK, ART = H.CHARA_ART;
      chk.q = []; chk.fold = false;
      if(!chk.who) chk.who = C.cast.find(id => ART[id]) || C.cast[0];
      /* 拡大するときの中心（顔の真ん中）。人物ごとに */
      const origin = id => { const t = (ART[id] && ART[id].thumb) || (ART[id] ? [0.5, 0.22] : [0.5, 0.43]); return `#tyrano_base.hk-cc-zoom .tyrano_chara.${id}{transform-origin:${t[0] * 100}% ${t[1] * 100}%}`; };
      $('#hk-cc-style').remove();
      $('<style id="hk-cc-style"></style>').text(C.cast.map(origin).join('\n')).appendTo('head');
      const box = part('.hk-check').prop('hidden', false).html(`<div class="hk-cc-head"><b>立ち絵の確認</b><span><button type="button" data-act="fold">たたむ</button><button type="button" data-act="title">タイトルへ</button></span></div>
        <div class="hk-cc-body">
          <div class="hk-cc-lab">人物</div><div class="hk-cc-btns" data-k="who"></div>
          <div class="hk-cc-lab">表情<small>（点線＝絵がなく通常の絵で代わり。← → キーでも切り替え）</small></div><div class="hk-cc-btns" data-k="face"></div>
          <div class="hk-cc-lab">見え方</div><div class="hk-cc-btns" data-k="flags"></div>
          <div class="hk-cc-lab">もう1人・背景</div>
          <div class="hk-cc-row"><select data-k="other" aria-label="もう1人"><option value="">もう1人：なし</option>${C.cast.map(id => `<option value="${id}">${esc(H.charaName(id))}</option>`).join('')}</select>
            <select data-k="bg" aria-label="背景">${Object.keys(Object.assign({}, H.BG_FILES, H.BG_ART || {})).filter(k => k !== '自分の家' && k !== 'タイトル').map(k => `<option>${esc(k)}</option>`).join('')}</select></div>
          <div class="hk-cc-info"></div>
          <div class="hk-cc-grid"></div>
        </div>`);
      box.find('[data-k="other"]').val(chk.other);
      box.find('[data-k="bg"]').val(chk.bg);
      box.off('click change');
      box.on('click', 'button', e => {
        const b = $(e.currentTarget), act = b.data('act'), v = b.data('v');
        if(act === 'fold'){ chk.fold = !chk.fold; box.toggleClass('fold', chk.fold); b.text(chk.fold ? 'ひらく' : 'たたむ'); return; }
        if(act === 'title') return HK.checkClose();
        if(act === 'who'){ chk.who = v; HK.checkApply('cast'); }
        else if(act === 'face'){ chk.face = v; HK.checkApply('face'); }
        else if(act === 'zoom'){ chk.zoom = !chk.zoom; HK.checkApply('view'); }
        else if(act === 'msg'){ chk.msg = !chk.msg; HK.checkApply('msg'); }
        else if(act === 'talk'){ chk.otherTalk = !chk.otherTalk; HK.checkApply('msg'); }
        else if(act === 'auto'){ if(chk.timer) HK.checkStopAuto(); else chk.timer = setInterval(() => HK.checkStep(1), 1200); HK.checkDraw(); }
      });
      box.on('change', 'select', e => {
        const k = $(e.currentTarget).data('k'), v = $(e.currentTarget).val();
        if(k === 'other'){ chk.other = v; HK.checkApply('cast'); }
        else if(k === 'bg'){ chk.bg = v; HK.checkApply('bg'); }
      });
      $(document).off('keydown.hkcc').on('keydown.hkcc', e => {
        if(part('.hk-check').prop('hidden') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); e.stopPropagation(); HK.checkStep(e.key === 'ArrowRight' ? 1 : -1); }
      });
      HK.checkApply('all');
    },
    /* 選び方が変わったら、必要な命令を積んで、板を描き直す */
    checkApply(what){
      const faces = HK.checkFaces(chk.who);
      if(!faces.includes(chk.face)) chk.face = 'normal';
      const other = chk.other && chk.other !== chk.who ? chk.other : '';
      const q = chk.q, msg = () => {
        const sp = other && chk.otherTalk ? other : chk.who;
        q.push({type:'msg', on:chk.msg ? 'true' : 'false', who:sp, text:`（${H.CHARA_CHECK.names[chk.face]}）メッセージ枠と重なったときの見え方を確かめる文です。顔がかくれていないか見てください。`});
      };
      if(what === 'all' || what === 'bg') q.push({type:'bg', file:bgPath(chk.bg, '放課後')});
      if(what === 'all' || what === 'cast'){
        q.push({type:'hide', who:'*'});
        q.push({type:'show', who:chk.who, face:chk.face});
        if(other) q.push({type:'show', who:other, face:'normal'});
        msg();
      }
      if(what === 'face'){ q.push({type:'show', who:chk.who, face:chk.face}); if(chk.msg) msg(); }
      if(what === 'msg') msg();
      $('#tyrano_base').toggleClass('hk-cc-zoom', chk.zoom);
      HK.checkDraw();
    },
    /* 板のボタン・使っている絵のファイル・表情の一覧 */
    checkDraw(){
      const C = H.CHARA_CHECK, ART = H.CHARA_ART, art = ART[chk.who], box = part('.hk-check'), faces = HK.checkFaces(chk.who);
      const own = f => !!(art && art.faces[f]);
      const btn = (act, v, label, on, sub) => `<button type="button" data-act="${act}"${v != null ? ` data-v="${v}"` : ''} aria-pressed="${!!on}"${sub ? ' class="sub"' : ''}>${esc(label)}</button>`;
      box.find('[data-k="who"]').html(C.cast.map(id => btn('who', id, H.charaName(id) + (ART[id] ? '' : '（仮）'), id === chk.who)).join(''));
      box.find('[data-k="face"]').html(faces.map(f => btn('face', f, C.names[f], f === chk.face, art && !own(f))).join(''));
      box.find('[data-k="flags"]').html(btn('zoom', null, '顔を拡大', chk.zoom) + btn('msg', null, 'メッセージ枠', chk.msg) + btn('talk', null, 'もう1人が話す', chk.otherTalk) + btn('auto', null, '自動で切り替え', !!chk.timer));
      const a = H.charaArt(chk.who, chk.face), n = faces.filter(own).length;
      box.find('.hk-cc-info').text(!a ? `${H.charaName(chk.who)}：仮の絵（SVG）。game/art.js にこの人の絵はまだありません`
        : `${C.names[chk.face]}（${chk.face}）　絵：${a.split('/').pop()}${own(chk.face) ? '' : '（絵がないので通常の絵）'}　表情の絵 ${n} / ${faces.length}`);
      /* 表情の一覧（顔のまわりだけ）。絵はティラノ版に写したもの（data/fgimage/chara/） */
      const t = (art && art.thumb) || (art ? [0.5, 0.22] : [0.5, 0.43]), ratio = art ? art.size[1] / art.size[0] : 700 / 400;
      const pos = `left:${(-(2 * t[0] - 0.5) * 100).toFixed(1)}%; top:${(-(2 * t[1] * ratio - 0.5) * 100).toFixed(1)}%`;
      const src = file => `./data/fgimage/chara/${chk.who}/${file}`;
      box.find('.hk-cc-grid').html(faces.map(f => {
        const pic = `<img src="${src(art ? art.faces[f] || art.faces.normal : f + '.svg')}" alt="" style="${pos}">`;
        return `<button type="button" data-act="face" data-v="${f}" class="hk-cc-tile${art && !own(f) ? ' sub' : ''}" aria-pressed="${f === chk.face}"><span>${pic}</span>${esc(C.names[f])}</button>`;
      }).join(''));
    },
    checkFaces(who){ return H.CHARA_CHECK.only[who] || Object.keys(H.CHARA_CHECK.names); },
    checkStep(d){ const faces = HK.checkFaces(chk.who); chk.face = faces[(faces.indexOf(chk.face) + d + faces.length) % faces.length]; HK.checkApply('face'); },
    checkStopAuto(){ clearInterval(chk.timer); chk.timer = null; },
    checkTake(){ return chk.q.shift() || null; },
    /* タイトルへ戻る */
    checkClose(){
      HK.checkStopAuto();
      $(document).off('keydown.hkcc');
      $('#tyrano_base').removeClass('hk-cc-zoom');
      part('.hk-check').prop('hidden', true).empty().removeClass('fold');
      chk.q.length = 0;
      chk.q.push({type:'title'});
    },

    /* ---------- UIの見本（タイトルのデバッグ） ----------
       メッセージ枠・名前・時計・入力欄・選択肢・行き先選択・1日のまとめの見た目を、案（A・B・C）ごとに見比べる。
       見た目は houkago.css の #tyrano_base.hk-ui-a〜c。画面は本物の作り方（showInput・showMap・showSummary の見本用）に見本のデータを入れて出す */
    titleUi(){
      ui.mode = 'ui';
      closePanel();
      HK.reset();
      resume('*start', 'chara_check.ks');
    },
    uiOpen(){
      chk.q = [];
      ui.theme = GAME_THEME;
      const box = part('.hk-uipanel').prop('hidden', false).removeClass('fold').html(`<div class="hk-cc-head"><b>UIの見本</b><span><button type="button" data-act="fold">たたむ</button><button type="button" data-act="title">タイトルへ</button></span></div>
        <div class="hk-cc-btns" data-k="theme"></div>
        <div class="hk-ui-body"><div class="hk-cc-lab">画面</div><div class="hk-cc-btns" data-k="screen"></div><div class="hk-ui-desc"></div></div>`);
      box.off('click').on('click', 'button', e => {
        const b = $(e.currentTarget), act = b.data('act'), v = b.data('v');
        if(act === 'fold'){ box.toggleClass('fold'); b.text(box.hasClass('fold') ? 'ひらく' : 'たたむ'); }
        else if(act === 'title') HK.uiClose();
        else if(act === 'theme') HK.uiTheme(v);
        else if(act === 'screen') HK.uiShow(v);
        else if(act === 'next') HK.uiNextLine();
      });
      /* 「会話」の画面では、ゲームの画面をクリックしてもセリフが進む */
      $('#tyrano_base').off('click.hkui').on('click.hkui', e => { if(ui.mode === 'ui' && ui.screen === 'talk' && !$(e.target).closest('.hk-uipanel').length) HK.uiNextLine(); });
      HK.uiTheme(ui.theme);
      HK.uiShow(ui.screen);
    },
    uiDraw(){
      const box = part('.hk-uipanel');
      const btn = (act, v, label, on) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${!!on}">${esc(label)}</button>`;
      box.find('[data-k="theme"]').html(Object.entries(UI_THEMES).map(([k, t]) => btn('theme', k, t.name, k === ui.theme)).join(''));
      box.find('[data-k="screen"]').html(UI_SCREENS.map(([k, l]) => btn('screen', k, l, k === ui.screen)).join(''));
      box.find('.hk-ui-desc').text(UI_THEMES[ui.theme].desc);
      box.find('[data-k="screen"]').append(ui.screen === 'talk' ? '<button type="button" data-act="next">次のセリフ ▶</button>' : '');
    },
    uiTheme(t){
      ui.theme = UI_THEMES[t] ? t : 'a';
      $('#tyrano_base').removeClass('hk-ui-a hk-ui-b hk-ui-c');
      if(ui.theme !== 'now') $('#tyrano_base').addClass('hk-ui-' + ui.theme);
      HK.uiDraw();
    },
    /* 画面を切り替える。選択肢を待っている（[s] で止まっている）ときは、chara_check.ks をくり返しに戻す */
    uiShow(s){
      ui.screen = s;
      const q = chk.q;
      q.length = 0;
      if(ui.waiting){ ui.waiting = false; resume('*k_choice_end', 'chara_check.ks'); }
      closePanel();
      if(HK._flowStop) HK._flowStop();
      part('.hk-flow').prop('hidden', true).removeClass('on');
      part('.hk-panel').removeClass('hk-clear');
      part('.hk-input').prop('hidden', true).empty();
      part('.hk-thought').prop('hidden', true);
      part('.hk-toast').prop('hidden', true);
      const hud = (bg, time, label) => { HK.clock({date:'7月14日', week:'火', time, label}); HK.setWhere({bg}); };
      const scene = (bg, who, face) => { q.push({type:'bg', file:bgPath(bg, '放課後')}); q.push({type:'hide', who:'*'}); if(who) q.push({type:'show', who, face}); };
      const msg = (who, text) => q.push({type:'msg', on:text ? 'true' : 'false', who:who || '', text:text || ''});
      if(s === 'talk'){
        scene('教室', 'miyako', 'normal'); hud('教室', '15:40', '放課後');
        ui.line = 0; msg(UI_LINES[0][0], UI_LINES[0][1]);
        setTimeout(() => { if(ui.screen === 'talk') HK.toast({kind:'up', text:'美也子と少し仲良くなった'}); }, 900);
      } else if(s === 'input'){
        scene('教室', 'miyako', 'pout'); hud('教室', '15:40', '放課後');
        msg('miyako', 'アンタ、休みの日って何してんの？');
        HK.showInput({total:5, left:3, mode:'reply', prompt:'返事を書く（Enterで送る）', hintName:'美也子',
          hint:{quote:'アンタ、休みの日って何してんの？', think:'（休みの日の過ごし方を聞かれてる。…正直に答えるか）'}}, true);
        setTimeout(() => part('.hk-input .hk-hint').trigger('click'), 50);
      } else if(s === 'choice'){
        scene('中庭', 'mizuki', 'smile'); hud('中庭', '12:20', '中休み');
        q.push({type:'choice', who:'mizuki', text:'ねえ、お弁当のおかずで一番うれしいのって、どれだと思う？', o:['卵焼き', 'からあげ', 'タコさんウインナー']});
        ui.waiting = true;
      } else if(s === 'map'){
        scene('教室', '', ''); hud('教室', '15:40', '放課後'); msg('', '');
        HK.showMap({day:2, week:'火', date:'7月14日', time:'15:40', slot:{id:'after', label:'放課後'}, places:H.placesFor(2, {id:'after'}), retry:false, label:'2日目'}, true);
        setTimeout(() => part('.hk-panel .hk-place:not(:disabled)').eq(1).trigger('click'), 30);
      } else if(s === 'flow' || s === 'flow2'){
        scene('教室', '', ''); msg('', ''); hud('教室', '12:20', '中休み');
        HK.showTimeflow(s === 'flow' ? {from:'12:20', to:'15:40', date:'7月14日', week:'火', label:'放課後', caption:'――そして放課後。'}
          : {from:'21:30', to:'7:30', fromDate:'7月14日', fromWeek:'火', date:'7月15日', week:'水', label:'朝', caption:'――次の日の朝。'}, true);
      } else if(s === 'summary'){
        scene('自分の部屋', '', ''); msg('', ''); part('.hk-hud').prop('hidden', true);
        const first = x => [].concat(x || [])[0] || '';
        const S = H.STORY, hero = (id, lv, prog, ready, today) => ({id, full:S.CAST[id].full, lv, lvName:H.LV_NAMES[lv], prog, ready, today});
        HK.showSummary({day:2, week:'火', date:'7月14日', promise:null,
          heroes:[hero('mizuki', 3, .6, false, true), hero('miyako', 2, 1, true, true), hero('reika', 1, .25, false, false)],
          messages:['mizuki', 'miyako'].map((id, i) => ({hero:id, name:S.CAST[id].name, text:first((S.MESSAGES[id] || {})[3 - i]).replace(/\{name\}/g, '悠斗')}))}, true);
      }
      HK.uiDraw();
    },
    /* 「会話」の画面で次のセリフへ（2枚のカードが入れ替わる） */
    uiNextLine(){
      if(ui.screen !== 'talk') return;
      ui.line = (ui.line + 1) % UI_LINES.length;
      const [who, text] = UI_LINES[ui.line];
      HK.flipCard();
      chk.q.push({type:'msg', on:'true', who, text});
    },
    /* 見本の選択肢を選んだとき（chara_check.ks の *k_choice_end） */
    uiChoiceDone(){ ui.waiting = false; },
    /* タイトルへ戻る：見た目を元に戻す */
    uiClose(){
      $('#tyrano_base').off('click.hkui');
      if(HK._flowStop) HK._flowStop();
      part('.hk-flow').prop('hidden', true).removeClass('on');
      applyTheme();
      part('.hk-uipanel').prop('hidden', true).empty();
      closePanel();
      part('.hk-input').prop('hidden', true).empty();
      part('.hk-thought').prop('hidden', true);
      part('.hk-toast').prop('hidden', true);
      part('.hk-hud').prop('hidden', true);
      chk.q.length = 0;
      chk.q.push({type:'title'});
      if(ui.waiting){ ui.waiting = false; resume('*k_choice_end', 'chara_check.ks'); }
      ui.mode = 'chara';
    },

    /* ---------- はじめから・ロードのとき ---------- */
    reset(){
      H.STAGE.clear();
      shown = {}; current = null;
      closePanel(); HK.modalClose(); HK.atMap = false;
      $('#tyrano_base').removeClass('hk-t-asa hk-t-yuu hk-t-yoru');
      part('.hk-input').prop('hidden', true).empty();
      part('.hk-hud').prop('hidden', true);
      part('.hk-flow').prop('hidden', true).removeClass('on');
      part('.hk-toast').prop('hidden', true);
      HK.cgClear();
      fr.on = false; fr.c = null; bgmScene = null;
      part('.hk-free').prop('hidden', true).empty();
      part('.hk-fr-bgm').prop('hidden', true);
    },
    /* ---------- 文章を直す（デバッグ。DEV_TOOLS のときだけ）----------
       台本の文章（お話の文章・主人公のひとこと・ヒロインの台本）が出ているとき、メッセージ枠の右上に「✎ 文章を直す」。
       直す・消す・前や後ろに足すと、開発用のサーバー（tools/dev-server.js）が台本のファイルに書きこみ、今遊んでいるゲームにもすぐ反映する（game.js の textEditPrepare・textEditApply） */
    teditHide(){ $('.hk-tedit-btn').prop('hidden', true); },
    teditShow(c){
      if(!DEV_TOOLS || !c || !c.src || !H.textEditPrepare) return;
      let b = part('.hk-tedit-btn');
      if(!b.length){ b = $('<button type="button" class="hk-tedit-btn" hidden>✎ 文章を直す</button>').appendTo(ensureRoot()); b.on('click', () => HK.teditOpen()); }
      b.prop('hidden', false);
    },
    /* 行の書き方を分ける → {who, face, text, plain（地の文で「n|」がない）} */
    teditParse(raw, fmt){
      let m;
      if(fmt === 'hero') return {who:'p', face:'', text:raw};
      if((m = /^([np])\|(.*)$/.exec(raw))) return {who:m[1], face:'', text:m[2]};
      if(fmt === 'char'){ if((m = /^(\w+)\|(.*)$/.exec(raw))) return {who:H.CURRENT, face:m[1], text:m[2]}; return {who:H.CURRENT, face:'normal', text:raw}; }
      if((m = /^(\w+):(\w+)\|(.*)$/.exec(raw))) return {who:m[1], face:m[2], text:m[3]};
      return {who:'n', face:'', text:raw, plain:true};
    },
    /* 話す人・表情・文から、台本の行の書き方にする */
    teditBuild(fmt, who, face, text, plain){
      text = String(text || '').replace(/\s*\n\s*/g, '').trim();
      if(fmt === 'hero') return text;
      if(who === 'n') return plain ? text : 'n|' + text;
      if(who === 'p') return 'p|' + text;
      return fmt === 'char' ? `${face || 'normal'}|${text}` : `${who}:${face || 'normal'}|${text}`;
    },
    teditOpen(){
      const c = current;
      if(!c || !c.src) return;
      const src = c.src, fmt = src.fmt, cur = HK.teditParse(src.raw, fmt);
      const names = Object.assign({n:'地の文（ナレーション）', p:'主人公'}, Object.fromEntries((H.STORY.HEROES || []).concat(['takumi']).map(h => [h, (H.STORY.CAST[h] || {}).name || h])));
      const whoList = fmt === 'hero' ? ['p'] : fmt === 'char' ? ['n', 'p', H.CURRENT] : ['n', 'p'].concat(H.STORY.HEROES || [], ['takumi']);
      const faceNames = (H.CHARA_CHECK || {}).names || {normal:'通常'};
      const faceOpts = who => Object.keys(faceNames).filter(f => !((H.CHARA_CHECK.only || {})[who]) || H.CHARA_CHECK.only[who].includes(f));
      const whoSel = (k, sel) => fmt === 'hero' ? '<span class="hk-te-fixed">主人公のひとこと</span>' : `<select data-k="${k}-who"${src.single ? ' disabled' : ''}>${whoList.map(w => `<option value="${esc(w)}"${w === sel ? ' selected' : ''}>${esc(names[w] || w)}</option>`).join('')}</select>`;
      const faceSel = (k, who, sel) => `<select data-k="${k}-face"${who === 'n' || who === 'p' ? ' hidden' : ''}>${faceOpts(who).map(f => `<option value="${f}"${f === (sel || 'normal') ? ' selected' : ''}>${esc(faceNames[f])}</option>`).join('')}</select>`;
      const isHero = fmt === 'hero', count = src.arr ? src.arr.length : 1;
      const m = HK.modal(`<h2>文章を直す（デバッグ）</h2>
        <p class="hk-sub">直すと、台本のファイルにすぐ書きこまれ、このゲームにも反映されます。<b>{name}</b> は主人公の名前に置きかわります。${isHero ? '主人公のひとことは、候補の中からどれか1つがランダムで出ます。' : ''}</p>
        <section class="hk-te-sec"><h3>${isHero ? 'このひとことを直す' : 'このセリフを直す'}</h3>
          <div class="hk-te-row">${whoSel('e', cur.who)}${isHero ? '' : faceSel('e', cur.who, cur.face)}</div>
          <textarea class="hk-te-text" data-k="e-text" rows="3">${esc(cur.text)}</textarea>
          <div class="hk-te-btns"><button type="button" class="hk-btn main" data-act="edit">この文章に直す</button>${src.single ? '' : `<button type="button" class="hk-btn" data-act="delete"${isHero && count <= 1 ? ' disabled title="候補が1つしかないので消せません"' : ''}>${isHero ? 'この候補を消す' : 'このセリフを消す'}</button>`}</div>
        </section>
        ${src.single ? '<p class="hk-sub">この文は、直すことだけできます（足す・消すはできません）。</p>' : `<section class="hk-te-sec"><h3>${isHero ? 'ほかの言い方（候補）を足す' : '新しいセリフを足す'}</h3>
          <div class="hk-te-row">${whoSel('a', isHero ? 'p' : cur.who)}${isHero ? '' : faceSel('a', cur.who, cur.face)}</div>
          <textarea class="hk-te-text" data-k="a-text" rows="3" placeholder="${isHero ? '新しい言い方' : '足す文章（改行すると、1行ずつ別のメッセージになります）'}"></textarea>
          <div class="hk-te-btns">${isHero ? '<button type="button" class="hk-btn main" data-act="after">候補に足す</button>' : '<button type="button" class="hk-btn main" data-act="after">このセリフの後ろに足す</button><button type="button" class="hk-btn" data-act="before">前に足す</button>'}</div>
        </section>`}
        <div class="hk-te-foot"><button type="button" class="hk-btn" data-act="undo">直前の直しを元に戻す</button><button type="button" class="hk-btn" data-act="log">直しの記録</button></div>
        <p class="hk-te-msg" aria-live="polite"></p>`);
      m.find('.hk-mcard').addClass('hk-te-card');
      const msg = t => m.find('.hk-te-msg').html(t);
      /* 話す人を変えたら、表情の選び方を合わせる */
      m.find('select[data-k$="-who"]').on('change', e => {
        const k = $(e.currentTarget).data('k').split('-')[0], who = $(e.currentTarget).val();
        m.find(`select[data-k="${k}-face"]`).replaceWith(faceSel(k, who, 'normal'));
      });
      const val = k => m.find(`[data-k="${k}"]`).val();
      const send = async (type, lines) => {
        const op = H.textEditPrepare(src, type, lines);
        if(!op) return msg('この行の場所がわからなくなりました（場面が進んだかもしれません）。');
        msg('書きこんでいます…');
        let r;
        try {
          const res = await fetch('/__text-edit', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({op})});
          r = await res.json();
        } catch(e){ return msg('保存できませんでした。開発用のサーバー（<b>node tools/dev-server.js</b>）で開いてください。'); }
        if(!r || !r.ok) return msg('保存できませんでした：' + esc((r && r.reason) || ''));
        const cmds = H.textEditApply(src, op);
        if(cmds.length) H.STAGE.q.unshift(...cmds);
        if(type === 'edit') HK.teditRedraw(c, op.lines[0]);
        const done = {edit:'直しました。', delete:'消しました（次にこの場面を見るときから出ません）。', after:isHero ? '候補に足しました。' : '後ろに足しました（このあとすぐ出ます）。', before:'前に足しました（次にこの場面を見るときから出ます）。'}[type];
        msg(r.applied ? `${done}台本（${esc(r.file)}）に書きこみました。${r.buildError ? '<br>ティラノ版の作り直しでエラー：' + esc(r.buildError) : ''}`
          : `${done}<br><b>台本には書きこめませんでした</b>（${esc(r.reason)}）。このゲームの中では直っています。あとで Claude に「書きこめなかった直しを入れて」と伝えてください。`);
        if(type === 'delete') m.find('[data-act="delete"], [data-act="edit"], [data-act="after"], [data-act="before"]').prop('disabled', true);
      };
      m.find('[data-act="edit"]').on('click', () => {
        const raw = HK.teditBuild(fmt, isHero ? 'p' : val('e-who') || cur.who, val('e-face'), val('e-text'), cur.plain && val('e-who') === 'n');
        if(!HK.teditParse(raw, fmt).text) return msg('文章が空です。消すときは「消す」を押してください。');
        if(raw === src.raw) return msg('文章が変わっていません。');
        send('edit', [raw]);
      });
      m.find('[data-act="delete"]').on('click', e => {
        const b = $(e.currentTarget);
        if(!b.data('sure')){ b.data('sure', true).text('本当に消す？（もう一度押す）'); return; }
        send('delete', []);
      });
      m.find('[data-act="after"], [data-act="before"]').on('click', e => {
        const type = $(e.currentTarget).data('act');
        const texts = String(val('a-text') || '').split('\n').map(t => t.trim()).filter(Boolean);
        if(!texts.length) return msg('足す文章を書いてください。');
        const lines = (isHero ? [texts.join('')] : texts).map(t => HK.teditBuild(fmt, isHero ? 'p' : val('a-who'), val('a-face'), t, false));
        send(type, lines).then(() => m.find('[data-k="a-text"]').val(''));
      });
      m.find('[data-act="undo"]').on('click', async () => {
        let r;
        try { r = await (await fetch('/__text-edit/undo', {method:'POST'})).json(); } catch(e){ return msg('元に戻せませんでした。開発用のサーバーで開いてください。'); }
        if(!r.ok) return msg('元に戻せませんでした：' + esc(r.reason || ''));
        H.textEditReplay(r.op, true);
        msg(`元に戻しました（「${esc(HK.teditParse((r.op.lines || [])[0] || r.op.raw, r.op.fmt).text)}」の${esc({edit:'直し', delete:'消したこと', after:'足したこと', before:'足したこと'}[r.op.type] || '直し')}）。次にその場面を見るときから元どおりです。`);
      });
      m.find('[data-act="log"]').on('click', () => HK.teditLog());
      setTimeout(() => m.find('[data-k="e-text"]').trigger('focus'), 30);
    },
    /* 直した文章を、いま出ているメッセージ枠にも出す */
    teditRedraw(c, raw){
      const p = HK.teditParse(raw, c.src.fmt), text = String(p.text || '').replace(/\{name\}/g, H.S.name || '');
      c.text = text;
      const inner = $('.message0_fore .message_inner');
      const span = inner.find('.current_span').first();
      if(span.length) span.text(text); else inner.find('p').first().text(text);
      const nm = p.who === 'n' ? '' : p.who === 'p' ? (H.S.name || '主人公') : ((H.STORY.CAST[p.who] || {}).name || '');
      $('.chara_name_area').first().text(nm);
    },
    /* 直しの記録（新しい順）と、台本に書きこめなかった直し */
    async teditLog(){
      let r;
      try { r = await (await fetch('/__text-edit')).json(); } catch(e){ return HK.modal('<h2>直しの記録</h2><p class="hk-sub">開発用のサーバー（node tools/dev-server.js）で開いたときだけ見られます。</p>'); }
      const kind = {edit:'直した', delete:'消した', after:'後ろに足した', before:'前に足した'};
      const line = op => esc(HK.teditParse((op.type === 'delete' ? op.raw : (op.lines || [])[0]) || op.raw, op.fmt).text);
      HK.modal(`<h2>直しの記録</h2>
        <p class="hk-sub">台本に書きこめなかった直し：${r.pending.length}件${r.pending.length ? '（Claude に「書きこめなかった直しを入れて」と伝えてください）' : ''}</p>
        <ul class="hk-te-log">${r.log.map(e => `<li class="${e.undone ? 'undone' : e.applied ? '' : 'pending'}"><small>${esc(e.time)}</small><b>${esc(kind[e.op.type] || e.op.type)}</b><span>「${line(e.op)}」</span><em>${e.undone ? '元に戻した' : e.applied ? esc(e.file) : '書きこめなかった：' + esc(e.reason || '')}</em></li>`).join('') || '<li>まだありません</li>'}</ul>`);
    },
    /* ロードした直後（make.ks から呼ぶ）。最後に行き先選択を開いたときのゲームの状態から、その行き先選択を始め直す
       （会話の途中でセーブしても、ロードするとその前の行き先選択から） */
    onLoad(){
      HK.reset();
      const snap = kag().stat.f.hk_snap;
      HK._pending = false;
      if(!snap) return;
      H.resumeGame(snap);
      HK.applyHints();
      HK._pending = true;
      /* make.ks から戻って、ロードした場所の [s] で止まるのを待ってから、main.ks のくり返しへ */
      const wait = setInterval(() => {
        const st = kag().stat;
        if(!HK._pending){ clearInterval(wait); return; }
        if(st.current_scenario !== 'make.ks' && st.is_strong_stop){ clearInterval(wait); HK._pending = false; resume('*loop', 'main.ks'); }
      }, 30);
    }
  };
  /* 意味で読み取るAI（engine.js の中の engine/semantic.js が使う）を裏で読み込む。準備ができるまでと、AIがないときは辞書だけで判定する。
     AIの本体は data/others/houkago/ai/（PC版を作るとき tools/build-tyrano.js --with-ai で入れる）、なければ恋愛ゲームフォルダの models/（パソコンで確かめるとき） */
  HK.aiText = '';
  (function(){
    const dir = './data/others/houkago/sem/';
    const label = {loading:'意味で読み取るAI：準備中…', ready:'意味で読み取るAI：使えます', none:'意味で読み取るAI：なし（辞書だけで判定）', error:'意味で読み取るAI：読み込めませんでした（辞書だけで判定）'};
    const s = document.createElement('script');
    s.src = dir + 'sem-ai.js';
    s.onload = () => SEM_AI.load({
      scripts:['common-examples.js', 'mizuki-examples.js', 'miyako-examples.js', 'reika-examples.js', 'questions-examples.js', 'sem-vectors.js'].map(f => dir + f),
      bases:['./data/others/houkago/ai/', '../'],
      onStatus:state => { HK.aiText = label[state] || ''; $('.hk-ai-status').text(HK.aiText); }
    });
    /* スマホでは、タイトルの始まりの動きが終わってから読みこむ（読みこみと動きが重なると、動きがカクカクするため。2026-12-08）。
       この端末でAIを使わないとき（設定で「使わない」・前回AIを使っていて途中で止まった・メモリが2GB以下）は読みこまない */
    if(!TOUCH) document.head.appendChild(s);
    else if(!HK.aiOn()) HK.aiText = '意味で読み取るAI：この端末では使わない（辞書だけで判定）';
    else { let n = 0; const w = setInterval(() => { if((HK._introDone && !$('#tyrano_base').hasClass('hk-intro-on')) || ++n > 80){ clearInterval(w); setTimeout(() => { mob.ai = true; if(mob.mark) mob.mark(); document.head.appendChild(s); }, 500); } }, 250); }
  })();
  /* 文章を直す（デバッグ）：台本に書きこめなかった直し（tools/text-edits/pending.json）を、開くたびにこのゲームの台本に当てる */
  if(DEV_TOOLS) fetch('/__text-edit').then(r => r.json()).then(r => { (r.pending || []).forEach(op => { try { H.textEditReplay(op); } catch(e){} }); }).catch(() => {});
  window.HK = HK;
})();
