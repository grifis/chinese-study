import {catalog} from '$lib/lessons/catalog';
export function load(){return {lessons:catalog.map(({lesson,review})=>({id:lesson.id,bookId:lesson.bookId,book:lesson.book,number:lesson.number,title:lesson.title,subtitle:lesson.subtitle,counts:review.expectedCounts,status:review.status}))};}
