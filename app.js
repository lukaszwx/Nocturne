import {geometryPoint} from "./geometry.js";
import {createGpu} from "./gpu.js";
let hypercarReady=false,hypercarLoading=false;
import {dragDelta,smoothPitch,pixelRatio} from "./engine/input.ts";

const canvas = document.getElementById('art');
const ctx = canvas.getContext('2d',{alpha:false,desynchronized:true});
const layer=document.createElement('canvas'), bloom=layer.getContext('2d');
const assemblyFill=document.getElementById('assemblyFill');
let camX=.66,camY=.47,camSize=.38,camScale=1,quality=1,frameAvg=16.7;
let renderCount=0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const copy = document.getElementById('copy');
const kickerEl = document.getElementById('kicker');
const headingEl = document.getElementById('heading');
const descEl = document.getElementById('description');
const hintEl = document.getElementById('hint');
const liveEl = document.getElementById('live');
const nextBtn = document.getElementById('next');
const cross = document.getElementById('cross');
const pulse = document.getElementById('pulse');
const ambient = document.getElementById('ambient');
const energyLabel = document.getElementById('energyLabel');
const scaleLabel = document.getElementById('scaleLabel');
const audioToggle = document.getElementById('audioToggle');

let w=0,h=0,dpr=1,last=0;
let scene=0,prevScene=0,blend=1,transitionTimer=0;
let px=.68,py=.45,x=px,y=py,dragX=0,dragY=0;
let hold=false,energy=0,burst=0,scale=1,pulseAlpha=0,idle=0;
let wheelAccum=0,turbulence=0,regen=0,pinchStart=0;
let pointers = new Map();
const COUNT = innerWidth < 760 ? 6000 : 16000;
const pts=[];
const gpu=createGpu(canvas,COUNT);
let yaw=0,pitch=0,yawVelocity=0,pitchVelocity=0;
let seed=82031;
function rand(){ seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
for(let i=0;i<COUNT;i++){
  pts.push({
    a:rand()*Math.PI*2,
    b:Math.acos(2*rand()-1),
    r:.75+rand()*.32,
    u:rand(),
    v:rand(),
    m:rand(),
    bias:rand()*2-1
  });
}
if(gpu?.active){gpu.seed(pts);document.querySelector('main').classList.add('gpu-active');}
function resize(){
  w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.75);
  canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);layer.width=Math.max(1,Math.round(w*.35));layer.height=Math.max(1,Math.round(h*.35));if(gpu)gpu.resize(w,h,pixelRatio(w,dpr));
}
addEventListener('resize',resize,{passive:true});resize();

