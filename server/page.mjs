const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderPage(template, boot, studio, origin) {
  const w=boot.wedding;
  const url=origin+(studio?'/studio/':'/w/')+w.slug;
  const title=studio?'Ek J Dori · Invitation Studio':w.share.title.gu+' · '+w.share.title.en;
  const description=w.share.message.gu+' '+w.share.message.en;
  const hero=w.events.find(e=>e.id===w.tradition.muhuratEventId);
  const venue=w.venues.find(v=>v.id===hero?.venueId);
  const fallback=[w.hosts.gu,hero && new Intl.DateTimeFormat('gu-IN',{dateStyle:'long',timeStyle:'short',timeZone:w.timeZone}).format(new Date(hero.start)),venue?.name.gu,venue?.city.gu].filter(Boolean).join(' · ');
  const tags={'og:type':'website','og:title':title,'og:description':description,'og:url':url,'og:image':origin+w.media.baseUrl+w.media.share,'og:image:width':'1200','og:image:height':'630','og:locale':'gu_IN'};
  const preload=!studio && !boot.staticDemo ? '<link rel="preload" as="image" href="'+escapeHtml(w.media.baseUrl+w.media.poster)+'">' : '';
  const metadata='<title>'+escapeHtml(title)+'</title><link rel="canonical" href="'+escapeHtml(url)+'"><meta name="description" content="'+escapeHtml(description)+'">'+
    Object.entries(tags).map(([key,val])=>'<meta property="'+key+'" content="'+escapeHtml(val)+'">').join('')+preload;
  const data=JSON.stringify(boot).replace(/</g,'\\u003c');
  return template.replace('<!--meta-->',()=>metadata)
    .replace('<!--boot-->',()=>'<script id="boot" type="application/json">'+data+'</script>')
    .replace('<!--fallback-->',()=>'<h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(fallback)+'</p>');
}
