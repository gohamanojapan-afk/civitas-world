import {lipidOxidationStep} from '../engine/src/models/dawn-lab-lipid-oxidation.mjs';
const C=.012011,H=.001008,O=.0159994,W=2*H+O;
const totals=s=>[s.lipidC+s.co2C,s.lipidC/(51*C)*98*H+s.water/W*2*H,s.lipidC/(51*C)*6*O+s.oxygen+s.co2C/C*2*O+s.water/W*O];
let max=0,count=0;
for(const lipidC of [0,.01,1,10])for(const oxygen of [0,.01,1,10])for(const demand of [0,.01,1,10])for(const water of [0,1,10]){
 const s={lipidC,oxygen,water,co2C:1},x=lipidOxidationStep(s,{demand}),a=totals(s),b=totals(x.state);
 const q=Math.min(demand,lipidC,oxygen/(72.5*2*O/(51*C)));
 for(const v of [...Object.values(x.state)])if(!Number.isFinite(v)||v<0)throw Error('nonnegative');
 for(let i=0;i<3;i++)max=Math.max(max,Math.abs(a[i]-b[i]));
 if(Math.abs(x.carbon-q)>1e-10||Math.abs(x.water-q*49*W/(51*C))>1e-10||max>1e-10)throw Error('balance');
 count++;
}
console.log(JSON.stringify({count,max}));