const texts = [
  ['01 / The unseen','Absence.','There is a hidden form in the dark. Move the light and let the matter reveal itself.','Move to reveal<br>Hold to charge<br>Release to burst'],
  ['02 / The fracture','Discovery.','Press into the body of matter. It opens in impossible seams and releases fragments.','Hold to open<br>Release to scatter'],
  ['03 / The pull','Gravity.','Your presence becomes a gravitational center. Drag through space and the field bends around you.','Drag to attract<br>Wheel or pinch to scale'],
  ['04 / The wave','Resonance.','Each contact launches a pressure wave. Stay still and the field slowly regenerates.','Tap or release for waves<br>Stay still to regenerate'],
  ['05 / The return','Rebirth.','Everything collapses, burns, and reorganizes itself into a new living body.','Move gently to guide<br>Hold for ignition']
];
function setCopy(i){
  const [k,h,d,hi]=(language==="pt"?ptTexts:texts)[i];
  kickerEl.textContent=k;headingEl.textContent=h;descEl.textContent=d;hintEl.innerHTML=hi;liveEl.textContent=h;
}
function go(n){
  n=(n+texts.length)%texts.length;
  if(n===scene)return;
  prevScene=scene;scene=n;blend=reduced?1:0;regen=0;burst=.55;pulseAlpha=.32;
  copy.classList.add('switch'); clearTimeout(transitionTimer);
  transitionTimer=setTimeout(()=>{setCopy(n); copy.classList.remove('switch')},reduced?0:240);
  document.querySelectorAll('[data-scene]').forEach((el,i)=>el.setAttribute('aria-current', i===n));
  nextBtn.innerHTML=(n===texts.length-1?tr('Begin again','Recomeçar'):tr('Next act','Próximo ato'))+' <span aria-hidden="true">↗</span>';
}
const ptTexts=[
 ['01 / O invisível','Ausência.','Há uma forma escondida na escuridão. Mova a luz para revelá-la.','Mova para revelar<br>Segure para carregar'],
 ['02 / A fratura','Descoberta.','Pressione a matéria e abra suas fissuras.','Segure para abrir<br>Solte para dispersar'],
 ['03 / A atração','Gravidade.','Sua presença dobra o campo ao redor.','Arraste para atrair<br>Use dois dedos para ampliar'],
 ['04 / A onda','Ressonância.','Cada contato cria uma onda na estrutura.','Toque para criar ondas'],
 ['05 / O retorno','Renascimento.','A matéria se desfaz e encontra outra forma.','Segure para acender']
];
let language='en';try{language=localStorage.getItem('nocturne-language')||((navigator.language||'').startsWith('pt')?'pt':'en')}catch{}
let preset='none',build=1,previousPreset='none';
const names={none:['Original acts','Atos originais'],sphere:['Sphere','Esfera'],cube:['Cube','Cubo'],torus:['Torus','Toro'],pyramid:['Pyramid','Pirâmide'],helix:['Helix','Hélice'],can:['Energy can','Lata de energético'],car:['Sports car','Carro esportivo']};
const library=document.getElementById('library'),presetToggle=document.getElementById('presetToggle'),rebuild=document.getElementById('rebuild');
const tr=(a,b)=>language==='pt'?b:a;
let mode='acts', hue=8,saturation=85,particleColor='#ece5d6',accentColor='#ff4c32',lastShape='sphere';const shapeIds=Object.keys(names).filter(k=>k!=='none');
function refreshLanguage(){
 document.documentElement.lang=tr('en','pt-BR');setCopy(scene);
 document.querySelectorAll('.chapter span').forEach((el,i)=>el.textContent=tr(['Absence','Discovery','Gravity','Resonance','Rebirth'][i],['Ausência','Descoberta','Gravidade','Ressonância','Renascimento'][i]));
 document.querySelector('.chapters').setAttribute('aria-label',tr('Acts','Atos'));
 canvas.setAttribute('aria-label',tr('Interactive sculpture. Move light using touch or arrow keys. Hold to charge, release to burst.','Escultura interativa. Mova a luz com toque ou setas. Segure para carregar e solte para dispersar.'));
 document.querySelectorAll('.stat-label')[0].textContent=tr('Energy','Energia');document.querySelectorAll('.stat-label')[1].textContent=tr('Scale','Escala');
 document.querySelector('#libTitle').textContent=tr('MATTER ARCHIVE / 01','ARQUIVO DE MATÉRIA / 01');
 document.querySelector('#closeLibrary').setAttribute('aria-label',tr('Close','Fechar'));
 presetToggle.textContent=tr('Library','Biblioteca');rebuild.textContent=tr('↻ Rebuild sculpture','↻ Reconstruir escultura');
 nextBtn.innerHTML=(scene===4?tr('Begin again','Recomeçar'):tr('Next act','Próximo ato'))+' <span aria-hidden="true">↗</span>';
 document.querySelector('#langToggle').textContent=tr('EN / PT','PT / EN');
 document.querySelector('#audioToggle').textContent=document.querySelector('#audioToggle').getAttribute('aria-pressed')==='true'?tr('Audio On','Som ligado'):tr('Audio Off','Som desligado');
 document.querySelectorAll('.preset').forEach(el=>el.querySelector('span').textContent=names[el.dataset.preset][language==='pt'?1:0]);
}
function choosePreset(id){previousPreset=preset;preset=id;build=reduced?1:0;burst=.15;captureAssembly();document.querySelectorAll('.preset').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.preset===id)));rebuild.disabled=id==='none';}
shapeIds.forEach((id,i)=>{const b=document.createElement('button');b.className='preset';b.dataset.preset=id;b.setAttribute('aria-pressed',String(id==='none'));const n=document.createElement('i');n.textContent=String(i).padStart(2,'0');const label=document.createElement('span');b.append(n,label);b.onclick=()=>{selectShape(id);openLibrary(false)};const preview=document.createElement('canvas');preview.width=152;preview.height=96;b.prepend(preview);const pc=preview.getContext('2d');pc.fillStyle='#eae5db';for(let j=0;j<450;j++){const q=presetPoint(id,pts[j],0);pc.globalAlpha=.2+pts[j].v*.7;pc.fillRect(76+(q[0]+q[2]*.28)*35,48+(q[1]+q[2]*.12)*35,1.5,1.5)}document.querySelector('#presetList').append(b)});
function openLibrary(open){library.hidden=!open;presetToggle.setAttribute('aria-expanded',String(open));if(!open)presetToggle.focus()}
presetToggle.onclick=()=>openLibrary(library.hidden);document.querySelector('#closeLibrary').onclick=()=>openLibrary(false);addEventListener('keydown',e=>{if(e.key==='Escape'&&!library.hidden)openLibrary(false)});
rebuild.onclick=()=>{captureAssembly(true);build=reduced?1:0;openLibrary(false)};rebuild.disabled=true;
document.querySelector('#langToggle').onclick=()=>{language=language==='pt'?'en':'pt';try{localStorage.setItem('nocturne-language',language)}catch{}refreshLanguage()};
const baseRefresh=refreshLanguage;
refreshLanguage=function(){baseRefresh();document.querySelector('#actsMode').textContent=tr('Acts','Atos');document.querySelector('#constructionMode').textContent=tr('Constructions','Construções');document.querySelector('#libTitle').textContent=tr('CONSTRUCTIONS','CONSTRUÇÕES');document.querySelector('#replay').textContent=tr('Rebuild','Reconstruir');document.querySelector('#colorToggle').textContent=tr('Color','Cor');document.querySelector('#colorLabel').textContent=tr('Hue','Matiz');document.querySelector('#strengthLabel').textContent=tr('Intensity','Intensidade');document.querySelector('#resetColor').textContent=tr('Original','Original');updateConstruction()};
function updateConstruction(){const id=preset==='none'?lastShape:preset;document.querySelector('#shapeName').textContent=names[id][language==='pt'?1:0];document.querySelector('#shapeCount').textContent=String(shapeIds.indexOf(id)+1).padStart(2,'0')+' / '+String(shapeIds.length).padStart(2,'0');document.querySelector('#constructionLabel').textContent=tr('CONSTRUCTION','CONSTRUÇÃO')}
function selectShape(id){lastShape=id;choosePreset(id);updateConstruction();if(id==='car')ensureHypercar()}
function changeMode(m){mode=m;document.querySelector('#construction').hidden=m!=='construction';copy.hidden=m==='construction';document.querySelector('.foot').hidden=m==='construction';document.querySelector('#actsMode').setAttribute('aria-pressed',String(m==='acts'));document.querySelector('#constructionMode').setAttribute('aria-pressed',String(m==='construction'));library.hidden=true;if(m==='construction')selectShape(lastShape);else choosePreset('none')}
document.querySelector('#actsMode').onclick=()=>changeMode('acts');document.querySelector('#constructionMode').onclick=()=>changeMode('construction');
function stepShape(n){selectShape(shapeIds[(shapeIds.indexOf(lastShape)+n+shapeIds.length)%shapeIds.length])}
document.querySelector('#prevShape').onclick=()=>stepShape(-1);document.querySelector('#nextShape').onclick=()=>stepShape(1);document.querySelector('#replay').onclick=()=>{captureAssembly(true);build=reduced?1:0};
let swipeStart=0;const selector=document.querySelector('.selector');selector.addEventListener('touchstart',e=>swipeStart=e.changedTouches[0].clientX,{passive:true});selector.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-swipeStart;if(Math.abs(d)>45)stepShape(d<0?1:-1)},{passive:true});
const colors=document.querySelector('#colors'),wheel=document.querySelector('#wheel'),hueInput=document.querySelector('#hue'),strength=document.querySelector('#strength');
function applyColor(){hue=+hueInput.value;saturation=+strength.value;particleColor='hsl('+hue+' '+saturation+'% 73%)';accentColor='hsl('+hue+' '+saturation+'% 55%)';const a=hue*Math.PI/180;document.querySelector('#wheelDot').style.left=(50+41*Math.sin(a))+'%';document.querySelector('#wheelDot').style.top=(50-41*Math.cos(a))+'%';try{localStorage.setItem('nocturne-color',JSON.stringify([hue,saturation]))}catch{}}
try{const c=JSON.parse(localStorage.getItem('nocturne-color'));if(Array.isArray(c)){hueInput.value=c[0];strength.value=c[1];applyColor()}}catch{}
function wheelMove(e){const b=wheel.getBoundingClientRect();hueInput.value=Math.round((Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI+360)%360);applyColor()}
wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);wheelMove(e)};wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))wheelMove(e)};hueInput.oninput=strength.oninput=applyColor;document.querySelector('#resetColor').onclick=()=>{hueInput.value=8;strength.value=85;applyColor();particleColor='#ece5d6';accentColor='#ff4c32';try{localStorage.removeItem('nocturne-color')}catch{}};
function toggleColors(open){colors.hidden=!open;document.querySelector('#colorToggle').setAttribute('aria-expanded',String(open))}
document.querySelector('#colorToggle').onclick=()=>toggleColors(colors.hidden);document.querySelector('#closeColors').onclick=()=>toggleColors(false);
refreshLanguage();
document.querySelectorAll('[data-scene]').forEach(btn=>btn.addEventListener('click',()=>go(+btn.dataset.scene)));
nextBtn.addEventListener('click',()=>go(scene+1));

