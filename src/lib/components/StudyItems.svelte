<script lang="ts">
 import {progress,change,dateKey,ready} from '$lib/progress';
 import Sentence from './Sentence.svelte';
 import Annotation from './Annotation.svelte';
 import type {Item} from '$lib/schemas/lesson';
 let {items,vocabulary,showPinyin=true,showJapanese=true,exerciseGroup=false,grammarSupplement=false,subquestionNumber,showExerciseNotes=false}:{items:Item[];vocabulary?:string;showPinyin?:boolean;showJapanese?:boolean;exerciseGroup?:boolean;grammarSupplement?:boolean;subquestionNumber?:number;showExerciseNotes?:boolean}=$props();
</script>
{#each items as item,index (item.id)}
 <article class="card" class:practice-question={exerciseGroup} id={item.id} data-item-id={item.id}>
  {#if grammarSupplement}
   <h4 class="grammar-supplement-title">{item.title}</h4>
   {#if item.supplementText}<p class="grammar-support-copy">{item.supplementText}</p>{/if}
  {:else if exerciseGroup}
   {#if subquestionNumber!==undefined || items.length>1}<h3 class="subquestion-number">（{subquestionNumber??index+1}）</h3>{/if}
  {:else}
   <p class="eyebrow">{item.title}{item.wordClass ? ` · ${item.wordClass}` : ''}</p>
  {/if}
  {#each item.sentences as sentence}<Sentence {sentence} {showPinyin} {showJapanese}/>{/each}
  {#if item.textbookExplanation}
   <h2 class="small-heading">教科書の説明 · {item.sourceRef}</h2>
   <p class="original" lang="zh-Hans">{item.textbookExplanation}</p>
   <Annotation ja={item.textbookJapanese} {showJapanese}/>
  {/if}
  {#if item.candidates}
   <h2 class="small-heading">掲載されている候補 · {item.candidates.length}件</h2>
   <div class="candidate-grid">{#each item.candidates as c}<div class="candidate"><p lang="zh-Hans">{c.zh}</p><Annotation pinyin={c.pinyin} {showPinyin}/></div>{/each}</div>
   <h2 class="small-heading">置き換え後の完成文</h2>
   {#each item.completed??[] as sentence}<Sentence {sentence} {showPinyin} {showJapanese}/>{/each}
  {/if}
  {#if grammarSupplement && item.notes}<p class="grammar-support-note">{item.notes}</p>
  {:else if item.notes && !item.exercise}<details><summary>補足説明を読む</summary><p>{item.notes}</p><p class="provenance">AIによる初心者向け補足</p></details>{/if}
  {#if item.supplementText && !grammarSupplement}<details><summary>補足説明を読む</summary><p class="original">{item.supplementText}</p><p class="provenance">AIによる学習補足</p></details>{/if}
  {#if item.exercise}
   {#if !exerciseGroup || showExerciseNotes || !items.every(other=>other.notes===item.notes)}<p class="instruction">{item.notes}</p>{/if}
   <details><summary>模範解答・解説を開く</summary>
    <p class="badge">AI作成の解答例 · 別解も可能</p>
    {#each item.exercise.answers as sentence}<Sentence {sentence} {showPinyin} {showJapanese}/>{/each}
    <h2 class="small-heading">単語・表現の分解</h2>
    <dl class="tokens">{#each item.exercise.tokens as token}<div><dt lang="zh-Hans">{token.zh}</dt><dd><Annotation pinyin={token.pinyin} ja={token.ja} {showPinyin} {showJapanese}/></dd></div>{/each}</dl>
    <h2 class="small-heading">文法</h2><p>{item.exercise.grammar}</p>
    <h2 class="small-heading">正解の理由</h2><p>{item.exercise.reason}</p>
   </details>
  {/if}
  {#if vocabulary && $ready && item.sentences[0]?.zh}
   {@const key=vocabulary+'/vocabulary/'+item.id}
   {@const added=!!$progress.cards[key]}
   <button class="pin" aria-pressed={added} onclick={()=>change(p=>{
     if(added)delete p.cards[key];
     else p.cards[key]={due:dateKey(),reviews:0,level:0};
     p.place={lesson:vocabulary!,section:'vocabulary',item:item.id,label:'単語 ・ '+item.title};
   })}>{added?'✓ 復習リストから外す':'＋ 今日の復習に追加'}</button>
  {/if}
 </article>
{/each}
