/* account and sync. The publishable key is meant to be public: every table and file is locked to its owner by database rules (see supabase/schema.sql). */
const SBU='https://sxrxankisvlrwkdnpmhp.supabase.co',SBK='sb_publishable_Syr4RR6EceWXdV6CA_I7eg_NVzAWXt9';
let sb=null,me=null,net='',lastPull=0,ftm=0,pushing=0,recover=0;
const LJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},SJ=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let dirty=LJ('sl-dirty',{});
const setNet=s=>{net=s;const e=$('#net');if(e)e.textContent=me?{ok:'Saved',wait:'Saving',off:'Not saved yet'}[s]||'Saved':'Sign in'};
const total=o=>Object.values(o?.m||{}).reduce((a,m)=>a+(m.n||0),0);
/* two devices changed the same thing: keep the one with more work in it, otherwise the later one */
const pick=(id,a,b)=>id=='inbox'?mergeBox(a,b):id.startsWith('u-')?(total(a)>=total(b)?a:b):id.startsWith('d-')?((a.n||0)>=(b.n||0)?a:b):(a.at||0)>=(b.at||0)?a:b;
function touch(id){dirty[id]=Date.now();SJ('sl-dirty',dirty);if(me){setNet('wait');clearTimeout(ftm);ftm=setTimeout(push,700)}}
async function push(){if(!me||!sb||pushing)return;const ids=Object.keys(dirty);if(!ids.length){setNet('ok');return}pushing=1;const snap={...dirty};try{const up=ids.filter(i=>D[i]),rm=ids.filter(i=>!D[i]);
 for(let i=0;i<up.length;i+=40){const{error}=await sb.from('docs').upsert(up.slice(i,i+40).map(id=>({user_id:me.id,id,data:D[id]})));if(error)throw error}
 if(rm.length){const{error}=await sb.from('docs').delete().in('id',rm);if(error)throw error}
 for(const i of ids)if(dirty[i]==snap[i])delete dirty[i];SJ('sl-dirty',dirty);setNet('ok')}catch{setNet('off');clearTimeout(ftm);ftm=setTimeout(push,20000)}pushing=0;if(net=='ok'&&Object.keys(dirty).length)push()}
async function pull(first){if(!me)return;const R={};for(let a=0;;a+=1000){const{data,error}=await sb.from('docs').select('id,data').order('id').range(a,a+999);if(error)throw error;data.forEach(r=>R[r.id]=r.data);if(data.length<1000)break}
 lastPull=Date.now();const x=R['x-gemini'];if(x?.key&&!LSG('gemini-key')){LSS('gemini-key',x.key);LSS('gemini-model',x.model);sample=gemini()}const cv=R['x-canvas'];canvasUrl=cv?.url||'';
 const n={};for(const id in R)if(!id.startsWith('x-'))n[id]=dirty[id]||first&&D[id]?(D[id]?pick(id,D[id],R[id]):n[id]):R[id];
 for(const id in D)if(!(id in R)&&(first||dirty[id])){n[id]=D[id];dirty[id]??=1}
 for(const id in n)if(n[id]===undefined)delete n[id];else if(first&&JSON.stringify(n[id])!=JSON.stringify(R[id]))dirty[id]??=1;
 const ch=JSON.stringify(n)!=JSON.stringify(D);D=n;mirror();SJ('sl-dirty',dirty);for(const c in C)if(D['bk-'+c]&&!mine[c])mine[c]={name:D['bk-'+c].name,pages:D['bk-'+c].pages};
 if(first&&LSG('gemini-key')&&!x)saveSecret('x-gemini',{key:LSG('gemini-key'),model:LSG('gemini-model')});push();return ch}
