import * as d3 from "d3-geo";
import {createCanvas,loadImage} from "@napi-rs/canvas";
import {writeFile} from "node:fs/promises";
const im=await loadImage(process.argv[2]);if(im.width/im.height<1.99||im.width/im.height>2.01)throw Error("Expected global 2:1 geographic raster");
const src=createCanvas(im.width,im.height),s=src.getContext("2d");s.drawImage(im,0,0);const a=s.getImageData(0,0,im.width,im.height).data;
const c=createCanvas(720,720),g=c.getContext("2d"),out=g.createImageData(720,720),pr=d3.geoAzimuthalEquidistant().rotate([0,-90]).scale(348/Math.PI).translate([360,360]).clipAngle(179.999);
for(let y=0;y<720;y++)for(let x=0;x<720;x++){let k=(y*720+x)*4;out.data[k+3]=255;if(Math.hypot(x+.5-360,y+.5-360)>348){out.data[k]=23;out.data[k+1]=62;out.data[k+2]=88;continue}let [lon,lat]=pr.invert([x+.5,y+.5]);let u=(lon+180)/360*im.width-.5,v=(90-lat)/180*im.height-.5;let ix=Math.floor(u),iy=Math.floor(v),fx=u-ix,fy=v-iy;for(let ch=0;ch<3;ch++){let sum=0;for(let j=0;j<2;j++)for(let i=0;i<2;i++){let xx=(ix+i+im.width)%im.width,yy=Math.max(0,Math.min(im.height-1,iy+j));sum+=a[(yy*im.width+xx)*4+ch]*(i?fx:1-fx)*(j?fy:1-fy)}out.data[k+ch]=Math.round(sum)}}g.putImageData(out,0,0);await writeFile("world/maps/natural-earth-v1.png",c.toBuffer("image/png"));console.log("Raster projected",im.width,im.height);
