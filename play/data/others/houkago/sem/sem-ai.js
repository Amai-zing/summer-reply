/* =========================================================
   意味で読み取るAI（Ruri v3 30m）の読み込み（ブラウザ用。HTML版・ティラノ版・会話エンジンのテスト画面が使う）
   SEM_AI.load(opts) を呼ぶと、裏でAIを読み込んで、準備ができたら SEM.on を true にする（engine/semantic.js）。
   ・opts.scripts：AIを使うときだけ読み込むスクリプト（engine/semantic.js・見本の文・前もって計算したベクトル）。ページからの場所。順番に読み込む
   ・opts.bases：AIの本体（models/ruri-v3-30m/）と動かす部品（vendor/transformers/）がある場所の候補。先頭から探す
   ・opts.heroes：準備するヒロイン　／　opts.onStatus(state, 文)：進み具合を画面に出すとき
   ・AIのファイルが見つからない（claude.ai の公開ページなど）・読み込めないときは、SEM.on は false のまま。今までどおり辞書だけで判定する
   ・見本の文のベクトルは engine/sem-vectors.js（tools/build-sem-vectors.js で作る）から読む。そこにない文だけAIで計算する
   ・PC版（Electron・file://）でも動く。file:// のときは models/ を「このパソコンの場所」として読む。ティラノが入れる window.process は、準備の間だけ Node.js の印を外す（semHideNode）
   ・ブラウザでは transformers.js が「このパソコンのファイル」の文字区切りの部品を読まないので、
     同じサーバーの models/ を「読みに行く先（remoteHost）」にする（インターネットには出ない）
   ========================================================= */
const SEM_AI = {
  state:'off',       /* off：まだ／loading：読み込み中／ready：使える／none：AIのファイルがない／error：読み込めなかった */
  info:null,         /* 準備ができたときの記録 {base, ms, cached, embedded} */
  promise:null,
  load(opts){ return this.promise || (this.promise = this._load(opts || {})); },
  status(state, text){ this.state = state; if(this.onStatus) try { this.onStatus(state, text); } catch(e){} },
  async _load(o){
    this.onStatus = o.onStatus || null;
    const t0 = performance.now(), url = p => new URL(p, location.href).href;
    try {
      /* AIのファイルがある場所を探す（小さい設定ファイルがあるかどうかで見る） */
      let base = null;
      for(const b of o.bases || ['./']){
        try { const r = await fetch(url(b + 'models/ruri-v3-30m/config.json'), {cache:'no-store'}); if(r.ok){ base = b; break; } } catch(e){}
      }
      if(!base){ this.status('none', 'AIのファイルがないので、辞書だけで判定します'); return {ok:false, reason:'none'}; }
      this.status('loading', 'AIを読み込んでいます…');
      for(const src of o.scripts || []) await semLoadScript(src);
      if(typeof SEM === 'undefined') throw new Error('engine/semantic.js が読み込まれていない');
      /* PC版（Electron）では、AIの部品を準備する間だけ process から Node.js の印を外す（semHideNode） */
      const restore = semHideNode();
      try {
        const T = await import(url(base + 'vendor/transformers/transformers.min.js'));
        if(location.protocol === 'file:'){
          /* PC版など、パソコンのファイルを直接開いているとき（file://）：transformers.js は file:// を「読みに行く先」としては
             ファイルがあるか調べられず、文字区切りの部品（tokenizer）をとばしてしまう。「このパソコンの場所」として読む。
             ブラウザの保存場所（Cache）は file:// を扱えないので使わない */
          T.env.allowLocalModels = true;
          T.env.allowRemoteModels = false;
          T.env.localModelPath = url(base + 'models/');
          T.env.useBrowserCache = false;
        } else {
          T.env.allowLocalModels = false;
          T.env.allowRemoteModels = true;
          T.env.remoteHost = url(base + 'models/');
          T.env.remotePathTemplate = '{model}/';
        }
        T.env.backends.onnx.wasm.wasmPaths = url(base + 'vendor/transformers/');
        const ext = await T.pipeline('feature-extraction', 'ruri-v3-30m', {dtype:'q8', device:'wasm'});
        SEM.embed = async texts => {
          const out = [];
          for(let i = 0; i < texts.length; i += 32) out.push(...(await ext(texts.slice(i, i + 32), {pooling:'mean', normalize:true})).tolist());
          return out;
        };
        SEM.model = 'Ruri v3 30m';
        /* 1文だけ試しに計算して、AIの部品の準備（wasm の読み込み）をここで済ませておく */
        await SEM.embed(['準備']);
      } finally { restore(); }
      /* 前もって計算したベクトルを入れておく（見本の文を直したのに作り直していなければ、その文だけ下の build で計算する） */
      const cached = typeof SEM_VECTORS !== 'undefined' && SEM_VECTORS.model === 'ruri-v3-30m' ? semFillCache(SEM_VECTORS) : 0;
      const before = SEM.vcache.size;
      for(const h of o.heroes || ['mizuki', 'miyako', 'reika']) await SEM.build(h);
      this.info = {base, ms:Math.round(performance.now() - t0), cached, embedded:SEM.vcache.size - before};
      SEM.on = o.on !== false;
      this.status('ready', `AIの準備ができました（${(this.info.ms / 1000).toFixed(1)}秒）`);
      return Object.assign({ok:true}, this.info);
    } catch(e){
      console.warn('意味で読み取るAIを読み込めませんでした', e);
      if(typeof SEM !== 'undefined') SEM.on = false;
      this.status('error', 'AIを読み込めなかったので、辞書だけで判定します');
      return {ok:false, reason:String(e && e.message || e)};
    }
  }
};
/* PC版（ティラノスタジオで作る Electron 版）では、ティラノが Node.js の process の中身をページの window.process に入れる
   （index.html の studio_api.ipcRenderer.sendSync("getProcess")）。AIの部品（transformers.js・onnxruntime）は、
   process.release.name が 'node' だったり process.versions.node があったりすると「Node.js の中で動いている」と思い、
   ブラウザ用の動き方（wasm）をしなくなって読み込めない。そこで準備する間だけ、release・versions を外した写しに差しかえる。
   ティラノが使う platform・execPath・env は写しにも残る。返り値：元に戻す関数 */
