import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {unzipSync} from 'fflate'
const browser=await chromium.launch({channel:'chrome'})
try{
  for(const width of [360,1366]){
    const page=await browser.newPage({viewport:{width,height:900}})
    page.setDefaultTimeout(15000)
    await page.goto(process.env.FORMGUARD_URL || 'http://127.0.0.1:5173/')
    const tap=name=>page.getByRole('button',{name,exact:true}).click()
    await tap('Upload together')
    const drop=page.locator('.batch .drop')
    await page.mouse.move(0,0)
    const before=await drop.boundingBox()
    await drop.hover()
    assert.equal((await drop.boundingBox()).height,before.height)
    const input=page.getByLabel('Application files',{exact:true})
    const sample=async (name,path)=>({name,mimeType:'application/octet-stream',buffer:await readFile('docs/usability/'+path)})
    const photo=await sample('signature.pdf','photo.png')
    const sig=await sample('photo.jpg','signature.png')
    const pdf=await sample('photo.png','sample.pdf')
    await input.setInputFiles([photo,photo])
    await page.getByText(/Use one file per type/).waitFor()
    const prepare=page.getByRole('button',{name:'Prepare matched files'})
    assert.ok(await prepare.isDisabled())
    await page.getByLabel('Role for file 2').selectOption('Signature')
    assert.ok(await prepare.isEnabled())
    await tap('Discard selection')
    await input.setInputFiles([sig,pdf,photo])
    await prepare.waitFor()
    assert.equal(await page.getByLabel('Role for file 1').inputValue(),'Signature')
    assert.equal(await page.getByLabel('Role for file 3').inputValue(),'Photo')
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await prepare.click()
    await page.getByLabel(/I checked the complete/).check()
    await tap('Photo · Review copy')
    await page.getByLabel(/I checked the photo/).check()
    await tap('Package')
    await tap('PDF · Review copy')
    await page.getByLabel(/I reviewed every/).check()
    await tap('Readiness')
    await page.getByText('3 of 3 files ready').waitFor()
    const [saved]=await Promise.all([page.waitForEvent('download'),tap('Download package (.zip)')])
    const files=Object.entries(unzipSync(await readFile(await saved.path())))
    assert.equal(files.length,4)
    assert.deepEqual(Buffer.from(files.find(([name])=>name.endsWith('.pdf'))[1]),pdf.buffer)
    const sizes=[]
    for(const [name,data] of files) if(name.endsWith('.jpg')){
      sizes.push(await page.evaluate(async bytes=>{
        const image=await createImageBitmap(new Blob([new Uint8Array(bytes)]))
        return [image.width,image.height]
      },Array.from(data)))
    }
    assert.deepEqual(sizes,[[300,400],[280,100]])
    console.log(width,'mixed batch ZIP PASS',sizes)
    await page.close()
  }
}finally{await browser.close()}
