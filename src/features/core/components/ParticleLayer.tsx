import {For} from 'solid-js';
import type {Particle} from '../types';
export function ParticleLayer(props:{particles:readonly Particle[];capture:(el:HTMLDivElement)=>void;onDone:(id:number)=>void}){return <div class="particles" aria-hidden="true" ref={props.capture}><For each={props.particles}>{p=><span class="particle" style={{left:p.x+'px',top:p.y+'px'}} onAnimationEnd={()=>props.onDone(p.id)}>{p.label}</span>}</For></div>;}
