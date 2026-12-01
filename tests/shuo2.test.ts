import {it,expect} from 'vitest';
import {render} from 'svelte/server';
import {findLesson} from '../src/lib/lessons/catalog';
import {validateBundle} from '../src/lib/schemas/lesson';
import Practice from '../src/lib/components/Practice.svelte';

const bundle=findLesson('shuo-hanyu-upper-lesson-2')!;
const {lesson,review,quiz}=bundle;
it('第2課の写真p.11–21の本文25発話・生詞25語と固有名詞1語を収録する',()=>{
 expect(lesson.number).toBe(2);
 expect(lesson.sections.dialogue).toHaveLength(25);
 expect(lesson.sections.dialogue[12].sentences[0].zh).toBe('坐公共汽车上班吗？');
 expect(lesson.sections.dialogue.at(-1)?.sentences[0].zh).toContain('老师在假期里还要备课');
 expect(lesson.sections.vocabulary).toHaveLength(26);
 expect(lesson.sections.vocabulary.at(-1)?.id).toBe('word-spring-festival');
 expect(lesson.sources).toHaveLength(6);
});
it('注釈4項目の全28例文、目的語の語順a〜d、動作後の経過時間も保持する',()=>{
 expect(lesson.grammarGroups).toHaveLength(4);
 expect(lesson.sections.grammar).toHaveLength(11);
 expect(lesson.sections.grammar.flatMap(i=>i.sentences)).toHaveLength(28);
 const variants=lesson.sections.grammar.find(i=>i.id==='grammar-1-d')!;
 expect(variants.sentences.map(s=>s.zh)).toEqual([
  '你等王林一会儿吧。','你等一会儿王林吧。',
  '我找了王老师半天，也没找到。','我找了半天王老师，也没找到。'
 ]);
 expect(lesson.sections.grammar.find(i=>i.id==='grammar-1-elapsed')?.sentences).toHaveLength(2);
});
it('練習45小問、練習2(1)の会話3組と出退勤の2問、練習5の11空欄を保持する',()=>{
 expect(lesson.sections.practice).toHaveLength(45);
 expect(lesson.practiceGroups.map(g=>g.itemIds.length)).toEqual([6,7,13,6,8,4,1]);
 const first=lesson.sections.practice.find(i=>i.id==='practice-2-1')!;
 expect(first.sentences).toHaveLength(3);expect(first.exercise!.answers).toHaveLength(3);
 expect(first.exercise!.answers[2].zh).toBe('他上午几点上班？下午几点下班？');
 const fill=lesson.sections.practice.filter(i=>i.id.startsWith('practice-5-'));
 expect(fill.flatMap(i=>i.sentences.flatMap(s=>s.zh?.match(/＿+/g)??[]))).toHaveLength(11);
 const options=lesson.sections.practice.filter(i=>i.id.startsWith('practice-4-'));
 expect(options).toHaveLength(6);
 for(const item of options)expect(item.sentences[0].zh?.match(/／/g)).toHaveLength(2);
});
it('4組8文の見本を(1)(4)(8)(11)の前に表示し、2つの語群14語を保持する',()=>{
 const models=lesson.practiceGroups[2].exampleSets!;
 expect(models.map(s=>s.beforeItemId)).toEqual(['practice-3-1','practice-3-4','practice-3-8','practice-3-11']);
 expect(models.flatMap(s=>s.sentences)).toHaveLength(8);
 const {body}=render(Practice,{props:{lesson}});
 for(const set of models)expect(body.indexOf(set.sentences[0].zh!)).toBeLessThan(body.indexOf(`data-item-id="${set.beforeItemId}"`));
 expect(body.match(/教科書の見本/g)).toHaveLength(4);
 expect(lesson.practiceGroups.filter(g=>g.wordBank).map(g=>g.wordBank!.length)).toEqual([10,4]);
});
it('会話・語順の別形・見本・語群の欠落を照合表で拒否する',()=>{
 for(const type of ['dialogue','variant','model','bank']){
  const copy=structuredClone(lesson);
  if(type==='dialogue')copy.sections.dialogue.pop();
  if(type==='variant')copy.sections.grammar.find(i=>i.id==='grammar-1-d')!.sentences.pop();
  if(type==='model')copy.practiceGroups[2].exampleSets!.pop();
  if(type==='bank')copy.practiceGroups[5].wordBank!.pop();
  expect(()=>validateBundle(copy,review,quiz)).toThrow();
 }
});
it('第1課とは異なる第2課の公式音声を使い、模範解答をAIとして区別する',()=>{
 expect(lesson.audio?.officialPage).toBe('https://www.blcup.com/Res/ResInfo?rid=52113');
 expect(lesson.audio?.sourceUrl).not.toBe(findLesson('shuo-hanyu-upper-lesson-1')?.lesson.audio?.sourceUrl);
 for(const item of lesson.sections.practice){
  expect(item.exercise!.tokens.length).toBeGreaterThan(0);
  for(const s of item.exercise!.answers){expect(s.origin).toBe('ai');expect(s.status).toBe('supplement');}
 }
 for(const item of Object.values(lesson.sections).flat())for(const s of [...item.sentences,...item.exercise?.answers??[]])if(s.status!=='needs-review'){
  expect(s.pinyin).not.toMatch(/[a-zü]+[1-5]\b/i);
  expect(s.pinyin).not.toContain('＿＿');
 }
});
