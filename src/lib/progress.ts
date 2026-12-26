import { z } from 'zod';
import { get, writable } from 'svelte/store';
import { sectionKeys } from './schemas/lesson';

const id = z.string().regex(/^[a-zA-Z0-9_-]{1,120}$/);
const day = z.iso.date();
const index = z.number().int().min(0).max(99);
const place = z.object({
  lesson: id, section: z.enum([...sectionKeys, 'quiz']), item: id.optional(), label: z.string().max(180)
}).strict();
const card = z.object({
  due: day, level: z.number().int().min(0).max(4), reviews: z.number().int().nonnegative()
}).strict();
const answer = z.object({ first: index, last: index, correct: z.boolean(), peeked: z.boolean() }).strict();
const key = z.string().regex(/^[\w-]+\/(quiz|vocabulary)\/[\w-]+$/);
const schema = z.object({
  format: z.literal('kotoba-1'), saved: z.number().int().nonnegative().max(8640000000000000),
  place: place.optional(), days: z.array(day).max(4000), cards: z.record(key, card),
  answers: z.record(key, answer), peeked:z.record(key,z.boolean()).default({}), rounds: z.record(id,z.number().int().nonnegative()),
  speed: z.union([z.literal(.75),z.literal(.85),z.literal(1),z.literal(1.25),z.literal(1.5)])
}).strict();
export type Progress = z.infer<typeof schema>;
export type Place = z.infer<typeof place>;
export const empty = ():Progress => ({format:'kotoba-1',saved:0,days:[],cards:{},answers:{},peeked:{},rounds:{},speed:1});
export const progress = writable(empty());
export const ready = writable(false);
export const warning = writable('');
export const fileStatus = writable('');
export const today = writable(dateKey());

export function dateKey(offset=0, when=new Date()){
  const d = new Date(when);
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
export function schedule(old:Progress['cards'][string]|undefined,success:boolean,now=new Date()){
  const level = success ? Math.min((old?.level ?? 0)+1,4) : 0;
  return { level, due: dateKey([1,3,7,14,30][level],now), reviews:(old?.reviews??0)+1 };
}
export function recordAnswer(p:Progress,key:string,choice:number,correct:boolean,peeked:boolean){
  const old = p.answers[key];
  if(old) { old.last=choice; return; }
  p.answers[key]={first:choice,last:choice,correct,peeked};
  p.cards[key]=schedule(p.cards[key],correct&&!peeked);
}
export function dueKeys(p:Progress,now:string){
  return Object.keys(p.cards).filter(k=>p.cards[k].due<=now).sort((a,b)=>p.cards[a].due.localeCompare(p.cards[b].due));
}

// Use original option indexes for grading, including when the displayed order changes.
export function orderFor(id:string,count:number,round:number){
  let seed=17;
  for(const c of id) seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  seed=(Math.imul(seed,2654435761) ^ (seed>>>16))>>>0;
  const order=Array.from({length:count},(_,i)=>i);
  for(let i=count-1;i>0;i--){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  // Rotate the shuffled order so two consecutive rounds always differ.
  const cut=round%count;
  return order.slice(cut).concat(order.slice(0,cut));
}
const current='kotoba.study.v1';
const backups=[0,1,2].map(i=>current+'.copy.'+i);
export function parseProgress(value:string):Progress{
  if(value.length>500000) throw Error('size');
  return schema.parse(JSON.parse(value));
}
export function snapshots(storage:Pick<Storage,'getItem'|'setItem'>){
  const rows:Progress[]=[];
  for(const k of [current,...backups]){
    const raw=storage.getItem(k);
    if(!raw)continue;
    try{rows.push(parseProgress(raw));}catch{ /* Skip an incomplete or incompatible copy. */ }
  }
  return rows.sort((a,b)=>b.saved-a.saved);
}
export function saveCopies(storage:Pick<Storage,'getItem'|'setItem'>,p:Progress){
  const raw=JSON.stringify(p);
  parseProgress(raw);
  // Commit a separate full snapshot on every change. Replace the oldest copy first.
  const stamp=(k:string)=>{try{return parseProgress(storage.getItem(k)??'').saved;}catch{return 0;}};
  const slot=[...backups].sort((a,b)=>stamp(a)-stamp(b))[0];
  storage.setItem(current,raw);
  storage.setItem(slot,raw);
}

// OPFS keeps one JSON file per weekday, separate from the immediate undo history.
async function directory(){
  const root=await navigator.storage.getDirectory();
  return root.getDirectoryHandle('kotoba-study-v1',{create:true});
}
const fileName=(day:number)=>'day-'+day+'.json';
export async function history(){
  const versions:Progress[]=[];
  try{versions.push(...snapshots(localStorage));}catch{/* Storage may be disabled. */}
  try{
    const dir=await directory();
    for(let i=0;i<7;i++){
      try{
        const file=await (await dir.getFileHandle(fileName(i))).getFile();
        versions.push(parseProgress(await file.text()));
      }catch{/* Missing or damaged day. */}
    }
  }catch{/* Local copies remain available on older browsers. */}
  return [...new Map(versions.map(p=>[p.saved,p])).values()].sort((a,b)=>b.saved-a.saved);
}
let writing=Promise.resolve();
function mirror(p:Progress){
  writing=writing.then(async()=>{
    const dir=await directory();
    const file=await dir.getFileHandle(fileName(new Date(p.saved).getDay()),{create:true});
    const out=await file.createWritable();
    try{await out.write(JSON.stringify(p));await out.close();}
    catch(e){await out.abort().catch(()=>{});throw e;}
    fileStatus.set('日別ファイルにも保存済み');
  }).catch(()=>fileStatus.set('この環境では日別ファイルを保存できません。'));
}
let dirty=false;
function sync(){
  today.set(dateKey());
  if(dirty)return;
  try{
    const p=snapshots(localStorage)[0];
    if(p && p.saved>get(progress).saved)progress.set(p);
  }catch{warning.set('端末の保存領域を利用できません。');}
}
export function startProgress(){
  sync();
  if(!get(progress).saved){
    void history().then(rows=>{
      if(rows.length && !get(progress).saved){
        progress.set(rows[0]);
        try{saveCopies(localStorage,rows[0]);}catch{warning.set('端末の保存領域を利用できません。');}
        fileStatus.set('日別ファイルから記録を読み込みました。');
      }
      ready.set(true);
    });
  }else ready.set(true);
  window.addEventListener('storage',sync);
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',sync);
  const timer=setInterval(()=>today.set(dateKey()),60000);
  return ()=>{clearInterval(timer);window.removeEventListener('storage',sync);window.removeEventListener('pageshow',sync);document.removeEventListener('visibilitychange',sync);};
}
let asked=false;
export function change(edit:(p:Progress)=>void,study=true){
  sync();
  const p=structuredClone(get(progress));
  edit(p);
  if(study&&!p.days.includes(dateKey()))p.days=[...p.days.slice(-3999),dateKey()];
  p.saved=Math.max(Date.now(),get(progress).saved+1);
  progress.set(p);
  try{
    saveCopies(localStorage,p);
    dirty=false;
    warning.set('');
  }catch{
    dirty=true;
    warning.set('自動保存を完了できませんでした。学習記録からファイルを保存してください。');
  }
  if(!asked){asked=true;navigator.storage?.persist?.().catch(()=>{});}
  mirror(p);
}
export function remember(place:Place){
  if(JSON.stringify(get(progress).place)!==JSON.stringify(place)||!get(progress).days.includes(dateKey())){
    change(p=>p.place=place);
  }
}
