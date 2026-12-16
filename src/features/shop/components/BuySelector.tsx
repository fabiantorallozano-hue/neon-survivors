import {For} from 'solid-js';
import type {BuyMode} from '../types';
const modes:readonly BuyMode[]=[1,10,25,'max'];
export function BuySelector(props:{mode:BuyMode;onChange:(mode:BuyMode)=>void}){return <div class="buybar"><span>Comprar</span><div class="buy-modes"><For each={modes}>{m=><button type="button" classList={{active:props.mode===m}} aria-pressed={props.mode===m} onClick={()=>props.onChange(m)}>{m==='max'?'MAX':'×'+m}</button>}</For></div></div>;}
