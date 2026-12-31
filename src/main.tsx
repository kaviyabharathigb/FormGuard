import type {Slot} from './detect'
import {Batch} from './Batch'
import {PhotoEditor} from './PhotoEditor'
import {center,type Frame} from './framing'
import { ExtraCard,type Extra } from './ExtraCard'
import type { Group, Review } from './readiness'
import { useCallback } from 'react'
import { Profiles } from './Profiles.tsx'
import type { Profile } from './profiles'
import { Dashboard } from './Dashboard'
import { photoChecks, pdfChecks, type PdfState } from './readiness'
import { Scan } from './Scan'
import { PdfPanel } from './PdfPanel'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { FileText, Package, ListChecks, ScanLine, ArrowRight, ArrowLeft, RotateCcw, ShieldCheck, LockKeyhole, Globe, BookOpen, Pencil, Check, UploadCloud, Download, ImageIcon, CircleAlert } from 'lucide-react'
import logo from '../docs/brand/logo.svg'
import art from './art.svg'
import { matches, positive, MAX_BYTES, MAX_EDGE, validDimensions, sameShape, validate, type Photo, type Rules } from './rules.ts'
import { autoPrepare, inspect, prepare } from './image'
import './style.css'

const bytes = (v: number) => v.toLocaleString('en-US') + ' bytes'
const dims = (v: Rules | Photo) => v.width + ' × ' + v.height + ' px'
const initial = { width: '300', height: '400', limit: '80', unit: 'KB' }
const steps = ['Rules', 'Photo', 'Checks', 'Review']
const example = { width: 300, height: 400, bytes: 100000 }

function Preview({ photo, name }: { photo: Photo; name: string }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(photo.blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [photo])
  return <figure><a href={url} target="_blank" rel="noreferrer" aria-label={'Open full-size ' + name}>
    <img src={url || undefined} alt={name}/></a><figcaption><strong>{name}</strong>
    {bytes(photo.blob.size)}<br/>{dims(photo)} · {photo.blob.type === 'image/jpeg' ? 'JPEG' : 'PNG'}</figcaption>
</figure>
}

function DownloadCopy({ photo }: { photo: Photo }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(photo.blob)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [photo])
  return <a className="action" download="formguard-photo.jpg" href={url || undefined}><Download/>Download JPEG</a>
}

