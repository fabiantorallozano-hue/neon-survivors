import {createSignal,createMemo,For,Show} from 'solid-js';
import type {GameState} from '../game/types';
import type {Machine,Upgrade,BuyMode,ShopTab} from './types';
import {machines} from './services/machines';
import {upgrades} from './services/upgrades';
import {quote,owned,machineRate} from './services/economy';
import {Panel} from '../../shared/components/Panel';
import {Navigation} from '../../shared/components/Navigation';
import {formatNumber as fmt} from '../../shared/utils/format';
import {ShopItem} from './components/ShopItem';
import {BuySelector} from './components/BuySelector';
const tabs:readonly {value:ShopTab;label:string}[]=[{value:'machines',label:'Máquinas'},{value:'upgrades',label:'Mejoras'}];
export function Shop(props:{state:GameState;onMachine:(m:Machine,mode:BuyMode)=>void;onUpgrade:(u:Upgrade)=>void}){
 const [tab,setTab]=createSignal<ShopTab>('machines'),[mode,setMode]=createSignal<BuyMode>(1);
 const availableMachines=createMemo(()=>machines.filter(m=>props.state.total>=m.unlock));
 const availableUpgrades=createMemo(()=>upgrades.filter(u=>props.state.total>=u.req&&!props.state.upgrades.includes(u.id)));
 return <Panel class="shop"><div class="shop-header"><div><div class="eyebrow">CENTRO DE MEJORAS</div><h2>Laboratorio <span>⚗</span></h2></div><Navigation items={tabs} active={tab()} onChange={setTab}/></div><Show when={tab()==='machines'}><BuySelector mode={mode()} onChange={setMode}/></Show><div class="shop-items"><Show when={tab()==='machines'} fallback={<For each={availableUpgrades()} fallback={<div class="empty">Sigue produciendo energía para descubrir mejoras nuevas.</div>}>{u=><ShopItem icon={u.icon} name={u.name} description={u.desc} price={'⚡ '+fmt(u.cost)} disabled={props.state.energy<u.cost} onBuy={()=>props.onUpgrade(u)}/>}</For>}><For each={availableMachines()} fallback={<div class="empty">Pulsa el núcleo para comenzar.</div>}>{m=>{const q=createMemo(()=>quote(props.state,m,mode()));return <ShopItem icon={m.icon} name={m.name} description={m.desc+' · +'+fmt(machineRate(props.state,m))+'/s'} price={'⚡ '+fmt(q().cost)+(mode()==='max'?' · ×'+q().qty:'')} count={owned(props.state,m.id)} disabled={!q().qty||q().cost>props.state.energy||!Number.isFinite(q().cost)} onBuy={()=>props.onMachine(m,mode())}/>;}}</For></Show></div></Panel>;
}
