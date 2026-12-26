<script lang="ts">
 import {progress,today,dueKeys} from '$lib/progress';
 import {base} from '$app/paths';let {data}=$props();
 const books=$derived([...new Map(data.lessons.map(lesson=>[lesson.bookId,{id:lesson.bookId,title:lesson.book}])).values()].sort((a,b)=>Number(b.id==='shuo-hanyu-upper')-Number(a.id==='shuo-hanyu-upper')));
 const place=$derived($progress.place);
 const last=$derived(data.lessons.find(l=>l.id===place?.lesson));
 const due=$derived(dueKeys($progress,$today).length);
 const total=$derived(Object.keys($progress.cards).length);
 const next=$derived(Object.values($progress.cards).map(c=>c.due).sort()[0]);
</script>
<svelte:head><title>ことばのノート · 中国語学習</title><meta name="description" content="説漢語・漢語会話301句の予習・復習ノート。短い時間で、一課ずつ。"/></svelte:head>
<section class="welcome">
 <svg viewBox="0 0 360 200" class="landscape" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
  <circle cx="300" cy="52" r="25" fill="#efae75"/>
  <path fill="#bfd3b6" d="M0 156 Q75 153 135 119 T217 112 Q247 114 270 88 T307 83 Q330 90 360 69 V200H0Z"/>
  <path fill="#85ae98" d="M0 182 Q100 172 160 145 Q190 124 228 132 C281 146 315 102 360 103V200H0Z"/>
  <path fill="#458275" d="M0 190 Q93 166 160 177 T303 151 Q330 135 360 140 V200H0Z"/>
  <path fill="#215e54" d="M160 200 Q263 192 288 182 T360 166V200Z"/>
  <path fill="none" stroke="#315f54" stroke-width="1.6" stroke-linecap="round" d="M238 51q6 -1 9 4q2 -6 8 -7m-31 -11q5 0 7 4q2 -5 7 -6"/>
 </svg>
 <div class="intro">
 {#if place && last}
  <p class="eyebrow">{last.book}　/　第{last.number}課</p>
  <h1 lang="zh-Hans">{last.title}</h1>
  <p>{place.label}</p>
  <a class="action" href={base+'/lessons/'+last.id+'/'+place.section+'/'+(place.item?'#'+place.item:'')}>続きから学ぶ　→</a>
 {:else}
  <p class="eyebrow">毎日の中国語</p>
  <h1>今日はどこから？</h1>
  <p>教科書に沿って、一課ずつ。</p>
  <a class="action" href="#books">課を選ぶ　↓</a>
 {/if}
 </div>
</section>
<a class="daily" href={base+'/review/'}>
 <span class="daily-icon" aria-hidden="true">復</span>
 <div><h2>{due?'今日の復習　'+due+'件':total?'今日の復習は完了':'声に出して復習'}</h2><p>{due?'日本語を見て、中国語で言ってみよう':next?'次回は '+next+' ・ 今すぐ練習もできます':'まずは好きな課から、最大5問'}</p></div><span aria-hidden="true">→</span>
</a>
<div id="books" class="section-top"><h2>教科書</h2><span>{data.lessons.length} 課</span></div>
<nav class="book-selector" aria-label="教材を選ぶ">{#each books as book}<a href={`#book-${book.id}`}>{book.title}</a>{/each}</nav>
{#each books as book}
<section id={`book-${book.id}`} class="book-section" aria-labelledby={`title-${book.id}`}>
 <div class="section-top"><h2 id={`title-${book.id}`}>{book.title}</h2><span>学習する課を選ぶ</span></div>
 {#each data.lessons.filter(lesson=>lesson.bookId===book.id) as lesson}
 <a class="lesson-card" href={`${base}/lessons/${lesson.id}/`}><span aria-hidden="true" class="lesson-number">{String(lesson.number).padStart(2,'0')}</span><div><span class="sr-only">第{lesson.number}課</span><h2 lang="zh-Hans">{lesson.title}</h2><p>{lesson.subtitle}</p><span class="metadata">{lesson.counts.text?`基本文 ${lesson.counts.text} · `:''}{lesson.counts.dialogue?`会話 ${lesson.counts.dialogue} · `:''}単語 {lesson.counts.vocabulary} · 練習 {lesson.counts.practice}項目</span></div><span aria-hidden="true">›</span></a>
 {/each}
</section>
{/each}
<p class="quiet">教科書の本文から、やさしい解説と復習へ。好きな項目から学べます。</p>
