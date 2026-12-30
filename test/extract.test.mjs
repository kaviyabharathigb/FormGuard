import test from 'node:test'
import assert from 'node:assert/strict'
import {extract} from '../src/extract.ts'

test('Photo dimensions and maximum from separate lines',()=>{
  assert.deepEqual(extract('JPEG 300 px × 400 px\nMaximum 80 KB','Photo'),
    {width:'300',height:'400',limit:'80',warnings:[]})
})
test('Convert decimal MB to decimal KB',()=>{
  assert.equal(extract('PDF maximum 1.5 MB','PDF').limit,'1500')
})
test('Reject conflicting rules and minimums',()=>{
  for(const line of ['Minimum 10 KB','80 KB or 90 KB','10-50 KB','10 KB to 50 KB','under 50 KB','0 KB','12 MB','8O KB','50 KiB','']) {
    assert.equal(extract(line,'PDF').limit,'',line)
  }
})
test('Avoid mixing document types',()=>{
  for(const mode of ['Photo','PDF']) assert.equal(extract('Photo 80 KB\nPDF 200 KB',mode).limit,'')
})
test('Conflicting dimensions need review',()=>{
  assert.equal(extract('200x300 or 300x400','Photo').width,'')
})
test('Repeated identical rules are unambiguous',()=>{
  assert.equal(extract('PDF 1 MB\n1000 KB','PDF').limit,'1000')
})