const saveSecret=async(id,data)=>{if(!me)return;data?await sb.from('docs').upsert({user_id:me.id,id,data}):await sb.from('docs').delete().eq('id',id)};
const calm=()=>!['session','add','signin'].includes(location.hash.slice(1).split('-')[0])&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&!pl.on&&!$('#pdf')&&!$('.askb .an');
async function signedIn(u){if(me?.id==u.id)return;const was=LSG('sl-owner');if(was&&was!=u.id){D={};dirty={};mirror();SJ('sl-dirty',{})}me=u;setNet('wait');shell();try{await pull(was!=u.id);LSS('sl-owner',u.id);setNet('ok')}catch{setNet('off')}if(location.hash=='#signin'&&!recover)location.hash='home';else if(calm())render();syncBooks();loadCanvas();setTimeout(()=>{if(sample&&!fold.h)intake([],true)},9000)}
/* textbooks: a copy in this browser for speed, and one in your private storage so other devices can open it */
const bpath=c=>`${me.id}/books/${c}.pdf`;let upl='';
async function syncBooks(){if(!me)return;for(const c in C){if(D['bk-'+c]||!mine[c])continue;try{const b=await idb('readonly',s=>s.get(c));if(!b)continue;upl=`Saving ${known(c)?.n||b.name} to your account.`;const w=$('#busy');if(w&&location.hash=='#books')w.textContent=upl;const{error}=await sb.storage.from('library').upload(bpath(c),b.blob,{upsert:true,contentType:'application/pdf'});if(error)throw error;put('bk-'+c,{name:b.name,pages:b.pages,size:b.blob.size,at:Date.now()});upl=''}catch(e){upl=/exceed|large|413/i.test(e?.message||'')?`${mine[c].name} is over 50 MB, so it stays in this browser only.`:`${mine[c].name} is not saved to your account yet. It will try again next time.`}}if(location.hash=='#books')render()}
async function cloudBook(c){if(!me||!D['bk-'+c])throw{code:'missing'};const{data,error}=await sb.storage.from('library').download(bpath(c));if(error)throw error;const b={...D['bk-'+c],blob:data};idb('readwrite',s=>s.put(b,c)).catch(()=>{});return b}
/* Canvas: the calendar feed goes through a small function, because browsers may not read Canvas directly */
let canvasUrl='',cvErr='',cvBusy=0;
async function loadCanvas(force){if(!me||!canvasUrl||cvBusy||!force&&D.canvas&&Date.now()-D.canvas.at<36e5*4)return;cvBusy=1;cvErr='';try{const{data:s}=await sb.auth.getSession(),r=await fetch(SBU+'/functions/v1/canvas-feed',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+s.session.access_token,'Content-Type':'application/json'},body:JSON.stringify({url:canvasUrl})}),j=await r.json();if(!r.ok)throw j;put('canvas',{at:Date.now(),ev:j.events})}catch(e){cvErr=e?.error||'Canvas could not be reached. Try again in a minute.'}cvBusy=0;if(['#hw','#home',''].includes(location.hash)&&calm())render()}
const authErr=e=>{const c=e?.code||'',m=e?.message||'';return c=='invalid_credentials'?'That email and password don’t match. If you just made the account, open the confirmation email first.':c=='email_not_confirmed'?'Open the confirmation email first, then sign in.':c=='email_address_not_authorized'?'Use the email address on your Supabase account. This site only sends sign-up emails there.':c=='user_already_exists'?'You already have an account. Sign in instead.':c=='weak_password'?m:/rate/.test(c)?'Too many tries. Wait an hour, then try again.':/fetch|network/i.test(m)?'Could not reach the server. Check your connection. If this keeps happening, the free Supabase project may be paused.':m||'That did not work. Try again.'};
function cloud(){if(!globalThis.supabase)return;sb=supabase.createClient(SBU,SBK,{auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true}});
 sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{if(ev=='PASSWORD_RECOVERY'){recover=1;location.hash='signin'}if(s?.user)signedIn(s.user);else if(ev=='SIGNED_OUT'){me=null;shell();render()}}));
 addEventListener('online',push);document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')push();else if(me&&Date.now()-lastPull>6e4)pull().then(c=>{if(c&&calm())render()}).catch(()=>{})})}
