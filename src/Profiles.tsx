import {Folders} from 'lucide-react'
import { useRef,useState } from 'react'
import { readProfiles,saveProfile,storageKey,type Profile } from './profiles'

export function Profiles({current,apply}:{current:Profile,apply:(p?:Profile)=>void}) {
  const [shown,setShown]=useState(false)
  const snapshot=useRef<string|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const [items,setItems]=useState<Profile[]>([])
  const [index,setIndex]=useState(-1)
  const [draft,setDraft]=useState(current)
  const [error,setError]=useState('')
  const [blocked,setBlocked]=useState(false)
  function choose(list:Profile[],i:number) {
    setIndex(i)
    setDraft(list[i] ?? {...current,name:''})
    setError('')
  }
  function show(){
    try {
      snapshot.current=localStorage.getItem(storageKey)
      const list=readProfiles(snapshot.current)
      setItems(list)
      choose(list,list.findIndex(item=>item.name===current.name))
      setBlocked(false)
    } catch {setBlocked(true);setError('Cannot read saved profiles. Check browser storage.')}
    setShown(true)
    dialog.current?.showModal()
  }
  function write(list:Profile[]) {
    try {
      if(localStorage.getItem(storageKey)!==snapshot.current){
        setError('Profiles changed in another tab. Cancel and reopen Profiles before editing.')
        return false
      }
      const encoded=JSON.stringify(list)
      localStorage.setItem(storageKey,encoded)
      snapshot.current=encoded
      setItems(list)
      return true
    } catch {setError('Browser storage unavailable. Changes were not saved.');return false}
  }
  function remove(){
    if(!confirm('Delete this saved profile?')) return
    const list=items.filter((_,i)=>i!==index)
    if(!write(list)) return
    if(current.name===items[index].name){dialog.current?.close();apply()}
    else choose(list,-1)
  }
  return <>
    <button className="text" onClick={show}><Folders aria-hidden/>Profiles</button>
    <dialog onClose={()=>setShown(false)} ref={dialog} aria-label="Application profiles" className="profiles">
      <h2>Application profiles</h2>
      <p>Anyone using this browser profile can see saved requirements. The label appears in reports. Avoid personal details.</p>
      {shown && !blocked && <form onSubmit={e=>{
        e.preventDefault()
        try {
          const list=saveProfile(items,draft,index)
          if(!write(list)) return
          dialog.current?.close()
          apply(list[index<0?list.length-1:index])
        } catch(err){setError((err as Error).message)}
      }}>
        <div className="inputs">
          <label>Saved profiles<select value={index} onChange={e=>choose(items,+e.target.value)}>
            <option value="-1">New profile</option>
            {items.map((item,i)=><option key={item.name} value={i}>{item.name}</option>)}
          </select></label>
          <label>Application label<input autoComplete="off" spellCheck={false} required maxLength={60} placeholder="Scholarship" value={draft.name}
            onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
        </div>
        <label className="clarity"><input type="checkbox" checked={draft.photo} onChange={e=>setDraft({...draft,photo:e.target.checked})}/>Require JPEG photo</label>
        {draft.photo && <div className="inputs">
          {(['width','height','bytes'] as const).map((key,i)=><label key={key}>{['Width (px)','Height (px)','Photo maximum (bytes)'][i]}
            <input type="number" min="1" max={i===2?10000000:8192} required value={draft[key]||''}
              onChange={e=>setDraft({...draft,[key]:+e.target.value})}/></label>)}
        </div>}
        <label className="clarity"><input type="checkbox" checked={draft.pdf} onChange={e=>setDraft({...draft,pdf:e.target.checked})}/>Require PDF</label>
        {draft.pdf && <div className="inputs"><label>PDF maximum (KB)<input type="number" min="1" max="10000" required value={draft.pdfKB||''}
          onChange={e=>setDraft({...draft,pdfKB:+e.target.value})}/></label></div>}
        <p>1 KB = 1,000 bytes. Applying a profile clears current files and checks.</p>
        <button className="action">{index<0?'Save and apply':'Update and apply'}</button>
        {index>=0 && <button type="button" onClick={remove}>Delete profile</button>}
      </form>}
      {error && <p role="alert">{error}</p>}
      <button onClick={()=>dialog.current?.close()}>Cancel</button>
    </dialog>
  </>
}
