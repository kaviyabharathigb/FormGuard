import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'

const server=process.env.PREVIEW ? await (await import('vite')).preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}}) : null
const base=server?'http://127.0.0.1:4173/':'http://127.0.0.1:5173/'
const browser=await chromium.launch({channel:'chrome'})
try {
  for(const width of [1366,360]){
    const pdf=width===360
    const page=await browser.newPage({viewport:{width,height:900}})
    const external=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()) && !r.url().startsWith(base)) external.push(r.url())})
    page.on('pageerror',e=>console.log(e.message))
    page.on('response',r=>{if(r.status()>=400) console.log(r.status(),r.url())})
    await page.goto(base)
    const btn=name=>page.getByRole('button',{name,exact:true})
    if(pdf) await btn('PDF').click()
    await btn('Scan instructions').click()
    const src=await page.evaluate(pdf=>{
      const c=document.createElement('canvas')
      c.width=1000;c.height=180
      const ctx=c.getContext('2d')
      ctx.fillStyle='white';ctx.fillRect(0,0,1000,180)
      ctx.fillStyle='black';ctx.font='44px Arial'
      ctx.fillText(pdf?'PDF maximum 250 KB':'Photo 300 x 400 px maximum 120 KB',40,100)
      return c.toDataURL()
    },pdf)
    await page.getByLabel('Instruction screenshot').setInputFiles({name:'rules.png',mimeType:'image/png',buffer:Buffer.from(src.split(',')[1],'base64')})
    const limit=page.getByLabel('Maximum (KB)')
    await limit.waitFor({timeout:30000}).catch(async e=>{console.log(await page.locator('body').innerText());throw e})
    console.log(width,await page.locator('aside:visible').innerText())
    assert.equal(await limit.inputValue(),pdf?'250':'120')
    if(!pdf) assert.equal(await page.getByLabel('Width (px)').inputValue(),'300')
    const apply=btn('Apply reviewed rules')
    assert.ok(await apply.isDisabled())
    const check=page.getByRole('checkbox')
    await check.check()
    await limit.fill('125')
    assert.ok(await apply.isDisabled())
    await check.check()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(process.env.CAPTURE) await page.screenshot({path:'docs/evidence-pack/ocr-'+width+'.png',fullPage:true})
    await apply.click()
    if(pdf) assert.equal(await page.getByLabel('Maximum size').inputValue(),'125')
    else await page.getByText('125,000 bytes',{exact:true}).waitFor()
    await btn('Scan instructions').click()
    await btn('Cancel scan').click()
    await page.getByText('Screenshot reviewed',{exact:false}).waitFor()
    assert.deepEqual(external,[])
    await page.close()
  }
  const page=await browser.newPage({viewport:{width:360,height:900}})
  await page.goto(base)
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await click('Scan instructions')
  const src=await page.evaluate(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=1100
    canvas.height=320
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,1100,320)
    ctx.fillStyle='black'
    ctx.font='44px Arial'
    ctx.fillText('Photo 300 x 400 px maximum 80 KB',40,80)
    ctx.fillText('Signature 240 x 90 px maximum 40 KB',40,165)
    ctx.fillText('PDF maximum 250 KB',40,250)
    return canvas.toDataURL()
  })
  const buffer=Buffer.from(src.split(',')[1],'base64')
  if(process.env.SAMPLE17) await (await import('node:fs/promises')).writeFile('docs/usability/multi-rules.png',buffer)
  await page.getByLabel('Instruction screenshot').setInputFiles({name:'multiple.png',mimeType:'image/png',buffer})
  await page.getByText('Recognized text',{exact:true}).waitFor()
  console.log(await page.locator('aside:visible').innerText())
  const group=name=>page.getByRole('group',{name,exact:true})
  const check=name=>group(name).getByRole('checkbox')
  const limit=name=>group(name).getByLabel('Maximum (KB)')
  for(const [kind,value] of [['Photo','80'],['Signature','40'],['PDF','250']]){
    assert.equal(await limit(kind).inputValue(),value)
    await check(kind).check()
  }
  await limit('Signature').fill('42')
  assert.ok(!await check('Signature').isChecked())
  assert.ok(await check('PDF').isChecked())
  await check('Signature').check()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click('Apply reviewed rules')
  await page.getByText('80,000 bytes',{exact:true}).waitFor()
  await click('PDF')
  assert.equal(await page.getByLabel('Maximum size').inputValue(),'250')
  await click('Package')
  const card=page.getByRole('article')
  assert.equal(await card.getByLabel('Width (px)').inputValue(),'240')
  assert.equal(await card.getByLabel('Height (px)').inputValue(),'90')
  assert.equal(await card.getByLabel('Maximum bytes').inputValue(),'42000')
  await click('PDF')
  await click('Scan instructions')
  await page.getByLabel('Instruction screenshot').setInputFiles({name:'again.png',mimeType:'image/png',buffer})
  await limit('PDF').fill('300')
  await check('PDF').check()
  await click('Apply reviewed rules')
  assert.equal(await page.getByLabel('Maximum size').inputValue(),'300')
  await click('Package')
  assert.equal(await card.count(),1)
  assert.equal(await card.getByLabel('Maximum bytes').inputValue(),'42000')
  console.log('Multi-document OCR and selective approval PASS')
} finally {await browser.close();await server?.close()}
