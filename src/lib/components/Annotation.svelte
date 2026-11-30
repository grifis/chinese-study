<script lang="ts">
 let {pinyin,ja,showPinyin=true,showJapanese=true}: {
  pinyin?:string;ja?:string;showPinyin?:boolean;showJapanese?:boolean;
 }=$props();
</script>

{#if (showPinyin && pinyin) || (showJapanese && ja)}
 <details class="annotation">
  <summary>{showPinyin && pinyin ? (showJapanese && ja ? '拼音・日本語訳' : '拼音') : '日本語訳'}<span class="annotation-closed">を表示</span><span class="annotation-open">を隠す</span></summary>
  {#if showPinyin && pinyin}<p class="pinyin">{pinyin}</p>{/if}
  {#if showJapanese && ja}<p class="translation">{ja}</p>{/if}
 </details>
{/if}
