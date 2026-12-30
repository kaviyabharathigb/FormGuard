export type Mode = 'Photo' | 'PDF'
export type Draft = { width:string, height:string, limit:string }
export const empty = {width:'',height:'',limit:''}

export function extract(text:string, mode:Mode) {
  const lines = text.toLowerCase().split(/\r?\n/).filter(line=>line.trim())
  const other = mode==='PDF' ? /\b(photo(graph)?|jpe?g|png|signature)\b/ : /\b(pdf|signature)\b/
  const warnings:string[] = []
  if (lines.some(line=>other.test(line))) {
    return {...empty,warnings:['Another document or format appears here. Crop to a single requirement or enter the values manually.']}
  }
  const sizes = new Set<number>()
  const dims = new Set<string>()
  for (const line of lines) {
    if (!/\d\s*(?:mm|cm|inches|inch|in)\b/.test(line)) for (const m of line.matchAll(/\b(\d{1,5})\s*(?:px|pixels?)?\s*[x×]\s*(\d{1,5})\s*(?:px|pixels?)?\b/g))
      dims.add(m[1]+'x'+m[2])
    for (const m of line.matchAll(/(?<![\d.,-])\b(\d+(?:\.\d+)?)\s*(kb|mb)\b/g)) {
      const [whole,fraction='']=m[1].split('.')
      const digits=fraction.replace(/0+$/,'')
      const kb=m[2]==='mb'
        ? digits.length<=3 ? Number(whole+digits.padEnd(3,'0')) : NaN
        : Number(m[1])
      if (/<(?![=])|>|≥|\b(min(imum)?|at least|between|less than|under)\b|\d\s*(kb|mb)?\s*(?:[-–—]|to)\s*\d/.test(line)) sizes.add(NaN)
      sizes.add(kb)
    }
  }
  const [width,height] = dims.size===1 ? [...dims][0].split('x') : ['','']
  const [kb] = sizes
  const limit = sizes.size===1 && Number.isInteger(kb) && kb>0 && kb<=10000 ? String(kb) : ''
  if (!limit) warnings.push('No single clear KB or MB maximum. Enter the portal maximum manually.')
  if (mode==='Photo' && !width) warnings.push('Check the width and height in pixels.')
  return {width,height,limit,warnings}
}

export type Kind = Mode | 'Signature'
export type Requirement = Draft & {kind:Kind,warnings:string[]}

// Group explicit headings before looking for numbers. Never share a mixed row.
export function extractDocuments(text:string, fallback:Mode):Requirement[] {
  const blocks=new Map<Kind,string[]>()
  let current:Kind|undefined
  let ambiguous=false
  for(const raw of text.split(/[\r\n;]+|\|(?=\s*(?:photo|signature|pdf))/i)){
    const line=raw.trim()
    if(!line) continue
    const labels:Kind[]=[]
    if(/\bphoto(?:graph)?\b/i.test(line)) labels.push('Photo')
    if(/\bsignature\b/i.test(line)) labels.push('Signature')
    if(/\bpdf\b/i.test(line)) labels.push('PDF')
    if(labels.length>1){
      current=undefined
      ambiguous=true
      continue
    }
    if(labels.length) current=labels[0]
    else if(!/^(?:max(?:imum)?|min(?:imum)?|size|dimensions?|pixels?|width|height|format|file size|jpe?g|png|under|less than|between|at least)\b/i.test(line)
      && !/^[\d<>≤≥]/.test(line)) current=undefined
    if(!current && /^jpe?g\b/i.test(line) && fallback==='Photo') current='Photo'
    if(!current) continue
    if(!blocks.has(current)) blocks.set(current,[])
    blocks.get(current)!.push(line)
  }
  if(!blocks.size) blocks.set(fallback,[ambiguous?'':text])
  return Array.from(blocks,([kind,lines])=>{
    const source=lines.join('\n').replace(/\bsignature\b/gi,'')
    const result=extract(source,kind==='PDF'?'PDF':'Photo')
    if(ambiguous) result.warnings.push('A row naming several documents was skipped. Verify each rule separately.')
    return {kind,...result}
  })
}
