import {createSignal,onCleanup} from 'solid-js';
import type {Particle} from './types';
import {createAudioService} from './services/audio';
import {ParticleLayer} from './components/ParticleLayer';
import {formatNumber as fmt} from '../../shared/utils/format';
export function Core(props:{onGenerate:()=>number;sound:boolean}){
 const [particles,setParticles]=createSignal<Particle[]>([]);const audio=createAudioService();let seq=0,layer:HTMLDivElement|undefined;
 onCleanup(()=>audio.dispose());
 function click(e:MouseEvent){const amount=props.onGenerate();if(props.sound)audio.play();if(!layer)return;const rect=layer.getBoundingClientRect();const x=e.detail?e.clientX-rect.left:rect.width/2;const y=e.detail?e.clientY-rect.top:rect.height/2;const p={id:++seq,x:Math.max(20,Math.min(rect.width-75,x)),y:Math.max(20,Math.min(rect.height-30,y)),label:'+'+fmt(amount)};setParticles(old=>[...old.slice(-59),p]);}
 return <><div class="world-heading"><div class="eyebrow">NÚCLEO EXPERIMENTAL Nº 001</div><h1>Forja tu propio <span>universo.</span></h1><p>Un clic comienza una reacción en cadena.</p></div><div class="core-stage"><div class="orbit orbit-one"/><div class="orbit orbit-two"/><div class="orbit orbit-three"/><div class="stars-bg" aria-hidden="true">✧ · ✦ · ✧ · ✦ · ✧</div><button class="core" aria-label="Generar energía" onClick={click}><span class="core-inner"><span class="core-symbol">✦</span></span></button><ParticleLayer particles={particles()} capture={el=>{layer=el;}} onDone={id=>setParticles(old=>old.filter(p=>p.id!==id))}/><div class="core-instruction">PULSA EL NÚCLEO PARA GENERAR ENERGÍA</div><div class="core-subtitle">Cada interacción fortalece tu imperio</div></div></>;
}
