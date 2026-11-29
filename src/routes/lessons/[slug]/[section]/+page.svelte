<script lang="ts">
 import AudioPlayer from '$lib/components/AudioPlayer.svelte';
 import Grammar from '$lib/components/Grammar.svelte';
 import Practice from '$lib/components/Practice.svelte';
 import {base} from '$app/paths';
 import {sectionKeys,getSectionLabel} from '$lib/schemas/lesson';import StudyItems from '$lib/components/StudyItems.svelte';import Quiz from '$lib/components/Quiz.svelte';let {data}=$props();
 const label=$derived(data.section==='quiz'?'復習クイズ':getSectionLabel(data.lesson,data.section));
</script>
<svelte:head><title>{label} · 第{data.lesson.number}課</title></svelte:head>
<a class="breadcrumb" href={`${base}/lessons/${data.lesson.id}`}>← 第{data.lesson.number}課 {data.lesson.title}</a>
<div class="study-heading"><p class="eyebrow">LESSON {data.lesson.number}</p><h1>{label}</h1><p>{data.section==='quiz'?`${data.quiz.length}問で振り返る`:data.section==='grammar'?`教科書の文法${data.lesson.grammarGroups.length}項目 · 原文から補足へ`:data.section==='practice'?`${data.lesson.practiceGroups.length}つの大問 · ${data.lesson.sections.practice.length}の学習項目`:`${data.lesson.sections[data.section].length}項目 · 自分のペースで読む`}</p></div>
<nav class="section-nav" aria-label="学習項目">{#each [...sectionKeys.filter(key=>data.lesson.sections[key].length),'quiz'] as key}<a href={`${base}/lessons/${data.lesson.id}/${key}`} aria-current={data.section===key?'page':undefined}>{key==='quiz'?'クイズ':getSectionLabel(data.lesson,key as typeof sectionKeys[number])}</a>{/each}</nav>
{#if data.lesson.audio && data.section==='dialogue'}<AudioPlayer audio={data.lesson.audio}/>{/if}
<div class="study-reader">
 <div class="display-controls" role="group" aria-label="教材の表示">
  <span>表示</span>
  <label><input id="pinyin-toggle" type="checkbox"/>拼音を表示</label>
  <label><input id="japanese-toggle" type="checkbox"/>日本語訳を表示</label>
  <p class="display-hint">問題文・解答・例文・単語の拼音と訳も、この設定で表示できます。</p>
 </div>
 <div class="study-content">

 {#if data.section==='quiz'}<Quiz questions={data.quiz}/>{:else}
 {#if data.section==='replacements'||data.section==='expansion'}<p class="quiet">音読と意味の確認用です。答えを考える問題ではありません。</p>{/if}
 {#if data.section==='grammar'}<Grammar lesson={data.lesson}/>{:else if data.section==='practice'}<Practice lesson={data.lesson}/>{:else}<StudyItems items={data.lesson.sections[data.section]}/>{/if}
{/if}
 </div>
</div>
<a class="end-link" href={`${base}/lessons/${data.lesson.id}`}>学習メニューへ戻る →</a>
