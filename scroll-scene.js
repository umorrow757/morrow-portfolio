/** Framework-free ES module. Owns scroll measurement, not DOM presentation. */
const mountedScenes = new Set();
let listenersAttached = false;
let frameHandle = null;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (a, b, v) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t); };
function viewportHeight() { return typeof window !== 'undefined' ? (window.innerHeight || document.documentElement.clientHeight || 1) : 1; }
function phaseFor(p) { if (p < 0.16) return 'enter'; if (p < 0.84) return 'active'; if (p < 1) return 'transition'; return 'exit'; }
function readProgress(root, vh) { const r=root.getBoundingClientRect(); const span=vh+Math.max(0,r.height); return span>0 ? clamp((vh-r.top)/span) : 0; }
function makeFrame(root, progress, vh, reduced) {
  const r=root.getBoundingClientRect(), p=reduced?0.5:progress, centered=(p-.5)*2;
  const visibility=reduced?1:clamp(smoothstep(0,.16,p)*(1-smoothstep(.84,1,p)));
  return Object.freeze({progress:p,phase:reduced?'active':phaseFor(p),reducedMotion:reduced,
    viewport:Object.freeze({width:typeof window!=='undefined'?window.innerWidth:0,height:vh}),
    bounds:Object.freeze({top:r.top,bottom:r.bottom,height:r.height,width:r.width}),
    channels:Object.freeze({depth:reduced?0:-72*centered,opacity:visibility,x:reduced?0:-12*centered,y:reduced?0:18*centered,graph:reduced?0:centered})});
}
function deliver(s, force=false) {
  if(!s.mounted||s.destroyed)return;
  const vh=viewportHeight(), p=s.reducedMotion?.5:readProgress(s.root,vh), frame=makeFrame(s.root,p,vh,s.reducedMotion);
  if(force||s.lastPhase!==frame.phase){s.lastPhase=frame.phase;if(typeof s.onStateChange==='function')s.onStateChange(frame.phase,frame);}
  if(typeof s.onProgress==='function')s.onProgress(frame.progress,frame);
}
function flush(){frameHandle=null;for(const s of Array.from(mountedScenes))if(!s.reducedMotion)deliver(s);}
function schedule(){if(frameHandle!==null||typeof window==='undefined')return;const raf=window.requestAnimationFrame||((fn)=>window.setTimeout(fn,16));frameHandle=raf.call(window,flush);}
function onViewportChange(){schedule();}
function attach(){if(listenersAttached||typeof window==='undefined')return;window.addEventListener('scroll',onViewportChange,{passive:true});window.addEventListener('resize',onViewportChange,{passive:true});listenersAttached=true;}
function detach(){if(!listenersAttached||typeof window==='undefined')return;window.removeEventListener('scroll',onViewportChange);window.removeEventListener('resize',onViewportChange);listenersAttached=false;if(frameHandle!==null){(window.cancelAnimationFrame||window.clearTimeout).call(window,frameHandle);frameHandle=null;}}

/** @param {{root:Element,onProgress?:Function,onStateChange?:Function,reducedMotion?:boolean|(()=>boolean)}} options */
export function createScrollScene({root,onProgress,onStateChange,reducedMotion=false}={}) {
  if(!root||typeof root.getBoundingClientRect!=='function')throw new TypeError('createScrollScene requires a root element with getBoundingClientRect().');
  const scene={root,onProgress,onStateChange,reducedMotion:false,mounted:false,destroyed:false,lastPhase:null,
    mount(){if(scene.destroyed)throw new Error('A destroyed scroll scene cannot be remounted; create a new instance.');if(scene.mounted)return scene;scene.reducedMotion=typeof reducedMotion==='function'?!!reducedMotion():!!reducedMotion;scene.mounted=true;mountedScenes.add(scene);if(!scene.reducedMotion)attach();deliver(scene,true);return scene;},
    destroy(){if(scene.destroyed)return;scene.mounted=false;scene.destroyed=true;mountedScenes.delete(scene);if(mountedScenes.size===0)detach();}};
  return scene;
}
export const __scrollKernelDiagnostics=Object.freeze({mountedCount:()=>mountedScenes.size,listenersAttached:()=>listenersAttached,framePending:()=>frameHandle!==null});
