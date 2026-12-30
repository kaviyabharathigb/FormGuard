import { useEffect, useState } from 'react'
import { inspect } from './image'
import { extractDocuments, type Requirement, type Draft, type Mode } from './extract'
import { positive, validDimensions } from './rules'

export function Scan({mode,cancel,apply,canAdd,initialImage}:{initialImage?:Blob,canAdd:boolean,mode:Mode,cancel:()=>void,apply:(drafts:Requirement[])=>void}) {
  const [file,setFile] = useState<Blob | undefined>(initialImage)
  const [preview,setPreview] = useState('')
  const [rows,setRows]=useState<(Requirement & {checked:boolean})[]>([])
  const [message,setMessage] = useState(initialImage?'Reading screenshot…':'')
  const [text,setText] = useState('')
  const selected=rows.filter(row=>row.checked)

  useEffect(()=>{
    if (!file) return
    let stopped=false, url=''
    let worker:import('tesseract.js').Worker | undefined
    async function read(file:Blob) {
      try {
        const photo=await inspect(file)
        if (stopped) return
        url=URL.createObjectURL(photo.blob)
        setPreview(url)
        const {createWorker}=await import('tesseract.js')
        if (stopped) return
        const root=new URL(import.meta.env.BASE_URL+'ocr/',location.href).href
        worker=await createWorker('eng',1,{
          workerPath:root+'worker.min.js',corePath:root+'tesseract-core-lstm.wasm.js',
          langPath:root,cacheMethod:'none',workerBlobURL:false,errorHandler:()=>{}
        })
        if (stopped) return
        const {data}=await worker.recognize(photo.blob)
        if (stopped) return
        setText(data.text.trim())
        setRows(extractDocuments(data.text,mode).map(row=>({...row,checked:false})))
        setMessage(data.confidence<80?'Low OCR confidence. Compare the screenshot carefully.':'')
      } catch {
        if (!stopped) setMessage('Could not scan. Use a clear JPEG or PNG up to 10 MB and 12 MP, or cancel and enter rules manually.')
      } finally {void worker?.terminate();worker=undefined}
    }
    void read(file)
    return ()=>{stopped=true;URL.revokeObjectURL(url);void worker?.terminate();worker=undefined}
  },[file,mode])

  function change(row:Requirement,patch:Partial<Draft> & {checked:boolean}){
    setRows(list=>list.map(item=>item.kind===row.kind?{...item,...patch}:item))
  }
  const labels={width:'Width (px)',height:'Height (px)',limit:'Maximum (KB)'}
  return <div className="workspace">
    <section>
      <div className="eyebrow">{mode} · English OCR</div>
      <h1>Scan instructions</h1>
      <p>Choose the portal instructions here. You’ll select the actual documents after review. Use one labelled row each for Photo, Signature or PDF. Selecting another screenshot replaces this draft. Processing stays on your device.</p>
      <div className="inputs" style={{gridTemplateColumns:'1fr'}}>
        <label>Instruction screenshot<input type="file" accept="image/jpeg,image/png" onChange={e=>{
          setRows([]);setText('');setPreview('')
          setFile(e.target.files?.[0]);setMessage(e.target.files?.length?'Reading screenshot…':'')
        }}/></label>
      </div>
      <p role="status">{message}</p>
      {rows.length>0 && <>
        <p>Only checked rules apply. Unchecked drafts are discarded. Compare every value with the portal. Images use JPEG. 1 MB = 1,000 KB. Check minimums separately.</p>
        {rows.map(row=>{
          const pdf=row.kind==='PDF'
          const full=row.kind==='Signature' && !canAdd
          const keys:(keyof Draft)[]=pdf?['limit']:['width','height','limit']
          const valid=positive(row.limit,10000) && (pdf ||
            (positive(row.width,8192) && positive(row.height,8192) && validDimensions(+row.width,+row.height)))
          return <div role="group" aria-label={row.kind} key={row.kind}>
            <h2>{row.kind}</h2>
            {row.warnings.length>0 && <p>{row.warnings.join(' ')}</p>}
            {row.kind!=='Signature' && <p>Applying replaces any current {row.kind} selection.</p>}
            {row.kind==='Signature' && <p>{full?'Package full. Remove an extra file first.':'Adds a signature to Package.'}</p>}
            <div className="inputs">{keys.map(key=><label key={key}>{labels[key]}
              <input inputMode="numeric" value={row[key]} onChange={e=>change(row,{[key]:e.target.value,checked:false})}/>
            </label>)}</div>
            {!valid && <p>Enter whole numbers up to 10,000 KB and, for images, 8,192 px per side and 12 MP.</p>}
            <label className="clarity"><input type="checkbox" disabled={!valid || full} checked={row.checked}
              onChange={e=>change(row,{checked:e.target.checked})}/>I checked the {row.kind} values against the portal.</label>
          </div>
        })}
        <button className="action" disabled={!selected.length} onClick={()=>apply(selected)}>Apply reviewed rules</button>
      </>}
      <button className="text" onClick={cancel}>Cancel scan</button>
    </section>
    <aside><h2>Source screenshot</h2>
      {preview && <img style={{width:'100%'}} src={preview} alt="Application instructions"/>}
      {rows.length>0 && <><h2>Recognized text</h2><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{text || 'No text recognized.'}</p></>}
    </aside>
  </div>
}
