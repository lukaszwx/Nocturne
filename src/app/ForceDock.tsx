import {useState,useEffect} from 'react';
import {useExperience} from '../store/experience';
import type {Force} from '../engine/contracts';
const forces:{id:Force;pt:string;en:string;glyph:string}[]=[
{id:'touch',pt:'Toque',en:'Touch',glyph:'◉'},{id:'attract',pt:'Atrair',en:'Attract',glyph:'⊙'},{id:'repel',pt:'Repelir',en:'Repel',glyph:'✳'},{id:'orbit',pt:'Órbita',en:'Orbit',glyph:'◎'},{id:'burst',pt:'Romper',en:'Burst',glyph:'✴'},{id:'flow',pt:'Fluxo',en:'Flow',glyph:'≋'},{id:'gravity',pt:'Gravidade',en:'Gravity',glyph:'↓'},{id:'compress',pt:'Comprimir',en:'Compress',glyph:'◈'}];
export function ForceDock(){
 const [open,setOpen]=useState(false),[available,setAvailable]=useState(false);
 const {force,intensity,behavior,preferences}=useExperience();
 const pt=preferences.language==='pt';
 useEffect(()=>{const listener=(e:Event)=>setAvailable(!!(e as CustomEvent).detail);window.addEventListener('kata:capability',listener);return()=>window.removeEventListener('kata:capability',listener)},[]);
 useEffect(()=>{const listener=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};window.addEventListener('keydown',listener);return()=>window.removeEventListener('keydown',listener)},[]);
 useEffect(()=>{const close=()=>setOpen(false);window.addEventListener('kata:panel',close);const outside=(e:PointerEvent)=>{if(e.target instanceof Element&&!e.target.closest('.force-dock'))setOpen(false)};document.addEventListener('pointerdown',outside);return()=>{window.removeEventListener('kata:panel',close);document.removeEventListener('pointerdown',outside)}},[]);
 return <div className="force-dock"><button className="force-trigger" aria-expanded={open} aria-controls="force-panel" onClick={()=>{if(!open)window.dispatchEvent(new Event('kata:force-panel'));setOpen(!open)}}><span>◈</span>{pt?'Forças':'Forces'}<small>{forces.find(f=>f.id===force)?.[pt?'pt':'en']}</small></button>
 {open&&<section id="force-panel" className="force-panel"><header><strong>{pt?'Forças':'Forces'}</strong><button aria-label={pt?'Fechar':'Close'} onClick={()=>setOpen(false)}>×</button></header>
 {!available&&<p>{pt?'A física GPU não está disponível neste dispositivo.':'GPU physics is unavailable on this device.'}</p>}
 <div className="force-grid">{forces.map(f=><button key={f.id} disabled={!available} aria-pressed={force===f.id} onClick={()=>useExperience.setState({force:f.id})}><span>{f.glyph}</span>{pt?f.pt:f.en}</button>)}</div>
 <label>{pt?'Intensidade':'Intensity'} <input disabled={!available} type="range" min=".25" max="2" step=".05" value={intensity} onChange={e=>useExperience.setState({intensity:Number(e.target.value)})}/></label>
 <label>{pt?'Memória da forma':'Shape memory'}<select disabled={!available} value={behavior} onChange={e=>useExperience.setState({behavior:e.target.value as 'living'|'free'|'unstable'})}><option value="living">{pt?'Vivo':'Living'}</option><option value="free">{pt?'Livre':'Free'}</option><option value="unstable">{pt?'Instável':'Unstable'}</option></select></label>
 <button disabled={!available} className="force-burst" onClick={()=>window.dispatchEvent(new Event('kata:burst'))}>{pt?'Romper matéria':'Burst matter'}</button></section>}</div>
}
