// P2-SET phase 3: isolated algebra check; no production or trade implementation.
// Coefficients are required fixture inputs, not model defaults.
function evaluate(N,K,S,V,c){
  const D=[c[0]*N,c[1]*K,c[2]*N*(1-S)];
  return {D,E:V.map((v,i)=>v-D[i])};
}
function verify(){
  const started=Date.now(), rows=[];
  const c=[2,3,4], V=[20,30,20];
  const base=evaluate(10,10,.5,V,c);
  function check(name,actual,expected){
    if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(name);
    rows.push({name,actual,expected,pass:true});
  }
  check("balance",base,{D:[20,30,20],E:[0,0,0]});
  check("population",evaluate(20,10,.5,V,c).D,[40,30,40]);
  check("capacity",evaluate(10,20,.5,V,c).D,[20,60,20]);
  check("lower happiness",evaluate(10,10,.25,V,c).D,[20,30,30]);
  check("full happiness",evaluate(10,10,1,V,c).D,[20,30,0]);
  check("surplus and shortage",evaluate(10,10,.5,[21,29,20],c).E,[1,-1,0]);
  check("zero population",evaluate(0,10,.5,V,c).D,[0,30,0]);
  if(Date.now()-started>2000)throw Error("budget");
  return {fixtureCoefficients:c,adoptedCoefficients:null,checks:rows,elapsedMs:Date.now()-started};
}

console.log(JSON.stringify(verify(),null,2));
