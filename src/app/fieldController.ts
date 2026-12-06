import type {Shape,Force} from '../engine/contracts';
import type {Fragment} from '../engine/morph';
import type {Point3} from '../engine/geometry';
type Preset = Shape|'none';
type Mode = 'acts'|'construction';
function element<T extends HTMLElement=HTMLElement>(id:string):T {
 const node=document.getElementById(id);
 if(!node) throw new Error('Missing field element: '+id);
 return node as T;
}
function query<T extends HTMLElement=HTMLElement>(selector:string):T {
 const node=document.querySelector<T>(selector);
 if(!node) throw new Error('Missing field element: '+selector);
 return node;
}
function context2d(canvas:HTMLCanvasElement,options?:CanvasRenderingContext2DSettings):CanvasRenderingContext2D {
 const ctx=canvas.getContext('2d',options);
 if(!ctx)throw new Error('Canvas 2D unavailable');
 return ctx;
}
import {bindGestures} from '../interaction/gestures';
import {sceneShape as proceduralScene} from '../engine/scenes';
import {interpolateMotion,stageFor} from '../engine/morph';
import {FieldAudio} from '../audio/FieldAudio';
import {useExperience} from '../store/experience';
import {geometryPoint} from "../engine/geometry.ts";
import {createGpu} from "../engine/gpu.ts";
let carPaint='#c8d1dc',carWheels='#8b929c',carLights='#ffffff',carGlow=.7,carExplode=0,carMode=0;
let canReady=false,canLoading=false,logoColor='#a4ff24',canBodyColor='#777777',logoSeparation=0,logoGlow=.75;
let hypercarReady=false,hypercarLoading=false,requestedShape:Shape='sphere';
import {dragDelta,smoothPitch,pixelRatio} from "../../engine/input.ts";

const canvas = element<HTMLCanvasElement>('art');
const ctx = context2d(canvas,{alpha:false,desynchronized:true});
const layer=document.createElement('canvas'), bloom=context2d(layer);
const assemblyFill=element('assemblyFill');
let camX=.66,camY=.47,camSize=.38,camScale=1,quality=.85,frameAvg=16.7;
let renderCount=0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const copy = element('copy');
const kickerEl = element('kicker');
const headingEl = element('heading');
const descEl = element('description');
const hintEl = element('hint');
const liveEl = element('live');
const nextBtn = element('next');
const cross = element('cross');
const pulse = element('pulse');
const ambient = element('ambient');
const energyLabel = element('energyLabel');
const scaleLabel = element('scaleLabel');
const audioToggle = element('audioToggle');

let w=0,h=0,dpr=1,last=0;
let scene=0,prevScene=0,blend=1,transitionTimer=0;
let px=.68,py=.45,x=px,y=py,dragX=0,dragY=0;
let impulse=0;const forceIds:Force[]=['touch','attract','repel','burst','orbit','flow','gravity','compress'];
let touchingMatter=false,hold=false,energy=0,burst=0,scale=1,pulseAlpha=0,idle=0;
let wheelAccum=0,turbulence=0,regen=0;

