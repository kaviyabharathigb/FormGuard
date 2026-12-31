import test from 'node:test'
import assert from 'node:assert/strict'
import {suggest,detect} from '../src/detect.ts'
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
  assert.equal((await detect(new File(['%PDF-1.4'],'image.png'),portrait,wide)).role,'PDF')
  await assert.rejects(detect(new File(['fake'],'doc.pdf'),portrait,wide))
  await assert.rejects(detect(new File([],'empty'),portrait,wide))
})
