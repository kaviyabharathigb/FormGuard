import test from 'node:test'
import assert from 'node:assert/strict'
import {saveProfile} from '../src/profiles.ts'
const p={name:'Exam',width:300,height:400,bytes:50000,photo:true,pdf:true,pdfKB:100}
test('Save only application settings even if the draft includes private fields',()=>{
  const [saved]=saveProfile([],{...p,filename:'synthetic.pdf',ocr:'sample',blob:new Blob(['demo'])},-1)
  assert.deepEqual(saved,p)
})
test('Prevent invisible directional overrides in report labels',()=>{
  assert.throws(()=>saveProfile([],{...p,name:'Test\u202eabc'},-1))
})
