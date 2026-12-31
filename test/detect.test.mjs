import test from 'node:test'
import assert from 'node:assert/strict'
import {suggest,detect,classify,assign} from '../src/detect.ts'
const portrait={width:300,height:400},wide={width:280,height:100}
test('Image roles follow required proportions',()=>{
  assert.equal(suggest(600,800,portrait,wide),'Photo')
  assert.equal(suggest(560,200,portrait,wide),'Signature')
  assert.equal(suggest(560,200,wide,portrait),'Photo')
})
test('Ambiguous shapes need a decision',()=>{
  assert.equal(suggest(500,500,portrait,wide),'')
  assert.equal(suggest(300,400,portrait,portrait),'')
})
test('Header detection ignores filename and rejects unsupported data',async()=>{
  assert.equal((await detect(new File(['%PDF-1.4\nstartxref\n9\n%%EOF'],'image.png'),portrait,wide)).role,'PDF')
  await assert.rejects(detect(new File(['fake'],'doc.pdf'),portrait,wide))
  await assert.rejects(detect(new File([],'empty'),portrait,wide))
})


test('Incomplete PDFs are rejected',async()=>{
  await assert.rejects(detect(new File(['%PDF-1.7'],'fake.pdf'),portrait,wide),/Incomplete/)
})
test('Repeated roles use each matching slot once',()=>{
  const slots=[{id:0,kind:'Photo'},{id:2,kind:'Signature'},{id:3,kind:'Photo'}]
  assert.deepEqual(assign(['Photo','Signature','Photo','Photo','PDF','Signature'],slots).map(s=>s.id),[0,2,3,-4,-5,-6])
})
test('Ink, colour and ambiguous previews',()=>{
  const pixels=new Uint8ClampedArray(400).fill(255)
  assert.equal(classify('Photo',pixels).role,'')
  pixels.fill(0,0,20)
  assert.equal(classify('',pixels).role,'Signature')
  assert.equal(classify('Photo',pixels).role,'')
  for(let i=0;i<400;i+=4) pixels[i]=0
  assert.equal(classify('',pixels).role,'Photo')
  assert.equal(classify('Signature',pixels).role,'')
})
