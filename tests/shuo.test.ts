import {it,expect} from 'vitest';
import {render} from 'svelte/server';
import {readFileSync} from 'node:fs';
import {catalog,findLesson} from '../src/lib/lessons/catalog';
import {validateBundle} from '../src/lib/schemas/lesson';
import AudioPlayer from '../src/lib/components/AudioPlayer.svelte';
import Practice from '../src/lib/components/Practice.svelte';
const bundle=findLesson('shuo-hanyu-upper-lesson-1')!;
const {lesson}=bundle;
const raw=()=>['lesson','review','quiz'].map(name=>JSON.parse(readFileSync(new URL(`../content/lessons/shuo-hanyu-upper-lesson-1/${name}.json`,import.meta.url),'utf8')));
it('既存課のURLを保持し、教材ごとに第1課を区別する',()=>{
 expect(findLesson('lesson-26')?.lesson.bookId).toBe('hanyu301');
 expect(lesson.bookId).toBe('shuo-hanyu-upper');
 expect(catalog.map(entry=>entry.lesson.id)).toEqual(expect.arrayContaining(['lesson-26','shuo-hanyu-upper-lesson-1','shuo-hanyu-upper-lesson-2']));
 const [l,r,q]=raw();l.bookId='hanyu301';expect(()=>validateBundle(l,r,q)).toThrow('課ID');
});
it('写真にある本文16発話・単語24語・注釈4項目の全例文を保持する',()=>{
 expect(lesson.sections.dialogue).toHaveLength(16);expect(lesson.sections.vocabulary).toHaveLength(24);
 expect(lesson.sections.dialogue[10].sentences[0].zh).toContain('经验的。你父亲、母亲');
 expect(lesson.sections.dialogue.at(-1)?.sentences[0].zh).toContain('一名律师');
 expect(lesson.grammarGroups).toHaveLength(4);
 expect(lesson.sections.grammar.flatMap(i=>i.sentences)).toHaveLength(16);
 expect(lesson.sections.grammar[0].sentences.map(s=>s.zh)).toEqual(expect.arrayContaining(['快下雨了，带上伞吧。','快要下雨了，带上伞吧。','要下雨了，带上伞吧。']));
});
it('練習の全小問・2組の会話・11空欄・2つの語群・3組の書き換え見本を保持する',()=>{
 expect(lesson.sections.practice).toHaveLength(44);
 expect(lesson.practiceGroups.map(g=>g.itemIds.length)).toEqual([6,8,11,6,8,4,1]);
 const first=lesson.sections.practice.find(i=>i.id==='practice-2-1')!;
 expect(first.sentences).toHaveLength(2);expect(first.exercise!.answers).toHaveLength(2);
 const fill=lesson.sections.practice.filter(i=>i.id.startsWith('practice-5-'));
 expect(fill.flatMap(i=>i.sentences.flatMap(s=>s.zh?.match(/＿+/g)??[]))).toHaveLength(11);
 expect(lesson.practiceGroups.filter(g=>g.wordBank).map(g=>g.wordBank!.length)).toEqual([10,10]);
 const sets=lesson.practiceGroups[2].exampleSets!;
 expect(sets.map(s=>s.beforeItemId)).toEqual(['practice-3-1','practice-3-5','practice-3-9']);
 const {body}=render(Practice,{props:{lesson}});
 for(const set of sets)expect(body.indexOf(set.sentences[0].zh!)).toBeLessThan(body.indexOf(`data-item-id="${set.beforeItemId}"`));
 expect(body.match(/教科書の見本/g)).toHaveLength(3);
});
it('書き換えの見本・指定語の欠落を検出する',()=>{
 for(const type of ['model','wordbank']){
  const[l,r,q]=raw();if(type==='model')l.practiceGroups[2].exampleSets[0].sentences.pop();else l.practiceGroups[4].wordBank.pop();
  expect(()=>validateBundle(l,r,q)).toThrow('掲載数不一致');
 }
});
it('公式音声を自動再生せず、ネイティブ操作と公式ページへの導線をSSRする',()=>{
 const audio=lesson.audio!;const{body}=render(AudioPlayer,{props:{audio}});
 expect(body).toContain(audio.sourceUrl);expect(body).toContain(audio.officialPage);
 expect(body).toContain('controls');expect(body).toContain('preload="metadata"');expect(body).not.toContain('autoplay');
 expect(body).toContain('音声を再生');expect(body).toContain('再読み込み');expect(body).toContain('音声だけを別画面で開く');
 expect(body).not.toContain('<source');
 expect(body).toContain('10秒戻す');expect(body).toContain('0.75倍');expect(body).toContain('繰り返し');
});
it('出版社以外の音源・HTTP音源を公式音声にできない',()=>{
 for(const url of ['https://example.com/lesson1.mp3','http://www.blcup.com/file.mp3']){
  const[l,r,q]=raw();l.audio.sourceUrl=url;expect(()=>validateBundle(l,r,q)).toThrow();
 }
});
it('新しい教材の拼音に声調番号や空の解答を残さない',()=>{
 for(const item of Object.values(lesson.sections).flat())for(const s of [...item.sentences,...item.exercise?.answers??[]])if(s.status!=='needs-review'){
  expect(s.pinyin).not.toMatch(/[a-zü]+[1-5]\b/i);expect(s.pinyin.length).toBeGreaterThan(0);expect(s.ja.length).toBeGreaterThan(0);
 }
});
