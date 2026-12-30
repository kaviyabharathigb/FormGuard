import {test} from 'node:test'
import assert from 'node:assert/strict'
import {photoChecks,pdfChecks,summary,report} from '../src/readiness.ts'

const rules={width:300,height:400,bytes:100}
const photo={width:300,height:400,blob:new File(['x'.repeat(100)],'private.jpg',{type:'image/jpeg'})}
test('Unchecked files stay pending',()=>{
  assert.deepEqual(summary([...photoChecks(undefined,rules,false,false),...pdfChecks({limit:100})]),{passed:0,failed:0,pending:8})
})
test('Exact limit passes, clarity requires confirmation',()=>{
  assert.equal(summary(photoChecks(photo,rules,false,false)).pending,1)
  assert.equal(summary(photoChecks(photo,rules,true,false)).passed,5)
})
test('Wrong dimensions and one byte over produce suggestions',()=>{
  const rows=photoChecks(photo,{...rules,width:301,bytes:99},false,false)
  assert.equal(summary(rows).failed,2)
  assert.match(rows[2].detail,/proportions/)
  assert.match(rows[3].detail,/smaller/)
})
test('Invalid PDF fails preparation without claiming a size pass',()=>{
  assert.deepEqual(summary(pdfChecks({failed:true,limit:100})),{passed:0,failed:1,pending:2})
})
test('PDF review and byte limit are independent',()=>{
  assert.equal(summary(pdfChecks({pages:2,size:100,limit:100})).pending,1)
  assert.equal(summary(pdfChecks({pages:2,size:101,limit:100,reviewed:true})).failed,1)
})
test('Export matches checklist and omits file identifiers',()=>{
  const rows=photoChecks(photo,rules,true,false)
  const text=report([{title:'Photo',source:'Manual rules',rows}],new Date(0))
  assert.match(text,/5 passed · 0 failed · 0 pending/)
  for(const row of rows) assert.ok(text.includes(row.detail))
  assert.doesNotMatch(text,/private.jpg|xxxxx/)
})
