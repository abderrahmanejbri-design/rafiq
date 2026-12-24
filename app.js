const KEY='rafiq-db',DAY=864e5,GAP=[0,1,3,7,14,30];
let Q,db={users:[{id:1,name:'الوالدة'}],sessions:[],tests:[],answers:[],review:{},audioOK:{},reciter:'warsh_ibrahim_aldosary_128kbps',last:null},ses=null,surahMoshaf=null;
try{Object.assign(db,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('تعذر الحفظ على هذا الجهاز')}};
const $=s=>document.querySelector(s),m=$('#m'),player=new Audio();
const h=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const B=(t,f,c='')=>h('button',{textContent:t,onclick:f,className:c});
const show=(...c)=>{player.onended=null;player.pause();m.replaceChildren(...c);scrollTo(0,0)};
const home_=()=>B('الرئيسية',home);
const sur=n=>Q[n-1],txt=k=>{const[s,a]=k.split(':');return sur(s).a[a-1]};
const label=k=>{const[s,a]=k.split(':');return`سورة ${sur(s).name}، الآية ${a}`};
const touch=t=>{db.last={t,at:Date.now()};save()};
const memo=()=>Object.keys(db.review).filter(k=>db.review[k].memo);
const due=()=>Object.keys(db.review).filter(k=>db.review[k].due<=Date.now());
const url=k=>{const[s,a]=k.split(':');return`https://everyayah.com/data/warsh/${db.reciter}/${s.padStart(3,'0')}${a.padStart(3,'0')}.mp3`};
const okAudio=s=>db.audioOK[db.reciter+':'+s];
const play=u=>{player.src=u;player.play().catch(()=>alert('تعذر تشغيل الصوت، تحققي من الإنترنت'))};

