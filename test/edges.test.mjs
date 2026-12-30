import {test} from 'node:test'
import assert from 'node:assert/strict'
import {extract} from '../src/extract.ts'
import {readProfiles} from '../src/profiles.ts'
import {fitSignature,ready} from '../src/bundle.ts'
import {validDimensions} from '../src/rules.ts'

test('OCR never treats a word range as an exact maximum',()=>{
  assert.equal(extract('10 to 50 KB','PDF').limit,'')
})
test('OCR requires manual review of strict upper bounds',()=>{
  assert.equal(extract('File size < 50 KB','PDF').limit,'')
})
test('OCR avoids interpreting physical dimensions as pixels',()=>{
  assert.equal(extract('Photo 35 x 45 mm','Photo').width,'')
})
test('OCR handles an inclusive maximum in decimal MB exactly',()=>{
  assert.equal(extract('Maximum 1.001 MB','PDF').limit,'1001')
})
test('Reject duplicate imported labels before a profile can be selected',()=>{
  const p={name:'Exam',photo:true,pdf:true,width:300,height:400,bytes:80000,pdfKB:500}
  assert.throws(()=>readProfiles(JSON.stringify([p,{...p,name:' exam '}])))
})
test('Check exact pixel ceiling and one row above',()=>{
  assert.ok(validDimensions(4000,3000))
  assert.ok(!validDimensions(4000,3001))
})
test('Portrait signature stays centered in a landscape canvas',()=>{
  assert.deepEqual(fitSignature({width:50,height:100},{width:200,height:100}),{x:75,y:0,width:50,height:100})
})
test('A single pending file blocks an otherwise complete ZIP',()=>{
  const item={blob:new Blob(['test'],{type:'application/pdf'}),rows:[{status:'Pass'}]}
  assert.equal(ready([item,{...item,rows:[{status:'Pending'}]}]),false)
})
