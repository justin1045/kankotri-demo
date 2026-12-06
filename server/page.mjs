const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderPage(template, boot, studio, origin) {
  const w=boot.wedding;
  const url=origin+(studio?'/studio/':'/w/')+w.slug;
  const title=studio
    ? w.title.gu+' · કંકોત્રી સ્ટુડિયો (Invitation Studio)'
    : w.share.title.gu+' · '+w.share.title.en;
  const hero=w.events.find(e=>e.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(v=>v.id===hero?.venueId);
  const timeGu=hero ? new Intl.DateTimeFormat('gu-IN-u-nu-gujr',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:w.timeZone}).format(new Date(hero.start)) : '';
  const dateGu=hero ? new Intl.DateTimeFormat('gu-IN-u-nu-gujr',{day:'numeric',month:'long',year:'numeric',timeZone:w.timeZone}).format(new Date(hero.start)) : '';
  const timeEn=hero ? new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:w.timeZone}).format(new Date(hero.start)).toUpperCase() : '';
  const dateEn=hero ? new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:w.timeZone}).format(new Date(hero.start)) : '';
  const placeGu=[venue?.name.gu,venue?.city.gu].filter(Boolean).join(', ');
  const placeEn=[venue?.name.en,venue?.city.en].filter(Boolean).join(', ');
  const description=studio
    ? [w.title.gu+' ('+w.title.en+')',dateEn && timeEn ? dateEn+', '+timeEn : null,placeEn,'સુરતની બે અગાશીથી શરૂ થતી ડિજિટલ કંકોત્રી અને મહેમાન લિંક સ્ટુડિયો.'].filter(Boolean).join(' · ')
    : [w.tradition?.invocation?.gu,dateGu && timeGu ? dateGu+', '+timeGu : null,placeGu].filter(Boolean).join(' · ')
      + '. ' + [dateEn && timeEn ? dateEn+', '+timeEn : null,placeEn].filter(Boolean).join(' · ')
      + (w.hosts?.gu ? ' — ' + w.hosts.gu + '.' : '');
  const shareUrl=origin+w.media.baseUrl+w.media.share;
  const imageAlt=w.title.en+' ('+w.title.gu+') — '+w.couple.map(p=>p.name.en).join(' & ')+' handmade cotton wedding invitation with silk dori and wax seal';
  const fallback=[w.hosts.gu,hero && new Intl.DateTimeFormat('gu-IN-u-nu-gujr',{dateStyle:'long',timeStyle:'short',timeZone:w.timeZone}).format(new Date(hero.start)),venue?.name.gu,venue?.city.gu].filter(Boolean).join(' · ');
  const ogTags={
    'og:type':'website',
    'og:site_name':w.title.gu+' · '+w.title.en,
    'og:title':title,
    'og:description':description,
    'og:url':url,
    'og:image':shareUrl,
    ...(shareUrl.startsWith('https://') ? {'og:image:secure_url':shareUrl} : {}),
    'og:image:type':'image/jpeg',
    'og:image:width':'1200',
    'og:image:height':'630',
    'og:image:alt':imageAlt,
    'og:locale':'gu_IN',
    'og:locale:alternate':'en_IN'
  };
  const twitterTags={
    'twitter:card':'summary_large_image',
    'twitter:title':title,
    'twitter:description':description,
    'twitter:image':shareUrl,
    'twitter:image:alt':imageAlt
  };
  const preload=!studio && !boot.staticDemo ? '<link rel="preload" as="image" href="'+escapeHtml(w.media.baseUrl+w.media.poster)+'">' : '';
  const metadata='<title>'+escapeHtml(title)+'</title><link rel="canonical" href="'+escapeHtml(url)+'"><meta name="description" content="'+escapeHtml(description)+'">'+
    Object.entries(ogTags).map(([key,val])=>'<meta property="'+key+'" content="'+escapeHtml(val)+'">').join('')+
    Object.entries(twitterTags).map(([key,val])=>'<meta name="'+key+'" content="'+escapeHtml(val)+'">').join('')+preload;
  const data=JSON.stringify(boot).replace(/</g,'\\u003c');
  return template.replace('<!--meta-->',()=>metadata)
    .replace('<!--boot-->',()=>'<script id="boot" type="application/json">'+data+'</script>')
    .replace('<!--fallback-->',()=>'<h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(fallback)+'</p>');
}