function updatePointerFromEvent(e){
  px = Math.max(0,Math.min(1,e.clientX/w));
  py = Math.max(0,Math.min(1,e.clientY/h));
}
canvas.addEventListener('pointerdown',e=>{
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  updatePointerFromEvent(e); hold=true; idle=0;yawVelocity=0;pitchVelocity=0; canvas.setPointerCapture(e.pointerId);
  if(pointers.size===2){
    const arr=[...pointers.values()];
    pinchStart=Math.hypot(arr[0].x-arr[1].x,arr[0].y-arr[1].y)||1;
  }
});
canvas.addEventListener('pointermove',e=>{
  const prev = pointers.get(e.pointerId);
  if(prev){
    dragX = (e.clientX - prev.x)/Math.max(1,w);
    dragY = (e.clientY - prev.y)/Math.max(1,h);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(mode==="construction"&&pointers.size===1){const delta=dragDelta(e.clientX-prev.x,e.clientY-prev.y,w,h);yaw+=delta.yaw;pitch=smoothPitch(pitch+delta.pitch);yawVelocity=delta.yaw;pitchVelocity=delta.pitch;} turbulence = Math.min(1, turbulence + Math.hypot(dragX,dragY)*8);
    if(Math.hypot(dragX,dragY)>.0014) idle=0;
  }
  updatePointerFromEvent(e);
  if(pointers.size===2){
    const arr=[...pointers.values()];
    const dist=Math.hypot(arr[0].x-arr[1].x,arr[0].y-arr[1].y)||1;
    if(pinchStart){
      scale *= 1 + (dist-pinchStart)/400;
      scale = Math.max(.72,Math.min(1.65,scale));
    }
    pinchStart=dist;
  }
});
function releaseBurst(){ if(hold||energy>.12){ burst=Math.min(1,burst + .72 + energy*.55); pulseAlpha=Math.min(1,pulseAlpha+.55); } hold=false; }
for(const ev of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(ev,e=>{pointers.delete(e.pointerId); if(pointers.size<2) pinchStart=0; if(pointers.size===0){if(mode==='construction'){hold=false;energy=0;}else releaseBurst();}});
addEventListener('blur',()=>{pointers.clear(); hold=false; pinchStart=0;});
addEventListener('wheel',e=>{
  if(e.target.closest('.library,#colors'))return;
  if(e.shiftKey||e.ctrlKey||preset!=='none'){scale = Math.max(.72, Math.min(1.65, scale - Math.sign(e.deltaY)*.06));return;}
  wheelAccum += e.deltaY;
  if(Math.abs(wheelAccum)>140){ go(scene+Math.sign(wheelAccum)); wheelAccum=0; }
}, {passive:true});
addEventListener('keydown',e=>{
  if(e.target.closest('button,input')) return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','1','2','3','4','5'].includes(e.key)) e.preventDefault();
  if(e.key==='ArrowLeft') px-=.04;
  if(e.key==='ArrowRight') px+=.04;
  if(e.key==='ArrowUp') py-=.04;
  if(e.key==='ArrowDown') py+=.04;
  if(e.key===' ') hold=true;
  if(['1','2','3','4','5'].includes(e.key)) go(+e.key-1);
  px=Math.max(0,Math.min(1,px)); py=Math.max(0,Math.min(1,py));
}, {passive:false});
addEventListener('keyup',e=>{ if(e.key===' ') releaseBurst(); });

let audioCtx=null, masterGain=null, oscA=null, oscB=null, noiseNode=null, noiseGain=null, filter=null;
function ensureAudio(){
  if(audioCtx) return;
  audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  masterGain = audioCtx.createGain(); masterGain.gain.value=0; masterGain.connect(audioCtx.destination);
  oscA = audioCtx.createOscillator(); oscA.type='sine';
  oscB = audioCtx.createOscillator(); oscB.type='triangle';
  filter = audioCtx.createBiquadFilter(); filter.type='lowpass'; filter.frequency.value=500;
  const beatGain = audioCtx.createGain(); beatGain.gain.value=.07;
  oscA.connect(beatGain); oscB.connect(beatGain); beatGain.connect(filter); filter.connect(masterGain);
  oscA.start(); oscB.start();
  const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate*2, audioCtx.sampleRate);
  const data = buffer.getChannelData(0); for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*.35;
  noiseNode = audioCtx.createBufferSource(); noiseNode.buffer = buffer; noiseNode.loop=true;
  noiseGain = audioCtx.createGain(); noiseGain.gain.value=0;
  noiseNode.connect(noiseGain); noiseGain.connect(filter); noiseNode.start();
}
let audioOn=false;
audioToggle.addEventListener('click', async ()=>{
  ensureAudio();
  if(audioCtx.state==='suspended') await audioCtx.resume();
  audioOn=!audioOn;
  audioToggle.classList.toggle('active',audioOn);
  audioToggle.setAttribute('aria-pressed',String(audioOn));
  audioToggle.textContent = audioOn ? tr('Audio On','Som ligado') : tr('Audio Off','Som desligado');
});

