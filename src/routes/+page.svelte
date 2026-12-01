<script lang="ts">
 import {base} from '$app/paths';let {data}=$props();
 const books=$derived([...new Map(data.lessons.map(lesson=>[lesson.bookId,{id:lesson.bookId,title:lesson.book}])).values()].sort((a,b)=>Number(b.id==='shuo-hanyu-upper')-Number(a.id==='shuo-hanyu-upper')));</script>
<svelte:head><title>ことばのノート · 中国語学習</title><meta name="description" content="説漢語・漢語会話301句の予習・復習ノート。短い時間で、一課ずつ。"/></svelte:head>
<section class="hero"><p class="eyebrow">YOUR DAILY CHINESE</p><h1>今日も、ひとつ<br/>中国語を自分のことばに。</h1><p>電車の中の5分から。<br/>読んで、確かめて、少しずつ覚える。</p><div class="hero-character" aria-hidden="true">祝</div></section>
<nav class="book-selector" aria-label="教材を選ぶ">{#each books as book}<a href={`#book-${book.id}`}>{book.title}</a>{/each}</nav>
{#each books as book}
<section id={`book-${book.id}`} class="book-section" aria-labelledby={`title-${book.id}`}>
 <div class="section-top"><h2 id={`title-${book.id}`}>{book.title}</h2><span>学習する課を選ぶ</span></div>
 {#each data.lessons.filter(lesson=>lesson.bookId===book.id) as lesson}
 <a class="lesson-card" href={`${base}/lessons/${lesson.id}/`}><span class="lesson-number">{String(lesson.number).padStart(2,'0')}</span><div><p class="eyebrow">第{lesson.number}課</p><h2 lang="zh-Hans">{lesson.title}</h2><p>{lesson.subtitle}</p><span class="metadata">{lesson.counts.text?`基本文 ${lesson.counts.text} · `:''}{lesson.counts.dialogue?`会話 ${lesson.counts.dialogue} · `:''}単語 {lesson.counts.vocabulary} · 練習 {lesson.counts.practice}項目</span></div><span aria-hidden="true">↗</span></a>
 {/each}
</section>
{/each}
<p class="quiet">教科書の本文から、やさしい解説と復習へ。好きな項目から学べます。</p>
