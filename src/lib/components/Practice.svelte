<script lang="ts">
 import Sentence from './Sentence.svelte';
 import Annotation from './Annotation.svelte';
 import StudyItems from './StudyItems.svelte';
 import type {Lesson} from '$lib/schemas/lesson';
 let {lesson}: {lesson:Lesson}=$props();
</script>
<nav class="practice-nav" id="groups" aria-label="練習の大問">
 {#each lesson.practiceGroups as group}<a href={`#practice-group-${group.number}`}>大問 {group.number}</a>{/each}
</nav>
{#each lesson.practiceGroups as group}
 <section class="practice-group" id={`practice-group-${group.number}`} aria-labelledby={`practice-heading-${group.number}`}>
  <header class="practice-group-heading">
   <h2 id={`practice-heading-${group.number}`} lang="zh-Hans">{group.number}. {group.title}</h2>
   <p>{group.instruction}</p>
  </header>
  <div class="jump-bar"><span>練習 ・ 大問 {group.number} / {lesson.practiceGroups.length}</span><a class="jump" href="#groups">↑ 大問一覧</a></div>
  {#if group.wordBank}
   <div class="word-bank"><h3>指定語句</h3><dl>{#each group.wordBank as word}<div><dt lang="zh-Hans">{word.zh}</dt><dd><Annotation pinyin={word.pinyin} ja={word.ja}/></dd></div>{/each}</dl></div>
  {/if}
  {#if group.exampleSets}
   {#each group.itemIds as id,index}
    {#each group.exampleSets.filter(set=>set.beforeItemId===id) as set}
     <aside class="practice-model">
      <h3>教科書の見本</h3>
      {#each set.sentences as sentence,i}
       {#if set.kind !== 'dialogue' && i%2===1}<p class="rewrite-arrow" aria-label="書き換え後">↓</p>{/if}
       <Sentence {sentence}/>
      {/each}
     </aside>
    {/each}
    <StudyItems items={[lesson.sections.practice.find(item=>item.id===id)!]} exerciseGroup subquestionNumber={index+1} showExerciseNotes/>
   {/each}
  {:else}
   <StudyItems items={group.itemIds.map(id=>lesson.sections.practice.find(item=>item.id===id)!)} exerciseGroup/>
  {/if}
 </section>
{/each}
