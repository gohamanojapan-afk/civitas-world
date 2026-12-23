// Candidate periods are descriptive, not proof of equilibrium.
export function detectPeriod(values,{minPeriod=2,maxPeriod=20,correlationThreshold=.8,errorThreshold=.35}={}){
 if(!Array.isArray(values)||!values.every(Number.isFinite)||!Number.isInteger(minPeriod)||minPeriod<2||!Number.isInteger(maxPeriod)||maxPeriod<minPeriod||!Number.isFinite(correlationThreshold)||correlationThreshold<0||correlationThreshold>1||!Number.isFinite(errorThreshold)||errorThreshold<0)throw RangeError('period inputs');
 const n=values.length,half=Math.floor(n/2);
 if(half<3*minPeriod)return {ready:false,period:null};
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
 const score=(a,p)=>{const delta=a.slice(1).map((v,i)=>v-a[i]);if(delta.every(v=>v>=0)||delta.every(v=>v<=0))return {correlation:0,error:Infinity};const x=a.slice(0,-p),y=a.slice(p),mx=mean(x),my=mean(y);let xx=0,yy=0,xy=0,err=0;for(let i=0;i<x.length;i++){xx+=(x[i]-mx)**2;yy+=(y[i]-my)**2;xy+=(x[i]-mx)*(y[i]-my);err+=(x[i]-y[i])**2;}const variance=(xx+yy)/(2*x.length);return {correlation:xx&&yy?xy/Math.sqrt(xx*yy):0,error:variance?Math.sqrt(err/x.length/variance):Infinity};};
 const candidates=[];
 for(let p=minPeriod;p<=Math.min(maxPeriod,Math.floor(half/3));p++){
  const a=score(values.slice(0,half),p),b=score(values.slice(half),p);
  if(Math.min(a.correlation,b.correlation)>=correlationThreshold&&Math.max(a.error,b.error)<=errorThreshold)candidates.push({period:p,correlation:Math.min(a.correlation,b.correlation),error:Math.max(a.error,b.error)});
 }
 return {ready:true,period:candidates[0]?.period??null,candidates};
}
