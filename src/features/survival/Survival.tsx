import {onMount,onCleanup} from 'solid-js';
import {mountSurvival} from './components/arena.js';
import './survival.css';
export function Survival(){let host!:HTMLDivElement;onMount(()=>{const dispose=mountSurvival(host);onCleanup(dispose);});return <div ref={host}/>;}
