import {catalog} from '$lib/lessons/catalog';
export function load(){
 return {lessons:catalog.map(({lesson,quiz})=>({
   id:lesson.id, label:lesson.book+' 第'+lesson.number+'課',
   cards:[
     ...quiz.map(q=>({key:lesson.id+'/quiz/'+q.id,s:q.answerSentence,note:q.explanation.replace(/^正解：[A-Z]\.\s*/,'正解：')})),
     ...lesson.sections.vocabulary.map(item=>({key:lesson.id+'/vocabulary/'+item.id,s:item.sentences[0],note:''}))
   ].filter(c=>c.s?.zh)
 }))};
}
