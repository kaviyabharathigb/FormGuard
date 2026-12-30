import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
const browser=await chromium.launch({channel:'chrome'})
try {
  for(const width of [320,390,768,1366]){
    const page=await browser.newPage({viewport:{width,height:850},hasTouch:true,isMobile:true})
    page.setDefaultTimeout(6000)
    const click=name=>page.getByRole('button',{name,exact:true}).tap()
    const fit=async view=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.querySelectorAll('button[aria-pressed]')].every(b=>b.offsetHeight>=44 && b.offsetWidth>=44)),width+' '+view)
    await page.goto('http://127.0.0.1:5173/')
    await page.getByRole('heading',{level:1}).waitFor()
    await fit('home')
    const tops=await page.locator('button[aria-pressed]').evaluateAll(bs=>bs.map(b=>b.offsetTop))
    assert.equal(new Set(tops).size,1,'Main controls should stay on one row')
    if(process.env.DAY13 && [390,1366].includes(width))
      await page.screenshot({path:'docs/evidence-pack/day13-'+width+'.png',fullPage:true})
    await click('Profiles')
    await fit('dialog')
    await click('Cancel')
    await click('Edit rules')
    await fit('rules')
    await click('Cancel')
    await click('PDF')
    await fit('pdf')
    await click('Package')
    await click('+ Add signature')
    await fit('package')
    await click('Review package')
    await fit('readiness')
    await click('Photo')
    await click('Confirm 80,000 bytes')
    await fit('picker')
    await page.close()
    console.log(width,'touch PASS')
  }
}finally{await browser.close()}