const mobileBudget=matchMedia('(pointer: coarse)').matches||innerWidth<760;
const COUNT = mobileBudget ? 3600 : 12000;
const pts:Fragment[]=[];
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
    bias:rand()*2-1,arcX:0,arcY:0,arcZ:0,stage:0
  });
}
if(gpu?.active){gpu.seed(pts);query('main').classList.add('gpu-active');}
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
function setCopy(i:number){
  const [k,h,d,hi]=(language==="pt"?ptTexts:texts)[i];
  kickerEl.textContent=k;headingEl.textContent=h;descEl.textContent=d;hintEl.innerHTML=hi;liveEl.textContent=h;
}
function go(n:number){
  n=(n+texts.length)%texts.length;
  if(n===scene)return;
  prevScene=scene;scene=n;blend=reduced?1:0;regen=0;burst=.55;pulseAlpha=.32;
  copy.classList.add('switch'); clearTimeout(transitionTimer);
  transitionTimer=window.setTimeout(()=>{setCopy(n); copy.classList.remove('switch')},reduced?0:240);
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el,i)=>el.setAttribute('aria-current', String(i===n)));
  nextBtn.innerHTML=(n===texts.length-1?tr('Begin again','Recomeçar'):tr('Next act','Próximo ato'))+' <span aria-hidden="true">↗</span>';
}
const ptTexts=[
 ['01 / O invisível','Ausência.','Há uma forma escondida na escuridão. Mova a luz para revelá-la.','Mova para revelar<br>Segure para carregar'],
 ['02 / A fratura','Descoberta.','Pressione a matéria e abra suas fissuras.','Segure para abrir<br>Solte para dispersar'],
 ['03 / A atração','Gravidade.','Sua presença dobra o campo ao redor.','Arraste para atrair<br>Use dois dedos para ampliar'],
 ['04 / A onda','Ressonância.','Cada contato cria uma onda na estrutura.','Toque para criar ondas'],
 ['05 / O retorno','Renascimento.','A matéria se desfaz e encontra outra forma.','Segure para acender']
];
let language=useExperience.getState().preferences.language;
let preset:Preset='none',build=1,previousPreset:Preset='none';
const names={none:['Original acts','Atos originais'],sphere:['Sphere','Esfera'],cube:['Cube','Cubo'],torus:['Torus','Toro'],pyramid:['Pyramid','Pirâmide'],helix:['Helix','Hélice'],can:['VENOM','VENOM'],car:['VELOCITY','VELOCITY']};
const library=element('library'),presetToggle=element<HTMLButtonElement>('presetToggle'),rebuild=element<HTMLButtonElement>('rebuild');
const tr=(a:string,b:string)=>language==='pt'?b:a;
let mode:Mode='acts', hue=8,saturation=85,particleColor='#ece5d6',accentColor='#ff4c32',lastShape:Shape='sphere';const shapeIds=(Object.keys(names) as Preset[]).filter((k):k is Shape=>k!=='none');
let refreshLanguage= function(){
 document.documentElement.lang=tr('en','pt-BR');setCopy(scene);
 document.querySelectorAll('.chapter span').forEach((el,i)=>el.textContent=tr(['Absence','Discovery','Gravity','Resonance','Rebirth'][i],['Ausência','Descoberta','Gravidade','Ressonância','Renascimento'][i]));
 query('.chapters').setAttribute('aria-label',tr('Acts','Atos'));
 canvas.setAttribute('aria-label',tr('Interactive sculpture. Move light using touch or arrow keys. Hold to charge, release to burst.','Escultura interativa. Mova a luz com toque ou setas. Segure para carregar e solte para dispersar.'));
 document.querySelectorAll('.stat-label')[0].textContent=tr('Energy','Energia');document.querySelectorAll('.stat-label')[1].textContent=tr('Scale','Escala');
 query('#libTitle').textContent=tr('MATTER ARCHIVE / 01','ARQUIVO DE MATÉRIA / 01');
 query('#closeLibrary').setAttribute('aria-label',tr('Close','Fechar'));
 presetToggle.textContent=tr('Shapes','Formas');rebuild.textContent=tr('↻ Restore','↻ Restaurar');
 nextBtn.innerHTML=(scene===4?tr('Begin again','Recomeçar'):tr('Next act','Próximo ato'))+' <span aria-hidden="true">↗</span>';
 query('#langToggle').textContent=tr('EN / PT','PT / EN');
 query('#audioToggle').textContent=query('#audioToggle').getAttribute('aria-pressed')==='true'?tr('Audio On','Som ligado'):tr('Audio Off','Som desligado');
 document.querySelectorAll<HTMLElement>('.preset').forEach(el=>el.querySelector('span')!.textContent=names[el.dataset.preset as Preset][language==='pt'?1:0]);
}
function choosePreset(id:Preset){if((id==='car'&&!hypercarReady)||(id==='can'&&!canReady))return;previousPreset=preset;preset=id;build=reduced?1:0;burst=.15;captureAssembly();document.querySelectorAll<HTMLElement>('.preset').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.preset===id)));rebuild.disabled=id==='none';}
shapeIds.forEach((id,i)=>{const b=document.createElement('button');b.className='preset';b.dataset.preset=id;b.setAttribute('aria-pressed',String(id===preset));const n=document.createElement('i');n.textContent=String(i).padStart(2,'0');const label=document.createElement('span');b.append(n,label);b.onclick=()=>{selectShape(id);openLibrary(false)};const preview=document.createElement('canvas');preview.width=152;preview.height=96;b.prepend(preview);const pc=context2d(preview);pc.fillStyle='#eae5db';for(let j=0;id!=='car'&&id!=='can'&&j<450;j++){const q=presetPoint(id,pts[j],0);pc.globalAlpha=.2+pts[j].v*.7;pc.fillRect(76+(q[0]+q[2]*.28)*35,48+(q[1]+q[2]*.12)*35,1.5,1.5)}query(id==='can'||id==='car'?'#signatureList':'#presetList').append(b);if(id==='can'||id==='car'){b.classList.add('signature-preset');b.dataset.collection=id==='can'?'001':'002';const tag=document.createElement('small');tag.className='signature-status';tag.textContent='···';b.append(tag)}});
function openLibrary(open:boolean){library.hidden=!open;presetToggle.setAttribute('aria-expanded',String(open));if(!open)presetToggle.focus()}
presetToggle.onclick=()=>openLibrary(library.hidden);query('#closeLibrary').onclick=()=>openLibrary(false);window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!library.hidden)openLibrary(false)});
rebuild.onclick=()=>{captureAssembly(true);build=reduced?1:0;openLibrary(false)};rebuild.disabled=true;
query('#langToggle').onclick=()=>{language=language==='pt'?'en':'pt';useExperience.getState().updatePreferences({language});refreshLanguage()};
const baseRefresh=refreshLanguage;
refreshLanguage=function(){baseRefresh();query('#actsMode').textContent=tr('Acts','Atos');query('#constructionMode').textContent=tr('Constructions','Construções');query('#libTitle').textContent=tr('SHAPES','FORMAS');query('#replay').textContent=tr('Restore','Restaurar');query('#colorToggle').textContent=tr('Color','Cor');query('#colorLabel').textContent=tr('Hue','Matiz');query('#strengthLabel').textContent=tr('Intensity','Intensidade');query('#resetColor').textContent=tr('Original','Original');updateConstruction()};
function updateConstruction(){query('#logoControls').hidden=preset!=='can';query('#velocityControls').hidden=preset!=='car';query('#standardColors').hidden=preset==='can'||preset==='car';query('#colors').classList.toggle('venom-colors',preset==='can'||preset==='car');query('#canBodyLabel').textContent=tr('Can color','Cor da lata');query('#canLogoLabel').textContent=tr('M color','Cor do M');query('#canLiftLabel').firstChild!.textContent=tr('M extraction ','Extração do M ');query('#canGlowLabel').firstChild!.textContent=tr('M highlight ','Destaque do M ');query('#primitiveHeading').textContent=tr('PRIMITIVES','PRIMITIVAS');const id=preset==='none'?lastShape:preset;query('#shapeName').textContent=names[id][language==='pt'?1:0];query('#shapeCount').textContent=String(shapeIds.indexOf(id)+1).padStart(2,'0')+' / '+String(shapeIds.length).padStart(2,'0');query('#constructionLabel').textContent=tr('SHAPE','FORMA')}
function selectShape(id:Shape){requestedShape=id;if(id==='can'&&!canReady){query('#shapeName').textContent=tr('Loading VENOM…','Carregando VENOM…');void ensureCan();return;}if(id==='car'&&!hypercarReady){query('#shapeName').textContent=tr('Loading VELOCITY…','Carregando VELOCITY…');query('#live').textContent=tr('Loading model','Carregando modelo');void ensureHypercar();return;}useExperience.setState({shape:id});lastShape=id;choosePreset(id);if(id==='can'){yaw=0;pitch=0;}updateConstruction();}
function changeMode(m:Mode){mode=m;query('#construction').hidden=m!=='construction';copy.hidden=m==='construction';query('.foot').hidden=m==='construction';query('#actsMode').setAttribute('aria-pressed',String(m==='acts'));query('#constructionMode').setAttribute('aria-pressed',String(m==='construction'));library.hidden=true;if(m==='construction')selectShape(lastShape);else choosePreset('none')}
query('#actsMode').onclick=()=>changeMode('acts');query('#constructionMode').onclick=()=>changeMode('construction');
function stepShape(n:number){selectShape(shapeIds[(shapeIds.indexOf(requestedShape)+n+shapeIds.length)%shapeIds.length])}
query('#prevShape').onclick=()=>stepShape(-1);query('#nextShape').onclick=()=>stepShape(1);query('#replay').onclick=()=>{gpu?.resetMatter();captureAssembly(true);build=reduced?1:0};
let swipeStart=0;const selector=query('.selector');selector.addEventListener('touchstart',e=>swipeStart=e.changedTouches[0].clientX,{passive:true});selector.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-swipeStart;if(Math.abs(d)>45)stepShape(d<0?1:-1)},{passive:true});
const colors=query('#colors'),wheel=query('#wheel'),hueInput=query<HTMLInputElement>('#hue'),strength=query<HTMLInputElement>('#strength');
let colorSave=0;
function applyColor(){hue=+hueInput.value;saturation=+strength.value;particleColor='hsl('+hue+' '+saturation+'% 73%)';accentColor='hsl('+hue+' '+saturation+'% 55%)';const a=hue*Math.PI/180;query('#wheelDot').style.left=(50+41*Math.sin(a))+'%';query('#wheelDot').style.top=(50-41*Math.cos(a))+'%';query('#colorSample').style.background=accentColor;query('#colorValue').textContent=String(hue)+'° · '+saturation+'%';query('#strength').style.setProperty('--selected-hue',String(hue));window.clearTimeout(colorSave);colorSave=window.setTimeout(()=>useExperience.getState().updatePreferences({hue,saturation}),150);}
{const p=useExperience.getState().preferences;hueInput.value=String(p.hue);strength.value=String(p.saturation);applyColor();}
function wheelMove(e:PointerEvent){const b=wheel.getBoundingClientRect();hueInput.value=String(Math.round((Math.atan2(e.clientX-b.left-b.width/2,-(e.clientY-b.top-b.height/2))*180/Math.PI+360)%360));applyColor()}
wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);wheelMove(e)};wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))wheelMove(e)};hueInput.oninput=strength.oninput=applyColor;query('#resetColor').onclick=()=>{hueInput.value='8';strength.value='85';applyColor();particleColor='#ece5d6';accentColor='#ff4c32';canBodyColor='#777777';logoColor='#a4ff24';logoSeparation=0;logoGlow=.75;query<HTMLInputElement>('#canBodyColor').value=canBodyColor;query<HTMLInputElement>('#logoColor').value=logoColor;query<HTMLInputElement>('#logoSeparation').value='0';query<HTMLInputElement>('#logoGlow').value='75';query('#liftValue').textContent='0%';query('#glowValue').textContent='75%';};
query<HTMLInputElement>('#canBodyColor').oninput=()=>{canBodyColor=query<HTMLInputElement>('#canBodyColor').value};query<HTMLInputElement>('#logoGlow').oninput=()=>{logoGlow=Number(query<HTMLInputElement>('#logoGlow').value)/100;query('#glowValue').textContent=Math.round(logoGlow*100)+'%'};query<HTMLInputElement>('#logoColor').oninput=()=>{logoColor=query<HTMLInputElement>('#logoColor').value};query<HTMLInputElement>('#logoSeparation').oninput=()=>{logoSeparation=Number(query<HTMLInputElement>('#logoSeparation').value)/100;query('#liftValue').textContent=Math.round(logoSeparation*100)+'%'};
document.querySelectorAll<HTMLButtonElement>('[data-body-color],[data-logo-color]').forEach(b=>b.onclick=()=>{const input=query<HTMLInputElement>(b.dataset.bodyColor?'#canBodyColor':'#logoColor');input.value=b.dataset.bodyColor||b.dataset.logoColor||'#777777';input.dispatchEvent(new Event('input'));});
const velocityInputs=['carPaint','carWheels','carLights','carGlow','carExplode'];
function applyVelocity(){carPaint=query<HTMLInputElement>('#carPaint').value;carWheels=query<HTMLInputElement>('#carWheels').value;carLights=query<HTMLInputElement>('#carLights').value;carGlow=Number(query<HTMLInputElement>('#carGlow').value)/100;carExplode=Number(query<HTMLInputElement>('#carExplode').value)/100;query('#carExplodeValue').textContent=Math.round(carExplode*100)+'%';}
velocityInputs.forEach(id=>query<HTMLInputElement>('#'+id).oninput=applyVelocity);
document.querySelectorAll<HTMLButtonElement>('[data-velocity-target]').forEach(b=>b.onclick=()=>{query<HTMLInputElement>('#'+b.dataset.velocityTarget).value=b.dataset.velocityColor||'#ffffff';applyVelocity()});
document.querySelectorAll<HTMLButtonElement>('[data-velocity-mode]').forEach(b=>b.onclick=()=>{carMode=Number(b.dataset.velocityMode);document.querySelectorAll<HTMLButtonElement>('[data-velocity-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
query('#resetColor').addEventListener('click',()=>{['#c8d1dc','#8b929c','#ffffff','70','0'].forEach((v,i)=>query<HTMLInputElement>('#'+velocityInputs[i]).value=v);applyVelocity();document.querySelector<HTMLButtonElement>('[data-velocity-mode="0"]')?.click()});
function toggleColors(open:boolean){colors.hidden=!open;query('#colorToggle').setAttribute('aria-expanded',String(open))}
query('#colorToggle').onclick=()=>toggleColors(colors.hidden);query('#closeColors').onclick=()=>toggleColors(false);document.querySelectorAll<HTMLButtonElement>('[data-hue]').forEach(button=>button.onclick=()=>{hueInput.value=button.dataset.hue??'8';strength.value=button.dataset.saturation??'85';applyColor()});window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!colors.hidden)toggleColors(false)});
refreshLanguage();
document.querySelectorAll<HTMLElement>('[data-scene]').forEach(btn=>btn.addEventListener('click',()=>go(Number(btn.dataset.scene))));
nextBtn.addEventListener('click',()=>go(scene+1));

