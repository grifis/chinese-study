<script lang="ts">
 import {base} from '$app/paths';
 import {change,progress as records,dueKeys,today,ready,schedule} from '$lib/progress';
 import Sentence from '$lib/components/Sentence.svelte';
 let {data}=$props();
 const all=$derived(new Map(data.lessons.flatMap(l=>l.cards.map(c=>[c.key,{...c,label:l.label}] as const))));
 const due=$derived(dueKeys($records,$today).filter(k=>all.has(k)));
 let queue=$state<string[]>([]), index=$state(0), success=$state(0), show=$state(false);
 const card=$derived(all.get(queue[index]));
 function start(keys:string[]){
   index=0;success=0;show=false;queue=keys.slice(0,5);
 }
 function rate(ok:boolean){
   const key=queue[index];
   change(p=>p.cards[key]=schedule(p.cards[key],ok));
   if(ok)success++;
   index++;show=false;
 }
</script>
<svelte:head><title>今日の復習 · ことばのノート</title></svelte:head>
<a class="breadcrumb" href={base+'/'}>← 課の一覧</a>
<div class="session">
 <p class="eyebrow">声に出してみよう</p>
 <h1>今日の復習</h1>
 {#if !$ready}<p>記録を読み込み中…</p><noscript>復習の記録にはJavaScriptが必要です。</noscript>
 {:else if card}
  {#key card.key}
   <article class="card" aria-live="polite">
    <p class="eyebrow">{card.label}　・　{index+1} / {queue.length}</p>
    <progress value={index+1} max={queue.length}></progress>
    <p class="quiet">中国語でどう言いますか？</p>
    <h2>{card.s.ja}</h2>
    {#if !show}
     <button class="action" onclick={()=>show=true}>解答例を見る</button>
    {:else}
     <Sentence sentence={card.s}/>
     {#if card.note}<p class="quiet">{card.note}</p>{/if}
     <div class="ratings">
      <button class="plain" onclick={()=>rate(false)}>もう一度<br><small>明日</small></button>
      <button onclick={()=>rate(true)}>言えた<br><small>{schedule($records.cards[card.key],true).due.slice(5).replace('-','/')} に復習</small></button>
     </div>
    {/if}
   </article>
  {/key}
  <p class="quiet">表現は一例です。自己評価はクイズの点数と別に保存します。</p>
 {:else}
  {#if queue.length}<p class="score">お疲れさまでした。{index}問中 {success}問を自力で言えました。</p>{/if}
  {#if due.length}
   <button class="action" onclick={()=>start(due)}>今日の分を始める（{Math.min(5,due.length)}件）</button>
  {:else}
   <p class="quiet">今日の予定はありません。課を選んで練習するか、単語から復習に追加できます。</p>
  {/if}
  <h2>課を選んで練習</h2>
  {#each data.lessons as lesson}
   {@const keys=lesson.cards.filter(c=>c.note).map(c=>c.key).sort((a,b)=>($records.cards[a]?.reviews??0)-($records.cards[b]?.reviews??0))}
   {#if keys.length}<button class="version" onclick={()=>start(keys)}>{lesson.label}　→</button>{/if}
  {/each}
 {/if}
</div>