function sceneShape(s,a,b,r,u,m,t){
  let X=0,Y=0,Z=0;
  if(s===0){
    const f=1+.12*Math.sin(a*5+b*9+t*.35)+.07*Math.cos(b*23-a*3);
    X=Math.sin(b)*Math.cos(a)*r*f;
    Y=Math.cos(b)*r*1.18;
    Z=Math.sin(b)*Math.sin(a)*r*f;
    X+=.12*Math.sin(Y*6+t*.4);
  } else if(s===1){
    const rr=.72+.28*Math.cos(b);
    const twist=a+b*.9+t*.07;
    const crack=Math.sin(a*3+b*2+t*.2)>0?1:-1;
    X=rr*Math.cos(twist)+crack*(.05+energy*.18+burst*.2);
    Z=rr*Math.sin(twist);
    Y=(.38*Math.sin(b)*Math.sin(a*2)+.42*Math.cos(b))*1.45 + crack*.12;
  } else if(s===2){
    const rr=b/Math.PI;
    const twist=a+rr*8+t*.16;
    X=Math.cos(twist)*rr*(1.1+energy*.4);
    Y=Math.sin(twist)*rr*.82;
    Z=(r-.92)*2.1+Math.sin(a*3+rr*9+t*.4)*.18;
    Y+=Math.sin(rr*13+a+t*.7)*.12;
  } else if(s===3){
    const wave=Math.sin(a*4+b*5-t*1.2+burst*5)*.18;
    const rr=.76+.22*Math.sin(b*3+t*.4);
    X=Math.sin(b)*Math.cos(a)*(rr+wave);
    Z=Math.sin(b)*Math.sin(a)*(rr+wave);
    Y=(Math.cos(b)*1.05 + Math.sin(a*3+t*.8)*.14);
  } else {
    const rr=.28 + Math.pow(u,.68)*1.12;
    const ang=a + t*.18 + rr*3.4;
    X=Math.cos(ang)*rr + Math.sin(b*7+t*.5)*.14;
    Z=Math.sin(ang)*rr + Math.cos(a*5-t*.3)*.14;
    Y=(m-.5)*2.2 + Math.sin(rr*7+t*.4)*.22;
  }
  return [X,Y,Z];
}