function releaseBurst(){if(hold||energy>.12){burst=Math.min(1,burst+.72+energy*.55);pulseAlpha=Math.min(1,pulseAlpha+.55)}hold=false}
bindGestures(canvas,{
 move(nx,ny){px=nx;py=ny},
 start(){hold=true;idle=0;yawVelocity=0;pitchVelocity=0;touchingMatter=!!gpu?.livingActive&&Math.hypot(px*w-w*camX,py*h-h*camY)<Math.min(w*.35,h*camSize)*camScale*1.25},
 drag(dx,dy){dragX=dx/Math.max(1,w);dragY=dy/Math.max(1,h);if(mode==='construction'&&!touchingMatter){const delta=dragDelta(dx,dy,w,h);yaw+=delta.yaw;pitch=smoothPitch(pitch+delta.pitch);yawVelocity=delta.yaw;pitchVelocity=delta.pitch}turbulence=Math.min(1,turbulence+Math.hypot(dragX,dragY)*8);if(Math.hypot(dragX,dragY)>.0014)idle=0},
 zoom(delta){scale=Math.max(.72,Math.min(1.65,scale*(1+delta/400)))},
 end(){if(touchingMatter&&useExperience.getState().force==='burst')impulse=useExperience.getState().intensity;touchingMatter=false;if(mode==='construction'){hold=false;energy=0}else releaseBurst()},
 cancel(){touchingMatter=false;hold=false;yawVelocity=0;pitchVelocity=0},
 wheel(delta,modified){if(modified||preset!=='none'){scale=Math.max(.72,Math.min(1.65,scale-Math.sign(delta)*.06));return}wheelAccum+=delta;if(Math.abs(wheelAccum)>140){go(scene+Math.sign(wheelAccum));wheelAccum=0}},
 key(key,down){if(!down){if(key===' ')releaseBurst();return}if(key==='ArrowLeft')px-=.04;if(key==='ArrowRight')px+=.04;if(key==='ArrowUp')py-=.04;if(key==='ArrowDown')py+=.04;if(key===' ')hold=true;if(['1','2','3','4','5'].includes(key))go(+key-1);px=Math.max(0,Math.min(1,px));py=Math.max(0,Math.min(1,py))}
});

