import { useEffect, useState } from 'react'
import { inspect } from './image'
import { empty, extract, type Draft, type Mode } from './extract'
import { positive, validDimensions } from './rules'

export function Scan({mode,cancel,apply}:{mode:Mode,cancel:()=>void,apply:(draft:Draft)=>void}) {
  const [file,setFile] = useState<File>()
  const [preview,setPreview] = useState('')
  const [draft,setDraft] = useState<Draft>(empty)
  const [review,setReview] = useState(false)
  const [message,setMessage] = useState('')
  const [text,setText] = useState('')
  const [ready,setReady] = useState(false)

  useEffect(()=>{
    if (!file) return
    let stopped=false, url=''
    let worker:import('tesseract.js').Worker | undefined
    async function read(file:File) {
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
        const {warnings,...values}=extract(data.text,mode)
        setText(data.text.trim())
        setDraft(values)
        setMessage([data.confidence<80?'Low OCR confidence.':'',...warnings].join(' '))
        setReady(true)
      } catch {
        if (!stopped) setMessage('Could not scan. Use a clear JPEG or PNG up to 10 MB and 12 MP, or cancel and enter rules manually.')
      } finally {void worker?.terminate();worker=undefined}
    }
    void read(file)
    return ()=>{stopped=true;URL.revokeObjectURL(url);void worker?.terminate();worker=undefined}
  },[file,mode])

  const valid=positive(draft.limit,10000) && (mode==='PDF' ||
    (positive(draft.width,8192) && positive(draft.height,8192) && validDimensions(+draft.width,+draft.height)))
  const labels={width:'Width (px)',height:'Height (px)',limit:'Maximum (KB)'}
  const keys:(keyof Draft)[]=mode==='PDF'?['limit']:['width','height','limit']
  return <div className="workspace">
    <section>
      <div className="eyebrow">{mode} · English OCR</div>
      <h1>Scan instructions</h1>
      <p>Crop to one requirement. Selecting another screenshot replaces this draft. Processing stays on your device.</p>
      <div className="inputs" style={{gridTemplateColumns:'1fr'}}>
        <label>Instruction screenshot<input type="file" accept="image/jpeg,image/png" onChange={e=>{
          setReady(false);setReview(false);setText('');setPreview('');setDraft(empty)
          setFile(e.target.files?.[0]);setMessage(e.target.files?.length?'Reading screenshot…':'')
        }}/></label>
      </div>
      <p role="status">{message}</p>
      {ready && <>
        <p>Check every value. Only {mode==='PDF'?'PDF size':'JPEG dimensions and size'} can be applied. 1 MB = 1,000 KB. Minimums and other rules need separate checks.</p>
        <div className="inputs">{keys.map(key=><label key={key}>{labels[key]}
          <input inputMode="numeric" value={draft[key]} onChange={e=>{
            setDraft({...draft,[key]:e.target.value});setReview(false)
          }}/></label>)}</div>
        {!valid && <p>Enter whole numbers up to 10,000 KB and, for photos, 8,192 px per side and 12 MP.</p>}
        <label className="clarity"><input type="checkbox" disabled={!valid} checked={review} onChange={e=>setReview(e.target.checked)}/>I checked these values against the portal.</label>
        <button className="action" disabled={!review || !valid} onClick={()=>apply(draft)}>Apply reviewed rules</button>
      </>}
      <button className="text" onClick={cancel}>Cancel scan</button>
    </section>
    <aside><h2>Source screenshot</h2>
      {preview && <img style={{width:'100%'}} src={preview} alt="Application instructions"/>}
      {ready && <><h2>Recognized text</h2><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{text || 'No text recognized.'}</p></>}
    </aside>
  </div>
}
