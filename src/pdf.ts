import { PDFDocument, PDFDict, PDFName, PDFRawStream } from 'pdf-lib'
import { MAX_BYTES } from './rules.ts'

const damaged = 'Could not read this PDF. Export a fresh copy and try again.'
const name = PDFName.of

async function parse(data: Uint8Array) {
  const text = new TextDecoder()
  if (!/^%PDF-\d\.\d/.test(text.decode(data.subarray(0,8)))) throw Error('Choose a real PDF file.')
  if (!/startxref\s+\d+\s+%%EOF\s*$/.test(text.decode(data.slice(-1024)))) throw Error(damaged)
  try {
    const doc = await PDFDocument.load(data,{updateMetadata:false,throwOnInvalidObject:true})
    const pages = doc.getPages()
    if (!pages.length || pages.length !== doc.catalog.Pages().Count().asNumber()) throw Error()
    const layout = pages.map(page=>{
      const {width,height} = page.getSize()
      if (!(width>0 && height>0 && Number.isFinite(width+height))) throw Error()
      return [width,height,page.getRotation().angle]
    })
    return {doc,layout:JSON.stringify(layout),pages:pages.length}
  } catch (error) {
    if (error instanceof Error && /encrypt/i.test(error.message)) throw Error('Encrypted PDFs are unsupported. Choose an unlocked copy.')
    throw Error(damaged)
  }
}

export async function preparePdf(file: Blob, limit: number) {
  if (!Number.isSafeInteger(limit) || limit<1 || limit>MAX_BYTES) throw Error('Check the byte limit.')
  if (!file.size || file.size>MAX_BYTES) throw Error('Choose a non-empty PDF up to 10 MB.')
  const input = await parse(new Uint8Array(await file.arrayBuffer()))
  const {doc,pages} = input
  if (file.size<=limit) return {pages,blob:file.slice(0,file.size,'application/pdf')}
  const objects = doc.context.enumerateIndirectObjects()
  if (doc.catalog.has(name('AcroForm')) || doc.catalog.has(name('Perms')) ||
      objects.some(([,obj])=>obj instanceof PDFDict && obj.has(name('ByteRange')))) {
    throw Error('Keep the original. FormGuard skips compression for forms and signed documents.')
  }
  // Only deflate unencoded streams. Leave existing image codecs and predictors intact.
  for (const [ref,obj] of objects) {
    if (!(obj instanceof PDFRawStream) || obj.getContentsSize()<128 ||
        ['Filter','DecodeParms','F','Length1'].some(key=>obj.dict.has(name(key)))) continue
    const compressed = doc.context.flateStream(obj.getContents())
    if (compressed.getContentsSize()+32 >= obj.getContentsSize()) continue
    for (const [key,value] of obj.dict.entries()) {
      if (key!==name('Length')) compressed.dict.set(key,value)
    }
    doc.context.assign(ref,compressed)
  }
  const bytes = await doc.save({useObjectStreams:true,updateFieldAppearances:false,addDefaultPage:false})
  if (bytes.length>limit) throw Error('Cannot meet this limit without losing quality. Try a smaller source PDF.')
  const output = await parse(bytes)
  if (output.layout!==input.layout) throw Error('Page layout changed. Keep the original.')
  return {pages,blob:new Blob([new Uint8Array(bytes)],{type:'application/pdf'})}
}
