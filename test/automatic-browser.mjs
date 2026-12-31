import {chromium} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage({viewport:{width:390,height:844}})
  await page.goto(process.env.FORMGUARD_URL || 'http://127.0.0.1:5173/')
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  await click('Edit rules')
  for(const [key,value] of Object.entries({width:'800',height:'1200',limit:'8'}))
    await page.locator('#'+key).fill(value)
  await click('Save rules')
  await click('Confirm 8,000 bytes')
  await page.locator('input[type=file]').setInputFiles('docs/usability/photo.png')
  const preview=page.getByText('Verified copy',{exact:true})
  await preview.waitFor({timeout:60000})
  await page.getByText(/White padding keeps/).waitFor()
  await click('Adjust framing')
  await click('Cancel edit')
  await preview.waitFor({timeout:60000})
  assert.ok(await page.getByText('Download after review').isDisabled())
  await page.getByRole('checkbox').check()
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByText('Download JPEG',{exact:true}).click()])
  const data=await readFile(await download.path())
  assert.equal(data.readUInt16BE(),0xffd8)
  assert.ok(data.length<=8000)
  const dims=await page.evaluate(async bytes=>{
    const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)]))
    return [bitmap.width,bitmap.height]
  },Array.from(data))
  assert.deepEqual(dims,[800,1200])
  console.log('Automatic fit and cancel PASS',data.length,'bytes',dims)
} finally {await browser.close()}
