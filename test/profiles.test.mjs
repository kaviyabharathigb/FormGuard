import test from 'node:test'
import assert from 'node:assert/strict'
import {validProfile,saveProfile,readProfiles} from '../src/profiles.ts'
import {report,pdfChecks} from '../src/readiness.ts'

const p={name:'Exam',photo:true,pdf:true,width:300,height:400,bytes:50000,pdfKB:200}
test('Require a valid single-line label and at least one document',()=>{
  for(const change of [{name:' '},{name:'x\ny'},{photo:false,pdf:false},{photo:'yes'}])
    assert.equal(validProfile({...p,...change}),false)
})
test('Apply photo and PDF limits including exact maxima',()=>{
  assert.ok(validProfile({...p,bytes:10000000,pdfKB:10000}))
  for(const change of [{width:0},{height:8193},{bytes:10000001},{pdfKB:10001},{pdfKB:1.5}])
    assert.equal(validProfile({...p,...change}),false)
})
test('Create and rename without duplicates',()=>{
  const list=saveProfile([],p,-1)
  assert.throws(()=>saveProfile(list,{...p,name:' exam '},-1))
  assert.equal(saveProfile(list,{...p,name:'Job'},0)[0].name,'Job')
  assert.equal(list[0].name,'Exam')
})
test('Reject corrupt storage and discard unrelated properties',()=>{
  for(const raw of ['{','null','[{}]']) assert.throws(()=>readProfiles(raw))
  assert.deepEqual(readProfiles(JSON.stringify([{...p,ocr:'test',filename:'private'}])),[p])
})
test('Application export only counts supplied groups',()=>{
  const text=report([{title:'PDF',source:'Saved profile',rows:pdfChecks({limit:200000})}],new Date(0),p.name)
  assert.match(text,/Exam/)
  assert.match(text,/3 pending/)
  assert.doesNotMatch(text,/Photo/)
})
