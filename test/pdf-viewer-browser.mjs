import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {PDFDocument,rgb} from 'pdf-lib'
import {readFile} from 'node:fs/promises'

const fixture=await PDFDocument.create()
for(const [index,color] of [rgb(.85,.18,.13),rgb(.02,.55,.48)].entries()){
  const sheet=fixture.addPage([400,500])
  const navy=rgb(.07,.15,.28)
  sheet.drawText('FORMGUARD   /   SAMPLE '+(index+1),{x:30,y:450,size:14,color:navy})
  sheet.drawRectangle({x:30,y:250,width:340,height:160,color})
  sheet.drawText(index?'Page two':'Page one',{x:53,y:290,size:32,color:rgb(1,1,1)})
  sheet.drawText('Synthetic document for preview checks',{x:30,y:210,size:14,color:navy})
}
const buffer=Buffer.from(await fixture.save())
const browser=await chromium.launch({channel:'chrome'})
try{
  for(const width of [360,1366]){
    const mobile=width===360
    const page=await browser.newPage({viewport:{width,height:mobile?800:900},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1})
    page.setDefaultTimeout(25000)
    const url=process.env.FORMGUARD_URL||'http://127.0.0.1:5173/'
    const external=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()) && (!r.url().startsWith(url)||r.method()!=='GET')) external.push(r.url())})
    const click=name=>{
      const b=page.getByRole('button',{name,exact:true})
      return mobile?b.tap():b.click()
    }
    await page.goto(url)
    await click('PDF')
    await page.getByLabel(/Choose PDF/).setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer})
    await click('Preview pages')
    const dialog=page.getByRole('dialog')
    const check=async (n,zoom)=>{
      await page.waitForFunction(({n,zoom})=>{
        const c=document.querySelector('dialog[open] canvas')
        return c?.getAttribute('aria-label')==='PDF page '+n+' of 2' &&
          Math.abs(c.getBoundingClientRect().width-(c.parentElement.clientWidth-16)*zoom/100)<1
      },{n,zoom})
      const metrics=await dialog.locator('canvas').evaluate(c=>{
        const ctx=c.getContext('2d')
        const pixel=(x,y)=>Array.from(ctx.getImageData(c.width*x,c.height*y,1,1).data)
        const title=ctx.getImageData(0,0,c.width,Math.floor(c.height*.15)).data
        return {colour:pixel(.5,.25),paper:pixel(.5,.8),ink:title.filter((b,i)=>i%4===0&&b<120).length,
          width:c.width,fit:c.closest('dialog').scrollWidth<=c.closest('dialog').clientWidth}
      })
      const [r,g,b]=metrics.colour
      assert.ok(n===1?r>190&&g<80&&b<70:r<40&&g>110&&b>90)
      assert.ok(metrics.paper.slice(0,3).every(v=>v>245))
      assert.ok(metrics.ink>30 && metrics.fit)
      return metrics.width
    }
    const base=await check(1,100)
    const textLayer=dialog.locator('.pdfTextLayer')
    await textLayer.getByText('Page one',{exact:true}).waitFor()
    const selection=await textLayer.evaluate(async layer=>{
      const range=document.createRange();range.selectNodeContents(layer.querySelector('span'))
      const selected=window.getSelection();selected?.removeAllRanges();selected?.addRange(range)
      return selected?.toString()
    })
    assert.ok(selection)
    await page.getByRole('searchbox',{name:'Search PDF text'}).fill('Page two')
    await page.getByText('1 matching page(s)').waitFor()
    await page.waitForFunction(()=>document.querySelector('canvas')?.getAttribute('aria-label')==='PDF page 2 of 2')
    await textLayer.getByText('Page two',{exact:true}).waitFor()
    assert.ok(await textLayer.locator('.pdfSearchMatch').count())
    await page.getByRole('button',{name:'Next search result'}).click()
    await page.getByRole('button',{name:'Previous search result'}).click()
    await page.getByRole('searchbox',{name:'Search PDF text'}).fill('no such phrase')
    await page.getByText('No matches').waitFor()
    await page.getByRole('searchbox',{name:'Search PDF text'}).fill('')
    await click('Previous page')
    await check(1,100)
    assert.ok(await dialog.getByRole('button',{name:'Previous page'}).isDisabled())
    if(process.env.CAPTURE27) await dialog.screenshot({path:'private/video/page27-'+width+'.png'})
    await click('Next page')
    await check(2,100)
    assert.ok(await dialog.getByRole('button',{name:'Next page'}).isDisabled())
    await click('Zoom in')
    assert.ok(await check(2,125)>base)
    await click('Zoom out')
    await check(2,100)
    await click('Zoom out')
    assert.ok(await check(2,75)<base)
    await click('Fit width')
    await check(2,100)
    await click('Previous page')
    await check(1,100)
    await click('Close')
    await click('Readiness')
    await click('Preview PDF')
    await check(1,100)
    await click('Next page')
    await check(2,100)
    if(process.env.CAPTURE27) await dialog.screenshot({path:'private/video/second27-'+width+'.png'})
    await click('Close')
    const [saved]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'Save PDF',exact:true}).click()])
    assert.deepEqual(await readFile(await saved.path()),buffer)
    assert.deepEqual(external,[])
    console.log(width,'PASS red and teal page pixels, header ink, zoom, fit, navigation, local download')
    await page.close()
  }
}finally{await browser.close()}
