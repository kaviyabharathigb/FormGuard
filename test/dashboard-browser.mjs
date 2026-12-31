import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {unzipSync} from 'fflate'
import {createRequire} from 'node:module'

const browser=await chromium.launch({channel:'chrome'})
try{
  for(const width of [360,1366]){
    const page=await browser.newPage({viewport:{width,height:900}})
    page.setDefaultTimeout(30000)
    const click=name=>page.getByRole('button',{name,exact:true}).click()
    const dialog=page.getByRole('dialog')
    const zip=page.getByRole('button',{name:'Download package (.zip)'})
    const review=page.locator('.reviewFile .clarity input')
    await page.goto(process.env.FORMGUARD_URL||'http://127.0.0.1:5173/')
    await click('Upload together')
    await page.getByLabel('Application files').setInputFiles(['photo.png','signature.png','sample.pdf'].map(n=>'docs/usability/'+n))
    await click('Prepare matched files')
    await click('Review package')
    await review.nth(2).waitFor()
    await review.nth(1).waitFor()
    await page.getByRole('button',{name:'Preview Photo',exact:true}).waitFor()
    assert.ok(await zip.isDisabled())
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(process.env.CAPTURE26) await page.locator('.cards').screenshot({path:'private/video/review26-'+width+'.png'})
    await click('Preview Photo')
    await dialog.locator('img').waitFor()
    await page.keyboard.press('Escape')
    await click('Preview PDF')
    const paper=dialog.getByRole('img',{name:'PDF page 1 of 2'})
    await paper.waitFor()
    assert.ok(await paper.evaluate(canvas=>{
      const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      return rgba.some((value,i)=>i%4===0 && value<120)
    }))
    await click('Close')
    await click('Preview Signature #1')
    await dialog.locator('img').waitFor()
    await click('Close')
    await page.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
    const issues=await page.evaluate(async()=>{
      const result=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
      return result.violations.map(v=>v.id)
    })
    assert.deepEqual(issues,[])
    for(let i=0;i<3;i++) await review.nth(i).check()
    await page.getByText('3 of 3 files ready').waitFor()
    for(const [i,name] of ['Photo','PDF','Signature #1'].entries()){
      await click('Adjust '+name)
      if(i===0){
        await click('Crop to fit')
        await dialog.getByLabel('Zoom').press('ArrowRight')
        await click('Apply and verify JPEG')
      }else{
        await dialog.getByLabel(i===1?'Maximum size (KB)':'Width (px)').fill(i===1?'400':'320')
        await click('Apply limits')
      }
      await page.getByText('2 of 3 files ready').waitFor()
      assert.ok(await zip.isDisabled())
      const check=page.locator('.cards article').nth(i).locator('.clarity input')
      await check.waitFor()
      assert.ok(!await check.isChecked())
      await check.check()
      await page.getByText('3 of 3 files ready').waitFor()
    }
    async function download(locator){
      const [file]=await Promise.all([page.waitForEvent('download'),locator.click()])
      return [file.suggestedFilename(),await readFile(await file.path())]
    }
    const [,data]=await download(zip)
    const entries=unzipSync(data)
    for(const title of ['Photo','PDF','Signature #1']){
      const [name,bytes]=await download(page.getByRole('link',{name:'Save '+title,exact:true}))
      assert.deepEqual(Buffer.from(entries[name]),bytes)
    }
    const size=await page.evaluate(async bytes=>{
      const image=await createImageBitmap(new Blob([new Uint8Array(bytes)]))
      return [image.width,image.height]
    },Array.from(entries['03-signature.jpg']))
    assert.deepEqual(size,[320,100])
    console.log(width,'dashboard preview, edits, approvals, accessibility and download parity PASS')
    await page.close()
  }
}finally{await browser.close()}
