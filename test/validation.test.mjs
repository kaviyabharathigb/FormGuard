import test from 'node:test'
import assert from 'node:assert/strict'
import { inspect, prepare } from '../src/image.ts'
import { matches, sameShape } from '../src/rules.ts'

const rules = { width: 300, height: 400, bytes: 80000 }
const jpeg = new Blob(['image'], { type: 'image/jpeg' })
const photo = { width: 300, height: 400, blob: jpeg }

test('An empty JPEG cannot pass even if dimensions match', () => {
  assert.equal(matches({ ...photo, blob: jpeg.slice(0, 0, jpeg.type) }, rules), false)
})

test('Invalid limits and dimensions cannot yield a pass', () => {
  for (const bytes of [Infinity, 80.5, 10000001]) {
    assert.equal(matches(photo, { ...rules, bytes }), false)
  }
  for (const width of [0, -1, 1.5, 50000]) {
    assert.equal(matches({ ...photo, width }, { ...rules, width }), false)
    assert.equal(sameShape({ ...photo, width }, { ...rules, width }), false)
  }
})

test('An aborted task cannot return an unchanged JPEG', async () => {
  await assert.rejects(prepare(photo, rules, AbortSignal.abort()), { name: 'AbortError' })
})

test('The original compliant photo is reused byte for byte', async () => {
  assert.equal(await prepare(photo, rules, new AbortController().signal), photo)
})

test('Reject empty and oversized input before reading an image', async () => {
  await assert.rejects(inspect(new Blob()), /empty/i)
  await assert.rejects(inspect(new Blob([new Uint8Array(10000001)])), /10 MB/)
})

test('Explain unsupported PDFs even under a JPEG filename', async () => {
  await assert.rejects(inspect(new File(['%PDF-1.7'], 'photo.jpg', {type:'image/jpeg'})), /PDF/)
})

test('Reject text with a misleading image MIME type', async () => {
  await assert.rejects(inspect(new Blob(['hello'], {type:'image/png'})), /JPEG or PNG/)
})

// Header-only samples. None should reach a browser bitmap allocation.
const png = [137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]
const blob = bytes => new Blob([Uint8Array.from(bytes)])
test('Reject a truncated image with a valid signature', async () => {
  await assert.rejects(inspect(blob(png)), /incomplete/i)
  await assert.rejects(inspect(blob([255,216,255,224,0,19])), /incomplete/i)
})
test('Reject a 4001 by 3000 PNG before decoding', async () => {
  await assert.rejects(inspect(blob([...png,0,0,15,161,0,0,11,184])), /12 megapixels/)
})
test('Reject excessive dimensions after JPEG metadata before decoding', async () => {
  const header = [255,216,255,224,0,4,1,2,255,194,0,11,8,11,184,15,161,1,1,17,0,255,217]
  await assert.rejects(inspect(blob(header)), /12 megapixels/)
})
