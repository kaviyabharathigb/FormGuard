import {useRef,useState} from 'react'
import {detect,type Candidate,type Role} from './detect'
import {validRules,type Rules} from './rules'
import {UploadCloud} from 'lucide-react'

type Props={photo:Rules,signature:Rules,pdfKB:number,allowPhoto:boolean,allowPdf:boolean,
  signatureTarget:string,busy:boolean,apply:(items:Candidate[])=>void}

export function Batch({photo,signature,pdfKB,allowPhoto,allowPdf,signatureTarget,busy,apply}:Props){
  const [items,setItems]=useState<Candidate[]>([])
  const [error,setError]=useState('')
  const [reading,setReading]=useState(false)
  const picker=useRef<HTMLInputElement>(null)
  async function read(files:File[]){
    if(reading || !files.length) return
    setItems([]);setError('')
    if(files.length>3){setError('Choose up to three files, one per type.');return}
    setReading(true)
    try{
      const found:Candidate[]=[]
      for(const file of files) found.push(await detect(file,photo,signature))
      setItems(found)
    }catch{setError('Check all files. Choose readable JPEG, PNG or PDF files up to 10 MB each.')}
    finally{setReading(false)}
  }
  const roles=items.map(i=>i.role)
  const issue=roles.includes('')?'Choose a role for each unclear image.':
    new Set(roles).size!==roles.length?'Use one file per type. Add duplicates separately below.':
    roles.includes('Photo') && !allowPhoto?'This profile excludes photos.':
    roles.includes('PDF') && !allowPdf?'This profile excludes PDFs.':
    roles.includes('Signature') && !signatureTarget?'Remove an extra file to make room for a signature.':
    roles.includes('Signature') && !validRules(signature)?'Correct the signature limits below.':
    roles.includes('PDF') && (!Number.isInteger(pdfKB)||pdfKB<1||pdfKB>10000)?'Correct the size limit in PDF.':''
  const describe=(r:Rules)=>r.width+' × '+r.height+' px, '+r.bytes.toLocaleString()+' bytes'
  return <div className="batch">
    <input hidden multiple ref={picker} type="file" accept="image/jpeg,image/png,application/pdf" aria-label="Application files"
      onChange={e=>{void read(Array.from(e.target.files??[]));e.target.value=''}}/>
    <button className="drop" disabled={reading} onClick={()=>picker.current?.click()}
      onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();void read(Array.from(e.dataTransfer.files))}}>
      <UploadCloud aria-hidden/><strong>{reading?'Identifying files...':'Choose or drop files'}</strong>
      One photo, one signature and one PDF · 10 MB each
    </button>
    {error && <p role="alert">{error}</p>}
    {!!items.length && <>
      <h2>Check the matches</h2>
      <p>Image shapes are clues. Check the suggested roles and limits against your portal. Preparing replaces the selected slots and clears their reviews.</p>
      {items.map(({file,role,detail},index)=><div className="match" key={index}>
        <b>{file.name}</b> · {detail}
        {role==='PDF'?<p>Main PDF · {pdfKB} KB</p>:<>
          <label>Role for file {index+1}
            <select value={role} onChange={e=>setItems(items.map((item,i)=>i===index?{...item,role:e.target.value as Role}:item))}>
              <option value="">Choose type</option><option>Photo</option><option>Signature</option>
            </select>
          </label>
          {role && <small>{role==='Photo'?'Main photo · '+describe(photo):signatureTarget+' · '+describe(signature)}</small>}
        </>}
      </div>)}
      {issue && <p role="alert">{issue}</p>}
      <button className="action" disabled={!!issue||busy} onClick={()=>{apply(items);setItems([])}}>Prepare matched files</button>
      <button className="text" onClick={()=>setItems([])}>Discard selection</button>
    </>}
  </div>
}
