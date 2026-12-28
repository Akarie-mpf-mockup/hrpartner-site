const fs=require('fs'),path=require('path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.PARTNER_URL||'http://127.0.0.1:8947/';
const out=process.env.PARTNER_EVIDENCE;
const widths=(process.env.WORDING_WIDTHS||'1440,390').split(',').map(Number);
const roots=['home','map','topic-service','strategy','cycle','team','diff','service','top','voices','case-page-1','case-page-2','case-page-3','cases','price','cost-scope','sim','apply','faq','company','download','sample','column','topic-situations','topic-shortlist','topic-themes'];
const routes=[...roots,...['facility','budget','priority','partner','capacity','owned'].map(x=>'topic-situation-'+x),...['strategy','reach','application','selection','retention','cost'].map(x=>'topic-theme-'+x),...Array.from({length:24},(_,i)=>'topic-issue-'+String(i+1).padStart(2,'0'))];
const records=[],checks=[],errors=[];
function ck(name,pass){checks.push({name,pass:!!pass});if(!pass)throw Error(name)}
(async()=>{
fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
for(const width of widths){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/api/**',r=>r.abort());await p.route('**/*google-analytics*',r=>r.abort());await p.route('**/*googletagmanager*',r=>r.abort());
 async function capture(id,selector='#site-content'){
  await p.waitForTimeout(35);const n=p.locator(selector);
  ck(width+'/'+id+'/visible',await n.isVisible());
  ck(width+'/'+id+'/page-width',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  const text=await n.innerText();const headings=await n.locator('h1,h2,h3,h4').allTextContents();
  records.push({id,width,text,headings,screenshot:`${width}-${id}.png`});
  await p.screenshot({path:path.join(out,`${width}-${id}.png`),fullPage:true});
 }
 await p.goto(base);await p.locator('.ed-home').waitFor();
 for(const id of routes){await p.goto(base+'#01/page/'+id);await p.waitForFunction(id=>location.hash.endsWith('/'+id)&&document.body.dataset.pageReady==='1',id);
  if(id==='faq')await p.locator('#faq details').evaluateAll(xs=>xs.forEach(x=>x.open=true));
  await capture(id);
 }
 await p.goto(base+'#01/page/home');await p.locator('.ed-home').waitFor();
 for(let i=0;i<6;i++){await p.locator(`[data-vn-person="${i}"]`).click();await p.locator('#cm-person-dialog').waitFor();await p.locator('#cm-person-dialog details').evaluateAll(xs=>xs.forEach(x=>x.open=true));await capture('person-'+i,'#cm-person-dialog');await p.locator('.cm-close').click()}
 await p.goto(base+'#01/page/cases');await p.locator('#ac-more').click();
 const cardIds=await p.locator('[data-ac-open]').evaluateAll(xs=>xs.map(x=>x.dataset.acOpen));
 for(const id of cardIds){await p.locator(`[data-ac-open="${id}"]`).click();await capture('analysis-'+id,'#ac-dialog-content');await p.locator('#ac-dialog-close').click()}
 await p.locator('#ac-original-details').evaluate(x=>x.open=true);await capture('cases-full');
 await p.goto(base+'#01/page/sim');await p.locator('#open-center').click();await p.locator('#sim-center[open]').waitFor();await capture('calculator',' #sim-center');await p.locator('[data-calc-tab="cost"]').click();await capture('calculator-cost','#sim-center');await p.locator('#close-center').click();
 await p.goto(base+'#01/page/sample');for(let i=0;i<4;i++){await p.locator(`[data-sample="${i}"]`).click();await capture('sample-'+i)}
 await p.close();
}
ck('no-browser-errors',errors.length===0);fs.writeFileSync(path.join(out,'reading.json'),JSON.stringify({base,records,checks,errors,physicalIPhone:false,realInquiry:false},null,2));await b.close();console.log(`${records.length} states; ${checks.length} checks passed`);
})().catch(e=>{fs.writeFileSync(path.join(out,'interrupted.json'),JSON.stringify({records,checks,errors,error:e.stack},null,2));console.error(e);process.exit(1)});