function semHideNode(){
  const P = typeof window !== 'undefined' ? globalThis.process : null;
  if(!P || typeof P !== 'object' || !(P.release || P.versions)) return () => {};
  const copy = Object.assign({}, P);
  delete copy.release; delete copy.versions;
  try { globalThis.process = copy; } catch(e){ return () => {}; }
  if(globalThis.process !== copy) return () => {};
  return () => { try { globalThis.process = P; } catch(e){} };
}
/* スクリプトを1つ読み込む（もう読み込んであれば何もしない） */
function semLoadScript(src){
  const full = new URL(src, location.href).href;
  if([...document.scripts].some(s => s.src === full)) return Promise.resolve();
  return new Promise((ok, ng) => {
    const s = document.createElement('script');
    s.src = full; s.onload = () => ok(); s.onerror = () => ng(new Error('読み込めない：' + src));
    document.head.appendChild(s);
  });
}
/* 前もって計算したベクトル（半精度・base64）を SEM.vcache に入れる。返り値：入れた文の数 */
function semFillCache(V){
  const table = new Float32Array(65536);
  for(let h = 0; h < 65536; h++){
    const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, m = h & 0x3ff;
    table[h] = e === 0 ? s * m * 5.960464477539063e-8 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * Math.pow(2, e - 15);
  }
  const bin = atob(V.data), bytes = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const half = new Uint16Array(bytes.buffer), dim = V.dim;
  V.texts.forEach((t, i) => {
    const v = new Float32Array(dim);
    for(let j = 0; j < dim; j++) v[j] = table[half[i * dim + j]];
    SEM.vcache.set(t, v);
  });
  return V.texts.length;
}
