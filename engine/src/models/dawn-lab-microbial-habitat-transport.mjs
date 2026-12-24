// Stocks per common horizontal area; water depths in m. Fractions refer to
// donor water before each transfer. Attached biomass is retained.
export function habitatTransport(surface,deep,{down=0,up=0,surfaceWater,deepWater,mobile=.1}){
 if(![down,up,surfaceWater,deepWater,mobile].every(v=>Number.isFinite(v)&&v>=0)||mobile>1)throw RangeError('transport inputs');
 const a=surfaceWater?Math.min(1,down/surfaceWater):0,b=deepWater?Math.min(1,up/deepWater):0;
 const clone=s=>({...s,resources:{...s.resources},guilds:Object.fromEntries(Object.entries(s.guilds).map(([k,g])=>[k,{...g}]))});
 const x=clone(surface),y=clone(deep);let downC=0,upC=0;
 function exchange(u,v,src,dst,k,f){const d=src[k]*a*f,h=dst[k]*b*f;u[k]=src[k]-d+h;v[k]=dst[k]-h+d;return [d,h];}
 for(const k of ['labileC','ammonium','nitrite','nitrate','phosphate'])exchange(x.resources,y.resources,surface.resources,deep.resources,k,1);
 for(const k of Object.keys(surface.guilds))for(const phase of ['active','dormant']){const [d,h]=exchange(x.guilds[k],y.guilds[k],surface.guilds[k],deep.guilds[k],phase,mobile);downC+=d;upC+=h;}
 return {surface:x,deep:y,downC,upC};
}
