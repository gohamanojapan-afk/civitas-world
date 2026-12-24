export function canopyLightStep(s,{dt,incident=.8,extinction=1,leafAreaPerC=10,efficiency=.1,moisture=1}){
 if(![dt,incident,extinction,leafAreaPerC,efficiency,moisture].every(x=>Number.isFinite(x)&&x>=0)||moisture>1)throw RangeError('light inputs');
 const ids=Object.keys(s.plants).sort(),area=ids.map(id=>s.plants[id].carbon*leafAreaPerC);
 if(!area.every(x=>Number.isFinite(x)&&x>=0))throw RangeError('leaf area');
 const lai=area.reduce((a,b)=>a+b,0),incoming=incident*dt,absorbed=incoming*-Math.expm1(-extinction*lai),carbon=absorbed*efficiency*moisture;
 const plants=Object.fromEntries(ids.map((id,i)=>[id,{...s.plants[id],reserveC:s.plants[id].reserveC+(lai?carbon*area[i]/lai:0)}]));
 return {state:{...s,plants},incoming,absorbed,transmitted:incoming-absorbed,carbon,lai};
}
