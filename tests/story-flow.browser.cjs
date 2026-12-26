const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const url = process.env.FUNNEL_URL || 'http://127.0.0.1:8924/'
const dir = process.env.FUNNEL_EVIDENCE
const passed = [], errors = []
const check = (name, value) => { assert.ok(value, name); passed.push(name) }
;(async () => {
  if (dir) fs.mkdirSync(dir, { recursive:true })
  const browser = await chromium.launch({headless:true, executablePath:process.env.CHROMIUM_PATH})
  try {
    for (const [width, colorScheme] of [[1440,'light'],[1024,'light'],[390,'light'],[320,'light'],[1440,'dark'],[390,'dark']]) {
      const context = await browser.newContext({viewport:{width,height:1000},colorScheme})
      const page = await context.newPage(), key = `${width}-${colorScheme}`
      page.on('pageerror', e => errors.push(e.message))
      await page.route('**/*', r => r.request().method()==='POST' ? r.abort() : r.continue())
      await page.goto(url, {waitUntil:'networkidle'})
      await page.waitForTimeout(3000)
      check(key+' opening ends on its own',await page.locator('#opening-layer').isHidden())
      const save = async name => { if(dir) await page.screenshot({path:path.join(dir,`${key}-${name}.png`)}) }
      await save('top')
      check(key+' removes prototype language',!await page.locator('#top').innerText().then(t=>/固定|一時表示|動きを抑える|自動再生しない|全体を表示|登場演出を再生/.test(t)))
      await page.locator('.rail-person').first().click()
      await page.locator('#close-person').scrollIntoViewIfNeeded()
      check(key+' close has accessible name and usable target', await page.locator('#close-person').getAttribute('aria-label')==='人物の情報を閉じる' && await page.locator('#close-person').evaluate(e=>e.getBoundingClientRect().width>=44))
      await save('person')
      await page.locator('#close-person').click()
      const bridge = page.locator('.story-bridge')
      await bridge.evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-innerHeight+40))
      await page.waitForTimeout(100)
      const first = await page.locator('.ribbon-band').getAttribute('d')
      await save('bridge-start')
      await bridge.evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-130))
      await page.waitForTimeout(100)
      const last = await page.locator('.ribbon-band').getAttribute('d')
      check(key+' ribbon responds to scroll',first!==last)
      await save('bridge-end')
      const rows=page.locator('[data-reading-flow]>div'), progress=[]
      for(let i=0;i<3;i++) {
        await rows.nth(i).evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top+50-innerHeight*.55))
        await page.waitForTimeout(100)
        check(key+' step '+i+' is reading position',await rows.nth(i).getAttribute('data-current')!==null)
        check(key+' step '+i+' copy never concealed',await rows.nth(i).evaluate(e=>{const s=getComputedStyle(e);return s.opacity==='1'&&s.transform==='none'&&s.visibility==='visible'}))
        progress.push(await page.locator('.reading-track i').evaluate(e=>e.getBoundingClientRect().height))
        await save('cycle-'+i)
      }
      check(key+' progress advances with document position',progress[0]<progress[1]&&progress[1]<progress[2])
      await rows.first().evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top+50-innerHeight*.55))
      await page.waitForTimeout(100)
      check(key+' reverse scroll restores first step',await rows.first().getAttribute('data-current')!==null)
      await page.locator('#price').scrollIntoViewIfNeeded()
      check(key+' fees remain static',await page.locator('#price').evaluate(e=>getComputedStyle(e).transform==='none'&&getComputedStyle(e).opacity==='1'))
      await page.locator('#f-co').fill('表示確認')
      await page.locator('#faq summary').first().click()
      check(key+' preserves form while browsing',await page.locator('#f-co').inputValue()==='表示確認')
      await page.locator('.ftr').scrollIntoViewIfNeeded()
      check(key+' footer reachable without scroll interception',await page.locator('.ftr').evaluate(e=>e.getBoundingClientRect().top<innerHeight))
      check(key+' no document horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await page.emulateMedia({reducedMotion:'reduce'})
      await rows.first().scrollIntoViewIfNeeded();await page.waitForTimeout(100)
      const muted = await page.locator('.ribbon-band').getAttribute('d')
      await rows.last().scrollIntoViewIfNeeded();await page.waitForTimeout(100)
      check(key+' system motion preference gives static complete line',muted===await page.locator('.ribbon-band').getAttribute('d') && await page.locator('[data-current]').count()===0)
      await context.close()
    }
    const c=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}})
    const p=await c.newPage();await p.goto(url)
    check('no JS: all three steps readable',await p.locator('[data-reading-flow]>div').count()===3 && await p.locator('[data-reading-flow]>div').last().isVisible())
    await c.close();check('no page script errors',errors.length===0)
    const result={url,passed,checks:passed.length,errors,executedAt:new Date().toISOString(),browser:'isolated Chromium; widths and color scheme emulated'}
    if(dir)fs.writeFileSync(path.join(dir,'story-results.json'),JSON.stringify(result,null,2))
    console.log(JSON.stringify({checks:passed.length,errors}))
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
