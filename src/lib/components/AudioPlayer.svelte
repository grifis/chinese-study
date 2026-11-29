<script lang="ts">
 import type {Lesson} from '$lib/schemas/lesson';
 let {audio}:{audio:NonNullable<Lesson['audio']>}=$props();
 let player:HTMLAudioElement;
 let speed=$state(1),repeat=$state(false),failed=$state(false);
 function applySpeed(){if(player)player.playbackRate=Number(speed);}
 function seek(seconds:number){if(!player)return;const end=Number.isFinite(player.duration)?player.duration:Infinity;player.currentTime=Math.max(0,Math.min(end,player.currentTime+seconds));}
</script>
<section class="audio-panel" aria-label="公式音声プレーヤー">
 <div class="audio-heading"><h2>{audio.title}</h2><span>公式配信</span></div>
 <p>{audio.description}</p>
 <audio bind:this={player} controls preload="none" loop={repeat} onloadedmetadata={applySpeed} onerror={()=>failed=true}>
  <source src={audio.sourceUrl} type="audio/mpeg"/>
  音声の再生に対応していない場合は、下の出版社ページを開いてください。
 </audio>
 <div class="audio-options">
  <button type="button" onclick={()=>seek(-10)} aria-label="音声を10秒戻す">↶ 10秒</button>
  <button type="button" onclick={()=>seek(10)} aria-label="音声を10秒進める">10秒 ↷</button>
  <label>速度<select bind:value={speed} onchange={(event)=>{speed=Number(event.currentTarget.value);applySpeed();}}><option value={0.75}>0.75倍</option><option value={0.85}>0.85倍</option><option value={1}>1倍</option><option value={1.25}>1.25倍</option><option value={1.5}>1.5倍</option></select></label>
  <label><input type="checkbox" bind:checked={repeat}/>繰り返し</label>
 </div>
 {#if failed}<p class="audio-error" role="status">音声に接続できませんでした。出版社ページの試聴もお試しください。</p>{/if}
 <a class="audio-source" href={audio.officialPage} target="_blank" rel="noopener noreferrer">出版社の公式試聴ページを開く ↗</a>
 <noscript><p>再生ボタンはそのまま使えます。速度変更・10秒移動・繰り返し設定にはJavaScriptが必要です。</p></noscript>
</section>
