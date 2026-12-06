import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {Box3,Vector3,Mesh,MeshStandardMaterial,Vector2} from 'three';
import type {Point3} from './geometry';
export interface CanFragment {position:Point3;stage:number;logo:boolean}
const URL='https://raw.githubusercontent.com/AbhishekBalija/Monster-Energy/main/public/models/Monster_energy_can.glb';
export async function loadCan(count:number):Promise<CanFragment[]>{
 const key='https://kata.local/venom-points-v3/'+count;
 let cache:Cache|undefined;
 try{cache=await caches.open('kata-signature-v3');const hit=await cache.match(key);if(hit){const a=new Float32Array(await hit.arrayBuffer());if(a.length===count*5)return Array.from({length:count},(_,i)=>({position:[a[i*5],a[i*5+1],a[i*5+2]],stage:a[i*5+3],logo:a[i*5+4]===1}));}}catch{}
 const draco=new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/').setWorkerLimit(2);
 const model=await new GLTFLoader().setDRACOLoader(draco).loadAsync(URL).finally(()=>draco.dispose());
 const root=model.scene;root.updateMatrixWorld(true);
 const box=new Box3().setFromObject(root),center=box.getCenter(new Vector3()),size=box.getSize(new Vector3()),scale=2.2/size.y;
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid can bounds');
 const triangles:{a:Vector3;b:Vector3;c:Vector3;uv:Vector2[];sample:((u:number,v:number)=>boolean)|null}[]=[],cdf:number[]=[];let total=0;
 root.traverse(node=>{
  if(!(node instanceof Mesh))return;
  const g=node.geometry,pos=g.attributes.position,uv=g.attributes.uv,idx=g.index;if(!pos)return;
  const materials=Array.isArray(node.material)?node.material:[node.material];
  const masks=materials.map(mat=>{
   if(!(mat instanceof MeshStandardMaterial)||!mat.map?.image)return null;
   const tex=mat.map,img=tex.image,canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
   try{ctx.drawImage(img,0,0,512,512);const data=ctx.getImageData(0,0,512,512).data;tex.updateMatrix();
    return (u:number,v:number)=>{const q=tex.transformUv(new Vector2(u,v));const x=Math.max(0,Math.min(511,Math.floor(q.x*512))),y=Math.max(0,Math.min(511,Math.floor(q.y*512)));const j=(y*512+x)*4;return data[j+1]>65&&data[j+1]>data[j]*1.22&&data[j+1]>data[j+2]*1.35};
   }catch{return null}
  });
  for(let j=0;j<(idx?idx.count:pos.count);j+=3){
   const ids=[0,1,2].map(k=>idx?idx.getX(j+k):j+k);
   const [a,b,c]=ids.map(i=>new Vector3().fromBufferAttribute(pos,i).applyMatrix4(node.matrixWorld));
   const area=b.clone().sub(a).cross(c.clone().sub(a)).length()*.5;if(area<1e-10)continue;
   const group=g.groups.find((k:{start:number;count:number;materialIndex?:number})=>j>=k.start&&j<k.start+k.count);
   triangles.push({a,b,c,uv:ids.map(i=>uv?new Vector2(uv.getX(i),uv.getY(i)):new Vector2()),sample:masks[group?.materialIndex??0]??null});total+=area;cdf.push(total);
  }
 });
 if(!total)throw Error('Empty can geometry');
 let seed=4981;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const result:CanFragment[]=[];
 for(let i=0;i<count;i++){
  let lo=0,hi=cdf.length-1;const n=rand()*total;while(lo<hi){const m=(lo+hi)>>>1;if(cdf[m]<n)lo=m+1;else hi=m}
  const q=triangles[lo],r=Math.sqrt(rand()),s=rand(),a=1-r,b=r*(1-s),c=r*s;
  const p=q.a.clone().multiplyScalar(a).addScaledVector(q.b,b).addScaledVector(q.c,c).sub(center).multiplyScalar(scale);
  const logo=Math.abs(p.y)<.85&&!!q.sample?.(q.uv[0].x*a+q.uv[1].x*b+q.uv[2].x*c,q.uv[0].y*a+q.uv[1].y*b+q.uv[2].y*c);
  result.push({position:[p.x,-p.y,p.z],stage:logo?.95:Math.abs(p.y)>.9?.6:.12,logo});
 }
 // A dedicated claw layer remains legible even when the source texture is not green.
 const marked=result.filter(p=>p.logo);
 const angle=marked.length>count*.005?Math.atan2(marked.reduce((a,p)=>a+p.position[0],0),marked.reduce((a,p)=>a+p.position[2],0)):0;
 const ca=Math.cos(angle),sa=Math.sin(angle);
 for(const p of result){const [x,y,z]=p.position;p.position=[x*ca-z*sa,y,x*sa+z*ca];p.logo=false;}
 const radius=result.reduce((max,p)=>Math.abs(p.position[1])<.65?Math.max(max,Math.hypot(p.position[0],p.position[2])):max,0);
 // Original hand-cut vector silhouette, wrapped around the actual can.
 const polygons=[
 [[-.39,-.47],[-.22,-.56],[-.26,-.32],[-.19,-.39],[-.28,.08],[-.34,.48],[-.37,.17],[-.43,.24],[-.35,-.14],[-.43,-.06]],
 [[-.13,-.55],[.04,-.64],[-.01,-.34],[.06,-.42],[-.04,.14],[-.12,.57],[-.14,.20],[-.21,.29],[-.12,-.16],[-.20,-.08]],
 [[.14,-.47],[.32,-.55],[.27,-.30],[.34,-.38],[.24,.09],[.16,.46],[.14,.13],[.07,.23],[.17,-.16],[.09,-.07]]
 ];
 function inside(x:number,y:number,poly:number[][]){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit}
 const clawCount=Math.floor(count*.18);
 for(let i=0;i<clawCount;i++){let u=0,y=0;do{u=rand()*.82-.45;y=rand()*1.24-.65;}while(!polygons.some(poly=>inside(u,y,poly)));
 const a=u*.9/Math.max(.15,radius),rr=radius+.018;
 result[Math.floor(i*count/clawCount)]={position:[Math.sin(a)*rr,y,Math.cos(a)*rr],stage:.95,logo:true};
 }
 root.traverse(node=>{if(node instanceof Mesh){node.geometry.dispose();for(const m of Array.isArray(node.material)?node.material:[node.material])m.dispose()}});
 try{if(cache){const packed=new Float32Array(count*5);result.forEach((p,i)=>packed.set([...p.position,p.stage,p.logo?1:0],i*5));await cache.put(key,new Response(packed.buffer));}}catch{}
 return result;
}
