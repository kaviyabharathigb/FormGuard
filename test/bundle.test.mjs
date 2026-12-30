import test from 'node:test'
import assert from 'node:assert/strict'
import {bundle,fitSignature,ready,progress} from '../src/bundle.ts'
import {unzipSync,strFromU8} from 'fflate'

const group={title:'Signature #1',source:'Sample',blob:new Blob(['sample'],{type:'image/jpeg'}),
  rows:[{label:'Review',status:'Pass',detail:'Checked'}]}

test('Center a wide signature without stretching or cropping',()=>{
  assert.deepEqual(fitSignature({width:400,height:100},{width:280,height:100}),{width:280,height:70,x:0,y:15})
})
test('Center narrow images and reject invalid dimensions',()=>{
  assert.deepEqual(fitSignature({width:100,height:100},{width:280,height:100}),{width:100,height:100,x:90,y:0})
  assert.throws(()=>fitSignature({width:0,height:10},{width:100,height:50}))
})
test('No empty packages, missing files or unreviewed results',async()=>{
  assert.equal(ready([]),false)
  for(const patch of [{blob:undefined},{blob:new Blob([])},{rows:[]},{rows:[{status:'Fail'}]},{rows:[{status:'Pending'}]}])
    await assert.rejects(bundle([group,{...group,...patch}]))
})
test('Use unique generated paths even for identical input names',async()=>{
  const zip=await bundle([group,group],'Exam')
  const entries=unzipSync(new Uint8Array(await zip.arrayBuffer()))
  assert.deepEqual(Object.keys(entries).sort(),['01-signature.jpg','02-signature.jpg','readiness.txt'])
  assert.match(strFromU8(entries['readiness.txt']),/Exam/)
})
test('Count ready documents once and prioritize failed files over pending ones',()=>{
  const pending={...group,title:'PDF',blob:undefined}
  const failed={...group,title:'Photo',rows:[{...group.rows[0],status:'Fail'}]}
  assert.deepEqual(progress([pending,group,failed]),{count:1,next:failed})
  assert.deepEqual(progress([pending,group]),{count:1,next:pending})
  assert.deepEqual(progress([group]),{count:1,next:undefined})
  assert.deepEqual(progress([]),{count:0,next:undefined})
})
