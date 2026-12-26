<script lang="ts">
 import Sentence from './Sentence.svelte';
 import type {Quiz} from '$lib/schemas/lesson';
 import {progress,ready,change,recordAnswer,orderFor} from '$lib/progress';
 let {questions,lesson='',showPinyin=true,showJapanese=true}:{questions:Quiz;lesson?:string;showPinyin?:boolean;showJapanese?:boolean}=$props();
 const key=(id:string)=>lesson+'/quiz/'+id;
 const round=$derived($progress.rounds[lesson]??0);
 const results=$derived(questions.map(q=>$progress.answers[key(q.id)]).filter(Boolean));
 const score=$derived(results.filter(a=>a.correct&&!a.peeked).length);
 function reveal(id:string){
   const k=key(id);
   if(!$progress.answers[k]&&!$progress.peeked[k])change(p=>p.peeked[k]=true);
 }
 function reset(){
  change(p=>{
    for(const q of questions){delete p.answers[key(q.id)];delete p.peeked[key(q.id)];}
    p.rounds[lesson]=round+1;
    p.place={lesson,section:'quiz',label:'復習クイズ'};
  });

 }
 function select(q:Quiz[number],i:number,n:number){
   change(p=>{
     recordAnswer(p,key(q.id),i,i===q.correctIndex,!!p.peeked[key(q.id)]);
     p.place={lesson,section:'quiz',item:q.id,label:'復習クイズ ・ 第'+(n+1)+'問'};
   });
 }
 const language=(s:string)=>/[ぁ-ヿ]/.test(s)?'ja':/\p{Script=Han}/u.test(s)?'zh-Hans':'zh-Latn';
</script>
<p class="notice">AI作成の補足クイズです。最初の回答で採点し、解説を先に見た問題は復習に回します。</p>
{#if results.length}
 <p aria-live="polite" class="score">{results.length} / {questions.length}問回答 · 初回の自力正解 {score}問</p>
 <button class="plain" onclick={reset}>並べ替えて解き直す</button>
{/if}
{#key lesson+'-'+round}
 {#each questions as q,n}
  {@const result=$progress.answers[key(q.id)]}
  {@const order=$ready ? orderFor(q.id,q.options.length,round) : q.options.map((_,i)=>i)}
  <article class="card" data-quiz-id={q.id} id={q.id}>
   <p class="eyebrow">第 {n+1} 問　/　{questions.length}</p>
   <h2 class="quiz-prompt">{q.prompt}</h2>
   <fieldset><legend class="sr-only">{q.prompt}</legend>
    {#each order as i (i)}
     <label class="quiz-option">
      <input type="radio" name={q.id} value={i} checked={result?.last===i} onchange={()=>select(q,i,n)}/>
      <span lang={language(q.options[i])}>{$ready?q.options[i].replace(/^[A-Z]\.\s*/,''):q.options[i]}</span>
     </label>
    {/each}
   </fieldset>
   {#if result}
    <p aria-live="polite" class="result">{result.last===q.correctIndex?'正解です':'もう一度考えてみましょう'}{result.peeked?' ・ 解説を確認済み':!result.correct?' ・ 初回は不正解':''}</p>
   {/if}
   <details ontoggle={e=>{if(e.currentTarget.open)reveal(q.id);}}>
    <summary>正解と解説を読む</summary>
    <p>{$ready?q.explanation.replace(/^正解：[A-Z]\.\s*/,'正解：'):q.explanation}</p>
    <Sentence sentence={q.answerSentence} {showPinyin} {showJapanese}/>
   </details>
  </article>
 {/each}
{/key}
<noscript><p class="notice">JavaScriptが無効でも、各問題の「正解と解説を読む」で復習できます。</p></noscript>
