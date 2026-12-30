import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {unzipSync,strFromU8} from 'fflate'
import {PDFDocument} from 'pdf-lib'

const browser=await chromium.launch({channel:'chrome'})
try{
  for(const width of [1366,360]){
    const page=await browser.newPage({viewport:{width,height:900}})
    page.setDefaultTimeout(9000)
    const button=name=>page.getByRole('button',{name,exact:true})
    const click=name=>button(name).click()
    const zip=button('Download package (.zip)')
    await page.goto('http://127.0.0.1:5173/')
    await click('Package')
    await page.getByLabel('Include main photo').uncheck()
    await page.getByLabel('Include main PDF').uncheck()
    await click('+ Add signature')
    const png=await page.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=400;c.height=100
      const ctx=c.getContext('2d')
      ctx.font='60px Arial';ctx.fillText('SAMPLE',40,70)
      return c.toDataURL().split(',')[1]
    })
    await page.getByLabel('Choose image').setInputFiles({name:'private.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')})
    await click('Prepare signature')
    await page.getByText(/I checked the complete/).waitFor()
    await click('Review package')
    assert.ok(await zip.isDisabled())
    await click('Package')
    await page.getByLabel(/I checked the complete/).check()
    await click('+ Add pdf')
    const doc=await PDFDocument.create()
    doc.addPage()
    const original=Buffer.from(await doc.save())
    await page.locator('.extra input[accept*="pdf"]').setInputFiles({name:'secret.pdf',mimeType:'application/pdf',buffer:original})
    await click('Check and compress')
    await page.getByLabel(/I reviewed every/).check()
    const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await fit()
    await click('Review package')
    await fit()
    if(process.env.DAY10) await page.screenshot({path:'docs/evidence-pack/package-'+width+'.png',fullPage:true})
    const [saved]=await Promise.all([page.waitForEvent('download'),zip.click()])
    const parts=[]
    for await(const piece of await saved.createReadStream()) parts.push(piece)
    const files=unzipSync(Buffer.concat(parts))
    assert.deepEqual(Object.keys(files).sort(),['01-signature.jpg','02-document.pdf','readiness.txt'])
    assert.deepEqual(Buffer.from(files['02-document.pdf']),original)
    assert.equal((await PDFDocument.load(files['02-document.pdf'])).getPageCount(),1)
    const dims=await page.evaluate(async data=>{
      const bitmap=await createImageBitmap(new Blob([new Uint8Array(data)]))
      return [bitmap.width,bitmap.height]
    },Array.from(files['01-signature.jpg']))
    assert.deepEqual(dims,[280,100])
    const report=strFromU8(files['readiness.txt'])
    assert.match(report,/5 passed/)
    assert.doesNotMatch(report,/secret|private/)
    await click('Package')
    await page.getByLabel('Maximum bytes').fill('20')
    await click('Review package')
    assert.ok(await zip.isDisabled())
    await click('Package')
    await button('Remove').first().click()
    await click('Review package')
    assert.ok(await zip.isEnabled())
    await click('Reset')
    await click('Readiness')
    assert.ok(await zip.isDisabled())
    console.log(width,'ZIP PASS',dims)
    await page.close()
  }
}finally{await browser.close()}
