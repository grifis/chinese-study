<script lang="ts">
 import Annotation from './Annotation.svelte';
 import type {Sentence} from '$lib/schemas/lesson';
 let {sentence,showPinyin=true,showJapanese=true}: {sentence:Sentence;showPinyin?:boolean;showJapanese?:boolean}=$props();
</script>
{#if sentence.status==='needs-review'}
 <p class="notice">原文要確認 · {sentence.sourceRef}（{sentence.issueId}）</p>
{:else}
 <div class="sentence">
  <p class="zh" lang="zh-Hans">{sentence.zh}</p>
  <Annotation pinyin={sentence.pinyin} ja={sentence.ja} {showPinyin} {showJapanese}/>
  <p class="provenance">{#if sentence.origin==='textbook'}教科書原文 · {sentence.sourceRef} / 拼音・訳は学習補足{:else}AIによる補足例文{/if}</p>
 </div>
{/if}
