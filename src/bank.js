/* real textbook problems, cut out of the learner's own PDF inside the browser. Nothing from the books is stored in this site. */
const bankC={};
async function openOwn(c){return bdoc[c]??=await openPdf(c,true)}
/* lines of one page, with column and position (points from the top left) */
async function pageLines(doc,n){const pg=await doc.getPage(n),v=pg.getViewport({scale:1}),t=await pg.getTextContent(),L=[];
 const it=t.items.filter(i=>i.str.trim()).map(i=>{const[x,y]=v.convertToViewportPoint(i.transform[4],i.transform[5]);return{s:i.str,x,y,w:i.width,h:Math.max(6,Math.hypot(i.transform[2],i.transform[3]))}});
 /* pages that open with a summary are only in two columns below the Problems heading */
 const hd=it.find(i=>/^(PROBLEMS|Problems)$/.test(i.s.trim())),y0=hd?hd.y+4:0,bl=it.filter(i=>i.y>y0);
 /* find the gutter: the x near the middle that the fewest pieces of text run across */
 let mid=v.width/2,best=1e9;for(let x=v.width*.4;x<=v.width*.62;x+=2){const c=bl.reduce((a,i)=>a+(i.x<x-1&&i.x+i.w>x+1?Math.min(i.w,200):0),0)+Math.abs(x-v.width/2)*.02;if(c<best){best=c;mid=x}}
 const wide=bl.reduce((a,i)=>a+(i.x<mid-1&&i.x+i.w>mid+1?1:0),0),lt=bl.filter(i=>i.x<mid).length,rt=bl.length-lt,two=wide<=Math.max(3,bl.length*.05)&&Math.min(lt,rt)>bl.length*.12;
 for(const i of it){const col=two&&i.y>y0&&i.x>=mid-1?1:0,l=L.find(l=>l.col==col&&Math.abs(l.y-i.y)<3.2);l?l.it.push(i):L.push({col,y:i.y,it:[i]})}
 for(const l of L){l.it.sort((a,b)=>a.x-b.x);l.x=l.it[0].x;l.h=Math.max(...l.it.map(i=>i.h));l.r=Math.max(...l.it.map(i=>i.x+i.w));l.s=l.it.map(i=>i.s).join(' ').replace(/\s+/g,' ').trim()}
 L.sort((a,b)=>a.col-b.col||a.y-b.y);return{L,two,w:v.width,h:v.height,mid}}
/* problems on the pages that go with a topic: [{no, text, box:[{p,x,y,w,h}]}] */
async function bookProbs(uid){if(bankC[uid])return bankC[uid];const c=ub[uid].c,k=known(c);if(!k?.p[uid])return [];const doc=await openOwn(c),st=k.p[uid],all=[];let grp=null,cur=null,off=0;
 const ch=c=='ode'?null:'(?:'+[...new Set(SL(uid).map(s=>s[0].split('.')[0]))].join('|')+')',nx=Object.values(k.s).flat().map(s=>s[1]).concat(Object.values(k.p)).filter(p=>p>st).sort((a,b)=>a-b)[0]||st+9,end=Math.min(st+2,Math.max(st,nx-1),doc.numPages);
 for(let p=st;p<=end&&!off;p++){const P=await pageLines(doc,p),top=P.h*.055,bot=P.h*.955;let seen=p>st;
  for(const col of P.two?[0,1]:[0]){const L=P.L.filter(l=>l.col==col&&l.y>top&&l.y<bot),ed=L.map(l=>l.x).sort((a,b)=>a-b),lx=ed[Math.floor(ed.length*.08)]??0,mx=Math.max(...L.map(l=>l.r),0),x0=P.two&&col?Math.max(P.mid-1,(ed[0]??0)-10):Math.max(0,lx-16),x1=P.two&&!col?P.mid-1:Math.min(P.w,mx+8);let b=null;const close1=y=>{if(b){b.h=y-b.y;b=null}};const openB=(o,l)=>{b={p,x:x0,y:l.y-l.h*1.05,w:x1-x0,h:0};o.box.push(b)};
   for(const l of L){if(!seen){if(/^(Problems|PROBLEMS|QUESTIONS AND PROBLEMS)\b/.test(l.s)){seen=1}else if(!(c=='ode')&&new RegExp('^'+ch+'\\.\\d+\\b').test(l.s)&&l.it[0].s.length<9)seen=1;else continue}
    let g=c=='ode'&&l.s.match(/^(?:In (?:each of )?)?Problems? (\d+)(?: (?:through|and|to) (\d+))?/),m=c=='ode'?l.s.match(/^(\d{1,2})\. ?(?!\d)/):l.s.match(new RegExp('^('+ch+'\\.\\d+[A-Z]*)(?=\\s|$)'));
    if(m&&l.x>lx+14)m.length=0;if(g){close1(l.y-l.h*1.15);grp={a:+g[1],b:+(g[2]||g[1]),box:[],text:l.s};cur=grp;openB(grp,l)}
    else if(m?.length&&(c!='ode'||+m[1]<60)){close1(l.y-l.h*1.15);cur={no:m[1],text:l.s,box:[],pre:grp&&+m[1]>=grp.a&&+m[1]<=grp.b?grp:null};all.push(cur);openB(cur,l)}
    else if(/^[A-Z][A-Za-z,’'\- ]{6,60}$/.test(l.s)&&c=='mat'&&l.it[0].h>9.5){close1(l.y-l.h*1.15);cur=null}
    else if(c=='ode'&&/^\d+\.\d+ [A-Z]/.test(l.s)&&l.h>12){close1(l.y-l.h);off=1;cur=null;break}
    else if(cur){if(!b)openB(cur,l);cur.text+=' '+l.s;if(b)b.h=l.y+l.h*.55-b.y}}
   if(b&&L.length)b.h=Math.max(b.h,L.at(-1).y+L.at(-1).h*.55-b.y);b=null;if(off)break}}
 /* keep only clean cuts: the next problem was found right after it, and nothing else ran into it */
 const nn=q=>+String(q.no).split('.').at(-1).replace(/\D/g,''),ok=(q,i)=>all[i+1]&&nn(all[i+1])==nn(q)+1&&q.text.length>40&&q.box.every(b=>b.h>4&&b.h<330)&&q.box.reduce((a,b)=>a+b.h,0)<460&&!(ch&&[...q.text.slice(6).matchAll(new RegExp('(?:^|\\s)'+ch+'\\.\\d+ (?=[A-Z(])','g'))].length);
 const out=all.filter(ok).map(q=>({no:q.no,text:((q.pre?.text||'')+' '+q.text).trim(),box:[...(q.pre?.box||[]),...q.box]}));return bankC[uid]=out}
/* paint the pieces under each other on one canvas */
async function cutOut(c,box,scale=2){const doc=await openOwn(c),parts=[];for(const b of box){const pg=await doc.getPage(b.p),v=pg.getViewport({scale}),cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;parts.push([cv,b])}
 const o=document.createElement('canvas'),W=Math.max(...box.map(b=>b.w))*scale,pad=6*scale;o.width=W;o.height=box.reduce((a,b)=>a+b.h*scale+pad,pad);const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);let y=pad;for(const[cv,b]of parts){g.drawImage(cv,b.x*scale,b.y*scale,b.w*scale,b.h*scale,0,y,b.w*scale,b.h*scale);y+=b.h*scale+pad}return o}
