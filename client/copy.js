import base from '../Ek-J-Dori-MERN-Kit/kankotri-kit/data/ui.json';
import {coverLabels} from './cover-copy.js';
import keepsakeCopy from './keepsake-copy.js';

const more = {
  shortRsvp:['હાજરી','RSVP'],
  skip:['વિગતો પર જાઓ','Skip to wedding details'], language:['ભાષા','Language'], invitation:['લગ્ન કંકોત્રી','Wedding invitation'],
  family:['નિમંત્રક','With love from'], and:['અને','and'], with:['સાથે','with'], parents:['માતા–પિતા','Parents'],
  ceremony:['લગ્ન મુહૂર્ત','Ceremony time'], date:['તારીખ','Date'], programme:['પ્રસંગોની રૂપરેખા','Wedding programme'],
  localTime:['તમામ સમય ભારતીય પ્રમાણ સમય મુજબ','All times in India Standard Time'], fictional:['કાલ્પનિક લગ્નનો નમૂનો','A fictional wedding invitation'],
  directionsPending:['સ્થળની ચકાસણી પછી રસ્તાની લિંક મળશે.','Directions will appear once the entrance is verified.'],
  empty:['હાલ કોઈ પ્રસંગની વિગતો ઉપલબ્ધ નથી.','The programme has no scheduled events yet.'],
  copyDone:['કંકોત્રીની લિંક કૉપી થઈ.','Invitation link copied.'], copyManual:['આ લિંક કૉપી કરો','Copy this link'],
  close:['બંધ કરો','Close'], retry:['ફરી પ્રયાસ કરો','Try again'], loading:['એક ક્ષણ…','One moment…'],
  unavailable:['હમણાં જોડાણ થઈ શક્યું નથી. ફરી પ્રયાસ કરો.','The service is unavailable. Please try again.'],
  missing:['આ કંકોત્રી મળી નથી.','This invitation could not be found.'], invite:['હાજરી માટે પરિવારની અંગત લિંક ખોલો.','Open your personal family link to reply.'],
  expired:['તમારી લિંક અથવા સત્રની મુદત પૂરી થઈ છે. પરિવારની અંગત લિંક ફરી ખોલો.','Your invitation or session has expired. Reopen your family link.'],
  conflict:['બીજી જગ્યાએ જવાબ બદલાયો છે. છેલ્લો સાચવેલો જવાબ તપાસો અને તમારા ફેરફાર ફરી મોકલો.','Your reply changed in another tab. Review the saved reply below before sending your changes.'],
  locked:['સાચવેલા જવાબમાં ફેરફાર બંધ છે.','Edits to this reply are closed.'], limited:['ઘણા પ્રયાસો થયા છે. થોડી વાર પછી ફરી પ્રયાસ કરો.','Please wait a little before trying again.'],
  invalid:['આ વિગતો તપાસીને ફરી મોકલો.','Check the details and try again.'], badName:['કૃપા કરીને નામ લખો (૧૦૦ અક્ષર સુધી).','Enter a name of up to 100 characters.'],
  answers:['દરેક પ્રસંગનો જવાબ અને મહેમાનોની સંખ્યા તપાસો.','Choose an answer for each event and check the guest counts.'],
  meals:['ભોજનની કુલ સંખ્યા મહેમાનો જેટલી હોવી જોઈએ.','Meal counts must add up to the guest count.'],
  demoSession:['આ નમૂનામાં કાલ્પનિક નામ વાપરો. જવાબ આ બ્રાઉઝરમાં ૩૦ દિવસ સુધી ફરી જોઈ શકશો.','Use a fictional name. Reopen your demo reply in this browser for up to 30 days.'],
  previewClock:['નમૂનાની તારીખ ૧ ફેબ્રુઆરી ૨૦૨૭ છે.','The demo uses a preview date of 1 February 2027.'],
  deadline:['જવાબ આપવાની છેલ્લી તારીખ','Please reply by'], max:['દરેક પ્રસંગે મહેમાનોની મર્યાદા','Guest limit per event'],
  savePending:['સાચવી રહ્યા છીએ…','Saving…'], summary:['સાચવેલો જવાબ','Saved reply'], none:['હાજરીનો જવાબ જરૂરી નથી.','No attendance reply is required.'],
  viewDemo:['નમૂનાની કંકોત્રી ખોલો','Open the demo invitation'], studioName:['કંકોત્રી સ્ટુડિયો','Invitation studio'],
  studioHeadline:['તમારી વાતથી શરૂ થતી કંકોત્રી','A wedding invitation that begins with your story'],
  studioIntro:['મીરા અને આરવની કાલ્પનિક કંકોત્રીની શરૂઆત સુરતની બે અગાશીથી થાય છે. તમારી કંકોત્રીની શરૂઆત તમારા બન્નેની કોઈ નાની યાદથી થઈ શકે.','Meera and Aarav’s invitation begins on two Surat rooftops. Yours can begin with a small moment the two of you still remember.'],
  studioHow:['તમારી કંકોત્રીમાં','Inside your invitation'],
  customStory:['તમારી પહેલી વાત','Your first conversation'], customStoryText:['એક યાદ, તમારી ભાષામાં બોલાયેલી એક પંક્તિ અને બે ફોટા સાથે વાર્તાનો પહેલો મુસદ્દો તૈયાર થાય.','A shared memory, a line in your own words and two portraits give us the first draft of your story.'],
  customFamily:['પરિવારની ભાષા','Your family’s words'], customFamilyText:['માતા–પિતાનાં નામ, ટહુકો અને નિમંત્રણનું લખાણ બન્ને ભાષામાં પરિવાર સાથે તપાસીએ.','Your families review the names, invitation verse and welcome in both Gujarati and English.'],
  customPlan:['મહેમાનોની સગવડ','Details for your guests'], customPlanText:['દરેક પ્રસંગનો સમય, સ્થળનું પ્રવેશદ્વાર, આમંત્રિત પરિવારો અને ભોજનની સંખ્યા નક્કી કરીએ.','Confirm the ceremony time, venue entrance, invited households and meal headcounts for each event.'],
  inquiry:['તમારી કંકોત્રી વિશે વાત કરો','Discuss your invitation'], previewHelp:['આ નમૂનામાં કાલ્પનિક નામ અને સંપર્ક આપો. જવાબ ખાનગી ડેમો નોંધમાં સાચવાશે.','Use a fictional name and contact. This preview saves a demo enquiry for review.'],
  liveHelp:['તમારી કંકોત્રી અંગે સંપર્ક કરવા માટે વિગતો આપો.','Leave your details so the studio can contact you about your invitation.'],
  contactMethod:['સંપર્કની રીત','Contact method'], email:['ઈમેલ','Email'], phone:['ફોન','Phone'], city:['શહેર (વૈકલ્પિક)','City (optional)'],
  weddingDate:['લગ્નની તારીખ (વૈકલ્પિક)','Wedding date (optional)'], person:['તમારું નામ','Your name'],
  consentPreview:['મારી કાલ્પનિક વિગતો નમૂના તરીકે સાચવવા સંમતિ આપું છું.','I agree to save these fictional details as a demo enquiry.'],
  consentLive:['મારી કંકોત્રી અંગે સ્ટુડિયો મારો સંપર્ક કરી શકે છે.','I agree to be contacted by the studio about my invitation.'],
  sendInquiry:['વિનંતી મોકલો','Send enquiry'], recorded:['નમૂનાની વિનંતી નોંધાઈ છે.','Demo enquiry recorded.'], realRecorded:['તમારી વિનંતી નોંધાઈ છે.','Your enquiry has been recorded.'],
  contact:['માન્ય સંપર્ક આપો.','Enter a valid contact.'], offlineBanner:['ઇન્ટરનેટ જોડાણ નથી. ફરી જોડાશો પછી જવાબ મોકલી શકશો.','You are offline. Reconnect to send your reply.'],
  elderReading:['અક્ષરનું કદ વધારો અથવા સામાન્ય કરો','Toggle large reading text'],
  navLandmark:['વિભાગો','Invitation sections'],
  navMuhurat:['મુહૂર્ત','Muhurat'],
  navProgramme:['પ્રસંગો','Events'],
  navFilm:['ફિલ્મ','Film'],
  navVenue:['સ્થળ','Venue'],
  navSound:['ધ્વનિ','Sound'],
  personalizeTitle:['મહેમાન માટે વ્યક્તિગત લિંક બનાવો','Create a Personal Guest Link'],
  personalizeHelp:['WhatsApp પર મોકલવા અહીં મહેમાનનું નામ લખો; કંકોત્રીના કવર પર તેમનું નામ સસ્નેહ લખાઈને દેખાશે.','Type a guest or family name below to address the sealed digital envelope in their WhatsApp link.'],
  guestNameLabel:['મહેમાન કે પરિવારનું નામ','Guest or family name'],
  guestPlaceholder:['જેમ કે, શ્રી પરેશભાઈ શાહ','e.g., Shri Pareshbhai Shah'],
  guestCompanion:['આમંત્રણ સ્વરૂપ','Salutation'],
  companionNone:['માત્ર નામ','Name only'],
  copyPersonalLink:['વ્યક્તિગત લિંક કૉપી કરો','Copy link only'],
  copyPersonalInvite:['નિમંત્રણ અને લિંક કૉપી કરો','Copy invite & link'],
  copyInviteDone:['નિમંત્રણ સંદેશ અને લિંક કૉપી થયાં.','Invitation message & link copied.'],
  sharePreviewHeading:['WhatsApp / સોશિયલ પ્રીવ્યૂ કાર્ડ','WhatsApp & link card preview'],
  sendPersonalWhatsApp:['WhatsApp માં મોકલો','Open in WhatsApp'],
  personalPreview:['ખૂલતા પહેલાં કવર પર:','Sealed cover greeting:'],
};
export function labels(lang) {
  return {...Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v[lang]])),
    ...Object.fromEntries(Object.entries({...more,...coverLabels,...keepsakeCopy}).map(([k,v])=>[k,v[lang==='gu'?0:1]]))};
}
export function formatInviteShare(w,t,lang,{greeting,url}={}) {
  const ceremony=w.events.find(event=>event.id===w.tradition?.muhuratEventId);
  const venue=w.venues.find(place=>place.id===ceremony?.venueId);
  const names=w.couple.map(person=>person.name[lang]).join(' '+t.and+' ');
  const invocation=w.tradition?.invocation?.[lang];
  const header=[invocation?(lang==='gu'?'॥ '+invocation+' ॥':invocation):null,greeting||null].filter(Boolean).join('\n');
  const when=ceremony?format(w,ceremony.start,lang,{day:'numeric',month:'long',year:'numeric'})+' · '+clock(w,ceremony.start,lang)+' ('+ceremony.title[lang]+')':null;
  const where=venue?[venue.name[lang],venue.city[lang]].filter(Boolean).join(', '):null;
  const details=[w.title[lang]+' · '+names,when,where].filter(Boolean).join('\n');
  const footer=[w.hosts?.[lang],url].filter(Boolean).join('\n');
  const noteOnly=[header,details,w.hosts?.[lang]].filter(Boolean).join('\n\n');
  const text=[header,details,footer].filter(Boolean).join('\n\n');
  return {text,noteOnly,names,when,where};
}
export function format(w,value,lang,options) {
  return new Intl.DateTimeFormat(lang==='gu'?'gu-IN-u-nu-gujr':'en-IN',{timeZone:w.timeZone,...options}).format(new Date(value));
}
export function clock(w,value,lang) {
  if(lang==='en') return format(w,value,lang,{hour:'numeric',minute:'2-digit',hour12:true}).toUpperCase();
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:w.timeZone,hour:'numeric',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value));
  const part=key=>Number(parts.find(p=>p.type===key).value);
  const hour=part('hour'),minute=part('minute');
  const when=hour<5 || hour>=21?'રાત્રે':hour<12?'સવારે':hour<16?'બપોરે':'સાંજે';
  return when+' '+number(hour%12 || 12,'gu')+':'+minute.toLocaleString('gu-IN-u-nu-gujr',{minimumIntegerDigits:2});
}
export const number = (n,lang) => Number(n).toLocaleString(lang==='gu'?'gu-IN-u-nu-gujr':'en-IN');
export async function api(url,method='GET',body) {
  let response;
  try {
    response=await fetch(url,{method,credentials:'include',cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  } catch { throw Object.assign(new Error('offline'),{code:'offline'}); }
  const data=await response.json().catch(()=>{throw Object.assign(new Error('unavailable'),{code:'unavailable'});});
  if (!response.ok) throw Object.assign(new Error(data.code || 'unavailable'),{code:'unavailable',...data});
  return data;
}
export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(20)),v=>v.toString(16).padStart(2,'0')).join('');
