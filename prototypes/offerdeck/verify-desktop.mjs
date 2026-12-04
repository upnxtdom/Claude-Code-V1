import pw from '/opt/node-tools/node_modules/playwright/index.js';
const { chromium } = pw;
const b = await chromium.launch();
const p = await b.newPage({ viewport:{width:1600,height:1000}, deviceScaleFactor:2 });
const errs=[];
p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
p.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
await p.goto('file://'+process.cwd()+'/index.html');
await p.waitForTimeout(1600);

const views=['audit','opp','batches','board','drops','offers','pages','leads','agents','templates','settings'];
const out={};
for(const v of views){
  await p.click(`#nav a[data-v="${v}"]`);
  await p.waitForTimeout(450);
  out[v]=await p.evaluate(id=>{
    const s=document.getElementById('view-'+id);
    return {vis:s.classList.contains('on'), nodes:s.querySelectorAll('*').length,
            txt:(s.innerText||'').slice(0,60).replace(/\n/g,' | ')};
  },v);
  await p.screenshot({path:`shot-${v}.png`});
}
// targeted checks
await p.click('#nav a[data-v="audit"]'); await p.waitForTimeout(400);
const audit=await p.evaluate(()=>({
  squares:document.querySelectorAll('#a-waffle i').length,
  vids:document.getElementById('a-vids').textContent,
  views:document.getElementById('a-views').textContent,
  cov:document.getElementById('a-cov').innerText,
  money:document.getElementById('a-money').textContent,
  top:document.querySelectorAll('#a-top .opp').length,
  topOffers:[...document.querySelectorAll('#a-top .opp')].map(r=>r.dataset.o),
}));
await p.click('#nav a[data-v="opp"]'); await p.waitForTimeout(400);
const opp=await p.evaluate(()=>({
  rows:document.querySelectorAll('#opplist .opp').length,
  k:['o-k1','o-k2','o-k3','o-k4'].map(i=>document.getElementById(i).textContent),
  first:document.querySelector('#opplist .opp .nm').textContent,
}));
await p.click('#oppsort button[data-s="fit"]'); await p.waitForTimeout(300);
const oppFit=await p.evaluate(()=>document.querySelector('#opplist .opp .nm').textContent);
await p.click('#oppfilter button[data-f="Short"]'); await p.waitForTimeout(300);
const oppShorts=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#opplist .opp .tag')].map(t=>t.textContent))]);

await p.click('#nav a[data-v="board"]'); await p.waitForTimeout(500);
const mtx=await p.evaluate(()=>({rows:document.querySelectorAll('.mtx tbody tr').length,
  cols:document.querySelectorAll('.mtx thead th').length-1,
  firstRow:document.querySelector('.mtx tbody .rowname').textContent}));
await p.hover('.mtx .cell'); await p.waitForTimeout(350);
const tip=await p.evaluate(()=>({on:document.getElementById('mtip').classList.contains('on'),
  t:document.querySelector('#mtip .tt')?.textContent}));

await p.click('#nav a[data-v="batches"]'); await p.waitForTimeout(400);
const bat=await p.evaluate(()=>({batches:document.querySelectorAll('.batch').length,
  clips:document.querySelectorAll('.clip').length,
  unmatched:document.querySelectorAll('.clip.unmatched').length,
  k:['b-k1','b-k2','b-k3','b-k4'].map(i=>document.getElementById(i).textContent)}));
await p.click('[data-batch="b1"]'); await p.waitForTimeout(500);
const batAfter=await p.evaluate(()=>document.querySelectorAll('.clip.unmatched').length);

await p.click('#nav a[data-v="agents"]'); await p.waitForTimeout(400);
const ag=await p.evaluate(()=>({tools:document.querySelectorAll('.tool').length,
  feed:document.querySelectorAll('.fe').length,
  snip:document.getElementById('mcpsnip').innerText.length}));

console.log(JSON.stringify({views:out,audit,opp,oppFit,oppShorts,mtx,tip,bat,batAfter,ag,errs},null,1));
await b.close();
