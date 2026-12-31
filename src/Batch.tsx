import {useRef,useState} from 'react'
import {assign,detect,type Candidate,type Role,type Slot} from './detect'
import {validRules,type Rules} from './rules'
import {UploadCloud,FileText,X} from 'lucide-react'

type Props={photo:Rules,signature:Rules,pdfKB:number,allowPhoto:boolean,allowPdf:boolean,
  available:Slot[],space:number,busy:boolean,apply:(items:{file:File,slot:Slot}[])=>void}

export function Batch({photo,signature,pdfKB,allowPhoto,allowPdf,available,space,busy,apply}:Props){
  const [items,setItems]=useState<Candidate[]>([])
  const [error,setError]=useState('')
  const [reading,setReading]=useState(false)
  const picker=useRef<HTMLInputElement>(null)
  async function read(files:File[]){
    if(reading || !files.length) return
    setError('')
    if(files.length+items.length>8){setError('Select up to eight files at a time. Your previous choices are still here.');return}
    setReading(true)
    const found:Candidate[]=[],failed:string[]=[]
    for(const file of files){
      try{found.push(await detect(file,photo,signature))}
      catch(e){failed.push(file.name+' — '+(e instanceof Error?e.message:'Unreadable file.'))}
    }
    setItems(list=>[...list,...found])
    setError(failed.length?'Skipped: '+failed.join(' · '):'')
    setReading(false)
  }
  const roles=items.map(i=>i.role)
  const slots=assign(roles,available)
  const required=slots.filter(s=>s && s.id<0).length
  const limits=(s:Slot)=>s.rules??(s.kind==='Photo'?photo:signature)
  const valid=(s:Slot)=>s.kind==='PDF'?Number.isInteger(s.kb??pdfKB) && (s.kb??pdfKB)>=1 && (s.kb??pdfKB)<=10000:validRules(limits(s))
  const issue=roles.includes('')?'Choose a type for each unclear image.':
    roles.includes('Photo') && !allowPhoto?'This profile excludes photos.':
    roles.includes('PDF') && !allowPdf?'This profile excludes PDFs.':
    required>space?'Remove '+(required-space)+' file(s) to fit the six extra document slots.':
    slots.some(s=>s && !valid(s))?'Correct the document limits before preparing.':''
  const describe=(r:Rules)=>r.width+' × '+r.height+' px, '+r.bytes.toLocaleString()+' bytes'
  return <div className="batch">
    <input hidden multiple ref={picker} type="file" accept="image/jpeg,image/png,application/pdf" aria-label="Application files"
      onChange={e=>{void read(Array.from(e.target.files??[]));e.target.value=''}}/>
    <button className="drop" disabled={reading} onClick={()=>picker.current?.click()}
      onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void read(Array.from(e.dataTransfer.files))}}>
      <UploadCloud aria-hidden/><strong>{reading?'Identifying files...':items.length?'Add more files':'Choose or drop files'}</strong>
      Multiple photos, signatures and PDFs · 10 MB each
    </button>
    {error && <p role="alert">{error}</p>}
    {!!items.length && <>
      <h2>Check the matches</h2>
      <p role="status">{roles.filter(r=>r==='Photo').length} photos · {roles.filter(r=>r==='Signature').length} signatures · {roles.filter(r=>r==='PDF').length} PDFs</p>
      <p>Check each type and limit. Existing uploads stay in place. Each new file gets its own review.</p>
      {items.map(({file,role,detail,preview,reason},index)=>{
        const slot=slots[index]
        return <div className="match" key={index}>
          <div className="matchHead">
            {preview?<img alt="" src={preview}/>:<FileText aria-hidden/>}
            <div><b>{file.name}</b><small>{detail} · {Math.ceil(file.size/1000)} KB</small></div>
            <button aria-label={'Remove file '+(index+1)} onClick={()=>setItems(items.filter((_,i)=>i!==index))}><X aria-hidden/></button>
          </div>
          {role!=='PDF' && <label>Role for file {index+1}
            <select value={role} onChange={e=>setItems(items.map((item,i)=>i===index?{...item,role:e.target.value as Role,reason:'Selected by you'}:item))}>
              <option value="">Choose type</option><option>Photo</option><option>Signature</option>
            </select>
          </label>}
          <small>{reason}</small>
          {slot && <strong>{slot.title} · {role==='PDF'?(slot.kb??pdfKB)+' KB':describe(limits(slot))}</strong>}
        </div>
      })}
      {issue && <p role="alert">{issue}</p>}
      <button className="action" disabled={!!issue||busy||reading} onClick={()=>{
        apply(items.map(({file},i)=>({file,slot:slots[i]!})));setItems([]);setError('')
      }}>Prepare matched files</button>
      <button className="text" disabled={reading} onClick={()=>{setItems([]);setError('')}}>Discard selection</button>
    </>}
  </div>
}
