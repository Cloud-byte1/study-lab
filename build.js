// node build.js  ->  index.html (the website) and claude.html (the version that runs inside Claude)
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8');
const css=r('style.css'),js=['viz','mat','num','ode','media','book','web'].map(f=>r(f+'.js')).join('\n')+'\n{\n'+['engine','views','events','boot'].map(f=>r(f+'.js')).join('\n')+'\n}';
const font='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;500;600;700;800&family=Nunito:wght@700;800&display=swap">';
const body='<nav class="side" aria-label="Main"></nav><div id="warn" hidden><p class="note" role="alert"></p></div><main></main>';
fs.writeFileSync(__dirname+'/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><title>Study lab</title><meta name="description" content="Daily study site for Materials Science, Numerical Methods and Differential Equations."><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%2312804a'/%3E%3Cpath d='M9 17l5 5 9-12' fill='none' stroke='white' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"><script>try{const t=localStorage.getItem('sl-theme');if(t)document.documentElement.dataset.theme=t}catch{}</script>${font}<style>${css}</style></head><body>${body}<script src="vendor/katex.min.js"></script><script src="vendor/pdf.min.js"></script><script>\n${js}\n</script></body></html>`);
fs.writeFileSync(__dirname+'/claude.html',`<title>Spring study lab</title>
<meta name="claude:search" content="A daily study app for Materials Science, Numerical Methods and Differential Equations. Follow a winding path of topics: watch a short narrated animation, read a lesson, answer six kinds of question, pass a mastery test, and get spaced mixed reviews. Includes a class log, weekly theme and a strengths map. White and green, in the spirit of Khan Academy, Duolingo or Brilliant.">
<meta name="claude:viewport-fit-sides" content="cover">
${font}
<style>${css}</style>
${body}
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script>
${js}
</script>
`);
