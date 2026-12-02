import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.BASE_PATH??'';
const read=path=>readFileSync(path,'utf8');
const assertPage=path=>{const file=join('build',path,'index.html');assert(existsSync(file),`静的HTMLがありません: ${file}`);return read(file);};
const home=assertPage('');
assert(JSON.parse(read('build/_app/version.json')).version,'更新確認用の版情報がありません');
function assertDisplayControls(html){
 assert(!html.includes('id="pinyin-toggle"')&&!html.includes('id="japanese-toggle"'),'一括チェックではなく各行の下で開閉します');
 const annotations=[...html.matchAll(/<details\s+class="annotation"[^>]*>/g)];
 for(const [tag] of annotations)assert(!/\bopen(?:[\s=>]|$)/.test(tag),'各行の拼音・訳は初期非表示にします');
 const annotationBodies=[...html.matchAll(/<details\s+class="annotation"[^>]*>([\s\S]*?)<\/details>/g)].map(m=>m[1]);
 const count=markup=>[...markup.matchAll(/class="(?:pinyin|translation)"/g)].length;
 assert.equal(annotationBodies.reduce((sum,markup)=>sum+count(markup),0),count(html),'全拼音・訳を各行の開閉欄に収めます');
 assert(html.includes('class="study-content"'),'学習項目がありません');
}
for(const slug of readdirSync('content/lessons')){
 const lesson=JSON.parse(read(`content/lessons/${slug}/lesson.json`));
 const quiz=JSON.parse(read(`content/lessons/${slug}/quiz.json`));
 assert(home.includes(`${base}/lessons/${slug}`),'一覧のリンクにbaseがありません');
 assertPage(`lessons/${slug}`);
 for(const [section,items] of Object.entries(lesson.sections)){
  const html=assertPage(`lessons/${slug}/${section}`);
  const ids=[...html.matchAll(/data-item-id="([^"]+)"/g)].map(m=>m[1]);
  const expectedIds=section==='grammar'?lesson.grammarGroups.flatMap(g=>[...g.itemIds,...g.supplementIds]).concat(lesson.grammarSupplementIds):items.map(i=>i.id);
  assert.deepEqual(ids,expectedIds,`${section}の静的出力に欠落があります`);
  assertDisplayControls(html);
  if(items.length)assert(html.includes('class="zh"'),'中国語本文がありません');
 }
 const html=assertPage(`lessons/${slug}/quiz`);
 assertDisplayControls(html);
 assert.equal([...html.matchAll(/data-quiz-id=/g)].length,quiz.length);
}
function files(dir){return readdirSync(dir).flatMap(n=>{const p=join(dir,n);return statSync(p).isDirectory()?files(p):[p];});}
const output=files('build');
for(const path of output){
 assert(!/\.(?:jpe?g|png)$/i.test(path),'原本画像は公開しません');
 if(!path.endsWith('.html'))continue;
 const html=read(path);
 for(const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
  const link=match[1].split(/[?#]/)[0];
  if(!link.startsWith('/'))continue;
  assert(link===`${base}/`||link.startsWith(`${base}/`),`${path}: baseを外れた参照 ${link}`);
  const target=join('build',decodeURI(link.slice(base.length)));
  assert(existsSync(target),`${path}: リンク先がありません ${link}`);
  if(statSync(target).isDirectory())assert(link.endsWith('/'),`${path}: 教材リンクの末尾に / が必要です ${link}`);
 }
}
console.log(`静的公開チェックOK: 全課・全項目・クイズ・baseリンク・表示切り替え / BASE_PATH=${base||'/'}`);
