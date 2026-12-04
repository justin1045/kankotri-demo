import mongoose from 'mongoose';
import { randomBytes, randomUUID } from 'node:crypto';
import { canonicalReply, checkFilm, closed, digest, eligible, kitData, requireValue, validateWedding } from './content.mjs';

const {Schema} = mongoose;
const settings = {versionKey:false, bufferCommands:false};
const weddingSchema = new Schema({slug:{type:String,unique:true}, content:Schema.Types.Mixed},settings);
const householdSchema = new Schema({
  weddingId:Schema.Types.ObjectId, mode:String, householdKey:String, displayName:String, allowedEventIds:[String], maxParty:Number,
  inviteSecretHash:String, expiresAt:Date, revision:{type:Number,default:0}, reply:Schema.Types.Mixed, receipts:{type:[Schema.Types.Mixed],default:[]}
},settings);
householdSchema.index({weddingId:1, householdKey:1},{unique:true});
householdSchema.index({weddingId:1, inviteSecretHash:1},{unique:true,partialFilterExpression:{inviteSecretHash:{$type:'string'}}});
householdSchema.index({expiresAt:1},{expireAfterSeconds:0});
const sessionSchema = new Schema({digest:{type:String,unique:true},weddingId:Schema.Types.ObjectId,householdId:Schema.Types.ObjectId,expiresAt:{type:Date,expires:0}},settings);
const inquirySchema = new Schema({requestKey:{type:String,unique:true},fingerprint:String,name:String,method:String,contact:String,city:String,date:String,mode:String,consentAt:Date,createdAt:Date},settings);
export const Wedding = mongoose.model('Wedding',weddingSchema);
export const Household = mongoose.model('Household',householdSchema);
export const GuestSession = mongoose.model('GuestSession',sessionSchema);
export const Inquiry = mongoose.model('Inquiry',inquirySchema);
export async function connect(uri) {
  await mongoose.connect(uri,{serverSelectionTimeoutMS:3500, socketTimeoutMS:8000});
  await Promise.all([Wedding,Household,GuestSession,Inquiry].map(m=>m.init()));
}
export async function seed(w) {
  validateWedding(w);
  await checkFilm(w);
  const old = await Wedding.findOne({slug:w.slug}).lean();
  requireValue(!old || old.content.mode === w.mode,409,'mode');
  return Wedding.findOneAndUpdate({slug:w.slug,'content.mode':w.mode},{$set:{content:w}},{upsert:true,returnDocument:'after'}).lean();
}
export async function seedDemo() { return seed(await kitData('wedding.demo')); }
export async function newSession(wid,h) {
  const secret = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Math.min(Date.now()+30*86400000,h.expiresAt?.getTime() ?? Infinity));
  await GuestSession.create({digest:digest(secret),weddingId:wid,householdId:h._id,expiresAt});
  return {secret,expiresAt};
}
export async function demoHousehold(wedding) {
  const w = wedding.content;
  requireValue(w.mode === 'demo',403,'invite');
  return Household.create({weddingId:wedding._id,mode:'demo',householdKey:randomUUID(),allowedEventIds:w.events.filter(e=>e.visibility==='public').map(e=>e.id),maxParty:w.rsvp.demoMaxParty,expiresAt:new Date(Date.now()+30*86400000)});
}
export function replyView(w,h) {
  const ids = eligible(w,h).map(e=>e.id);
  const reply = h.reply && {...h.reply,answers:h.reply.answers.filter(a=>ids.includes(a.eventId))};
  return {revision:h.revision,reply:reply || null,eligibleEventIds:ids,maxParty:h.maxParty,closed:closed(w),allowEdits:w.rsvp.allowEdits};
}
export async function saveReply(w,h,body) {
  const reply = canonicalReply(w,h,body);
  const fingerprint = digest(JSON.stringify([body.expectedRevision,reply]));
  function replay(record) {
    const prior = record.receipts.find(r=>r.key===body.requestId);
    if (!prior) return null;
    requireValue(prior.fingerprint===fingerprint,409,'conflict',{latest:replyView(w,record)});
    return replyView(w,{...record,reply:prior.reply,revision:prior.revision});
  }
  const prior = replay(h);
  if (prior) return prior;
  requireValue(!closed(w),410,'closed');
  requireValue(!h.reply || w.rsvp.allowEdits,403,'locked');
  requireValue(h.revision===body.expectedRevision,409,'conflict',{latest:replyView(w,h)});
  const revision = body.expectedRevision+1;
  const updated = await Household.findOneAndUpdate({_id:h._id,weddingId:h.weddingId,revision:body.expectedRevision},
    {$set:{reply},$inc:{revision:1},$push:{receipts:{key:body.requestId,fingerprint,revision,reply}}},{returnDocument:'after'}).lean();
  if (updated) return replyView(w,updated);
  const latest = await Household.findById(h._id).lean();
  requireValue(latest,401,'expired');
  const duplicate = replay(latest);
  if (duplicate) return duplicate;
  requireValue(false,409,'conflict',{latest:replyView(w,latest)});
}
export async function saveInquiry(body,mode) {
  const clean = (name,max,required=false) => {
    const v=body[name] ?? '';
    requireValue(typeof v==='string' && v.trim().length<=max && (!required || v.trim()),422,'invalid');
    return v.trim();
  };
  const name=clean('name',100,true), contact=clean('contact',200,true), city=clean('city',120), date=clean('date',10);
  const method=body.method;
  requireValue((method==='email' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) || (method==='phone' && /^\+?[\d ()-]{7,25}$/.test(contact) && contact.replace(/\D/g,'').length>=7),422,'contact');
  requireValue(!date || (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date)),422,'invalid');
  requireValue(body.mode===mode && body.consent===true && typeof body.requestKey==='string' && /^[\w-]{16,80}$/.test(body.requestKey),422,'invalid');
  const value={mode,name,method,contact,city,date};
  const fingerprint=digest(JSON.stringify(value));
  const requestKey=mode+'.'+body.requestKey;
  try {
    await Inquiry.create({...value,requestKey,fingerprint,consentAt:new Date(),createdAt:new Date()});
  } catch(error) {
    if (error.code!==11000) throw error;
    const prior=await Inquiry.findOne({requestKey}).lean();
    requireValue(prior?.fingerprint===fingerprint,409,'conflict');
  }
  return {mode,recorded:true};
}
export function totals(w,households) {
  return w.events.filter(e=>e.rsvp && e.visibility!=='private').map(e=>{
    const invited=households.filter(h=>h.mode===w.mode && h.allowedEventIds.includes(e.id));
    const answers=invited.map(h=>h.reply?.answers.find(a=>a.eventId===e.id)).filter(Boolean);
    return {event:e.id,people:answers.reduce((sum,a)=>sum+a.partySize,0),attending:answers.filter(a=>a.attending).length,declining:answers.filter(a=>!a.attending).length,pending:invited.length-answers.length};
  });
}
