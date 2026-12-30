import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
import {createRequire} from 'node:module'
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage({viewport:{width:360,height:800}})
  page.setDefaultTimeout(5000)
  const failures=[]
  const check=(ok,label)=>{if(!ok) failures.push(label)}
  const url='http://127.0.0.1:5173/'
  page.on('request',r=>{
    if(/^https?:/.test(r.url())) check(r.url().startsWith(url)&&r.method()==='GET','Unexpected network request')
  })
  await page.goto(url)
  await page.addScriptTag({path:axe})
  const click=name=>page.getByRole('button',{name,exact:true}).click()
  async function audit(view){
    const issues=await page.evaluate(async()=>{
      const {violations}=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
      return violations.map(v=>v.id+' '+v.nodes.map(n=>n.target.join(' ')).join(','))
    })
    console.log(view,issues.length)
    failures.push(...issues.map(i=>view+' '+i))
  }
  await audit('home')
  await click('Edit rules')
  await audit('rules')
  await click('Reset')
  await click('Scan instructions')
  await audit('scan')
  await click('Cancel scan')
  await click('PDF')
  await audit('pdf')
  await click('Package')
  await click('+ Add signature')
  await click('+ Add pdf')
  await audit('package')
  check(await page.getByRole('heading',{level:1}).count()===1,'Multiple page headings')
  check(await page.getByRole('article',{name:'Signature #1'}).count()===1,'Missing card label')
  await click('Readiness')
  await audit('readiness')
  check(await page.getByRole('button',{name:'PDF',exact:true}).getAttribute('aria-pressed')==='false','Wrong active mode')
  await click('Reset')
  check(await page.evaluate(()=>localStorage.length===0 && sessionStorage.length===0),'Unexpected saved session data')
  await click('Profiles')
  await audit('profiles')
  await page.getByLabel('Application label').fill('Draft')
  await page.evaluate(()=>localStorage.setItem('formguard.profiles.v1',JSON.stringify([{name:'Other tab',photo:true,pdf:true,width:300,height:400,bytes:100000,pdfKB:200}])))
  await click('Save and apply')
  check(await page.evaluate(()=>JSON.parse(localStorage.getItem('formguard.profiles.v1'))[0]?.name==='Other tab'),'Lost concurrent edit')
  assert.deepEqual(failures,[])
}finally{await browser.close()}
