const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const htmlPath=path.join(root,'yuyu.html');
const chunksDir=path.join(root,'quiz','yuyu','questions');
let html=fs.readFileSync(htmlPath,'utf8');
const poolPattern=/const QUESTION_POOL=(\[[\s\S]*?\]);/;
const match=html.match(poolPattern);
if(!match)throw new Error('QUESTION_POOL not found');
let pool=JSON.parse(match[1]);
const seen=new Set(pool.map(x=>x.q));
if(fs.existsSync(chunksDir)){
 for(const file of fs.readdirSync(chunksDir).filter(x=>x.endsWith('.json')).sort()){
  const chunk=JSON.parse(fs.readFileSync(path.join(chunksDir,file),'utf8'));
  if(!Array.isArray(chunk))throw new Error(`${file} must be an array`);
  for(const item of chunk){
   if(!item||typeof item.q!=='string'||typeof item.a!=='string'||!Array.isArray(item.c)||item.c.length!==3)throw new Error(`Invalid question in ${file}`);
   if(seen.has(item.q))continue;
   seen.add(item.q);pool.push(item);
  }
 }
}
html=html.replace(poolPattern,`const QUESTION_POOL=${JSON.stringify(pool)};`);
html=html.replace('<div class="sub">100問の問題プールから、毎回ランダムで10問出題</div>','<div class="sub">通常モードと激ムズモードから、毎回ランダムで10問出題</div>');
html=html.replace(/<section id="start" class="card center">[\s\S]*?<\/section>/,`<section id="start" class="card center">
  <h1>霊界探偵の知識を試せ</h1>
  <p class="note">4択・全10問。問題と選択肢は毎回ランダムです。<br>原作・アニメ終盤までのネタバレを含みます。</p>
  <div style="display:grid;gap:12px;max-width:360px;margin:22px auto 0">
   <button class="primary" id="normalBtn">通常モード</button>
   <button class="primary" id="hardBtn" style="background:linear-gradient(90deg,#ff9f43,#ff6b6b);color:#2b0b0b">激ムズモード</button>
  </div>
 </section>`);
html=html.replace('<button class="primary" id="retryBtn">別の10問に挑戦</button>',`<div style="display:grid;gap:10px;max-width:360px;margin:20px auto 0">
   <button class="primary" id="retryBtn">同じモードでもう一度</button>
   <button class="primary" id="menuBtn">モード選択へ戻る</button>
  </div>`);
html=html.replace('<button class="choice" id="menuBtn" style="text-align:center">モード選択へ戻る</button>','<button class="primary" id="menuBtn">モード選択へ戻る</button>');
html=html.replace('let quiz=[],index=0,score=0,locked=false;','let quiz=[],index=0,score=0,locked=false,currentMode="normal";');
html=html.replace('function startQuiz(){\n quiz=shuffle(QUESTION_POOL).slice(0,QUIZ_LENGTH);',`function startQuiz(mode=currentMode){
 currentMode=mode;
 const source=QUESTION_POOL.filter(item=>mode==='hard'?item.mode==='hard':item.mode!=='hard');
 if(source.length<QUIZ_LENGTH){alert('このモードの問題数が不足しています。');return;}
 quiz=shuffle(source).slice(0,QUIZ_LENGTH);`);
html=html.replace('$("#startBtn").onclick=startQuiz;\n$("#retryBtn").onclick=startQuiz;\n$("#nextBtn").onclick=next;',`$("#normalBtn").onclick=()=>startQuiz('normal');
$("#hardBtn").onclick=()=>startQuiz('hard');
$("#retryBtn").onclick=()=>startQuiz(currentMode);
$("#menuBtn").onclick=()=>{$("#result").classList.add("hidden");$("#quiz").classList.add("hidden");$("#start").classList.remove("hidden");};
$("#nextBtn").onclick=next;`);
fs.writeFileSync(htmlPath,html,'utf8');
const normal=pool.filter(x=>x.mode!=='hard').length;
const hard=pool.filter(x=>x.mode==='hard').length;
console.log(`YuYu quiz built: normal=${normal}, hard=${hard}`);