function App() {
  const [packing,setPacking]=useState(false)
  const [extras,setExtras]=useState<Extra[]>([])
  const [includePhoto,setIncludePhoto]=useState(true)
  const [includePdf,setIncludePdf]=useState(true)
  const serial=useRef(0)
  const updateExtra=useCallback((id:number,group:Group,limits?:Rules,selected?:boolean,kb?:number)=>{
    setExtras(list=>list.map(item=>item.id===id?{...item,group,selected,kb,initial:limits??item.initial}:item))
  },[])
  function add(kind:Extra['kind'],initial?:Extra['initial'],upload?:File,kb?:number){
    const id=++serial.current
    setExtras(list=>[...list,{kind,id,initial,upload,kb,selected:!!upload,group:{title:kind+' #'+id,source:'Additional document',rows:[]}}])
  }
  const [profile,setProfile]=useState<Profile>()
  function activate(p?:Profile) {
    reset()
    if(!p) return
    setProfile(p)
    setFields({width:String(p.width),height:String(p.height),limit:String(p.bytes),unit:'bytes'})
    setPdfLimit(String(p.pdfKB))
    setPdfState({limit:p.pdfKB*1000})
    open(!p.photo)
  }
  const [dashboard,setDashboard] = useState(false)
  const [visited,setVisited] = useState(false)
  const [pdfState,setPdfState] = useState<PdfState>({limit:500000})
  function open(pdfMode:boolean) {
    setPacking(false)
    if(pdfMode) setVisited(true)
    setPdf(pdfMode)
    setDashboard(false)
  }
  const [scan,setScan] = useState<false | true | Blob>(false)
  const [source,setSource] = useState(false)
  const [pdfLimit,setPdfLimit] = useState('')
  const [pdf,setPdf] = useState(false)
  const [batchPdf,setBatchPdf]=useState<{file:File,kb:string}>()
  const [revision,setRevision] = useState(0)
  const [automatic,setAutomatic]=useState<Photo>()
  const [frame,setFrame]=useState<Frame>()
  const [step, setStep] = useState(0)
  const [fields, setFields] = useState(initial)
  const [custom, setCustom] = useState(true)
  const [edited, setEdited] = useState(false)
  const [editing, setEditing] = useState(false)
  const [time, setTime] = useState('')
  const [photoName,setPhotoName]=useState('')
  const [photo, setPhoto] = useState<Photo>()
  const [result, setResult] = useState<Photo>()
  const [clear, setClear] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const task = useRef<AbortController | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  const factor = fields.unit === 'KB' ? 1000 : 1
  const portal = { width: +fields.width, height: +fields.height, bytes: +fields.limit * factor }
  const rules = custom ? portal : example
  const good = photo && matches(photo, rules)
  const checks = photo && validate(photo, rules)
  useEffect(() => () => task.current?.abort(), [])
  function go(next: number) {
    task.current?.abort()
    setAutomatic(undefined)
    setBusy(false)
    setClear(false)
    setError('')
    setResult(undefined)
    setPhotoName('')
    setPhoto(undefined)
    setEditing(false)
    setFrame(undefined)
    setStep(next)
    requestAnimationFrame(() => title.current?.focus())
  }
  function reset() {
    setPacking(false);setExtras([]);setIncludePhoto(true);setIncludePdf(true);serial.current=0
    setProfile(undefined)
    setPdf(false)
    setBatchPdf(undefined)
    setVisited(false)
    setDashboard(false)
    setPdfState({limit:500000})
    setScan(false)
    setSource(false)
    setPdfLimit('')
    setRevision(n=>n+1)
    setFields(initial)
    setEdited(false)
    setCustom(true)
    setTime('')
    go(0)
  }
  async function processImage(files?: FileList | File[]) {
    task.current?.abort()
    const controller = new AbortController()
    task.current = controller
    const { signal } = controller
    setBusy(true)
    setError('')
    let decoded=false
    try {
      if (files && (files.length !== 1 || !files[0])) throw Error('Choose one photo at a time.')
      const input = files?.[0]
      const original = input ? await inspect(input) : photo
      if (!original || signal.aborted) return
      if(input) {setPhotoName(input.name);setPhoto(original);decoded=true}
      const output = frame && !input ? await prepare(original,rules,signal,false,frame)
        : await autoPrepare(original,rules,signal)
      if (signal.aborted) return
      setAutomatic(frame && !input ? undefined : output)
      setResult(output)
      setStep(3)
      requestAnimationFrame(() => title.current?.focus())
    } catch (err) {
      if (!signal.aborted && decoded) setStep(2)
      if (!signal.aborted) setError(err instanceof Error ? err.message : 'Could not read this photo.')
    } finally {
      if (!signal.aborted) setBusy(false)
    }
  }
  const signature=extras.find(item=>item.kind==='Signature')
  const signatureRules=signature?.initial??{width:280,height:100,bytes:50000}
  const available:Slot[]=[]
  if(!photo && !busy) available.push({id:0,kind:'Photo',title:'Main photo'})
  if(!pdfState.selected && !pdfState.blob && !pdfState.busy) available.push({id:0,kind:'PDF',title:'Main PDF'})
  for(const item of extras) if(!item.selected && !item.group.blob){
    available.push({id:item.id,kind:item.kind,title:item.group.title,rules:item.initial,kb:item.kb})
  }
  const mainReview:Review|undefined=photo && result?{
    name:photoName,checked:clear,check:setClear,
    photo:{original:photo,rules,frame,save:(copy,next)=>{
      setClear(false);setAutomatic(undefined);setFrame(next);setResult(copy);setError('')
    }}
  }:undefined
  const headings = ['Set your photo requirements', 'Choose your photo', good ? 'Your photo meets the rules' : 'Check your photo', 'Review the final copy']
  return <>
    <header><div className="bar"><img width="169" src={logo} alt="FormGuard"/>
      <span className="local"><ShieldCheck/> On-device processing</span>
      <button className="reset" onClick={reset}><RotateCcw/>Reset</button></div></header>
    <main>
      {!scan && !editing && <div className="tools" role="group" aria-label="Document tools">
        <div className="modes">
        {profile?.photo!==false && <button aria-pressed={!pdf && !dashboard && !packing} className={!pdf && !dashboard && !packing?'action':''} style={{width:'auto'}} onClick={()=>open(false)}><ImageIcon aria-hidden/>Photo</button>}
        {profile?.pdf!==false && <button aria-pressed={pdf && !dashboard && !packing} className={pdf && !dashboard && !packing?'action':''} style={{width:'auto'}} onClick={()=>open(true)}><FileText aria-hidden/>PDF</button>}
        <button aria-pressed={dashboard} className={dashboard?'action':''} style={{width:'auto'}} onClick={()=>{setPacking(false);setDashboard(true)}}><ListChecks aria-hidden/>Readiness</button>
        <button aria-pressed={packing} className={packing?'action':''} style={{width:'auto'}} onClick={()=>{setPacking(true);setDashboard(false)}}><Package aria-hidden/>Package</button>
        </div>
        {!packing && !dashboard && <button className="text" onClick={()=>setPacking(true)}><UploadCloud aria-hidden/>Upload together</button>}
        <Profiles current={profile ?? {name:'',photo:true,pdf:true,...rules,pdfKB:pdfState.limit/1000 || 500}} apply={activate}/>
        {!profile && !dashboard && !packing && (pdf || step===0) && <button className="text" onClick={()=>setScan(true)}><ScanLine aria-hidden/>Scan instructions</button>}
      </div>}
      {profile && <p className="activeProfile">Application · <b>{profile.name}</b> · Reset exits this profile</p>}
      {scan && <Scan initialImage={scan===true?undefined:scan} mode={pdf?'PDF':'Photo'} canAdd={extras.length<6} cancel={()=>setScan(false)} apply={drafts=>{
        for(const {kind,width,height,limit} of drafts){
          if(kind==='PDF'){
            setBatchPdf(undefined)
            setPdfLimit(limit)
            setPdfState({limit:+limit*1000})
            setRevision(n=>n+1)
            setIncludePdf(true)
          } else if(kind==='Signature'){
            add(kind,{width:+width,height:+height,bytes:+limit*1000})
          } else {
            go(0)
            setFields({width,height,limit,unit:'KB'})
            setSource(true)
            setEdited(true)
            setCustom(true)
            setIncludePhoto(true)
          }
        }
        if(drafts.some(row=>row.kind==='Photo')) open(false)
        else if(drafts.some(row=>row.kind==='PDF')) open(true)
        else setPacking(true)
        setScan(false)
      }}/>}
      {(packing || extras.length>0) && <section hidden={!packing} className="dashboard pack">
        <div className="eyebrow">ON THIS DEVICE</div>
        <h1>Application package</h1>
        {packing && <Batch photo={rules} signature={signatureRules} pdfKB={pdfState.limit/1000}
          allowPhoto={profile?.photo??true} allowPdf={profile?.pdf??true} busy={busy||!!pdfState.busy}
          available={available} space={6-extras.length}
          apply={items=>{
            for(const {file,slot} of items){
              const role=slot.kind
              if(slot.id<0){
                add(role,role==='Photo'?rules:role==='Signature'?signatureRules:undefined,file,
                  role==='PDF'?pdfState.limit/1000:undefined)
              }else if(slot.id>0){
                setExtras(list=>list.map(item=>item.id===slot.id?
                  {...item,upload:file,selected:true,version:(item.version??0)+1,group:{...item.group,blob:undefined,rows:[]}}:item))
              }else if(role==='Photo'){
                go(1)
                setTime(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))
                setIncludePhoto(true)
                void processImage([file])
              }else if(role==='PDF'){
                setIncludePdf(true)
                setVisited(true)
                setBatchPdf({file,kb:String(pdfState.limit/1000)})
                setPdfState({limit:pdfState.limit,busy:true})
                setRevision(n=>n+1)
              }
            }
          }}/>}
        <p>Choose Review package to preview, adjust and download your files together.</p>
        {photo || busy || error ? <button className="text" onClick={()=>open(false)}>Photo · {busy?'Preparing':error?'Check error':clear?'Reviewed':result?'Review copy':'Continue'}</button>:null}
        {pdfState.busy || pdfState.blob || pdfState.failed ? <button className="text" onClick={()=>open(true)}>PDF · {pdfState.busy?'Preparing':pdfState.failed?'Check error':pdfState.reviewed?'Reviewed':'Review copy'}</button>:null}
        {profile?<p>Required by {profile.name} · {[profile.photo?'Photo':'',profile.pdf?'PDF':''].filter(Boolean).join(' + ')}</p>:<>
          <label className="clarity"><input type="checkbox" checked={includePhoto} onChange={e=>setIncludePhoto(e.target.checked)}/>Include main photo</label>
          <label className="clarity"><input type="checkbox" checked={includePdf} onChange={e=>setIncludePdf(e.target.checked)}/>Include main PDF</label>
        </>}
        <div className="addFiles">{(['Signature','Photo','PDF'] as const).map(kind=>
          <button disabled={extras.length>=6} key={kind} onClick={()=>add(kind)}>+ Add {kind.toLowerCase()}</button>)}</div>
        <p>{extras.length} of 6 extra files · Reset or switching profiles clears all files.</p>
        {extras.map(item=><ExtraCard key={item.id+'-'+(item.version??0)} item={item} update={updateExtra}
          remove={()=>setExtras(list=>list.filter(other=>other.id!==item.id))}/>)}
        <button className="action" onClick={()=>{setPacking(false);setDashboard(true)}}>Review package</button>
      </section>}
      {dashboard && <Dashboard manage={()=>{setDashboard(false);setPacking(true)}} application={profile?.name} open={open} groups={([
        {title:'Photo',review:mainReview,blob:result?.blob,source:(result?'Final copy':photo?'Original':'No photo')+' · '+(profile?'Saved profile':!custom?'Scholarship example':source?'Screenshot reviewed':edited?'Manual rules':'Editable sample'),
         rows:photoChecks(result || photo,rules,clear,!!error)},
        {title:'PDF',review:pdfState.review,blob:pdfState.blob,source:profile?'Saved profile':pdfState.limit===Number(pdfLimit)*1000 && pdfLimit?'Screenshot reviewed':'Check limit against portal',rows:pdfChecks(pdfState)}
      ] as Group[]).filter(g=>g.title==='PDF'?(profile?.pdf??includePdf):(profile?.photo??includePhoto)).concat(extras.map(item=>item.group))}/>}
      {visited && <div hidden={packing || !!scan || dashboard || !pdf}><PdfPanel initialFile={batchPdf?.file} initialKB={batchPdf?.kb} locked={!!profile} key={revision} confirmed={pdfLimit} update={setPdfState}/></div>}
      {!packing && !pdf && !scan && !dashboard && <><nav aria-label="Photo preparation">{steps.map((name,i)=><button key={name}
        className={i <= step ? 'reached' : ''} aria-current={step === i ? 'step' : undefined}
        disabled={i >= step} onClick={()=>{ if(i===2){setAutomatic(undefined);setFrame(undefined);setResult(undefined);setClear(false);setStep(2)}else go(i) }}>
        <b>{i < step ? <Check/> : i+1}</b>{name}</button>)}</nav>
      <div className="workspace">
        <section>
          <div className="eyebrow">STEP 0{step+1} / 04</div>
          <h1 tabIndex={-1} ref={title}>{frame && step===2?'Adjust your photo':editing ? 'Edit portal rules' : headings[step]}</h1>
          {step===0 && !editing && <>
            <p>Choose an example or edit the limits to match your portal. {!profile && 'Have a screenshot of the rules? Choose Scan instructions above.'}</p>
            {!profile && <div className="choices" role="radiogroup" aria-label="Choose requirements">
              {[false,true].map(isPortal=>{
                const value = isPortal ? portal : example
                return <label key={String(isPortal)} className={custom===isPortal?'selected':''}>
                  <input type="radio" name="source" checked={custom===isPortal} onChange={()=>setCustom(isPortal)}/>
                  {isPortal?<Globe/>:<BookOpen/>}
                  <span>{isPortal?'Your portal':'Scholarship example'}</span>
                  <strong>{bytes(value.bytes)}</strong>
                  <small>{isPortal?(source?'Screenshot reviewed':edited?'Entered by you':'Example · edit to match'):'Example only'}</small>
                </label>
              })}
            </div>}
            <div className="target"><ImageIcon/> JPEG <span>·</span> {dims(rules)}
              {!profile && <button className="text" onClick={()=>setEditing(true)}><Pencil/> Edit rules</button>}</div>
            <button className="action" onClick={()=>{setTime(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));go(1)}}>Confirm {bytes(rules.bytes)} <ArrowRight/></button>
          </>}
          {editing && <form onSubmit={event=>{
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            const values = Object.fromEntries(data) as typeof initial
            const validSize = validDimensions(+values.width, +values.height)
            if (!positive(values.limit, MAX_BYTES / (values.unit === 'KB' ? 1000 : 1)) || !validSize) {
              setError(validSize ? 'The maximum file limit is 10 MB.' : 'Use up to 12 megapixels and 8,192 pixels per side.')
              event.currentTarget.querySelector<HTMLInputElement>(validSize ? '#limit' : +values.height > MAX_EDGE ? '#height' : '#width')?.focus()
              return
            }
            setSource(false); setFields(values); setEdited(true); setCustom(true); go(0)
          }}>
            <p>Enter the limits from the application. 1 KB equals 1,000 bytes.</p>
            <div className="inputs">
            {(['width','height','limit'] as const).map((key,i)=><label key={key}>{['Width (px)','Height (px)','Maximum size'][i]}
              <input id={key} required name={key} defaultValue={fields[key]} type="text" inputMode="numeric" pattern="[0-9]*[1-9][0-9]*" maxLength={8}/></label>)}
            <label>Unit<select name="unit" defaultValue={fields.unit}><option>KB</option><option>bytes</option></select></label></div>
            <div className="actions"><button className="action">Save rules</button><button type="button" onClick={()=>go(0)}>Cancel</button></div>
          </form>}
          {step===1 && <>
            <p>Choose your portrait. We automatically fit it to your rules and keep the full image with white padding if needed. {!profile && 'For a screenshot of the rules, use Scan instructions.'} Use a JPEG or PNG up to 10 MB and 12 megapixels, with at most 8,192 pixels per side.</p>
            <input hidden ref={picker} type="file" accept="image/jpeg,image/png" onChange={e=>{
              if(e.target.files?.length) void processImage(e.target.files)
              e.target.value=''
            }}/>
            <button className="drop" disabled={busy} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault(); void processImage(e.dataTransfer.files)}} onClick={()=>picker.current?.click()}>
              <UploadCloud/><strong>{busy?'Checking…':'Choose a photo'}</strong>or drop one file here</button>
            {!profile && <button className="text" disabled={busy} onClick={()=>setScan(true)}><ScanLine aria-hidden/>Scan instructions</button>}
            <button className="text" onClick={()=>go(0)}><ArrowLeft/>Change requirements</button>
          </>}
          {step===2 && photo && frame && <PhotoEditor photo={photo} rules={rules} frame={frame}
            change={setFrame} busy={busy} apply={()=>processImage()}
            cancel={()=>{setFrame(undefined);setError('');if(automatic){setResult(automatic);setStep(3)}}}/>}
          {step===2 && photo && checks && !frame && <>
            <p>{!checks.size ? bytes(photo.blob.size-rules.bytes)+' over the limit.' : 'Review the measurements below.'} Your original stays unchanged.</p>
            {Object.entries(checks).map(([key,ok],i)=><div key={key} className="row"><span>{['Format','Dimensions','Size'][i]}<small style={{display:'block',fontSize:12,color:'#51627a'}}>{['JPEG',dims(rules),'Max '+bytes(rules.bytes)][i]}</small></span>
              <b>{[checks.format?'JPEG':'PNG',dims(photo),bytes(photo.blob.size)][i]}</b>
              <span className={ok?'pass':'fail'}>{ok?'Pass':'Failed'}</span></div>)}
            {!sameShape(photo,rules)?<p role="alert">The proportions differ. Crop the photo or add white borders to keep the whole image.</p>:
            <>{!checks.format && <p>Transparent areas will become white in the JPEG preview.</p>}
            <button className="action" disabled={busy} onClick={()=>processImage()}>{busy?'Preparing…':good?'Review original':'Prepare a copy'}<ArrowRight/></button></>}
            <button className={sameShape(photo,rules)?'text':'action'} disabled={busy} onClick={()=>{
              setError('');setFrame(center);title.current?.focus()
            }}>Crop or pad photo</button>
            {!profile && !sameShape(photo,rules) && <>
              <p>Did you select a screenshot of the instructions? You can read its limits here without choosing the file again.</p>
              <button className="text" onClick={()=>setScan(photo.blob)}><ScanLine aria-hidden/>Scan this image for rules</button>
            </>}
            <button className="text" onClick={()=>go(1)}>Replace photo</button>
          </>}
          {step===3 && photo && result && <>
            {photoName && <p className="localFile"><b>{photoName}</b></p>}
            {automatic && <p role="status">{result===photo?'Your JPEG already fits. No changes made.':'Automatically prepared a JPEG to fit your rules. Strong compression can soften details.'}</p>}
            {automatic && !sameShape(photo,rules) && <>
              <p>White padding keeps your whole photo visible. If borders are forbidden, choose Adjust framing and Crop to fit.</p>
              {!profile && <button className="text" onClick={()=>setScan(photo.blob)}>Scan this image for rules</button>}
            </>}
            <p>All three checks passed. Open a preview to inspect clarity at full size. Portal acceptance is not guaranteed.</p>
            {frame?.compact && <p>Stronger compression was allowed. Check fine details before confirming.</p>}
            <div className="compare"><Preview photo={photo} name="Original"/><Preview photo={result} name={result===photo?'Unchanged JPEG':'Verified copy'}/></div>
            <label className="clarity"><input type="checkbox" checked={clear} onChange={e=>setClear(e.target.checked)}/>I checked the photo for clarity.</label>
            {clear ? <DownloadCopy photo={result}/> : <button disabled className="action">Download after review</button>}
            <button className="text" onClick={()=>{
              setResult(undefined);setClear(false);setFrame(frame??{...center,mode:'pad'});setStep(2);title.current?.focus()
            }}>Adjust framing</button>
            <button className="text" onClick={()=>go(1)}>Choose another photo</button>
          </>}
          <div aria-live="polite">{error && <p role="alert"><CircleAlert/>{error}</p>}</div>
        </section>
        <aside>
          {step===2 && photo?<Preview photo={photo} name="Original"/>:<img className="art" src={art} alt=""/>}
          {step===0?<><h2>Keep your original</h2><p>Check size, format and dimensions. Save a separate copy if your photo needs changes.</p></>:
          <><h2>{profile?'Profile rules':custom?'Portal rules':'Example rules'}</h2><p>JPEG · {dims(rules)}<br/>Up to {bytes(rules.bytes)}<br/>Confirmed at {time}</p></>}
          <div className="privacy"><LockKeyhole/> Your photo stays on this device</div>
        </aside>
      </div>
    </>}
    </main>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
