/* Дом с нуля в 3D: window.House3D. studio — живой дом конструктора, проектов, этапов и кабинета; rooms и sunny — расчёты для текста рядом с ним */
import{plan}from'./plan.js';
export{studio}from'./studio.js';
import{rooms as lit}from'./lit.js';
/* комнаты дома списком: для текста рядом с 3D */
export const rooms=c=>plan(c).rooms.map(({fl,n,s})=>({fl,n,s}));
/* сколько солнца в каждой комнате дома c в моменты sun=[{el,az}] */
export const sunny=(c,sun)=>lit(plan(c),(c.face??5)*45,sun);
/* части для прогулки и разрезов, которые грузятся отдельными файлами */export{$}from'share:walk';
