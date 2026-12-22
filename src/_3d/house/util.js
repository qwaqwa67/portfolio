/* общие мелочи: всё детерминировано, один и тот же прогресс даёт один и тот же кадр */
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const seg=(p,a,b)=>b<=a?(p>=b?1:0):clamp((p-a)/(b-a));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const out3=t=>1-(1-t)**3;
export const io=t=>t*t*(3-2*t);
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* плавная кривая по ключам без выбросов (PCHIP): keys=[[p,v],…] */
export const curve=keys=>{const n=keys.length,x=keys.map(k=>k[0]),y=keys.map(k=>k[1]),h=[],d=[],m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++){h[i]=x[i+1]-x[i];d[i]=(y[i+1]-y[i])/h[i]}
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}
  return p=>{if(p<=x[0])return y[0];if(p>=x[n-1])return y[n-1];let i=0;while(p>x[i+1])i++;
    const t=(p-x[i])/h[i],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h[i]*m[i]+(3*t2-2*t3)*y[i+1]+(t3-t2)*h[i]*m[i+1]}};