const fieldAudio=new FieldAudio();
audioToggle.addEventListener('click',async()=>{try{const audioOn=await fieldAudio.toggle();useExperience.getState().updatePreferences({audio:audioOn});audioToggle.classList.toggle('active',audioOn);audioToggle.setAttribute('aria-pressed',String(audioOn));audioToggle.textContent=audioOn?tr('Audio On','Som ligado'):tr('Audio Off','Som desligado');}catch(e){console.warn('Audio unavailable',e)}});

function sceneShape(s:number,a:number,b:number,r:number,u:number,m:number,t:number):Point3{return proceduralScene(s,a,b,r,u,m,t,energy,burst)}
function presetPoint(id:Preset,p:Fragment,t:number):Point3{if(id==='can'){if(!p.can)throw Error('Can model not ready');return p.can.position;}if(id==='car'){if(!p.car)throw new Error('Hypercar data not ready');return p.car.position;}return geometryPoint(id,p,t,()=>sceneShape(scene,p.a,p.b,p.r,p.u,p.m,t))}
let replaying=false,gpuShape:Preset|null=null,gpuReplay=false,gpuStart=1;
async function ensureHypercar(){if(hypercarReady||hypercarLoading)return;hypercarLoading=true;try{const {loadHypercar}=await import('../engine/hypercar.ts');const points=await loadHypercar(COUNT);for(let i=0;i<COUNT;i++){pts[i].car=points[i];}hypercarReady=true;query('[data-preset="car"] .signature-status').textContent='002';if(requestedShape==='car'&&mode==='construction')selectShape('car');const preview=document.querySelector<HTMLCanvasElement>('[data-preset="car"] canvas');if(preview){const pc=context2d(preview);pc.clearRect(0,0,152,96);pc.fillStyle='#eae5db';for(let j=0;j<900;j++){const q=points[j].position;pc.globalAlpha=.35+pts[j].v*.6;pc.fillRect(76+(q[0]+q[2]*.28)*43,48+(q[1]+q[2]*.12)*43,1.4,1.4)}}}catch(e){console.warn('Hypercar model unavailable',e);if(requestedShape==='car'){requestedShape=lastShape;updateConstruction();query('#live').textContent=tr('Model unavailable. Try again.','Modelo indisponível. Tente novamente.');query('#shapeName').textContent=tr('Model unavailable','Modelo indisponível');}}finally{hypercarLoading=false}}
async function ensureCan(){if(canReady||canLoading)return;canLoading=true;try{const {loadCan}=await import('../engine/monsterCan');const points=await loadCan(COUNT);for(let i=0;i<COUNT;i++)pts[i].can=points[i];canReady=true;query('[data-preset="can"] .signature-status').textContent='001';const preview=document.querySelector<HTMLCanvasElement>('[data-preset="can"] canvas');if(preview){const pc=context2d(preview);pc.clearRect(0,0,152,96);for(let j=0;j<Math.min(COUNT,1200);j++){const q=points[j];pc.fillStyle=q.logo?logoColor:'#ece5d6';pc.globalAlpha=.65;pc.fillRect(76+q.position[0]*36,48+q.position[1]*36,1.3,1.3)}}if(requestedShape==='can'&&mode==='construction')selectShape('can');}catch(e){console.warn('Monster model unavailable',e);if(requestedShape==='can'){requestedShape=lastShape;query('#shapeName').textContent=tr('Model unavailable','Modelo indisponível');}}finally{canLoading=false}}
function sampleMotion(p:Fragment,progress:number,replay:boolean):Point3{const dest=p.target||presetPoint(gpuShape??preset,p,0),src=p.origin||dest;return interpolateMotion(src,dest,p,progress,replay)}
function prepareGpu(){if(!gpu?.active||preset==='none')return;for(let i=0;i<COUNT;i++){const p=pts[i],d=p.target||(p.target=presetPoint(preset,p,0)),o=p.origin||d;gpu.data.set([d[0],d[1],d[2],p.v,preset==='can'&&p.can?(p.can.logo?1:0):preset==='car'&&p.car?p.car.light:p.u>.9?1:0],i*5);gpu.motionData.set([o[0],o[1],o[2],p.arcX,p.arcY,p.arcZ,p.stage],i*7)}gpu.upload(COUNT);gpuShape=preset;gpuReplay=replaying;gpuStart=build;}
function captureAssembly(scatter=false){gpu?.resetMatter();for(const p of pts){const q=gpu?.active&&gpuShape?sampleMotion(p,gpuStart,gpuReplay):p.current||presetPoint(previousPreset,p,last*.001);p.origin=[...q];p.target=null;p.arcX=Math.cos(p.a);p.arcY=Math.sin(p.a);p.arcZ=Math.sin(p.b);p.stage=stageFor(p,preset)}replaying=scatter;gpuShape=null;}
function useGpuSafe(){return !!gpu?.active}
const perfLab=element('perfLab'),perfReport=element('perfReport'),perfReadout=element('perfReadout');
const perfPhysics=element<HTMLInputElement>('perfPhysics');let physicsEnabled=true;
type PerfSample={frame:number;cpu:number;physics:number;submit:number;gpu:number|null};
let benchStart=0,benchSamples:PerfSample[][]=[[],[]],benchShape:Preset='none',benchYaw=0,benchLogo=0,benchQuality=1,benchResolution=1,benchPhysics=true,reportText='',perfUpdate=0;
const showLab=(open:boolean)=>{perfLab.hidden=!open;query('#perfToggle').setAttribute('aria-expanded',String(open));};
query('#perfToggle').onclick=()=>showLab(perfLab.hidden);query('#perfClose').onclick=()=>showLab(false);
perfPhysics.onchange=()=>{physicsEnabled=perfPhysics.checked;gpu?.resetMatter();};
const avg=(v:number[])=>v.length?v.reduce((a,b)=>a+b,0)/v.length:0;
function summarize(a:PerfSample[]){const frames=a.map(x=>x.frame).sort((a,b)=>a-b);const g=a.flatMap(x=>x.gpu===null?[]:[x.gpu]);return {fps:frames.length?+(1000/Math.max(1,avg(frames))).toFixed(1):null,p95ms:+(frames[Math.floor((frames.length-1)*.95)]||0).toFixed(1),cpuMs:+avg(a.map(x=>x.cpu)).toFixed(2),physicsSubmitMs:+avg(a.map(x=>x.physics)).toFixed(2),renderSubmitMs:+avg(a.map(x=>x.submit)).toFixed(2),gpuMs:g.length?+avg(g).toFixed(2):null,samples:a.length};}
function finishBench(cancel=false){benchStart=0;hold=false;touchingMatter=false;dragX=dragY=0;yaw=benchYaw;logoSeparation=benchLogo;quality=benchQuality;venomResolution=benchResolution;physicsEnabled=benchPhysics;perfPhysics.checked=physicsEnabled;perfPhysics.disabled=false;gpu?.resetMatter();query<HTMLButtonElement>('#perfRun').disabled=false;if(cancel){perfReport.textContent='Teste interrompido: forma alterada ou aba oculta.';return;}reportText=JSON.stringify({shape:benchShape,renderer:gpu?.active?'WebGL2':'Canvas2D',livingAvailable:!!gpu?.livingActive,viewport:[w,h],deviceDpr:devicePixelRatio,particles:Math.floor(COUNT*benchQuality),resolution:benchResolution,physicsOn:summarize(benchSamples[0]),physicsOff:summarize(benchSamples[1]),note:'GPU time includes physics and render; CPU submit is not GPU execution time.'},null,2);perfReport.textContent=reportText;}
query('#perfRun').onclick=()=>{if(!gpu?.livingActive||preset==='none'){perfReport.textContent='Selecione uma forma com física WebGL2 disponível.';return;}if(build<1){perfReport.textContent='Aguarde a montagem da forma terminar.';return;}benchShape=preset;benchYaw=yaw;benchLogo=logoSeparation;benchQuality=quality;benchResolution=venomResolution;benchPhysics=physicsEnabled;benchSamples=[[],[]];benchStart=performance.now();physicsEnabled=true;perfPhysics.checked=true;perfPhysics.disabled=true;query<HTMLButtonElement>('#perfRun').disabled=true;gpu.resetMatter();perfReport.textContent='Teste A/B em execução. Não toque no campo.';};
query('#perfCopy').onclick=async()=>{try{await navigator.clipboard.writeText(reportText||perfReadout.textContent||'');}catch{perfReport.textContent=reportText||perfReadout.textContent;}};
let lastPaint=0,venomResolution=1,venomFrames=0,venomAvg=16.7,venomLast=0;
function render(now:number){
  if(document.hidden){if(benchStart)finishBench(true);last=now;requestAnimationFrame(render);return;}
  const profiling=!perfLab.hidden||!!benchStart;const frameStarted=profiling?performance.now():0;
  if(benchStart){if(preset!==benchShape){finishBench(true);}else{const elapsed=now-benchStart;if(elapsed>=8000){finishBench();}else{const phase=elapsed%4000;const on=elapsed<4000;if(physicsEnabled!==on){physicsEnabled=on;perfPhysics.checked=on;gpu?.resetMatter();}hold=true;touchingMatter=true;px=.5+.12*Math.sin(phase*.004);py=.36+.08*Math.cos(phase*.004);dragX=.008*Math.cos(phase*.004);dragY=.005*Math.sin(phase*.004);yaw=benchYaw+.55*Math.sin(phase*.002);if(preset==='can')logoSeparation=.35+.3*Math.sin(phase*.003);}}}
  const activeMotion=!!benchStart||hold||Math.abs(yawVelocity)+Math.abs(pitchVelocity)>.003||build<1||burst>.04;
  if(!profiling&&mobileBudget&&preset!=='can'&&!activeMotion&&now-lastPaint<31){requestAnimationFrame(render);return;}lastPaint=now;
  if(mobileBudget&&preset==='can'){const vdt=venomLast?Math.min(70,now-venomLast):16.7;venomLast=now;venomAvg+=(vdt-venomAvg)*.1;if(!benchStart&&++venomFrames%20===0){if(venomAvg>20)venomResolution=Math.max(.65,venomResolution-.1);else if(venomAvg<17.5)venomResolution=Math.min(1,venomResolution+.05);}}else{venomLast=0;venomFrames=0;venomAvg=16.7;}
 const state=useExperience.getState();
  const raw=now-last||16;const dt=Math.min(65,raw);last=now;frameAvg+=(Math.min(raw,100)-frameAvg)*.035;if(!benchStart&&!reduced&&activeMotion&&++renderCount%15===0){if(frameAvg>29)quality=Math.max(.35,quality-.15);else if(frameAvg<17.5)quality=Math.min(1,quality+.035)}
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
  const useGpu=!!gpu?.active;if(!useGpu)query('main').classList.remove('gpu-active');const resident=useGpu&&preset!=='none';if(resident&&gpuShape!==preset)prepareGpu();if(resident)gpuStart=build;let gpuCount=0;
  const stride=1/quality;const bx=layer.width/w,by=layer.height/h;
  for(let k=0;!useGpu&&k<COUNT*quality;k++){
    const i=Math.floor(k*stride);const p=pts[i];
    let cur:Point3|null=preset==='none'?sceneShape(scene,p.a,p.b,p.r,p.u,p.m,t):null;
    if(blend<1&&cur){
      const prev=sceneShape(prevScene,p.a,p.b,p.r,p.u,p.m,t);
      cur=[prev[0]+(cur[0]-prev[0])*blendEase, prev[1]+(cur[1]-prev[1])*blendEase, prev[2]+(cur[2]-prev[2])*blendEase];
    }
    if(preset!=='none'||build<1){
      const dest=preset==='none'?presetPoint(preset,p,t):(p.target||(p.target=presetPoint(preset,p,0)));
      if(build<1){const src=p.origin||dest;const phase=replaying?Math.max(0,(build-.2)/.8):build;const q=Math.max(0,Math.min(1,(phase-(p.stage||0)*.18)/.82));const e=q*q*(3-2*q);const arc=Math.sin(Math.PI*e)*.30;const scatter=replaying?Math.sin(Math.PI*Math.min(1,build/.2)/2)*(1-e)*1.15:0;cur=[src[0]+(dest[0]-src[0])*e+p.arcX*(arc+scatter),src[1]+(dest[1]-src[1])*e+p.arcY*(arc+scatter),src[2]+(dest[2]-src[2])*e+p.arcZ*(arc+scatter)]}else cur=dest;
    }
    if(!cur)continue;p.current=cur;let [X,Y,Z]=cur;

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

    const red = preset==='can'?!!p.can?.logo:scene===4 ? (p.u>.7 || burst>.2) : (scene===2 ? p.u>.92 : (scene===3 ? p.v>.95 : p.u>.975 || (energy>.55 && p.v>.66)));
    const rim=Math.pow(Math.max(0,1-Math.abs(zz)*.75),3)*.18;
    const alpha=Math.max(0,Math.min(1,light*(.42+p.v*.68)+burst*.08+(preset!=='none'?.16+rim:0)));
    const side=Math.max(.45,Math.min(3.2,(.55+p.v*1.15)*per*(1+turbulence*.18)));
    ctx.globalAlpha=Math.round(alpha*32)/32;ctx.fillStyle=red?(preset==='can'?logoColor:accentColor):(preset==='can'?canBodyColor:particleColor);
    ctx.fillRect(sx-side*.5,sy-side*.5,side,side);
    if(p.v>.88){bloom.globalAlpha=alpha*.44;bloom.fillStyle=red?(preset==='can'?logoColor:accentColor):(preset==='can'?canBodyColor:particleColor);bloom.fillRect(sx*bx-1,sy*by-1,2.3,2.3);}

    ctx.globalAlpha=1;
    if((scene===1||scene===4) && (p.u>.985 || (burst>.25 && p.v>.98))){
      ctx.strokeStyle = `rgba(255,108,79,${alpha*.24})`;
      ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(sx + p.bias*10*per, sy + (p.m-.5)*14*per); ctx.stroke();
    }
  }

  if(gpu?.active)gpu.draw(Math.floor(COUNT*quality),{w,h,cx:baseCx,cy:baseCy,lx,ly,size,yaw:rot,pitch:pitch+(mode==='construction'?0:(y-.5)*.4),dpr:mobileBudget&&preset==='can'?venomResolution:pixelRatio(w,dpr),energy,construction:mode==='construction'?1:0,primary:preset==='car'?carPaint:preset==='can'?canBodyColor:particleColor,carActive:preset==='car'?1:0,carWheel:carWheels,carLight:carLights,carGlow,carExplode:preset==='car'?carExplode:0,carMode:preset==='car'?carMode:0,logoGlow:preset==='can'?logoGlow:0,accent:preset==='can'?logoColor:accentColor,logoSeparation:preset==='can'?logoSeparation:0,gpuMotion:resident?1:0,progress:build,replay:replaying?1:0,time:t,burst,act:scene,prevAct:prevScene,blend:blendEase,regen,pointScale:mobileBudget?(preset==='can'?.95/venomResolution:.78):1,px:x,py:y,dx:dragX,dy:dragY,dt:dt*.001,touch:hold&&touchingMatter,force:forceIds.indexOf(state.force),intensity:state.intensity,memory:state.behavior==='free'?0:state.behavior==='unstable'?.25:1,impulse,physicsEnabled,profile:profiling});
 impulse=0;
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

  fieldAudio.update(scene,energy,burst,x);

  const decay=Math.exp(-dt*.009);dragX*=decay;dragY*=decay;
  if(profiling){const sample:PerfSample={frame:raw,cpu:performance.now()-frameStarted,physics:gpu?.metrics.physicsCpu??0,submit:gpu?.metrics.renderCpu??0,gpu:gpu?.metrics.gpuMs??null};if(benchStart){const elapsed=now-benchStart;if(elapsed%4000>500)benchSamples[elapsed<4000?0:1].push(sample);}if(now-perfUpdate>300){perfUpdate=now;perfReadout.textContent=[(1000/Math.max(1,frameAvg)).toFixed(1)+' FPS',raw.toFixed(1)+' ms / quadro','CPU '+sample.cpu.toFixed(2)+' ms','Física CPU '+sample.physics.toFixed(2)+' ms','Render CPU '+sample.submit.toFixed(2)+' ms','GPU '+(sample.gpu===null?'indisponível':sample.gpu.toFixed(2)+' ms'),Math.floor(COUNT*quality)+' partículas',gpu?.active?'WebGL2':'Canvas2D',benchStart?(physicsEnabled?'A / Física ON':'B / Física OFF'):''].join('\n');}}
  requestAnimationFrame(render);
}
changeMode('construction');
window.addEventListener('kata:burst',()=>{if(gpu?.livingActive)impulse=useExperience.getState().intensity});
window.dispatchEvent(new CustomEvent('kata:capability',{detail:!!gpu?.livingActive}));
requestAnimationFrame(render);
// Warm the actual model after the first frame, without changing the visible shape.
// Signature assets are decoded only on selection; no competing startup downloads.
