import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import { Field } from './Field';

const root = document.getElementById('root');
if (!root) throw new Error('KATA root missing');
flushSync(() => createRoot(root).render(createElement(Field)));
async function boot(): Promise<void> {
  await import('../../app.js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from('.brand, .utility, #construction', {opacity:0, y:12, duration:.55, stagger:.08, ease:'power3.out', clearProps:'opacity,transform'});
    for (const id of ['library','colors']) {
      const panel=document.getElementById(id);
      if (!panel) continue;
      new MutationObserver(() => {
        gsap.killTweensOf(panel);
        if (!panel.hidden) gsap.fromTo(panel,{opacity:0},{opacity:1,duration:.22,ease:'power2.out',clearProps:'opacity'});
      }).observe(panel,{attributes:true,attributeFilter:['hidden']});
    }
  }
}
boot().catch(error => {console.error('KATA startup failed',error);root.textContent='Não foi possível iniciar o KATA. Recarregue a página.';});
