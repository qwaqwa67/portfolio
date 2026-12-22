/* Свет одной функцией: высота солнца, утро или вечер, снег → солнце, небо, окна. Общая для главной, конструктора и съёмки картинок */
import{Color}from'three';
import{curve,clamp,io,seg}from'./util.js';
export const K=.84,D2R=Math.PI/180;
/* обычный день для картинок и для домов без часов */
export const NOON={el:34,az:50,morn:false};
const ramp=k=>{const c=k.map(x=>[x[0],new Color(x[1])]);return(e,o)=>{let i=0;while(i<c.length-2&&e>c[i+1][0])i++;return o.copy(c[i][1]).lerp(c[i+1][1],clamp((e-c[i][0])/(c[i+1][0]-c[i][0])))}};
/* ключи: высота солнца в градусах */
const EVE={c:ramp([[-3,'#ff7f58'],[1,'#ff9257'],[6,'#ffb27a'],[13,'#ffe6cb'],[22,'#fff4e6']]),i:curve([[-3,0],[0,1.15],[4,2.35],[10,2.7],[20,2.75]]),
  s:ramp([[-9,'#4d8c9e'],[-4,'#5c86a6'],[0,'#a79bc9'],[6,'#dccbdd'],[14,'#eaf3fb']]),g:ramp([[-9,'#24424a'],[-4,'#3b4a58'],[0,'#7a6470'],[6,'#b1968a'],[14,'#b3ad97']]),h:curve([[-9,1.02],[-4,1.05],[0,1.55],[6,2.05],[14,1.9]])};
const MOR={c:ramp([[-3,'#ffa9a0'],[1,'#ffb79c'],[6,'#ffd3b0'],[13,'#ffedd8'],[22,'#fff4e6']]),i:curve([[-3,0],[0,.95],[4,2.1],[10,2.65],[20,2.75]]),
  s:ramp([[-9,'#4d8c9e'],[-4,'#6f93b4'],[0,'#c0c6e2'],[6,'#e2e8f4'],[14,'#eaf3fb']]),g:ramp([[-9,'#24424a'],[-4,'#46566a'],[0,'#8d8791'],[6,'#b3a79d'],[14,'#b3ad97']]),h:EVE.h};
const MOON=new Color('#a9d3e6');
/* o: sc, sk, gn — цвета (заполняются), i, h — сила солнца и неба, day, night — доли слоёв неба, l — свет в окнах на шкале .8…1, el, az — откуда светит */
export const look=(o,{el,az,morn})=>{const q=morn?MOR:EVE,e=clamp(el,-9,22);q.c(e,o.sc);q.s(e,o.sk);q.g(e,o.gn);o.i=q.i(e);o.h=q.h(e);
  o.day=io(seg(el,4,13));o.night=io(seg(-el,-1.5,6));o.l=el>4?.8:.86+.14*seg(4-el,0,11);o.el=Math.max(el,1.5);o.az=az;o.morn=morn;
  /* луна сменяет солнце, когда оно почти погасло: тени не перескакивают на глазах */
  if(el<-3){o.i=.62*seg(-el,3,6);o.sc.copy(MOON);o.el=32;o.az=38}
  return o};
export const lookInit=()=>({sc:new Color,sk:new Color,gn:new Color});
/* сценарий главной: один день стройки. [прогресс, высота, сторона]; до .3 утро. На разрезе стены свет ровный */
const EL=curve([[0,5],[.1,10.5],[.2,30],[.42,46],[.6,40],[.68,36],[.755,11],[.8,6],[.835,1.5],[.875,-5],[.92,-9],[1,-9]]),AZ=curve([[0,62],[.12,50],[.42,28],[.6,56],[.68,48],[.8,56],[.875,66],[1,70]]);
export const story=p=>({el:EL(p),az:AZ(p),morn:p<.3});
/* солнце на главной двигают рукой: 0 рассвет, .84 закат, 1 ночь; стороны постановочные */
export const hand=u=>({el:u<.84?Math.max(3,46*Math.sin(Math.PI*u/.84)):3-12*seg(u,.84,1),az:-52+u/.84*108,morn:u<.42});
