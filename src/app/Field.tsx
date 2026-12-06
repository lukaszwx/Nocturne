import {ForceDock} from './ForceDock';
import React from 'react';
export function Field(){return (<main>
  <canvas id="art" aria-label="Interactive matter study. Move the pointer to guide light, hold to accumulate force, release to trigger a burst, and use pinch or the mouse wheel to change scale."></canvas>
  <div className="ambient" id="ambient"></div>
  <div className="pulse" id="pulse"></div>
  
  <div className="cross" id="cross"></div>
  <header className="top">
    <div className="brand"><img className="kata-mark" src="/branding/fragment.svg" alt="" /><span>KATA</span></div>
    <div className="utility">
      <button className="toggle" id="perfToggle" aria-expanded="false">FPS</button><button className="toggle" id="langToggle" aria-label="Change language">PT / EN</button><button className="toggle" id="colorToggle" aria-expanded="false" aria-controls="colors">Color</button><button className="toggle" id="audioToggle" aria-pressed="false">Audio Off</button>
      
    </div>
  </header>

  <aside id="perfLab" hidden={true} aria-label="Performance Lab"><div className="perf-head"><strong>PERFORMANCE LAB</strong><button id="perfClose" aria-label="Fechar">×</button></div><pre id="perfReadout">—</pre><label><input id="perfPhysics" type="checkbox" defaultChecked={true}/> Física GPU</label><button id="perfRun">Benchmark A/B · 8 s</button><button id="perfCopy">Copiar relatório</button><pre id="perfReport" aria-live="polite"></pre></aside><aside id="library" className="library" hidden={true} aria-label="Preset library"><div className="libhead"><span id="libTitle">MATTER ARCHIVE / 01</span><button id="closeLibrary" aria-label="Close">×</button></div><div id="primitiveHeading" className="collection-heading">PRIMITIVES</div><div id="presetList"></div><div className="collection-heading signature-heading"><span>KATA / SIGNATURE</span><small>01 — 02</small></div><div id="signatureList"></div><button id="rebuild" className="rebuild">↻ Rebuild sculpture</button></aside>
  <nav hidden={true} className="modes" aria-label="Mode"><button id="actsMode" aria-pressed="true">Acts</button><button id="constructionMode" aria-pressed="false">Constructions</button></nav>
  <section id="construction" hidden={true}><div id="constructionLabel"></div><div className="selector"><button id="prevShape" aria-label="Previous">‹</button><h2 id="shapeName"></h2><button id="nextShape" aria-label="Next">›</button></div><div id="shapeCount"></div><div className="assembly"><i id="assemblyFill"></i></div><div className="actions"><button id="replay">Rebuild</button><button id="presetToggle" aria-expanded="false" aria-controls="library">Library</button></div></section>
  <aside id="colors" hidden={true}><div className="color-head"><span id="colorSample" aria-hidden="true"></span><output id="colorValue">8° · 85%</output><button id="closeColors" aria-label="Close">×</button></div><div id="standardColors" className="standard-colors"><div className="color-swatches">{[8,42,120,185,230,280,330].map(h=><button key={h} data-hue={h} style={{background:`hsl(${h} 85% 55%)`}} aria-label={`${h}°`} />)}<button data-hue="0" data-saturation="0" style={{background:"#ece5d6"}} aria-label="Neutral" /></div><label id="colorLabel" htmlFor="hue">Color</label><div id="wheel" role="presentation"><i id="wheelDot"></i></div><input id="hue" type="range" min="0" max="359" defaultValue="8" aria-label="Hue" /><label id="strengthLabel" htmlFor="strength">Intensity</label><input id="strength" type="range" min="0" max="100" defaultValue="85" /></div><div id="logoControls" hidden={true} ><div className="venom-title"><small>SIGNATURE / 001</small><strong>VENOM</strong></div><label id="canBodyLabel" htmlFor="canBodyColor">Cor da lata</label><div className="signature-swatches">{["#777777","#e5e5e5","#b82e32","#235ccc","#824ebc","#c79b44"].map(c=><button key={c} data-body-color={c} style={{background:c}} aria-label={c}/>)}</div><input id="canBodyColor" type="color" defaultValue="#777777" style={{width:"100%",height:38}}/><label id="canLogoLabel" htmlFor="logoColor">Cor do M</label><div className="signature-swatches">{["#a4ff24","#00dcff","#ff4035","#ffb52b","#eaeaea","#d65cff"].map(c=><button key={c} data-logo-color={c} style={{background:c}} aria-label={c}/>)}</div><input id="logoColor" type="color" defaultValue="#a4ff24" style={{width:"100%",height:38}}/><label id="canLiftLabel" htmlFor="logoSeparation">Separação do M <output id="liftValue">0%</output></label><input id="logoSeparation" type="range" min="0" max="100" defaultValue="0"/><label id="canGlowLabel" htmlFor="logoGlow">Destaque do M <output id="glowValue">75%</output></label><input id="logoGlow" type="range" min="0" max="100" defaultValue="75"/></div><div id="velocityControls" hidden={true}><div className="venom-title"><small>SIGNATURE / 002</small><strong>VELOCITY</strong></div>{[{id:'carPaint',label:'Carroceria',colors:['#c8d1dc','#70757c','#ff5940','#ba253b','#2869c9'],initial:'#c8d1dc'},{id:'carWheels',label:'Rodas',colors:['#8b929c','#40444a','#d9b46b','#ff5940','#eaeaea'],initial:'#8b929c'},{id:'carLights',label:'Luzes',colors:['#ffffff','#ff3020','#48d9ff','#b4ff32','#c65aff'],initial:'#ffffff'}].map(g=><div className="velocity-group" key={g.id}><label htmlFor={g.id}>{g.label}</label><div className="signature-swatches">{g.colors.map(c=><button key={c} data-velocity-target={g.id} data-velocity-color={c} style={{background:c}} aria-label={c}/>)}</div><input id={g.id} type="color" defaultValue={g.initial}/></div>)}<label htmlFor="carGlow">Luminosidade</label><input id="carGlow" type="range" min="0" max="100" defaultValue="70"/><label htmlFor="carExplode">Desmontagem <output id="carExplodeValue">0%</output></label><input id="carExplode" type="range" min="0" max="100" defaultValue="0"/><div className="velocity-modes">{['MATTER','AIRFLOW','BLUEPRINT','HYPERDRIVE'].map((m,i)=><button key={m} data-velocity-mode={i} aria-pressed={i===0}>{m}</button>)}</div></div><button id="resetColor">Original</button></aside>
  <section className="copy" id="copy">
    <div className="kicker" id="kicker">01 / The unseen</div>
    <h1 id="heading">Absence.</h1>
    <p id="description">There is a hidden form in the dark. Move the light and let the matter reveal itself.</p>
  </section>

  <footer className="foot">
    <nav className="chapters" aria-label="Acts">
      <button className="chapter" aria-current="true" data-scene="0"><small>01</small><span>Absence</span></button>
      <button className="chapter" aria-current="false" data-scene="1"><small>02</small><span>Discovery</span></button>
      <button className="chapter" aria-current="false" data-scene="2"><small>03</small><span>Gravity</span></button>
      <button className="chapter" aria-current="false" data-scene="3"><small>04</small><span>Resonance</span></button>
      <button className="chapter" aria-current="false" data-scene="4"><small>05</small><span>Rebirth</span></button>
    </nav>
    <div className="right">
      <div className="hint" id="hint">Move to reveal<br />Hold to charge<br />Release to burst</div>
      <button className="next" id="next">Next act <span aria-hidden="true">↗</span></button>
    </div>
  </footer>

  <aside className="status">
    <div className="stat"><span className="stat-label">Energy</span><span className="stat-value" id="energyLabel">00</span></div>
    <div className="stat"><span className="stat-label">Scale</span><span className="stat-value" id="scaleLabel">1.00</span></div>
  </aside>
  <ForceDock />
  <div className="sr" aria-live="polite" id="live"></div>
<a href="https://github.com/drcollect/collect-cars" target="_blank" rel="noopener noreferrer" style={{position:"absolute",right:24,bottom:5,zIndex:10,color:"#aaa",font:"9px monospace"}}>Hypercar: Collect Cars · CC BY 4.0</a><a href="https://github.com/AbhishekBalija/Monster-Energy" target="_blank" rel="noopener noreferrer" style={{position:"absolute",left:16,bottom:5,zIndex:10,color:"#aaa",font:"9px monospace"}}>Monster model: AbhishekBalija · experimental</a>
</main>);}
