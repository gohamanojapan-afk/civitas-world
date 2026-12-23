import {basinGeometry} from './dawn-lab-terrain-spill.mjs';
// Unconfined pore storage capped at land surface. Inundation is a separate stock.
// Surface water above the cap is not counted as groundwater.
export function saturateAquifer(bands,lake,ground,base,surface,storage){
 if(![lake,ground,base,surface,storage].every(Number.isFinite)||lake<0||ground<0||surface<base||storage<=0)throw RangeError('aquifer');
 const cap=(surface-base)*storage,overflow=Math.max(0,ground-cap);
 const g=ground-overflow,l=lake+overflow;
 return {ground:g,lake:l,overflow,head:base+g/storage,lakeHead:basinGeometry(bands,l).level,residual:lake+ground-l-g};
}
