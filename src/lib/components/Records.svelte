<script lang="ts">
 import {change,history,parseProgress,progress,fileStatus,warning,type Progress} from '$lib/progress';
 import {afterNavigate} from '$app/navigation';
 let box:HTMLDialogElement;
 let input=$state<HTMLInputElement>();
 let versions=$state<Progress[]>([]);
 let candidate=$state<Progress>();
 let message=$state('');
 let loading=$state(false);
 const stamp=(saved:number)=>new Date(saved).toLocaleString('ja-JP');
 const count=(p:Progress)=>Object.keys(p.cards).length;
 afterNavigate(()=>box?.close());
 async function openRecords(){
   candidate=undefined;message='';loading=true;
   box.showModal();
   versions=(await history()).filter(row=>row.saved!==$progress.saved);
   loading=false;
 }
 function download(){
   const url=URL.createObjectURL(new Blob([JSON.stringify($progress)],{type:'application/json'}));
   const link=document.createElement('a');
   link.href=url;link.download='kotoba-'+$progress.saved+'.json';link.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 async function read(input:HTMLInputElement){
   const f=input.files?.[0];
   if(!f)return;
   message='';candidate=undefined;
   try{
     if(f.size>2000000)throw Error();
     candidate=parseProgress(await f.text());
   }catch{message='このファイルは読み込めません。ことばのノートの記録を選んでください。';}
   input.value='';
 }
 function restore(){
   if(!candidate)return;
   const selected=candidate;
   change(p=>{delete p.place;Object.assign(p,structuredClone($state.snapshot(selected)));},false);
   candidate=undefined;
   if(!$warning){box.close();return;}
   message=$warning;
 }
</script>
<button class="records-trigger" onclick={openRecords}><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 17V9m7 8V3m7 14V6"/></svg>学習記録</button>
<dialog bind:this={box} aria-label="学習記録">
 <div class="section-top"><h2>学習記録</h2><button class="plain" onclick={()=>box.close()}>閉じる</button></div>
 <p class="record-stats">学習 <b>{$progress.days.length}</b> 日　復習リスト <b>{count($progress)}</b> 件</p>
 <h3>この端末の自動バックアップ</h3>
 <p>{$progress.saved?'最終記録　'+stamp($progress.saved):'学習すると自動で保存されます。'}</p>
 <p>変更のたびに直近3件を保存します。対応端末では曜日ごとのファイルにも自動保存します。</p>
 <p role="status">{$fileStatus} {$warning}</p>
 <p class="notice">このブラウザ内だけの記録です。端末の紛失やサイトデータの削除で消えます。機種変更前にファイルをiCloud Driveなどに保存してください。</p>
 {#if candidate}
  <div class="confirm">
   <h3>この記録に戻しますか？</h3>
   <p>{stamp(candidate.saved)}<br>学習 {candidate.days.length} 日・復習 {count(candidate)} 件</p>
   <p>今の記録を置き換えます。操作後は直前の記録から戻せます。</p>
   <button onclick={restore}>置き換えて復元</button>
   <button class="plain" onclick={()=>candidate=undefined}>キャンセル</button>
  </div>
 {:else}
  <details><summary>以前の状態に戻す（{versions.length}件）</summary>
   {#each versions as row}
    <button class="version" onclick={()=>candidate=row}>{stamp(row.saved)}　復習 {count(row)} 件</button>
   {:else}<p>{loading?'読み込み中…':'以前の記録はありません。'}</p>{/each}
  </details>
  <h3>端末を移すとき</h3>
  <button onclick={download}>JSONを書き出す</button>
  <button class="plain" onclick={()=>input?.click()}>ファイルから復元</button>
  <input type="file" hidden accept=".json,application/json" bind:this={input} onchange={e=>read(e.currentTarget)}/>
 {/if}
 <p role="status">{message}</p>
</dialog>
