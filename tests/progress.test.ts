import {expect,it} from 'vitest';
import {dateKey,dueKeys,empty,orderFor,parseProgress,recordAnswer,saveCopies,schedule,snapshots} from '../src/lib/progress';
import {catalog} from '../src/lib/lessons/catalog';

it('日付は端末の現地時間で計算し、年越し・失敗後の翌日・復習期限を区別する',()=>{
 const now=new Date(2026,11,31,23,30);
 const p=empty();
 const one=p.cards['lesson-1/vocabulary/word-1']=schedule(undefined,true,now);
 const two=p.cards['lesson-2/vocabulary/word-1']=schedule(one,false,now);
 expect(one.due).toBe('2027-01-03');
 expect(two.due).toBe('2027-01-01');
 expect(dueKeys(p,'2027-01-02')).toEqual(['lesson-2/vocabulary/word-1']);
 expect(schedule(one,true,now).due).toBe('2027-01-07');
});
it('選び直しても最初の誤答と翌日の再出題が残る。解説先読みも別に記録',()=>{
 const p=empty(),key='lesson-26/quiz/quiz-1';
 recordAnswer(p,key,1,false,false);
 recordAnswer(p,key,0,true,false);
 expect(p.answers[key]).toEqual({first:1,last:0,correct:false,peeked:false});
 expect(p.cards[key].due).toBe(dateKey(1));
 recordAnswer(p,'lesson-26/quiz/quiz-2',1,true,true);
 expect(p.cards['lesson-26/quiz/quiz-2'].level).toBe(0);
 expect(parseProgress(JSON.stringify(p))).toEqual(p);
});
it('途中再開時に順序を保ち、並べ替え後も全問で正答を元の選択肢に対応させる',()=>{
 for(const {quiz} of catalog)for(const q of quiz){
  const order=orderFor(q.id,q.options.length,0);
  expect(order).toEqual(orderFor(q.id,q.options.length,0));
  expect(order).not.toEqual(orderFor(q.id,q.options.length,1));
  expect([...order].sort()).toEqual(q.options.map((_,i)=>i));
  expect(q.options[order[order.indexOf(q.correctIndex)]]).toBe(q.options[q.correctIndex]);
 }
});
it('毎回3世代を交代で保存し、破損した本体と最新の控えを飛ばせる',()=>{
 const values=new Map<string,string>();
 const storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>values.set(k,v)};
 for(let i=1;i<=9;i++)saveCopies(storage,{...empty(),saved:i});
 expect(values.size).toBe(4);
 expect(snapshots(storage).map(s=>s.saved)).toEqual([9,9,8,7]);
 for(const [k,v] of values)if(JSON.parse(v).saved===9)values.set(k,'***');
 expect(snapshots(storage)[0].saved).toBe(8);
});
it('形式が異なるファイル、外部URL、範囲外の番号、巨大入力は復元しない',()=>{
 for(const patch of [{format:'kotoba-2'},{place:{lesson:'https://example.com',section:'quiz',label:'bad'}},{rounds:{lesson:-1}},{cards:{'bad':{}}}]){
  expect(()=>parseProgress(JSON.stringify({...empty(),...patch}))).toThrow();
 }
 expect(()=>parseProgress(' '.repeat(500001))).toThrow();
});
