<script lang="ts">
 import {onMount} from 'svelte';
 import {dev,version} from '$app/environment';
 import {base} from '$app/paths';
 import {checkForUpdate,refreshUrl} from '$lib/updates';

 let mounted=$state(false),checking=$state(false),available=$state(false),refreshing=$state(false);
 let message=$state('');
 let lastCheck=0,disposed=false;
 async function check(manual=false){
  if(dev||disposed||checking||available)return;
  if(!manual && (document.visibilityState!=='visible'||Date.now()-lastCheck<15000))return;
  lastCheck=Date.now();checking=true;
  if(manual)message='更新を確認しています…';
  const result=await checkForUpdate(`${base}/_app/version.json`,version);
  if(disposed)return;
  checking=false;
  if(result.status==='available'){available=true;message='';}
  else if(manual)message=result.status==='current'?'最新の内容です。':'更新を確認できませんでした。通信できるときにもう一度お試しください。';
 }
 function refresh(){refreshing=true;window.location.replace(refreshUrl(window.location.href));}
 onMount(()=>{
  if(dev)return;
  mounted=true;disposed=false;
  const resume=()=>{void check();};
  const online=()=>{lastCheck=0;void check();};
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('focus',resume);
  window.addEventListener('pageshow',resume);
  window.addEventListener('online',online);
  const interval=setInterval(resume,60000);
  resume();
  return ()=>{
   disposed=true;clearInterval(interval);
   document.removeEventListener('visibilitychange',resume);
   window.removeEventListener('focus',resume);
   window.removeEventListener('pageshow',resume);
   window.removeEventListener('online',online);
  };
 });
</script>

{#if mounted}
 {#if available}
  <aside class="update-notice" aria-label="新しい教材のお知らせ">
   <div role="status"><p class="update-title">新しい教材・更新があります</p><p>「更新する」を押すと最新の内容を読み込みます。</p></div>
   <button type="button" onclick={refresh} disabled={refreshing}>{refreshing?'更新中…':'更新する'}</button>
  </aside>
 {:else}
  <div class="update-checker">
   <button type="button" onclick={()=>check(true)} disabled={checking}>更新を確認</button>
   <p role="status" aria-live="polite">{message}</p>
  </div>
 {/if}
{/if}