function presetPoint(id,p,t){if(id==='car'&&p.car)return p.car.position;return geometryPoint(id,p,t,()=>sceneShape(scene,p.a,p.b,p.r,p.u,p.m,t))}
let replaying=false,gpuShape=null,gpuReplay=false,gpuStart=1;
async function ensureHypercar(){if(hypercarReady||hypercarLoading)return;hypercarLoading=true;try{const {loadHypercar}=await import('./engine/hypercar.js');const points=await loadHypercar(COUNT);if(preset==='car'){captureAssembly();}for(let i=0;i<COUNT;i++){pts[i].car=points[i];if(preset==='car'){pts[i].stage=points[i].stage;pts[i].target=null}}hypercarReady=true;if(preset==='car'){build=reduced?1:0;gpuShape=null;}const preview=document.querySelector('[data-preset="car"] canvas');if(preview){const pc=preview.getContext('2d');pc.clearRect(0,0,152,96);pc.fillStyle='#eae5db';for(let j=0;j<900;j++){const q=points[j].position;pc.globalAlpha=.35+pts[j].v*.6;pc.fillRect(76+(q[0]+q[2]*.28)*43,48+(q[1]+q[2]*.12)*43,1.4,1.4)}}}catch(e){console.warn('Hypercar model unavailable; procedural fallback retained',e)}finally{hypercarLoading=false}}
function sampleMotion(p,progress,replay){const dest=p.target||presetPoint(gpuShape,p,0),src=p.origin||dest;const phase=replay?Math.max(0,(progress-.2)/.8):progress;const q=Math.max(0,Math.min(1,(phase-(p.stage||0)*.18)/.82));const e=q*q*(3-2*q),a=Math.sin(Math.PI*e)*.3+(replay?Math.sin(Math.PI*Math.min(1,progress/.2)/2)*(1-e)*1.15:0);return [src[0]+(dest[0]-src[0])*e+p.arcX*a,src[1]+(dest[1]-src[1])*e+p.arcY*a,src[2]+(dest[2]-src[2])*e+p.arcZ*a]}
function prepareGpu(){if(!gpu?.active||preset==='none')return;for(let i=0;i<COUNT;i++){const p=pts[i],d=p.target||(p.target=presetPoint(preset,p,0)),o=p.origin||d;gpu.data.set([d[0],d[1],d[2],p.v,preset==='car'&&p.car?p.car.light:p.u>.9?1:0],i*5);gpu.motionData.set([o[0],o[1],o[2],p.arcX,p.arcY,p.arcZ,p.stage],i*7)}gpu.upload(COUNT);gpuShape=preset;gpuReplay=replaying;gpuStart=build;}
function captureAssembly(scatter=false){for(const p of pts){const q=gpu?.active&&gpuShape?sampleMotion(p,gpuStart,gpuReplay):p.current||presetPoint(previousPreset,p,last*.001);p.origin=q.slice();p.target=null;p.arcX=Math.cos(p.a);p.arcY=Math.sin(p.a);p.arcZ=Math.sin(p.b);p.stage=preset==='car'&&p.car?p.car.stage:preset==='can'?(1-p.u):preset==='pyramid' ? p.u : preset==='car'?(p.v<.32?.3:p.v>.6?.05:.65):p.m}replaying=scatter;gpuShape=null;}
function useGpuSafe(){return !!gpu?.active}
function render(now){
  const raw=now-last||16;const dt=Math.min(65,raw);last=now;frameAvg+=(Math.min(raw,100)-frameAvg)*.035;if(!reduced&&++renderCount%30===0){if(frameAvg>26)quality=Math.max(.25,quality-.12);else if(frameAvg<18)quality=Math.min(1,quality+.025)}
  const t=reduced?0:now*.001;build=Math.min(1,build+dt*.00135);if(mode==='construction')assemblyFill.style.transform='scaleX('+build+')';
  const follow=1-Math.exp(-dt*.035);
  x += (px-x)*follow; y += (py-y)*follow;
  const moving = Math.abs(px-x)+Math.abs(py-y)+Math.abs(dragX)+Math.abs(dragY);
  idle += moving<.002 ? dt*.001 : -idle*.25;
  idle=Math.max(0,Math.min(3,idle));
  energy += ((hold?1:0)-energy)*(1-Math.exp(-dt*.0085));
  burst *= Math.exp(-dt*.0055);
  turbulence *= Math.exp(-dt*.005);
  regen += idle>1.2 ? dt*.0008 : -regen*.06;
  regen=Math.max(0,Math.min(1,regen));
  pulseAlpha *= Math.exp(-dt*.008);
  blend = Math.min(1, blend + dt*.0032); const blendEase = blend*blend*(3-2*blend);

  if(!gpu?.active){ctx.globalAlpha=1;ctx.fillStyle='#060606';ctx.fillRect(0,0,w,h);bloom.clearRect(0,0,layer.width,layer.height);}

  const lx=x*w, ly=y*h;
  if(!useGpuSafe()&&now%65<dt){ambient.style.setProperty('--lx', `${(x*100).toFixed(2)}%`);ambient.style.setProperty('--ly', `${(y*100).toFixed(2)}%`);}
  if(!gpu?.active){const glow=ctx.createRadialGradient(lx,ly,0,lx,ly,Math.max(w,h)*(.52+energy*.18));
  glow.addColorStop(0, `rgba(255,90,60,${.13+energy*.11+burst*.12})`);
  glow.addColorStop(.18, `rgba(255,220,196,${.06+energy*.05})`);
  glow.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,w,h);}

  const cameraEase=reduced?1:1-Math.exp(-dt*.018);camX+=((mode==='construction'?.5:w<760?.58:.66)-camX)*cameraEase;camY+=((mode==='construction'?.36:w<760?.39:.47)-camY)*cameraEase;camSize+=((mode==='construction'?.26:.38)-camSize)*cameraEase;camScale+=(scale-camScale)*cameraEase;
  const baseCx=w*camX,baseCy=h*camY;
  const sceneScale=mode==='construction'?1:[1.02,.94,1.14,1.05,1.18][scene];
  const size=Math.min(w*.35,h*camSize)*sceneScale*camScale;
  const rot = (mode==='construction'?0:t*.46) + (mode==='construction'?0:(x-.5)*1.5) + burst*.18 + yaw + (preset==="car"?.35:0);
  const co=Math.cos(rot), si=Math.sin(rot);
  const tilt=(y-.5)*.62;

  if(!gpu?.active&&scene===3 && preset==='none' && !reduced){
    ctx.strokeStyle=`rgba(255,98,70,${.08+burst*.13})`;
    ctx.lineWidth=1;
    for(let i=0;i<3;i++){
      const rr=(burst*250)+(i+1)*55;
      ctx.beginPath(); ctx.arc(lx,ly,rr,0,Math.PI*2); ctx.stroke();
    }
  }

  if(!hold&&!reduced){yaw+=yawVelocity*dt/16;pitch=Math.max(-1.15,Math.min(1.15,pitch+pitchVelocity*dt/16));yawVelocity*=Math.exp(-dt*.012);pitchVelocity*=Math.exp(-dt*.012)}
  const useGpu=!!gpu?.active;if(!useGpu)document.querySelector('main').classList.remove('gpu-active');const resident=useGpu&&preset!=='none';if(resident&&gpuShape!==preset)prepareGpu();if(resident)gpuStart=build;let gpuCount=0;
  const stride=1/quality;const bx=layer.width/w,by=layer.height/h;
  for(let k=0;!useGpu&&k<COUNT*quality;k++){
    const i=Math.floor(k*stride);const p=pts[i];
    let cur=preset==='none'?sceneShape(scene,p.a,p.b,p.r,p.u,p.m,t):null;
    if(blend<1&&cur){
      const prev=sceneShape(prevScene,p.a,p.b,p.r,p.u,p.m,t);
      cur=[prev[0]+(cur[0]-prev[0])*blendEase, prev[1]+(cur[1]-prev[1])*blendEase, prev[2]+(cur[2]-prev[2])*blendEase];
    }
    if(preset!=='none'||build<1){
      const dest=preset==='none'?presetPoint(preset,p,t):(p.target||(p.target=presetPoint(preset,p,0)));
      if(build<1){const src=p.origin||dest;const phase=replaying?Math.max(0,(build-.2)/.8):build;const q=Math.max(0,Math.min(1,(phase-(p.stage||0)*.18)/.82));const e=q*q*(3-2*q);const arc=Math.sin(Math.PI*e)*.30;const scatter=replaying?Math.sin(Math.PI*Math.min(1,build/.2)/2)*(1-e)*1.15:0;cur=[src[0]+(dest[0]-src[0])*e+p.arcX*(arc+scatter),src[1]+(dest[1]-src[1])*e+p.arcY*(arc+scatter),src[2]+(dest[2]-src[2])*e+p.arcZ*(arc+scatter)]}else cur=dest;
    }
    p.current=cur;let [X,Y,Z]=cur;

    const pullX=(x-.5)*1.8, pullY=(y-.5)*1.6;
    if(scene===2 && preset==="none"){
      const g=.19 + energy*.14 + burst*.32;
      X += (-X + pullX)*g*(.35+p.v*.6);
      Y += (-Y + pullY)*g*(.3+p.u*.5);
      Z += Math.sin(p.a*5+t*1.2+p.v*4)*.08 + burst*.25*p.bias;
    }
    if(scene===3 && preset==="none"){
      const wave = Math.sin(p.u*26 - t*4.2 + burst*9) * (.08 + burst*.34);
      X += Math.cos(p.a*2+t)*wave;
      Y += Math.sin(p.b*3-t*.8)*wave;
    }
    if(scene===4 && preset==="none"){
      const rebuild = regen*.38;
      X *= 1 + rebuild*.25;
      Y *= 1 - rebuild*.12;
      Z += burst*.4*Math.sin(p.a*3+p.b*5+t);
    }

    X += dragX*5*(.2+p.v*.6) + turbulence*.08*Math.sin(t*2+p.u*9);
    Y += dragY*4*(.2+p.u*.6);

    if(useGpu){const j=gpuCount++*5;gpu.data[j]=X;gpu.data[j+1]=Y;gpu.data[j+2]=Z;gpu.data[j+3]=p.v;gpu.data[j+4]=p.u>.9?1:0;continue;}
    const xx = X*co - Z*si;
    const zz = X*si + Z*co;
    const yy = Y + zz*tilt;
    const per = 3.9/Math.max(.8,3.9-zz);
    const sx = baseCx + xx*size*per;
    const sy = baseCy + yy*size*per;

    const dist = Math.hypot(sx-lx, sy-ly)/size;
    let spot = Math.exp(-(dist*dist)/(0.28 + energy*.62 + burst*.18));
    const depth = Math.max(.12,Math.min(1,.45+.55*(zz+1.3)/2.6));
    let light = (.05 + spot*.98)*depth;
    if(scene===0) light *= .8;
    if(scene===4) light *= 1 + burst*.35 + regen*.16;

    const red = scene===4 ? (p.u>.7 || burst>.2) : (scene===2 ? p.u>.92 : (scene===3 ? p.v>.95 : p.u>.975 || (energy>.55 && p.v>.66)));
    const rim=Math.pow(Math.max(0,1-Math.abs(zz)*.75),3)*.18;
    const alpha=Math.max(0,Math.min(1,light*(.42+p.v*.68)+burst*.08+(preset!=='none'?.16+rim:0)));
    const side=Math.max(.45,Math.min(3.2,(.55+p.v*1.15)*per*(1+turbulence*.18)));
    ctx.globalAlpha=Math.round(alpha*32)/32;ctx.fillStyle=red?accentColor:particleColor;
    ctx.fillRect(sx-side*.5,sy-side*.5,side,side);
    if(p.v>.88){bloom.globalAlpha=alpha*.44;bloom.fillStyle=red?accentColor:particleColor;bloom.fillRect(sx*bx-1,sy*by-1,2.3,2.3);}

    ctx.globalAlpha=1;
    if((scene===1||scene===4) && (p.u>.985 || (burst>.25 && p.v>.98))){
      ctx.strokeStyle = `rgba(255,108,79,${alpha*.24})`;
      ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx + p.bias*10*per, sy + (p.m-.5)*14*per); ctx.stroke();
    }
  }

  if(useGpu)gpu.draw(Math.floor(COUNT*quality*(hold&&w<760?.75:1)),{w,h,cx:baseCx,cy:baseCy,lx,ly,size,yaw:rot,pitch:pitch+(mode==='construction'?0:(y-.5)*.4),dpr:pixelRatio(w,dpr),energy,construction:mode==='construction'?1:0,primary:particleColor,accent:accentColor,gpuMotion:resident?1:0,progress:build,replay:replaying?1:0,time:t,burst,act:scene,prevAct:prevScene,blend:blendEase,regen,pointScale:w<760?.86:1,px:x,py:y,dx:dragX,dy:dragY});
  if(!useGpu){ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.64;ctx.imageSmoothingEnabled=true;ctx.drawImage(layer,0,0,w,h);ctx.restore();}
  if(!reduced&&!useGpu){
    ctx.strokeStyle=`rgba(255,100,72,${.18+energy*.22})`;
    ctx.lineWidth=.75;
    ctx.beginPath(); ctx.arc(lx,ly,14 + energy*17 + burst*22,0,Math.PI*2); ctx.stroke();
  }

  if(!useGpu||!hold)cross.style.transform=`translate(${lx-w/2-8}px,${ly-h/2-8}px)`;
  if(!useGpu) pulse.style.opacity = pulseAlpha.toFixed(3);
  if(!useGpu) pulse.style.background = `radial-gradient(circle at ${x*100}% ${y*100}%, rgba(255,91,64,${(.18+pulseAlpha*.35).toFixed(3)}), rgba(255,91,64,0) 42%)`;

  if(!useGpu){const proximity = 1 - Math.min(1, Math.hypot(x-.22, y-.78)*1.05);
  headingEl.style.transform = `translate3d(${(x-.5)*18}px, ${(y-.5)*10}px,0) scale(${1 + proximity*.015 + energy*.01})`;
  headingEl.style.textShadow = `0 0 ${8 + proximity*24}px rgba(255,110,82,${.08 + proximity*.16})`;
  descEl.style.transform = `translate3d(${(x-.5)*7}px, ${(y-.5)*5}px,0)`;
  kickerEl.style.transform = `translate3d(${(x-.5)*10}px,0,0)`;

  }
  if(now%100<dt){energyLabel.textContent = String(Math.round((energy*55 + burst*45))).padStart(2,'0');scaleLabel.textContent = scale.toFixed(2);}

  if(audioOn && audioCtx && masterGain && oscA && oscB && filter && noiseGain || audioCtx && masterGain && !audioOn && masterGain.gain.value>0.0001){
    const nowT = audioCtx.currentTime;
    masterGain.gain.setTargetAtTime(audioOn ? .18 : 0, nowT, .12);
    oscA.frequency.setTargetAtTime(115 + scene*28 + energy*70 + burst*55, nowT, .08);
    oscB.frequency.setTargetAtTime(160 + scene*34 + x*120, nowT, .08);
    filter.frequency.setTargetAtTime(260 + scene*170 + burst*900 + energy*600, nowT, .08);
    noiseGain.gain.setTargetAtTime(audioOn ? (.004 + burst*.02 + (scene===3?.016:0)) : 0, nowT, .12);
  }

  const decay=Math.exp(-dt*.009);dragX*=decay;dragY*=decay;
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
