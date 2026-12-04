import path from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {randomBytes,randomUUID} from 'node:crypto';
import mongoose from 'mongoose';
import {connect,Wedding,Household,Inquiry,seed,totals} from '../server/store.mjs';
import {digest,kitData,readJson,root} from '../server/content.mjs';

function csv(table,headers) {
  const cell=value=>{
    let s=String(value ?? '');
    if (/^[\s]*[=+@-]|^[\t\r\n]/.test(s)) s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  return '\ufeff'+[headers,...table.map(row=>headers.map(k=>row[k]))].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
const [command,...args]=process.argv.slice(2);
const local=args.includes('--local');
const params=args.filter(v=>v!=='--local');
const uri=local?'mongodb://127.0.0.1:27029/ek_j_dori':process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ek_j_dori';
const folder=path.join(root,'private');
async function output(stem,ext,body) {
  await mkdir(folder,{recursive:true});
  const target=path.join(folder,stem+'-'+randomUUID()+ext);
  await writeFile(target,body,{flag:'wx',mode:0o600});
  return target;
}
async function findWedding(slug) {
  const w=await Wedding.findOne({slug}).lean();
  if(!w) throw Error('Unknown wedding. Seed the reviewed wedding first.');
  return w;
}
async function importHouseholds(file) {
  const source=await readJson(file);
  const w=await findWedding(source.weddingSlug);
  const ids=new Set(w.content.events.filter(e=>e.visibility!=='private').map(e=>e.id));
  const keys=new Set();
  const updates=[];
  if(!Array.isArray(source.households)) throw Error('Expected households array');
  for (const h of source.households) {
    if (!/^[\w-]{1,80}$/.test(h.householdKey) || keys.has(h.householdKey) || !Number.isInteger(h.maxParty) || h.maxParty<1 || h.maxParty>100 || typeof h.displayName!=='string' || !h.displayName.trim() || h.displayName.length>100 || !Array.isArray(h.allowedEventIds) || !h.allowedEventIds.every(id=>ids.has(id))) throw Error('Check the household key, cap, name and event IDs.');
    keys.add(h.householdKey);
    const filter={weddingId:w._id,householdKey:h.householdKey};
    const existing=await Household.findOne(filter).lean();
    const allowedEventIds=[...new Set(h.allowedEventIds)];
    if(existing?.reply?.answers.some(a=>a.attending && (!allowedEventIds.includes(a.eventId) || a.partySize>h.maxParty))) throw Error('An existing reply exceeds the proposed invitation. Resolve it with the household first.');
    updates.push({filter:{...filter,revision:existing?.revision ?? 0},existing,values:{displayName:h.displayName.trim(),maxParty:h.maxParty,allowedEventIds,mode:w.content.mode}});
  }
  for(const {filter,existing,values} of updates) {
    if(existing && existing.displayName===values.displayName && existing.maxParty===values.maxParty && JSON.stringify(existing.allowedEventIds)===JSON.stringify(values.allowedEventIds)) continue;
    const change=existing?{$set:values,$inc:{revision:1}}:{$set:values};
    const result=await Household.updateOne(filter,change,{upsert:!existing});
    if(!result.matchedCount && !result.upsertedCount) throw Error('A household changed during import. Rerun the import.');
  }
  console.log('Imported '+updates.length+' household records.');
}
async function run() {
  await connect(uri);
  if(command==='seed') {
    const w=await seed(params[0]?await readJson(params[0]):await kitData('wedding.demo'));
    console.log('Seeded '+w.slug); return;
  }
  if(command==='import') return importHouseholds(params[0]);
  if(command==='invite') {
    const [slug,householdKey]=params,w=await findWedding(slug);
    const url=new URL(process.env.PUBLIC_ORIGIN);
    if(w.content.mode!=='live' || url.protocol!=='https:') throw Error('Live invitations require an HTTPS public origin and a live wedding.');
    const h=await Household.findOne({weddingId:w._id,householdKey}).lean();
    if(!h || h.inviteSecretHash) throw Error('Choose an imported household that has no invitation link yet.');
    const secret=randomBytes(32).toString('base64url');
    const target=await output('invite','.txt',url.origin+'/w/'+w.slug+'#token='+secret+'\n');
    const saved=await Household.updateOne({_id:h._id,inviteSecretHash:null},{$set:{inviteSecretHash:digest(secret)}});
    if(!saved.modifiedCount) throw Error('An invitation was issued concurrently. The newly written file is inactive.');
    console.log('Private invitation saved to '+target); return;
  }
  if(command==='headcounts') {
    const w=await findWedding(params[0] || 'ek-j-dori');
    const households=await Household.find({weddingId:w._id,mode:w.content.mode,$or:[{expiresAt:null},{expiresAt:{$gt:new Date()}}]}).lean();
    console.log(await output(w.slug+'-'+w.content.mode+'-headcounts','.csv',csv(totals(w.content,households),['event','people','attending','declining','pending']))); return;
  }
  if(command==='enquiries') {
    const mode=params[0];
    if(!['preview','live'].includes(mode)) throw Error('Specify preview or live.');
    const records=await Inquiry.find({mode}).lean();
    console.log(await output(mode+'-enquiries','.csv',csv(records,['mode','name','method','contact','city','date','consentAt','createdAt']))); return;
  }
  throw Error('Expected seed, import, invite, headcounts or enquiries.');
}
try {await run();} catch(err) {console.error(err.message);process.exitCode=1;} finally {await mongoose.disconnect();}
