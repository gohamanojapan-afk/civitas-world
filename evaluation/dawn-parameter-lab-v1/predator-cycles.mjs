import {predatorStep} from '../../engine/src/models/dawn-lab-predator.mjs';
const initial={grass:0,dryGrass:0,wood:0,leaf:0,litter:0,litterN:0,mineral:19.9,soil:1,animals:.1,wasteN:0,reserve:0,predators:0,predatorReserve:0,carcassN:0};
for(const n of [48,192,768]){
 const forcing=i=>({moisture:i%n>=5*n/12&&i%n<9*n/12?1:0,animal:{selection:'quality',searchHalfSaturation:10,energy:{reserveDays:60}}});
 let mature=initial;for(let i=0;i<300*n;i++)mature=predatorStep(mature,forcing(i),1/n).state;
 for(const k of [6,12,24]){
 let s={...mature,predators:.001,mineral:mature.mineral-.002},annual=[],g=0,h=0,p=0,err=0,min=Infinity;
 for(let i=0;i<2000*n;i++){const r=predatorStep(s,{...forcing(i),predator:{killRate:k}},1/n);s=r.state;err=Math.max(err,Math.abs(r.nResidual));if(i>=1000*n){g+=s.grass/n;h+=s.animals/n;p+=s.predators/n;min=Math.min(min,s.predators);if((i+1)%n===0){annual.push([g,h,p]);g=h=p=0;}}}
 const avg=j=>annual.reduce((a,x)=>a+x[j],0)/annual.length;
 const peaks=[];for(let i=1;i<annual.length-1;i++)if(annual[i][2]>annual[i-1][2]&&annual[i][2]>annual[i+1][2])peaks.push(i);
 const gaps=peaks.slice(1).map((x,i)=>x-peaks[i]);const period=gaps.reduce((a,b)=>a+b,0)/gaps.length;
 const mh=avg(1),mp=avg(2);let best=-Infinity,lag=0;for(let l=0;l<=Math.min(30,Math.floor(period/2));l++){let xy=0,xx=0,yy=0;for(let i=0;i<annual.length-l;i++){const x=annual[i][1]-mh,y=annual[i+l][2]-mp;xy+=x*y;xx+=x*x;yy+=y*y;}const r=xy/Math.sqrt(xx*yy);if(r>best){best=r;lag=l;}}
 console.log(JSON.stringify({n,k,grass:avg(0),prey:avg(1),pred:avg(2),min,period,peaks:peaks.length,lag,correlation:best,err}));
 }
}
