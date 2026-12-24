const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tidy=s=>s.replace(/(?<![\d.\w}])1(?=(?:x_|xy|x|y|s\+|s\}|t\}|n\b))/g,'');
const fmt=s=>String(s??'').replace(/\$\$/g,'$').replace(/(?<!\\)\\[()[\]]/g,'$').split(/(\$[^$]+\$)/).map(p=>{if(p.length>2&&p[0]=='$'&&p.at(-1)=='$'){try{return `<span class="m">${katex.renderToString(p.slice(1,-1),{output:'mathml',throwOnError:true}).replace(/<mo>\u2061<\/mo>(?!<mo[^>]*>\()/g,'<mspace width="0.17em"/>')}</span>`}catch{return `<code>${esc(p.slice(1,-1))}</code>`}}return esc(p).replace(/\\?`([^`\\]+)\\?`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*\s][^*]*)\*/g,'<i>$1</i>')}).join('');
const C={mat:['Materials Science','EML 3234'],num:['Numerical Methods','EGN 3454'],ode:['Differential Equations','MAP 2302']},M={P:'Predict',C:'Calculate',F:'Find the mistake',B:'Work backwards',T:'New situation',E:'Explain it',S:'Full problem',K:'From your book'},MK=Object.keys(M),MD={P:'What happens if something changes?',C:'Run the numbers',F:'Spot what someone got wrong',B:'Start from the answer',T:'Same idea, unfamiliar setting',E:'Teach it in your own words',S:'Several parts, like your book',K:'A real problem from your textbook'};
const ub=Object.fromEntries(UN.map(u=>[u.id,u])),pad=n=>String(n).padStart(2,'0'),ds=(d=new Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,add=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return ds(d)},nice=s=>new Date(s+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}),dd=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a},monday=()=>{const d=new Date;d.setDate(d.getDate()-(d.getDay()+6)%7);return ds(d)};
const INT=[1,3,7,16,35];
/* store: one document per unit, day, class note, saved question */
let D={},sample=null,tts=null,dict=null;
const LS='study-lab-v1',mirror=()=>{try{localStorage.setItem(LS,JSON.stringify(D))}catch{warn('This browser is out of space. Sign in so your work is saved to your account.')}};
const put=(id,o)=>{D[id]=o;mirror();touch(id)},del=id=>{delete D[id];mirror();touch(id)};
const warn=t=>{const w=$('#warn');w.hidden=!t;w.firstElementChild.textContent=t};
const US=id=>{const s=D['u-'+id]||{box:-1,due:'',m:{},seen:{},w:0,r:0};if(s.sk)return s;const sk={};for(const k in s.m)sk[SKM[k]]=Math.max(sk[SKM[k]]||0,s.m[k].l?2:1);if(s.test)for(const k of SKS)sk[k]=3;return{...s,sk}},SET=()=>{const s={exams:{},...D.settings},x={};for(const c of ['mat','num','ode']){const e=(D['syl-'+c]?.exams||[]).map(e=>e.date).filter(d=>d>=ds()).sort()[0];if(e)x[c]=e}return{...s,exams:{...s.exams,...x}}},DAY=(d=ds())=>D['d-'+d]||{n:0,ok:0};
const all=p=>Object.entries(D).filter(([k])=>k.startsWith(p)).map(([k,v])=>({id:k,...v}));
/* mastery, the way Khan Academy does it: four skills per lesson, five levels, and only mixed work gets you to the top */
const SKS=['c','n','f','e'],SKN={c:'Concepts',n:'Calculations',f:'Full problems',e:'Explain it'},SKM={P:'c',F:'c',T:'c',B:'c',C:'n',S:'f',K:'f',E:'e'},LN=['Not started','Attempted','Familiar','Proficient','Mastered'],PT=[0,0,50,80,100];
const skOf=q=>q.parts||q.bk?'f':q.ex?'e':q.num?'n':'c',sl=(id,k)=>US(id).sk[k]||0,pctU=L=>L.length?Math.round(L.reduce((a,u)=>a+SKS.reduce((b,k)=>b+PT[sl(u.id,k)],0),0)/(4*L.length)):0;
const CU={};for(const c in SEC){let i=0;const L=UN.filter(u=>u.c==c);CU[c]=SEC[c].map(([n,d,k])=>({n,d,ls:L.slice(i,i+=k)}))}
const lvl=u=>Math.min(...SKS.slice(0,3).map(k=>sl(u,k))),begun=u=>US(u).box>=0||US(u).w||US(u).r;
const due=()=>UN.filter(u=>{const s=US(u.id);return s.box>=0&&s.due<=ds()}),streak=()=>{let n=0,d=ds();if(!DAY(d).n)d=add(d,-1);while(DAY(d).n){n++;d=add(d,-1)}return n};
const nextU=c=>UN.find(u=>u.c==c&&lvl(u.id)<3)||UN.find(u=>u.c==c&&pctU([u])<100);
const weak=()=>UN.flatMap(u=>Object.entries(US(u.id).m).filter(([,v])=>v.n&&!v.l).map(([k,v])=>({u,k,n:v.n,ok:v.ok}))).sort((a,b)=>a.ok/a.n-b.ok/b.n);
/* questions */
const mc=(u,i)=>{const q=u.qs[i],o=shuf(q[2].map((t,j)=>[t,j==0]));return{id:u.id+i,u:u.id,m:q[0],q:q[1],o:o.map(x=>x[0]),a:o.findIndex(x=>x[1]),x:q[3],s:QS[u.id].split(' ')[i],b:BQ[u.id]?.split(' ')[i]}};
const full=u=>{const g=BP[u.id]();return{...g,b:BQ[u.id]?.split(' ')[4],id:u.id+'S',u:u.id,m:'S',q:tidy(g.q),x:tidy(g.x),parts:g.p.map(p=>({q:p[0],a:p[1],unit:p[2],tol:p[3]})),p:undefined}},sno=q=>{const n=QN(q);return n?+n.split('.')[0]*100+ +n.split('.')[1]:1e6};
const gen=u=>{const g=u.gen();return{...g,id:u.id+'g'+g.m,u:u.id,num:1,q:tidy(g.q),x:tidy(g.x)}},exq=u=>({id:u.id+'e',u:u.id,m:'E',q:u.ex,x:u.key,ex:1});
const saved=u=>all('q-').filter(q=>q.u==u&&!q.bad&&!q.set).map(q=>ready(q));
const seen=(u,q)=>US(u).seen[q.id]||0;
const mix=a=>{a=shuf(a);for(let i=1;i<a.length;i++)if(a[i].m==a[i-1].m&&a[i].u==a[i-1].u){const j=a.findIndex((q,k)=>k>i&&(q.m!=a[i].m||q.u!=a[i].u));if(j>0)[a[i],a[j]]=[a[j],a[i]]}return a};
/* Claude */
const calc=s=>{const t=String(s).replace(/\s|_/g,'').match(/(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-z]+\d*|[-+*/^(),])/gi);if(!t||t.join('')!=String(s).replace(/\s|_/g,''))throw 0;let i=0;const F={sqrt:Math.sqrt,exp:Math.exp,ln:Math.log,log10:Math.log10,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,abs:Math.abs};
 const E=()=>{let v=P();while(t[i]=='+'||t[i]=='-')v=t[i++]=='+'?v+P():v-P();return v},P=()=>{let v=S();while(t[i]=='*'||t[i]=='/')v=t[i++]=='*'?v*S():v/S();return v},S=()=>t[i]=='-'?(i++,-S()):W(),W=()=>{const b=A();return t[i]=='^'?(i++,b**S()):b},A=()=>{const k=t[i++];if(k=='('){const v=E();if(t[i++]!=')')throw 0;return v}if(k=='pi')return Math.PI;if(F[k]){if(t[i++]!='(')throw 0;const v=E();if(t[i++]!=')')throw 0;return F[k](v)}if(k===undefined||isNaN(k))throw 0;return +k};const v=E();if(i!=t.length||!isFinite(v))throw 0;return v};
