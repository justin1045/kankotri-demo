import React,{useRef,useState} from 'react';
import {api,formatInviteShare,newKey} from './copy.js';

function GuestLinkBuilder({w,t,lang}) {
  const [guest,setGuest]=useState('');
  const [companion,setCompanion]=useState('family');
  const [copied,setCopied]=useState('');
  const clean=guest.replace(/\s+/g,' ').trim().slice(0,42);
  const base=(typeof window!=='undefined'?window.location.origin:'')+'/w/'+w.slug;
  const query=clean?new URLSearchParams({to:clean,...(companion?{with:companion}:{})}).toString():'';
  const inviteUrl=query?base+'?'+query:base;
  const suffix=companion==='family'?t.withFamily:companion==='couple'?t.withCouple:companion==='solo'?t.withSolo:'';
  const greeting=clean?[t.addressedPrefix,clean,suffix].filter(Boolean).join(' '):'';
  const sharePkg=formatInviteShare(w,t,lang,{greeting,url:inviteUrl});

  async function copyValue(value,kind) {
    setCopied('');
    try { await navigator.clipboard.writeText(value); setCopied(kind); }
    catch { setCopied('manual'); }
  }

  return <section className="inquiry guest-builder" aria-label={t.personalizeTitle}>
    <h2>{t.personalizeTitle}</h2>
    <p>{t.personalizeHelp}</p>
    <div className="builder-fields">
      <label>{t.guestNameLabel}<input value={guest} onChange={e=>{setGuest(e.target.value);setCopied('');}} maxLength={42} placeholder={t.guestPlaceholder}/></label>
      <label>{t.guestCompanion}
        <select value={companion} onChange={e=>{setCompanion(e.target.value);setCopied('');}}>
          <option value="family">{t.withFamily}</option>
          <option value="couple">{t.withCouple}</option>
          <option value="solo">{t.withSolo}</option>
          <option value="">{t.companionNone}</option>
        </select>
      </label>
    </div>
    {greeting && <p className="builder-preview"><span>{t.personalPreview}</span> <strong>{greeting}</strong></p>}
    <code className="builder-url">{inviteUrl}</code>
    <div className="share-card-preview" aria-label={t.sharePreviewHeading}>
      <p className="share-preview-kicker">{t.sharePreviewHeading}</p>
      <div className="link-unfurl">
        <img width="1200" height="630" src={w.media.baseUrl+w.media.share} alt={w.share.title[lang]}/>
        <div className="link-unfurl-meta">
          <strong>{w.share.title[lang]}</strong>
          <span>{[sharePkg.when,sharePkg.where].filter(Boolean).join(' · ')}</span>
          <small>{typeof window!=='undefined'?window.location.host:'kankotri-demo.vercel.app'}</small>
        </div>
      </div>
      <pre className="share-note-preview">{sharePkg.noteOnly}</pre>
    </div>
    <div className="builder-actions">
      <a className="btn" href={'https://wa.me/?text='+encodeURIComponent(sharePkg.text)} target="_blank" rel="noopener noreferrer">{t.sendPersonalWhatsApp} ↗</a>
      <button type="button" className="btn-secondary" onClick={()=>copyValue(sharePkg.text,'invite')}>{t.copyPersonalInvite}</button>
      <button type="button" className="btn-secondary" onClick={()=>copyValue(inviteUrl,'link')}>{t.copyPersonalLink}</button>
    </div>
    {(copied==='link' || copied==='invite') && <p role="status" className="success">{copied==='invite'?t.copyInviteDone:t.copyDone}</p>}
    {copied==='manual' && <label className="manual-share">{t.copyManual}<input readOnly value={sharePkg.text} onFocus={e=>e.target.select()}/></label>}
  </section>;
}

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
      <div className="studio-side">
        <GuestLinkBuilder w={w} t={t} lang={lang}/>
        {staticDemo?<img className="studio-poster" src={w.media.baseUrl+w.media.poster} width="720" height="1280" loading="lazy" alt={w.title[lang]}/>:<section id="enquiry" className="inquiry"><h2>{t.inquiry}</h2><p>{preview?t.previewHelp:t.liveHelp}</p>
      {done?<p role="status" className="success">{t[status]}</p>:<form onSubmit={send}>
        <label>{t.person}<input name="name" required maxLength="100" autoComplete={preview?'off':'name'}/></label>
        <label>{t.contactMethod}<select name="method" value={method} onChange={e=>setMethod(e.target.value)}><option value="email">{t.email}</option><option value="phone">{t.phone}</option></select></label>
        <label>{t[method]}<input key={method} name="contact" type={method==='email'?'email':'tel'} required maxLength="200" autoComplete={preview?'off':method==='email'?'email':'tel'}/></label>
        <label>{t.city}<input name="city" maxLength="120"/></label><label>{t.weddingDate}<input name="date" type="date"/></label>
        <label className="consent"><input name="consent" type="checkbox" required/>{preview?t.consentPreview:t.consentLive}</label>
        {status && <p role="alert" className="form-error">{status==='conflict'?t.invalid:t[status] || t.invalid}</p>}
        <button className="btn" disabled={busy}>{busy?t.savePending:t.sendInquiry}</button>
      </form>}</section>}</div></div>
  </main>;
}
