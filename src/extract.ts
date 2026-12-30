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