// تسجيلات المتعلمة تحفظ على الجهاز (IndexedDB)
const idb=(mode,fn)=>new Promise((res,rej)=>{const o=indexedDB.open('rafiq',1);o.onupgradeneeded=()=>o.result.createObjectStore('rec');o.onerror=()=>rej(o.error);o.onsuccess=()=>{const r=fn(o.result.transaction('rec',mode).objectStore('rec'));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}});
const zoom=()=>document.documentElement.style.setProperty('--z',db.zoom||1);zoom();
const repeat=(u,n)=>{play(u);player.onended=()=>{if(--n>0)player.play();else player.onended=null}};
function home(){
 const n=memo().length;
 show(h('h2',{textContent:'السلام عليكم ورحمة الله وبركاته'}),h('p',{textContent:'أهلاً بكِ في رفيق القرآن'}),
 h('progress',{max:6214,value:n}),h('p',{textContent:`المحفوظ: ${n} آية (${(n/62.14).toFixed(1)}٪) — مراجعات الآيات: ${db.answers.length+db.sessions.reduce((t,s)=>t+s.reviewed,0)}`}),
 B('ابدئي الحفظ',()=>list(study),'p'),B('الاستماع للقرآن',()=>list(listen)),B('اختبرِي حفظك',()=>quiz(memo(),'اختبار')),
 B(`المراجعة اليومية (${due().length})`,daily),B('متابعة الأسرة',family),h('div',{className:'row'},...[['خط أكبر',.15],['خط أصغر',-.15]].map(([t,d])=>B(t,()=>{db.zoom=Math.min(1.6,Math.max(.85,(db.zoom||1)+d));save();zoom()}))));
}
function list(go){
 show(home_(),h('h2',{textContent:'اختاري السورة'}),...[Q[0],...Q.slice(1).reverse()].map(s=>B(`${s.n}. ${s.name} — ${s.a.length} آية`,()=>go(s.n))));
}
async function listen(n){
 const box=h('div',{textContent:'جارٍ تحميل قائمة القراء…'});
 show(home_(),h('h2',{textContent:'سورة '+sur(n).name}),box);
 try{
  if(!surahMoshaf){const j=await(await fetch('https://mp3quran.net/api/v3/reciters?language=ar')).json();
   surahMoshaf=j.reciters.flatMap(r=>r.moshaf.filter(x=>x.name.includes('ورش')).map(x=>({...x,who:r.name})))}
  const L=surahMoshaf.filter(x=>x.surah_list.split(',').includes(String(n)));
  if(!L.length)throw 0;
  const a=h('audio',{controls:true}),sel=h('select',{},...L.map((x,i)=>h('option',{value:i,textContent:x.who+' — '+x.name})));
  sel.onchange=()=>{a.src=L[sel.value].server+String(n).padStart(3,'0')+'.mp3'};sel.onchange();
  box.replaceChildren(sel,a);touch('استماع لسورة '+sur(n).name);
 }catch(e){box.textContent='تعذر تحميل التلاوات. تحققي من الإنترنت ثم أعيدي المحاولة.'}
}
function study(n,i=0){
 if(!ses||ses.s!==n){ses={s:n,seen:new Set(),at:Date.now()}}
 const s=sur(n),k=n+':'+(i+1);ses.seen.add(k);
 const ay=h('p',{className:'q',textContent:s.a[i]}),r=db.review[k];
 let rec,chunks=[];const mine=h('audio',{controls:true,hidden:true});
 const rb=B('سجّلي تلاوتك',async()=>{
  if(rec&&rec.state==='recording'){rec.stop();rb.textContent='سجّلي من جديد';return}
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});rec=new MediaRecorder(st);chunks=[];
   rec.ondataavailable=e=>chunks.push(e.data);
   rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());mine.src=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));mine.hidden=false;idb('readwrite',o=>o.put(new Blob(chunks,{type:rec.mimeType}),k)).catch(()=>alert('تعذر حفظ التسجيل'))};
   player.pause();rec.start();rb.textContent='أوقفي التسجيل'}catch(e){alert('اسمحي باستعمال الميكروفون')}});
 idb('readonly',o=>o.get(k)).then(b=>{if(b){mine.src=URL.createObjectURL(b);mine.hidden=false;rb.textContent='سجّلي من جديد'}}).catch(()=>{});
 const sound=okAudio(n)?h('div',{className:'row'},B('استمعي للآية',()=>play(url(k)),'p'),B('كرريها 3 مرات',()=>repeat(url(k),3)))
  :B('استمعي للسورة (صوت الآيات ينتظر تحقق الأسرة)',()=>listen(n));
 const hide=B('أخفي الآية',()=>{const v=ay.style.visibility!=='hidden';ay.style.visibility=v?'hidden':'';hide.textContent=v?'أظهري الآية':'أخفي الآية'});
 show(home_(),h('h2',{textContent:label(k)}),ay,sound,hide,rb,mine,
 B(r&&r.memo?'✓ محفوظة':'حفظتُ هذه الآية',()=>{if(confirm('هل قرأتِها من حفظك دون النظر؟')){db.review[k]={level:1,memo:true,due:Date.now()+DAY};touch('حفظ '+label(k));study(n,i)}},'p'),
 h('div',{className:'row'},...[i>0&&B('السابقة',()=>study(n,i-1)),i<s.a.length-1&&B('التالية',()=>study(n,i+1))].filter(Boolean)),
 B('أنهي الجلسة واختبري نفسك',()=>{const keys=[...ses.seen];db.sessions.push({user:1,surah:n,at:ses.at,end:Date.now(),reviewed:keys.length});ses=null;touch('جلسة حفظ: سورة '+s.name);quiz(keys,'اختبار الجلسة')}));
}
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const words=t=>t.split(' ').filter(Boolean);
function choices(correct,pool){const w=mix([...new Set(pool)].filter(x=>x!==correct)).slice(0,2);return w.length===2?mix([correct,...w]):null}
// كل الأسئلة والأجوبة مأخوذة حرفياً من ملف ورش، وk هو مصدر السؤال
function make(k){
 const[s,a]=k.split(':').map(Number),S=sur(s),t=S.a[a-1],level=db.review[k]?.level||0,types=[];
 const others=[...S.a,...sur(s===114?113:s+1).a,...sur(s===1?2:s-1).a];
 const w=words(t),cut=Math.ceil(w.length/2),head=w.slice(0,cut).join(' '),tail=w.slice(cut).join(' ');
 const tails=others.map(x=>words(x)).filter(x=>x.length>1).map(x=>x.slice(Math.ceil(x.length/2)).join(' '));
 const unique=S.a.filter(x=>x.startsWith(head)).length===1;
 if(tail&&unique){const c=choices(tail,tails);if(c){types.push({k,title:'أكملي الآية',show:head+' …',opts:c,ans:tail});
   if(okAudio(s))types.push({k,title:'استمعي ثم اختاري التكملة',show:head+' …',audio:true,opts:c,ans:tail})}}
 if(level>=2&&a<S.a.length&&S.a.filter(x=>x===t).length===1){const c=choices(S.a[a],others);if(c)types.push({k,title:'اختاري الآية التالية',show:t,opts:c,ans:S.a[a]})}
 if(level>=3&&a+2<=S.a.length){const seq=S.a.slice(a-1,a+2);if(new Set(seq).size===3)types.push({k,title:'رتّبي الآيات بالضغط عليها',order:seq})}
 return types.length?mix(types)[0]:null;
}
function quiz(keys,name){
 const qs=mix(keys).map(make).filter(Boolean).slice(0,5);
 if(!qs.length)return show(home_(),h('p',{textContent:'لا توجد أسئلة بعد. احفظي بعض الآيات أولاً.'}));
 let i=0,score=0;const retried=new Set();
 const next=()=>{
  if(i>=qs.length){db.tests.push({user:1,name,at:Date.now(),score,total:qs.length});touch(`${name}: ${score} من ${qs.length}`);
   return show(h('h2',{textContent:'بارك الله فيكِ'}),h('p',{textContent:`إجاباتك الصحيحة: ${score} من ${qs.length}`}),home_())}
  const q=qs[i],fb=h('div');let done=false;
  const finish=(ok,given)=>{done=true;if(ok)score++;
   const keysQ=q.order?q.order.map((_,j)=>{const[s,a]=q.k.split(':');return s+':'+(+a+j)}):[q.k];
   keysQ.forEach(k=>{const r=db.review[k]||{level:0};
    if(!ok)Object.assign(r,{level:0,due:Date.now()});else if(!r.due||r.due<=Date.now()){r.level=Math.min(5,r.level+1);r.due=Date.now()+GAP[r.level]*DAY}db.review[k]=r});
   db.answers.push({user:1,key:q.k,type:q.title,given,correct:ok,source:'KFGQPC ورش v10',at:Date.now()});save();
   if(!ok&&!retried.has(q.k)){retried.add(q.k);qs.push(q)}
   fb.append(h('p',{className:ok?'ok':'no',textContent:ok?'أحسنتِ، إجابة صحيحة':'ليست صحيحة. التصحيح:'}),h('p',{className:'q',textContent:q.order?q.order.join(' ۝ '):txt(q.k)+(q.title==='اختاري الآية التالية'?' ۝ '+q.ans:'')}),h('p',{textContent:label(q.k)}),B('متابعة',()=>{i++;next()},'p'))};
  let body;
  if(q.order){const got=[];body=mix(q.order).map(x=>{const b=B(x,()=>{if(done||b.disabled)return;b.disabled=true;got.push(x);b.textContent=got.length+'. '+x;if(got.length===3)finish(got.join()===q.order.join(),got.join(' | '))},'q');return b})}
  else body=q.opts.map(o=>{const b=B(o,()=>{if(done)return;b.classList.add(o===q.ans?'ok':'no');finish(o===q.ans,o)},'q');return b});
  show(home_(),h('h2',{textContent:`${q.title} (${i+1}/${qs.length})`}),...(q.audio?[B('استمعي',()=>play(url(q.k)),'p')]:[]),h('p',{className:'q',textContent:q.show}),...body,fb);
 };next();
}
function daily(){
 const d=due().sort((a,b)=>db.review[a].level-db.review[b].level);
 show(home_(),h('h2',{textContent:'المراجعة اليومية'}),h('p',{textContent:d.length?`${d.length} آية تنتظر المراجعة`:'لا توجد مراجعة مستحقة اليوم'}),
 ...(d.length?[B('ابدئي اختبار المراجعة',()=>quiz(d,'مراجعة'),'p')]:[]),...d.slice(0,20).map(k=>B(label(k),()=>{const[s,a]=k.split(':');study(+s,a-1)})));
}
function family(){
 const names=a=>[...new Set(a.map(k=>sur(k.split(':')[0]).name))].join('، ')||'لا شيء بعد';
 const weak=Object.keys(db.review).filter(k=>db.review[k].level===0);
 const p=(a,b)=>h('p',{className:'card',textContent:a+': '+b});
 const rs=h('select',{},h('option',{value:'warsh_ibrahim_aldosary_128kbps',textContent:'إبراهيم الدوسري'}),h('option',{value:'warsh_yassin_al_jazaery_64kbps',textContent:'ياسين الجزائري'}));
 rs.value=db.reciter;rs.onchange=()=>{db.reciter=rs.value;save();family()};
 const ss=h('select',{},...Q.map(s=>h('option',{value:s.n,textContent:s.n+'. '+s.name+(okAudio(s.n)?' ✓':'')})));ss.value=114;
 const check=h('div');
 const openCheck=()=>{const n=+ss.value;check.replaceChildren(h('p',{textContent:'استمعوا لكل آية وتأكدوا أن الصوت يطابق النص بدايةً ونهاية:'}),
  ...sur(n).a.map((t,i)=>h('div',{className:'card'},h('p',{className:'q',textContent:t}),B('تشغيل الآية '+(i+1),()=>play(url(n+':'+(i+1)))))),
  B('كل الآيات مطابقة: اعتماد',()=>{if(confirm('هل استمعتم لجميع الآيات؟')){db.audioOK[db.reciter+':'+n]=true;save();family()}},'p'),
  B('يوجد عدم تطابق: إلغاء الاعتماد',()=>{delete db.audioOK[db.reciter+':'+n];save();family()}))};
 const file=h('input',{type:'file',accept:'.json',className:'file',onchange:async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.review)throw 0;if(confirm('استبدال بيانات هذا الجهاز؟')){Object.assign(db,j);save();family()}}catch(x){alert('ملف غير صالح')}}});
 show(home_(),h('h2',{textContent:'متابعة الأسرة'}),
 p('جلسات الحفظ',db.sessions.length),p('اختبارات المراجعة',db.tests.filter(t=>t.name==='مراجعة').length),
 p('السور التي تتعلمها',names([...Object.keys(db.review),...db.sessions.map(s=>s.surah+':1')])),
 ...Q.map(x=>[x,memo().filter(k=>k.startsWith(x.n+':')).length]).filter(([,c])=>c).map(([x,c])=>h('div',{className:'card'},`${x.name}: ${c} من ${x.a.length}`,h('progress',{max:x.a.length,value:c}))),
 p('تحتاج إلى مراجعة',weak.map(label).join(' | ')||'لا شيء'),
 p('آخر نشاط',db.last?db.last.t+' — '+new Date(db.last.at).toLocaleString('ar-MA'):'لا يوجد'),
 B('تصدير نسخة من التقدم',()=>h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'})),download:'rafiq-progress.json'}).click()),
 h('label',{},'استيراد نسخة:',file),
 h('h3',{textContent:'اعتماد صوت الآيات'}),rs,ss,B('فتح التحقق',openCheck),check);
}
fetch('quran-warsh.json').then(r=>r.json()).then(j=>{Q=j;home()}).catch(()=>m.textContent='تعذر تحميل المصحف. ارفعي المجلد إلى استضافة ولا تفتحي الملف مباشرة.');
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
