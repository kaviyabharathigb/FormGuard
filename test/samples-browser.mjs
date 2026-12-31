import {chromium} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {unzipSync} from 'fflate'
import {preparePdf} from '../src/pdf.ts'

const dir='docs/usability/'
const files=unzipSync(await readFile(dir+'practice-files.zip'))
for(const name of ['sample.pdf','photo.png','signature.png','rules.png']){
  assert.deepEqual(Buffer.from(files[name]),await readFile(dir+name))
}
const pdf=await preparePdf(new Blob([files['sample.pdf']]),500000)
assert.equal(pdf.pages,2)
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
  await page.goto('http://127.0.0.1:5173/')
  const tap=name=>page.getByRole('button',{name,exact:true}).tap()
  await tap('Scan instructions')
  await page.getByLabel('Instruction screenshot').setInputFiles(dir+'rules.png')
  assert.equal(await page.getByLabel('Maximum (KB)').inputValue(),'80')
  await tap('Cancel scan')
  await tap('Confirm 80,000 bytes')
  await page.locator('input[type=file]').setInputFiles(dir+'rules.png')
  const recover=page.getByRole('button',{name:'Scan this image for rules'})
  await recover.waitFor({timeout:8000})
  assert.equal(await page.getByRole('button',{name:'Prepare a copy'}).count(),0)
  await recover.tap()
  await tap('Cancel scan')
  await recover.tap()
  await page.getByText('Recognized text',{exact:true}).waitFor()
  assert.ok(await page.getByRole('button',{name:'Apply reviewed rules'}).isDisabled())
  assert.equal(await page.getByLabel('Maximum (KB)').inputValue(),'80')
  await page.getByRole('checkbox').check()
  await tap('Apply reviewed rules')
  await tap('Confirm 80,000 bytes')
  await page.locator('input[type=file]').setInputFiles(dir+'photo.png')
  await page.getByText('Verified copy',{exact:true}).waitFor()
  await page.getByRole('checkbox').check()
  await tap('Package')
  await page.getByLabel('Include main PDF').uncheck()
  await tap('+ Add signature')
  await page.getByLabel('Choose image').setInputFiles(dir+'signature.png')
  await tap('Prepare signature')
  await page.getByLabel(/I checked the complete/).check()
  await tap('Review package')
  await page.getByText('7 passed',{exact:true}).waitFor()
  console.log('Practice files PASS')
}finally{await browser.close()}
