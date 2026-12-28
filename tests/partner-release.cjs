const fs=require('fs'),path=require('path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.PARTNER_URL||'http://127.0.0.1:8938/',R=process.env.PARTNER_EVIDENCE;
const checks=[];function ck(name,pass,detail){checks.push({name,pass:!!pass,detail});if(!pass)throw Error(name+' '+JSON.stringify(detail))}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 for(const [label,width,height] of [['desktop',1440,1000],['iphone',390,844],['small',320,568]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base);await p.locator('.ed-hero').waitFor();
  ck(label+'/logo',await p.locator('.brand-link').evaluate(e=>parseFloat(getComputedStyle(e.querySelector('span')).fontSize)>parseFloat(getComputedStyle(e).fontSize)));
  ck(label+'/single-form',await p.locator('#req').count()===1);
  ck(label+'/no-review-ui',!(/試作|B案|3案の比較|変更前を見る/.test(await p.locator('body').innerText())));
  await p.screenshot({path:path.join(R,'release-home-'+label+'.png'),fullPage:true});
  const routes=['home','cases','price','company','topic-service','topic-themes','apply','column','download','map'];
  for(const route of routes){await p.goto(base+'#01/page/'+route);await p.waitForTimeout(80);ck(label+'/'+route+'/width',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));ck(label+'/'+route+'/single-page',await p.locator('#site-content>section:visible').count()===1);ck(label+'/'+route+'/no-review',!(/試作|B案|3案の比較|変更前を見る/.test(await p.locator('body').innerText())))}
  await p.goto(base+'#01/page/column');ck(label+'/articles',await p.locator('#column .reading-index a').count()>=20);
  await p.locator('#column .reading-index a').first().click();await p.waitForTimeout(80);ck(label+'/article-navigation',await p.locator('#site-content>section:visible .article-copy').count()===1);
  ck(label+'/errors',errors.length===0,errors);await p.close();
 }
 // Form traffic is intercepted: no real applicant, email or inquiry is created.
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const calls=[];let responseMode='error';
 await p.route('**/api/diagnoses',async route=>{
  const req=route.request(),body=req.postDataJSON(),key=req.headers()['idempotency-key'];calls.push({body,key});
  await route.fulfill({status:responseMode==='error'?503:responseMode==='rate'?429:200,contentType:'application/json',body:JSON.stringify(responseMode==='error'?{error:'temporary'}:responseMode==='rate'?{error:'時間をおいて再度お試しください。'}:{saved:true,id:responseMode==='mismatch'?'wrong-id':key})});
 });
 await p.goto(base+'#01/page/apply');await p.locator('#req:visible').waitFor();
 const submit=()=>p.locator('#req [type=submit]').click();
 await submit();ck('form/required',calls.length===0&&(await p.locator('#f-err').innerText()).includes('会社名'));
 await p.locator('#f-co').fill('表示検査用の架空会社');await p.locator('#f-nm').fill('検査用');await p.locator('#f-ml').fill('qa@example.invalid');
 await submit();ck('form/consent',calls.length===0&&(await p.locator('#f-err').innerText()).includes('同意'));
 await p.locator('#consent').check();await p.locator('#f-bs').fill('1.5');await submit();ck('form/bases',calls.length===0);await p.locator('#f-bs').fill('2');
 await p.locator('#f-msg').fill('入力保持の検査');await submit();await p.waitForTimeout(120);ck('form/error-keeps-input',(await p.locator('#f-msg').inputValue())==='入力保持の検査'&&await p.locator('#req').isVisible());ck('form/no-unrequested-simulation',calls[0].body.simulation===null);
 responseMode='mismatch';await submit();await p.waitForTimeout(120);ck('form/idempotency',calls[0].key===calls[1].key);ck('form/mismatched-receipt',await p.locator('#req').isVisible());
 responseMode='rate';await submit();await p.waitForTimeout(120);ck('form/rate-limit',(await p.locator('#f-err').innerText()).includes('時間をおいて'));
 await p.goto(base+'#01/page/sim');await p.locator('#open-center').click();await p.locator('#sim-center[open]').waitFor();await p.locator('#sim-n').fill('40');await p.locator('#consult-sim').click();await p.locator('#req:visible').waitFor();
 ck('form/attached',await p.locator('#consult-summary pre').count()===1);
 await p.locator('#f-co').fill('表示検査用の架空会社');await p.locator('#f-nm').fill('検査用');await p.locator('#f-ml').fill('qa@example.invalid');await p.locator('#consent').check();await p.locator('#f-msg').fill('本人の自由入力');
 await submit();await p.waitForTimeout(120);const attach=calls.at(-1);ck('form/attached-snapshot',attach.body.simulation.n===40&&attach.body.msg.includes('年間採用人数：40人')&&attach.body.msg.startsWith('本人の自由入力'));
 await p.locator('#consult-summary button').filter({hasText:'添付を外す'}).click();await p.locator('[name=kind][value="有料診断"]').check();responseMode='success';await submit();await p.locator('#done:visible').waitFor();
 ck('form/remove-attachment',calls.at(-1).body.simulation===null&&!calls.at(-1).body.msg.includes('シミュレーション結果'));
 ck('form/paid',calls.at(-1).body.kind==='有料診断'&&(await p.locator('#done-t').innerText()).includes('採用戦略プランニング'));
 ck('form/changed-request-key',calls.at(-1).key!==attach.key);
 await p.screenshot({path:path.join(R,'release-receipt-stub.png')});await p.close();
 const nojs=await browser.newPage({javaScriptEnabled:false});await nojs.goto(base);ck('nojs/body',(await nojs.locator('body').innerText()).includes('採用'));ck('nojs/contact',(await nojs.locator('body').innerText()).includes('support@robottte.com'));await nojs.close();
 for(const [url,route] of [['cases/','cases'],['price/','price'],['company/','company'],['contact/','apply'],['column/','column']]){const q=await browser.newPage({reducedMotion:'reduce'});const response=await q.goto(base+url);ck('physical/'+url,response.status()===200);await q.waitForTimeout(150);ck('physical/'+url+'/route',await q.evaluate(r=>location.hash==='#01/page/'+r,route));await q.close()}
 await browser.close();fs.writeFileSync(path.join(R,'release-verification.json'),JSON.stringify({checks,network:'all inquiry POST requests stubbed; no external inquiry sent'},null,2));console.log(checks.length+' release checks passed');
})().catch(e=>{fs.writeFileSync(path.join(R,'release-interrupted.json'),JSON.stringify({checks,error:e.stack},null,2));console.error(e);process.exitCode=1});
