import test from 'node:test'
import assert from 'node:assert/strict'
import {extract,extractDocuments} from '../src/extract.ts'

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

test('Separate three labelled rules and convert MB only for the PDF',()=>{
  const rows=extractDocuments('Photo JPEG 300 × 400 px 80 KB\nSignature JPG 240 x 90 px 40 KB\nCertificate PDF 1.5 MB','PDF')
  assert.deepEqual(rows.map(r=>[r.kind,r.width,r.height,r.limit]),[
    ['Photo','300','400','80'],['Signature','240','90','40'],['PDF','','','1500']])
})
test('Keep wrapped limits with their headings and accept inline separators',()=>{
  const rows=extractDocuments('Photograph:\n300x400 px\nMaximum 80 KB; Signature: 200x80 30 KB | PDF: 250 KB','Photo')
  assert.deepEqual(rows.map(r=>r.limit),['80','30','250'])
})
test('Ambiguous or conflicting rules cannot supply a maximum to a neighbour',()=>{
  const rows=extractDocuments('Photo 300x400 10-50 KB\nSignature 200x80\nPDF 1 MB\nPDF 2 MB','Photo')
  assert.deepEqual(rows.map(r=>r.limit),['','',''])
  assert.ok(rows.every(r=>r.warnings.length))
  assert.ok(extractDocuments('Photo and signature 50 KB','Photo').every(r=>!r.limit))
})
test('Unknown headings and missing labels do not leak values',()=>{
  const rows=extractDocuments('Photo 300x400\nResume: 200 KB\nPDF 500 KB','Photo')
  assert.deepEqual(rows.map(r=>r.limit),['','500'])
  assert.equal(extractDocuments('Maximum 20 KB','PDF')[0].kind,'PDF')
})
test('Single JPEG and invalid OCR remain editable',()=>{
  assert.equal(extractDocuments('JPEG 300x400 80 KB','Photo')[0].limit,'80')
  assert.equal(extractDocuments('','Photo')[0].warnings.length,2)
})

test('A JPEG row before a PDF keeps independent limits',()=>{
  const rows=extractDocuments('JPEG 300x400 80 KB\nPDF 500 KB','Photo')
  assert.deepEqual(rows.map(r=>r.limit),['80','500'])
})
