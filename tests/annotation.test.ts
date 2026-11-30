import {describe,it,expect} from 'vitest';
import {render} from 'svelte/server';
import Annotation from '../src/lib/components/Annotation.svelte';
import StudyItems from '../src/lib/components/StudyItems.svelte';
import Practice from '../src/lib/components/Practice.svelte';
import Grammar from '../src/lib/components/Grammar.svelte';
import Quiz from '../src/lib/components/Quiz.svelte';
import {catalog} from '../src/lib/lessons/catalog';

describe('各行の下で拼音・日本語訳を開閉する',()=>{
 it.each([{pinyin:'Nǐ hǎo.',ja:'こんにちは。'},{pinyin:'Nǐ hǎo.'},{ja:'こんにちは。'}])('JSなしでタップでき、初期状態は閉じている: %j',props=>{
  const {body}=render(Annotation,{props});
  expect(body).toContain('<details class="annotation">');
  expect(body).toContain('<summary>');
  expect(body).not.toMatch(/<details[^>]*\b(?:open|name)=?/);
  if(props.pinyin)expect(body).toContain(props.pinyin);
  if(props.ja)expect(body).toContain(props.ja);
 });
 for(const {lesson,quiz} of catalog){
  it(`${lesson.id}: 本文・例文・問題・解答・語群・単語分解・クイズの訳を行ごとの閉じた欄に保持する`,()=>{
   const bodies=[
    render(StudyItems,{props:{items:Object.values(lesson.sections).flat()}}).body,
    render(Practice,{props:{lesson}}).body,
    render(Grammar,{props:{lesson}}).body,
    render(Quiz,{props:{questions:quiz}}).body
   ];
   for(const body of bodies){
    const annotations=[...body.matchAll(/<details class="annotation"[^>]*>([\s\S]*?)<\/details>/g)];
    expect(annotations.length).toBeGreaterThan(0);
    for(const [markup] of annotations)expect(markup.split('>')[0]).not.toMatch(/\b(open|name)\b/);
    const count=(html:string)=>[...html.matchAll(/class="(?:pinyin|translation)"/g)].length;
    expect(annotations.reduce((sum,[,content])=>sum+count(content),0)).toBe(count(body));
   }
  });
 }
});
