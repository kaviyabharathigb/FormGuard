import {chromium} from '@playwright/test'
import {PDFDocument} from 'pdf-lib'
import {zipSync} from 'fflate'
import {mkdir,writeFile} from 'node:fs/promises'
const folder='docs/usability/'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
const files={}
try{
  const page=await browser.newPage()
  for(const [name,w,h,text] of [['photo',600,800,'SAMPLE'],['signature',500,120,'Sample'],['rules',1100,160,'Photo 300 x 400 px maximum 80 KB']]){
    const data=await page.evaluate(({w,h,text,name})=>{
      const c=document.createElement('canvas')
      c.width=w;c.height=h
      const ctx=c.getContext('2d')
      ctx.fillStyle=name==='photo'?'#d3f4ec':'white'
      ctx.fillRect(0,0,w,h)
      if(name==='photo'){
        ctx.fillStyle='#378979'
        ctx.beginPath();ctx.arc(300,260,115,0,Math.PI*2);ctx.fill()
        ctx.beginPath();ctx.roundRect(92,403,416,290,110);ctx.fill()
      }
      ctx.fillStyle='#102442'
      ctx.font=name==='signature'?'italic 72px Georgia':'bold 46px Arial'
      ctx.textAlign='center'
      ctx.fillText(text,w/2,name==='photo'?755:h/2+18)
      return c.toDataURL().split(',')[1]
    },{name,w,h,text})
    files[name+'.png']=Buffer.from(data,'base64')
  }
}finally{await browser.close()}
const doc=await PDFDocument.create()
for(const n of [1,2]) doc.addPage().drawText('FormGuard sample document - page '+n+' of 2',{x:60,y:700,size:20})
files['sample.pdf']=await doc.save()
for(const [name,data] of Object.entries(files)) await writeFile(folder+name,data)
await writeFile(folder+'practice-files.zip',zipSync(files))
