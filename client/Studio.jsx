import React,{useRef,useState} from 'react';
import {api,newKey} from './copy.js';

export default function Studio({w,t,lang,mode,staticDemo=false}) {
  const preview=mode==='preview',key=useRef(null);
  const [method,setMethod]=useState('email'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  async function send(e) {
    e.preventDefault();
    const fields=Object.fromEntries(new FormData(e.currentTarget));
    const body={...fields,mode,consent:fields.consent==='on'};
    const signature=JSON.stringify(body);
    if(signature!==key.current?.signature) key.current={signature,id:newKey()};
    setBusy(true);setStatus('');
    try { await api('/api/inquiries','POST',{...body,requestKey:key.current.id});setStatus(preview?'recorded':'realRecorded'); }
    catch(e) { setStatus(e.code || 'unavailable'); }
    finally {setBusy(false);}
  }
  const done=status==='recorded' || status==='realRecorded';
  return <main className="studio layout" id="main"><div className="studio-intro"><div><p className="kicker">{t.studioName}</p><h1>{t.studioHeadline}</h1><p>{t.studioIntro}</p><a className="btn" href={'/w/'+w.slug}>{t.viewDemo}</a></div>
    <img width="1200" height="630" src={w.media.baseUrl+w.media.share} alt={w.share.title[lang]}/></div>
    <div className="studio-body"><section><h2>{t.studioHow}</h2>{[['customStory','customStoryText'],['customFamily','customFamilyText'],['customPlan','customPlanText']].map(([a,b])=><div className="studio-item" key={a}><h3>{t[a]}</h3><p>{t[b]}</p></div>)}
      {!staticDemo && <img className="studio-poster" src={w.media.baseUrl+w.media.poster} width="720" height="1280" loading="lazy" alt={w.title[lang]}/>}</section>
      {staticDemo?<img className="studio-poster" src={w.media.baseUrl+w.media.poster} width="720" height="1280" loading="lazy" alt={w.title[lang]}/>:<section id="enquiry" className="inquiry"><h2>{t.inquiry}</h2><p>{preview?t.previewHelp:t.liveHelp}</p>
      {done?<p role="status" className="success">{t[status]}</p>:<form onSubmit={send}>
        <label>{t.person}<input name="name" required maxLength="100" autoComplete={preview?'off':'name'}/></label>
        <label>{t.contactMethod}<select name="method" value={method} onChange={e=>setMethod(e.target.value)}><option value="email">{t.email}</option><option value="phone">{t.phone}</option></select></label>
        <label>{t[method]}<input key={method} name="contact" type={method==='email'?'email':'tel'} required maxLength="200" autoComplete={preview?'off':method==='email'?'email':'tel'}/></label>
        <label>{t.city}<input name="city" maxLength="120"/></label><label>{t.weddingDate}<input name="date" type="date"/></label>
        <label className="consent"><input name="consent" type="checkbox" required/>{preview?t.consentPreview:t.consentLive}</label>
        {status && <p role="alert" className="form-error">{status==='conflict'?t.invalid:t[status] || t.invalid}</p>}
        <button className="btn" disabled={busy}>{busy?t.savePending:t.sendInquiry}</button>
      </form>}</section>}</div>
  </main>;
}
