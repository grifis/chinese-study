<script lang="ts">
 import AudioPlayer from '$lib/components/AudioPlayer.svelte';
 import Grammar from '$lib/components/Grammar.svelte';
 import Practice from '$lib/components/Practice.svelte';
 import {base} from '$app/paths';
 import {sectionKeys,getSectionLabel} from '$lib/schemas/lesson';import StudyItems from '$lib/components/StudyItems.svelte';import Quiz from '$lib/components/Quiz.svelte';let {data}=$props();
 const label=$derived(data.section==='quiz'?'復習クイズ':getSectionLabel(data.lesson,data.section));

 import {afterNavigate} from '$app/navigation';
 import {remember,ready,progress} from '$lib/progress';
 import {get} from 'svelte/store';
 import {tick} from 'svelte';
 let nav:HTMLElement;
 let content:HTMLElement;
 function mark(item?:string){
   const index=item ? [...content.querySelectorAll('[data-item-id],[data-quiz-id]')].findIndex(e=>e.id===item) : -1;
   let part=index>=0?' ・ '+(index+1)+'番':'';
   if(item && data.section==='practice')part=' ・ 大問 '+item.replace('practice-','').replace('-', '（')+(item.split('-').length>2?'）':'');
   if(item && data.section==='quiz')part=' ・ 第'+(index+1)+'問';
   remember({lesson:data.lesson.id,section:data.section,label:label+part,...(item?{item}:{})});
 }
 afterNavigate(async()=>{
   const id=data.lesson.id, section=data.section;
   await tick();
   const active=nav?.querySelector<HTMLElement>('[aria-current]');
   if(active)nav.scrollLeft+=active.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-active.offsetWidth)/2;
   if(!get(ready)) await new Promise<void>(resolve=>{
     const stop=ready.subscribe(v=>{if(v){resolve();queueMicrotask(()=>stop());}});
   });
   if(!content||!content.isConnected||id!==data.lesson.id||section!==data.section)return;
   const target=document.getElementById(location.hash.slice(1));
   if(target && content.contains(target)&&target.matches('[data-item-id],[data-quiz-id]'))mark(target.id);
   else if(!location.hash){
     const last=get(progress).place;
     if(last?.lesson===id && last.section===section)remember(last);
     else mark();
   }
 });
 function track(node:HTMLElement){
   function onToggle(event:Event){
     const target=event.target;
     if(!(target instanceof HTMLDetailsElement)||!target.open)return;
     const item=target.closest('[data-item-id],[data-quiz-id]');
     if(item)mark(item.id);
   }
   node.addEventListener('toggle',onToggle,true);
   return {destroy:()=>node.removeEventListener('toggle',onToggle,true)};
 }
</script>
<svelte:head><title>{label} · 第{data.lesson.number}課</title></svelte:head>
<a class="breadcrumb" href={`${base}/lessons/${data.lesson.id}/`}>← 第{data.lesson.number}課 {data.lesson.title}</a>
<div class="study-heading"><p class="eyebrow">LESSON {data.lesson.number}</p><h1>{label}</h1><p>{data.section==='quiz'?`${data.quiz.length}問で振り返る`:data.section==='grammar'?`教科書の文法${data.lesson.grammarGroups.length}項目 · 原文から補足へ`:data.section==='practice'?`${data.lesson.practiceGroups.length}つの大問 · ${data.lesson.sections.practice.length}の学習項目`:`${data.lesson.sections[data.section].length}項目 · 自分のペースで読む`}</p></div>
<nav bind:this={nav} class="section-nav" aria-label="学習項目">{#each [...sectionKeys.filter(key=>data.lesson.sections[key].length),'quiz'] as key}<a href={`${base}/lessons/${data.lesson.id}/${key}/`} aria-current={data.section===key?'page':undefined}>{key==='quiz'?'クイズ':getSectionLabel(data.lesson,key as typeof sectionKeys[number])}</a>{/each}</nav>
{#if data.lesson.audio && data.section==='dialogue'}<AudioPlayer audio={data.lesson.audio}/>{/if}
<div class="study-reader">
 {#if data.section!=='quiz'}<p class="quiet">行ごとに拼音と日本語訳を確認できます。</p>{/if}
 <div class="study-content" bind:this={content} use:track>

 {#if data.section==='quiz'}<Quiz questions={data.quiz} lesson={data.lesson.id}/>{:else}
 {#if data.section==='replacements'||data.section==='expansion'}<p class="quiet">音読と意味の確認用です。答えを考える問題ではありません。</p>{/if}
 {#if data.section==='grammar'}<Grammar lesson={data.lesson}/>{:else if data.section==='practice'}<Practice lesson={data.lesson}/>{:else}<StudyItems items={data.lesson.sections[data.section]} vocabulary={data.section==='vocabulary'?data.lesson.id:undefined}/>{/if}
{/if}
 </div>
</div>
<a class="end-link" href={`${base}/lessons/${data.lesson.id}/`}>学習メニューへ戻る →</a>
