<script lang="ts">
 import Records from '$lib/components/Records.svelte';
 import {onMount} from 'svelte';
 import {startProgress,warning} from '$lib/progress';
 onMount(startProgress);
 import UpdateNotice from '$lib/components/UpdateNotice.svelte';
 import {base} from '$app/paths';import '../app.css'; let {children}=$props();</script>
<svelte:head><link rel="manifest" href={base+"/manifest.webmanifest"}/><link rel="icon" href={base+"/notebook.svg"}/></svelte:head>
<a class="skip" href="#main">本文へ移動</a>
<header class="site-header"><a href={`${base}/`} class="brand"><span class="brand-icon" lang="zh-Hans">学</span><span>ことばのノート<small>CHINESE STUDY</small></span></a><Records/></header>
<main id="main"><UpdateNotice/>{#if $warning}<p class="notice" role="alert">{$warning}</p>{/if}{@render children()}</main>
<footer>毎日、少しずつ。<br/>教科書原文と学習補足を区別して学べる中国語ノート</footer>
