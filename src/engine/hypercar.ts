import type {Point3} from './geometry';
export interface HypercarFragment {position:Point3;stage:number;light:number}
// Surface sampling of Collect Cars Hypercar, CC BY 4.0.
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Vector3,Box3,Mesh} from 'three';
const URL='https://raw.githubusercontent.com/drcollect/collect-cars/main/models/hypercar.glb';
export async function loadHypercar(count:number):Promise<HypercarFragment[]>{
 const key='https://kata.local/velocity-v4/'+count;let cache:Cache|undefined;
 try{cache=await caches.open('kata-signature-v4');const hit=await cache.match(key);if(hit){const a=new Float32Array(await hit.arrayBuffer());if(a.length===count*5)return Array.from({length:count},(_,i)=>({position:[a[i*5],a[i*5+1],a[i*5+2]],stage:a[i*5+3],light:a[i*5+4]}));}}catch{}
 const decoder=new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/').setWorkerLimit(2);
 const loader=new GLTFLoader().setDRACOLoader(decoder);
 const model=await loader.loadAsync(URL).catch(()=>loader.loadAsync(URL.replace('/models/','/models/full/'))).finally(()=>decoder.dispose());
 const root=model.scene;root.updateMatrixWorld(true);
 const bounds=new Box3().setFromObject(root), center=bounds.getCenter(new Vector3()), size=bounds.getSize(new Vector3());
 const scale=2.85/Math.max(size.z,size.x);const triangles:number[][]=[],cdf:number[]=[];let total=0;
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),ab=new Vector3(),ac=new Vector3();
 root.traverse(mesh=>{
  if(!(mesh instanceof Mesh))return;const g=mesh.geometry,pos=g.attributes.position,idx=g.index;if(!pos)return;
  const name=(mesh.name+' '+(Array.isArray(mesh.material)?mesh.material.map(m=>m.name).join(' '):mesh.material?.name||'')).toLowerCase();
  const wheel=/wheel|tyre|tire|rim|spoke|brake|disc/.test(name),light=/light|led|emissive/.test(name),glass=/glass|canopy|window/.test(name);
  const stage=light?.9:glass?.65:wheel?.25:.05;
  for(let j=0;j<(idx?idx.count:pos.count);j+=3){
   a.fromBufferAttribute(pos,idx?idx.getX(j):j).applyMatrix4(mesh.matrixWorld);
   b.fromBufferAttribute(pos,idx?idx.getX(j+1):j+1).applyMatrix4(mesh.matrixWorld);
   c.fromBufferAttribute(pos,idx?idx.getX(j+2):j+2).applyMatrix4(mesh.matrixWorld);
   const area=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()*.5;if(area<1e-10)continue;
   total+=area*(light?4:wheel?1.5:1);cdf.push(total);triangles.push([a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,stage,light?1:wheel?2:glass?3:0]);
  }
 });
 if(!total)throw Error('Hypercar has no sampleable surfaces');
 const result:HypercarFragment[]=[];let seed=48921;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<count;i++){const t=rand()*total;let l=0,h=cdf.length-1;while(l<h){const m=(l+h)>>>1;if(cdf[m]<t)l=m+1;else h=m}const q=triangles[l],r=Math.sqrt(rand()),s=rand(),wa=1-r,wb=r*(1-s),wc=r*s;
  const x=q[0]*wa+q[3]*wb+q[6]*wc,y=q[1]*wa+q[4]*wb+q[7]*wc,z=q[2]*wa+q[5]*wb+q[8]*wc;
  result.push({position:[(z-center.z)*scale,-(y-center.y)*scale,(x-center.x)*scale],stage:q[9],light:q[10]});
 }
 root.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();for(const mat of Array.isArray(m.material)?m.material:[m.material])mat?.dispose()}});
 try{if(cache){const packed=new Float32Array(count*5);result.forEach((p,i)=>packed.set([...p.position,p.stage,p.light],i*5));await cache.put(key,new Response(packed.buffer));}}catch{}
 return result;
}
