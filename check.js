const fs=require('fs'),K=require(__dirname+'/vendor/katex.min.js');eval(['viz','mat','num','ode','media'].map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n')+';globalThis.UN=UN;globalThis.V=V');
let bad=0;const tex=(s,w)=>{if(typeof s!='string'){console.log('notstr',w);bad++;return}if((s.match(/\$/g)||[]).length%2){console.log('odd $',w,s);bad++}s.replace(/\$([^$]+)\$/g,(m,t)=>{try{K.renderToString(t,{throwOnError:true,output:'mathml'})}catch(e){console.log(w,e.message.slice(0,150));bad++}})};
for(const u of UN){if(u.qs.length!=4||!V[u.id]||!u.clip||!u.ex||!u.key)console.log('missing',u.id);
u.learn.forEach(s=>tex(s,u.id+' learn'));tex(u.eg[0],u.id);u.eg[1].forEach(s=>tex(s,u.id+' eg'));u.qs.forEach((q,i)=>{tex(q[1],u.id+i);q[2].forEach(s=>tex(s,u.id+i));tex(q[3],u.id+i);if(q[2].length!=4||new Set(q[2]).size!=4)console.log('opts',u.id,i)});
for(let i=0;i<300;i++){const g=u.gen();tex(g.q,u.id+' g');tex(g.x,u.id+' gx');if(!isFinite(g.a)||/NaN|undefined/.test(g.q+g.x)){console.log('BAD',u.id,g);bad++;break}}
for(let p=0;p<=1.0001;p+=.02){const s=V[u.id](Math.min(1,p));if(/NaN|undefined|Infinity/.test(s)){console.log('viz',u.id,p,s.match(/.{40}(NaN|undefined|Infinity).{20}/)?.[0]);break}}}
console.log(UN.length,'units, bad',bad);
let L=0,n=0;for(const u of UN)for(const q of u.qs){n++;const l=q[2].map(s=>s.length);if(l[0]>Math.max(...l.slice(1)))L++}console.log('correct is longest',L,'of',n);
