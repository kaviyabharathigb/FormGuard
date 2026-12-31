import {center,placement,type Frame} from './framing.ts'
import { fitSignature } from './bundle.ts'
import { matches, sameShape, validRules, validDimensions, MAX_BYTES, type Photo, type Rules } from './rules.ts'

const incomplete = 'This photo appears incomplete or damaged. Choose another copy.'
function checkDimensions(width: number, height: number) {
  if (!validDimensions(width, height)) {
    throw Error('Use a photo up to 12 megapixels with each side between 1 and 8,192 pixels.')
  }
}

// Inspect declared dimensions before asking the browser to allocate a bitmap.
// The browser still has to decode the actual pixels successfully.
function imageType(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length)
  const starts = (...prefix: number[]) => prefix.every((n,i) => bytes[i] === n)
  if (starts(37,80,68,70,45)) throw Error('PDF files are not supported here. Choose a JPEG or PNG photo.')
  if (starts(137,80,78,71,13,10,26,10)) {
    if (bytes.length < 24 || view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) {
      throw Error(incomplete)
    }
    checkDimensions(view.getUint32(16), view.getUint32(20))
    for (let pos = 8; pos + 12 <= bytes.length;) {
      const length = view.getUint32(pos)
      const type = view.getUint32(pos + 4)
      if (type === 0x49454e44 && length === 0) return 'image/png'
      pos += length + 12
    }
    throw Error(incomplete)
  }
  if (!starts(255,216,255)) throw Error('Choose a JPEG or PNG photo. Renaming a file does not convert it.')

  // JPEG segments include their two length bytes but exclude the marker.
  let frame = false
  let pos = 2
  while (pos < bytes.length && bytes[pos] === 0xff) {
    while (bytes[pos] === 0xff) pos++
    const marker = bytes[pos++]
    if (marker === 0xd9 || pos + 2 > bytes.length) break
    const length = view.getUint16(pos)
    if (length < 2 || pos + length > bytes.length) break
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4,0xc8,0xcc].includes(marker)) {
      if (length < 8) break
      checkDimensions(view.getUint16(pos + 5), view.getUint16(pos + 3))
      frame = true
    }
    if (marker === 0xda) {
      if (frame && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9) return 'image/jpeg'
      break
    }
    pos += length
  }
  throw Error(incomplete)
}

export async function inspect(file: Blob): Promise<Photo> {
  if (!file.size) throw Error('This file is empty. Choose another photo.')
  if (file.size > MAX_BYTES) throw Error('This file exceeds 10 MB. Choose a smaller photo.')
  const type = imageType(new Uint8Array(await file.arrayBuffer()))
  const blob = file.slice(0, file.size, type)
  const bitmap = await createImageBitmap(blob).catch(() => { throw Error(incomplete) })
  const { width, height } = bitmap
  bitmap.close()
  checkDimensions(width, height)
  return { blob, width, height }
}

export function autoPrepare(photo:Photo,rules:Rules,signal:AbortSignal) {
  if(matches(photo,rules)) return Promise.resolve(photo)
  // Preserve all source pixels in the frame. Only a manual edit can crop.
  return prepare(photo,rules,signal,false,{...center,mode:'pad',compact:true})
}

export async function prepare(photo: Photo, rules: Rules, signal: AbortSignal, signature=false, frame?:Frame) {
  signal.throwIfAborted()
  if (!validRules(rules)) throw Error('Check the output dimensions and file size limit.')
  if (!frame && matches(photo, rules)) return photo
  if (!signature && !frame && !sameShape(photo, rules)) throw Error('Choose a photo with the required proportions to avoid stretching.')
  const canvas = document.createElement('canvas')
  canvas.width = rules.width
  canvas.height = rules.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Image editing is unavailable in this browser.')
  const image = await createImageBitmap(photo.blob)
  if (signal.aborted) {
    image.close()
    signal.throwIfAborted()
  }
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const box = signature ? fitSignature(photo,rules) : frame ? placement(photo,rules,frame) : {x:0,y:0,width:rules.width,height:rules.height}
  try { ctx.drawImage(image,box.x,box.y,box.width,box.height) }
  finally { image.close() }
  const qualities=[0.95, 0.9, 0.84, 0.75, 0.65, 0.55, 0.45, 0.35]
  if (frame?.compact) qualities.push(0.3,0.25,0.2,0.15,0.1,0.08,0.06,0.05,0.04,0.03,0.02,0.01)
  for (const quality of qualities) {
    signal.throwIfAborted()
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob || blob.size > rules.bytes || blob.size > MAX_BYTES) continue
    const result = await inspect(blob)
    signal.throwIfAborted()
    if (matches(result, rules)) return result
  }
  if(frame && !frame.compact) throw Error('We couldn’t meet this limit. Try stronger compression and review clarity closely.')
  throw Error('We couldn’t meet this limit. Try a simpler photo or check the portal’s size limit. Your original is unchanged.')
}
