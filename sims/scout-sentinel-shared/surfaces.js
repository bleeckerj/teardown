import * as THREE from 'three';

const SIZE=512;
function randomGenerator(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
function noise(x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(a,b),hash(a+1,b),s),THREE.MathUtils.lerp(hash(a,b+1),hash(a+1,b+1),s),t);}
function texture(canvas,color=false){const map=new THREE.CanvasTexture(canvas);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;if(color)map.colorSpace=THREE.SRGBColorSpace;return map;}
export function coatedSurface(rgb,seed=61){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const ctx=canvas.getContext('2d'),image=ctx.createImageData(SIZE,SIZE);
  const relief=document.createElement('canvas');relief.width=relief.height=SIZE;const rc=relief.getContext('2d'),height=rc.createImageData(SIZE,SIZE);
  const rough=document.createElement('canvas');rough.width=rough.height=SIZE;const qc=rough.getContext('2d'),roughness=qc.createImageData(SIZE,SIZE);
  const random=randomGenerator(seed);
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
    const i=(y*SIZE+x)*4,n=noise(x/92,y/92)*0.55+noise(x/23,y/23)*0.3+noise(x/5,y/5)*0.15,grain=random();
    for(let c=0;c<3;c++){image.data[i+c]=Math.max(0,rgb[c]+(n-0.5)*24+(grain-0.5)*8);height.data[i+c]=125+(grain-0.5)*28;roughness.data[i+c]=140+(n-0.5)*48;}
    image.data[i+3]=height.data[i+3]=roughness.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);rc.putImageData(height,0,0);qc.putImageData(roughness,0,0);
  // Isolated primer chips, fine scratches, and faint contamination break uniform paint.
  for(let i=0;i<320;i++){
    const x=random()*SIZE,y=random()*SIZE,r=0.3+random()**4*2.5,metal=random()>0.85;
    ctx.fillStyle=metal?'#797967':'#293026';ctx.beginPath();ctx.moveTo(x-r,y-r*0.3);ctx.lineTo(x+r*0.6,y-r);ctx.lineTo(x+r,y+r*0.4);ctx.lineTo(x-r*0.45,y+r);ctx.closePath();ctx.fill();
    qc.fillStyle=metal?'#737373':'#b4b4b4';qc.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<1150;i++){
    const x=random()*SIZE,y=random()*SIZE;ctx.strokeStyle=i%5?'rgba(158,164,112,.13)':'rgba(20,28,19,.28)';ctx.lineWidth=0.35+random()*0.65;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(random()-0.35)*14,y+random()*13);ctx.stroke();
  }
  return {map:texture(canvas,true),roughnessMap:texture(rough),bumpMap:texture(relief),bumpScale:0.018};
}
export function brushedSurface(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),data=ctx.createImageData(256,256),random=randomGenerator(83);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,v=180+(random()-0.5)*12+Math.sin(y*1.8)*10;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}
  ctx.putImageData(data,0,0);return texture(canvas);
}
