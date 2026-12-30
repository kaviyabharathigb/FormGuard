import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage({viewport:{width:320,height:700}})
  page.setDefaultTimeout(7000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{
    get(){throw new Error('Storage disabled')}
  }))
  await page.goto('http://127.0.0.1:5173/')
  const profiles=page.getByRole('button',{name:'Profiles'})
  await profiles.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('alert').filter({hasText:'Cannot read saved profiles'}).waitFor()
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog').count(),0)
  assert.ok(await profiles.evaluate(el=>el===document.activeElement))
  await page.getByRole('button',{name:'Package',exact:true}).click()
  const add=page.getByRole('button',{name:'+ Add signature'})
  for(let i=0;i<6;i++) await add.click()
  assert.ok(await add.isDisabled())
  await page.getByRole('button',{name:'Remove'}).first().click()
  assert.ok(await add.isEnabled())
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.getByRole('button',{name:'Reset'}).click()
  assert.equal(await page.locator('.extra').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS 320px storage denial, keyboard dialog, six-file cap, removal and reset')
} finally {await browser.close()}
