import test from 'node:test'
import assert from 'node:assert/strict'
import { PDFDocument, PDFName } from 'pdf-lib'
import { preparePdf } from '../src/pdf.ts'
import { inflateSync } from 'node:zlib'

const doc=await PDFDocument.create()
const page=doc.addPage([400,600])
const raw='0 0 10 10 re S\n'.repeat(500)
page.node.set(PDFName.of('Contents'),doc.context.register(doc.context.stream(raw)))
doc.addPage([600,400])
const bytes=await doc.save({useObjectStreams:false})
const file=new File([bytes],'wrong.jpg',{type:'image/jpeg'})

test('Exact limit keeps bytes despite misleading name',async()=>{
  const {blob}=await preparePdf(file,file.size)
  assert.equal(blob.type,'application/pdf')
  assert.deepEqual(new Uint8Array(await blob.arrayBuffer()),bytes)
})
test('One byte over triggers lossless compression and preserves both pages',async()=>{
  const {blob}=await preparePdf(file,file.size-1)
  assert.ok(blob.size<file.size)
  const copy=await PDFDocument.load(await blob.arrayBuffer())
  assert.deepEqual(copy.getPages().map(p=>p.getSize()),doc.getPages().map(p=>p.getSize()))
  assert.equal(inflateSync(copy.getPage(0).node.Contents().getContents()).toString(),raw)
  console.log('PDF bytes',file.size,blob.size)
})
test('Reject empty, oversized, disguised and damaged files',async()=>{
  for(const data of ['',new Uint8Array(10000001),'text',bytes.slice(0,-10),'%PDF-1.7\nstartxref\n12\n%%EOF'])
    await assert.rejects(preparePdf(new Blob([data],{type:'application/pdf'}),500000))
})
test('Reject invalid and impossible limits',async()=>{
  for(const limit of [0,-1,0.5,NaN,Infinity,10000001]) await assert.rejects(preparePdf(file,limit),/limit/)
  await assert.rejects(preparePdf(file,1),/Cannot meet/)
})
test('Skip rewrites for interactive PDFs',async()=>{
  const form=await PDFDocument.load(bytes)
  form.getForm().createTextField('example')
  await assert.rejects(preparePdf(new Blob([await form.save()]),1),/forms/)
})
