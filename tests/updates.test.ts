import {afterEach,it,expect,vi} from 'vitest';
import {checkForUpdate,refreshUrl} from '../src/lib/updates';
afterEach(()=>vi.useRealTimers());

it('同じ版と新しい版を区別し、版情報の取得はキャッシュを使わない',async()=>{
 for(const version of ['build-a','build-b']){
  const fetcher=vi.fn<typeof fetch>().mockResolvedValue(Response.json({version}));
  expect(await checkForUpdate('/chinese-study/_app/version.json','build-a',fetcher)).toEqual(version==='build-a'?{status:'current'}:{status:'available',version});
  const [url,options]=fetcher.mock.calls[0];
  expect(String(url)).toMatch(/^\/chinese-study\/_app\/version.json\?_check=\d+$/);
  expect(options?.cache).toBe('no-store');
  expect(options?.signal).toBeInstanceOf(AbortSignal);
 }
});
it('オフライン・HTTP失敗・壊れた版情報を最新版と誤表示しない',async()=>{
 const responses=[new Response('',{status:404}),new Response('<html>error</html>'),Response.json({}),Response.json({version:''}),Response.json({version:123})];
 for(const response of responses){
  const fetcher=vi.fn<typeof fetch>().mockResolvedValue(response);
  expect(await checkForUpdate('/_app/version.json','a',fetcher)).toEqual({status:'unavailable'});
 }
 const offline=vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline'));
 expect(await checkForUpdate('/_app/version.json','a',offline)).toEqual({status:'unavailable'});
});
it('応答が止まっても8秒で中断し、再確認できる',async()=>{
 vi.useFakeTimers();
 const fetcher=vi.fn<typeof fetch>().mockImplementation((_,options)=>new Promise((_,reject)=>options?.signal?.addEventListener('abort',()=>reject(new Error('timeout')))));
 const pending=checkForUpdate('/_app/version.json','a',fetcher);
 await vi.advanceTimersByTimeAsync(8000);
 expect(await pending).toEqual({status:'unavailable'});
 expect(vi.getTimerCount()).toBe(0);
});
it('更新ボタンの移動先は課・表示位置・既存クエリを保持し、キャッシュ回避値だけを入れ替える',()=>{
 const original='https://grifis.github.io/chinese-study/lessons/shuo-hanyu-upper-lesson-2/practice/?mode=study&_refresh=old#practice-2-1';
 const url=new URL(refreshUrl(original,123));
 expect(url.pathname).toBe('/chinese-study/lessons/shuo-hanyu-upper-lesson-2/practice/');
 expect(url.hash).toBe('#practice-2-1');expect(url.searchParams.get('mode')).toBe('study');
 expect(url.searchParams.getAll('_refresh')).toEqual(['123']);
});
