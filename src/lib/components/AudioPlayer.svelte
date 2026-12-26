<script lang="ts">
 import {onDestroy,onMount} from 'svelte';
 import {change,progress} from '$lib/progress';
 let enhanced=$state(false),expanded=$state(false);
 onMount(()=>{enhanced=true;speed=$progress.speed;applySpeed();});
 import type {Lesson} from '$lib/schemas/lesson';
 let {audio}:{audio:NonNullable<Lesson['audio']>}=$props();
 let player:HTMLAudioElement;
 let speed=$state(1),repeat=$state(false),playing=$state(false),ready=$state(false);
 let status=$state('再生ボタンを押すと音声が始まります。');
 let failed=$state(false),loading=$state(false);
 let playRequest=0;
 let waitingTimer:ReturnType<typeof setTimeout>|undefined;
 function stopWaiting(){if(waitingTimer!==undefined){clearTimeout(waitingTimer);waitingTimer=undefined;}loading=false;}
 function showLoading(){
  if(player?.paused)return;
  loading=true;status='音声を読み込んでいます…';
  if(waitingTimer===undefined)waitingTimer=setTimeout(()=>{waitingTimer=undefined;status='読み込みに時間がかかっています。再読み込み、または「音声だけを別画面で開く」をお試しください。';},15000);
 }
 function applySpeed(){if(player&&player.playbackRate!==Number(speed))player.playbackRate=Number(speed);}
 function loaded(){ready=Number.isFinite(player.duration)&&player.duration>0;applySpeed();}
 function started(){stopWaiting();failed=false;playing=true;status='再生中';}
 function paused(){++playRequest;stopWaiting();playing=false;if(!failed)status='一時停止中';}
 function error(){stopWaiting();ready=false;playing=false;failed=true;status='この画面では音声を再生できませんでした。再読み込み、または「音声だけを別画面で開く」をお試しください。';}
 async function start(){
  const request=++playRequest;failed=false;loading=true;status='音声を読み込んでいます…';
  try{const promise=player.play();showLoading();await promise;}catch(reason){
   if(request!==playRequest || (typeof reason==='object' && reason!==null && 'name' in reason && reason.name==='AbortError'))return;
   error();
  }
 }
 async function toggle(){if(!player)return;if(!player.paused){player.pause();return;}await start();}
 async function retry(){if(!player)return;stopWaiting();ready=false;failed=false;player.load();await start();}
 function seek(seconds:number){
  if(!player||!ready)return;
  player.currentTime=Math.max(0,Math.min(player.duration,player.currentTime+seconds));
 }
 onDestroy(()=>{++playRequest;stopWaiting();});
</script>
<section class="audio-panel" class:enhanced class:failed aria-label="公式音声プレーヤー">
 <audio bind:this={player} src={audio.sourceUrl} controls preload="metadata" loop={repeat}
  onloadedmetadata={loaded} onplay={()=>{playing=true;showLoading();}} onplaying={started}
  onpause={paused} onended={()=>{stopWaiting();playing=false;status='再生が終わりました。';}}
  onwaiting={showLoading} onstalled={showLoading} onerror={error}>
  音声の再生に対応していない場合は、下のリンクから音声を開いてください。
 </audio>
 <div class="audio-actions">
  <button type="button" class="audio-play" onclick={toggle} aria-label={playing?'音声を一時停止':'音声を再生'}>{playing?'Ⅱ 一時停止':'▶ 音声を再生'}</button>
  <button type="button" class="back-ten" onclick={()=>seek(-10)} disabled={!ready} aria-label="音声を10秒戻す">↶ 10秒</button>
  <button type="button" class="more-audio" aria-expanded={expanded} onclick={()=>expanded=!expanded}>{expanded?'閉じる':'速度・詳細'}</button>
 </div>
 <button type="button" class="audio-retry" onclick={retry}>再読み込み</button>
 <p class="audio-status" class:audio-error={failed} role="status" aria-live="polite" aria-busy={loading}>{status}</p>
 <div class="audio-extra" hidden={enhanced&&!expanded&&!failed}>
 <div class="audio-heading"><h2>{audio.title}</h2><span>公式配信</span></div>
 <p>{audio.description}</p>
 <div class="audio-options">

  <button type="button" onclick={()=>seek(10)} disabled={!ready} aria-label="音声を10秒進める">10秒 ↷</button>
  <label>速度<select bind:value={speed} onchange={(event)=>{speed=Number(event.currentTarget.value);applySpeed();change(p=>p.speed=speed as typeof p.speed,false);}}><option value={0.75}>0.75倍</option><option value={0.85}>0.85倍</option><option value={1}>1倍</option><option value={1.25}>1.25倍</option><option value={1.5}>1.5倍</option></select></label>
  <label><input type="checkbox" bind:checked={repeat}/>繰り返し</label>
 </div>
 <div class="audio-links">
  <a class="audio-source" href={audio.sourceUrl} target="_blank" rel="noopener noreferrer">音声だけを別画面で開く ↗</a>
  <a class="audio-source" href={audio.officialPage} target="_blank" rel="noopener noreferrer">出版社の公式試聴ページ ↗</a>
 </div>
 </div>
 <noscript><p>上の音声バーで再生できます。追加の再生操作・速度変更・繰り返し設定にはJavaScriptが必要です。</p></noscript>
</section>
