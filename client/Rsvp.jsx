import React,{useEffect,useRef,useState} from 'react';
import {api,format,newKey,number} from './copy.js';

function Receipt({reply,w,lang,t}) {
  return <div className="receipt"><strong>{reply.guestName}</strong><dl>{reply.answers.map(a=><div key={a.eventId}><dt>{w.events.find(e=>e.id===a.eventId)?.title[lang]}</dt><dd>{a.attending?t.yes+' · '+number(a.partySize,lang):t.no}</dd></div>)}</dl></div>;
}

export default function Rsvp({w,lang,t,authenticated,onClose}) {
  const dialog=useRef(null),request=useRef(null),mounted=useRef(true);
  const [state,setState]=useState(null),[name,setName]=useState(''),[answers,setAnswers]=useState({});
  const [busy,setBusy]=useState(true),[editing,setEditing]=useState(false),[error,setError]=useState(''),[field,setField]=useState(''),[latest,setLatest]=useState(null);
  const base='/api/weddings/'+w.slug;
  async function load(preserve=false) {
    setBusy(true);setError('');
    try {
      const value=w.mode==='demo'?await api(base+'/demo-session','POST',{}):await api(base+'/rsvp');
      if(!mounted.current) return;
      setState(value);
      if (!preserve) {
        setName(value.reply?.guestName || '');
        setAnswers(Object.fromEntries((value.reply?.answers || []).map(a=>[a.eventId,a])));
      }
      setEditing(preserve || !value.reply);
    } catch(e) { if(mounted.current) setError(w.mode==='live' && !authenticated && e.code==='expired'?'invite':e.code || 'unavailable'); }
    finally { if(mounted.current) setBusy(false); }
  }
  useEffect(()=>{
    mounted.current=true;
    const el=dialog.current,opener=document.activeElement;
    el.showModal();
    void load();
    return ()=>{mounted.current=false;el.close();opener?.focus({preventScroll:true});};
  },[]);
  const update=(id,values)=>setAnswers(previous=>({...previous,[id]:{...previous[id],eventId:id,...values}}));
  const events=w.events.filter(e=>state?.eligibleEventIds.includes(e.id));
  async function save(e) {
    e.preventDefault();
    if(busy) return;
    setField('');setError('');
    if(!name.trim()) {setError('badName');setField('name');return;}
    const values=[];
    for(const event of events) {
      const a=answers[event.id];
      if(!a || typeof a.attending!=='boolean' || (a.attending && (!Number.isInteger(a.partySize) || a.partySize<1 || a.partySize>state.maxParty))) {
        setField(event.id);setError('answers');return;
      }
      const answer={eventId:event.id,attending:a.attending,partySize:a.attending?a.partySize:0};
      if(w.rsvp.mealChoices.length && a.attending) answer.meals=Object.fromEntries(w.rsvp.mealChoices.map(m=>[m.id,Number(a.meals?.[m.id] || 0)]));
      values.push(answer);
    }
    const body={guestName:name,expectedRevision:state.revision,answers:values};
    const signature=JSON.stringify(body);
    if(request.current?.signature!==signature) request.current={signature,key:newKey()};
    setBusy(true);
    try {
      const saved=await api(base+'/rsvp','PUT',{...body,requestId:request.current.key});
      setState(saved);setLatest(null);setEditing(false);request.current=null;
    } catch(e) {
      setField(e.eventId || (e.code==='name'?'name':''));
      setError(e.code==='name'?'badName':e.code || 'unavailable');
      if(e.latest) {setLatest(e.latest);setState(e.latest);}
      if(e.code==='closed') setState(s=>({...s,closed:true}));
    } finally {setBusy(false);}
  }
  return <dialog className="sheet" ref={dialog} aria-labelledby="rsvp-title" onCancel={e=>{e.preventDefault();onClose();}}>
    <div className="sheet-head"><h2 id="rsvp-title">{t.rsvp}</h2><button type="button" className="dismiss" aria-label={t.close} onClick={onClose}>×</button></div>
    <p>{w.mode==='demo'?t.demoSession:w.hosts[lang]}</p>
    <p className="small">{t.deadline} · {format(w,w.rsvp.deadline,lang,{dateStyle:'long'})}{w.mode==='demo' && <><br/>{t.previewClock}</>}</p>
    {busy && !state && <p role="status">{t.loading}</p>}
    {error && <p role="alert" className="form-error">{t[error] || t.invalid}</p>}
    {(!state || error==='expired') && !busy && (w.mode==='demo' || !['expired','invite'].includes(error)) && <button onClick={()=>load(!!state)}>{t.retry}</button>}
    {latest?.reply && <details open><summary>{t.summary}</summary><Receipt reply={latest.reply} {...{w,lang,t}}/></details>}
    {state?.closed && <p role="status">{t.closed}</p>}
    {state && !state.closed && editing && (events.length?<form onSubmit={save}>
      <label>{t.name}<input name="guestName" required maxLength="100" value={name} aria-invalid={field==='name'} onChange={e=>setName(e.target.value)}/></label>
      <p className="small">{t.max} · {number(state.maxParty,lang)}</p>
      {events.map(event=>{
        const answer=answers[event.id];
        return <fieldset key={event.id} className={field===event.id?'invalid':''}><legend>{event.title[lang]}</legend>
          <div className="choices">{[true,false].map(yes=><label key={String(yes)}><input type="radio" name={event.id} required checked={answer?.attending===yes} onChange={()=>update(event.id,{attending:yes,partySize:yes?(answer?.partySize || 1):0})}/>{yes?t.yes:t.no}</label>)}</div>
          {answer?.attending && <><label className="count">{t.count}<input type="number" min="1" max={state.maxParty} required value={answer.partySize ?? ''} onChange={e=>update(event.id,{partySize:e.target.value===''?'':Number(e.target.value)})}/></label>
            {w.rsvp.mealChoices.map(meal=><label className="count" key={meal.id}>{meal.title[lang]}<input type="number" min="0" max={answer.partySize} value={answer.meals?.[meal.id] ?? 0} onChange={e=>update(event.id,{meals:{...answer.meals,[meal.id]:Number(e.target.value)}})}/></label>)}</>}
          {field===event.id && <p className="form-error">{t[error]}</p>}
        </fieldset>;
      })}<button className="btn" type="submit" disabled={busy || error==='expired'}>{busy?t.savePending:t.save}</button>
    </form>:<p>{t.none}</p>)}
    {state?.reply && (!editing || state.closed) && <><p className="success" role="status">{t.saved}</p><Receipt reply={state.reply} {...{w,lang,t}}/>{state.allowEdits && !state.closed && <button className="btn" onClick={()=>setEditing(true)}>{t.edit}</button>}</>}
  </dialog>;
}
