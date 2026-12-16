import type { GameState } from '../../game/types.ts';
import type { Machine, Upgrade, BuyMode, Quote } from '../types.ts';
import { machines } from './machines.ts';
import { upgrades } from './upgrades.ts';
export const owned = (s:GameState,id:string) => s.machines[id] ?? 0;
export const starMultiplier = (s:GameState) => 1+s.stars*.1;
export const clickValue = (s:GameState) => upgrades.filter(u=>s.upgrades.includes(u.id)&&u.type==='click').reduce((n,u)=>n*u.factor,1)*starMultiplier(s);
export const machineRate = (s:GameState,m:Machine) => m.rate*upgrades.filter(u=>s.upgrades.includes(u.id)&&(u.type==='auto'||(u.type==='machine'&&u.target===m.id))).reduce((n,u)=>n*u.factor,1)*starMultiplier(s);
export const productionRate = (s:GameState) => machines.reduce((n,m)=>n+owned(s,m.id)*machineRate(s,m),0);
export const unitCost = (m:Machine,ownedCount:number) => Math.ceil(m.base*m.growth**ownedCount);
export function quote(s:GameState,m:Machine,mode:BuyMode):Quote {
 const n=owned(s,m.id); let cost=0,qty=0; const limit=mode==='max'?10000:mode;
 for(let i=0;i<limit;i++){const next=unitCost(m,n+i);if(mode==='max'&&(!Number.isFinite(next)||cost+next>s.energy))break;cost+=next;qty++;}
 return {qty,cost:qty?cost:unitCost(m,n)};
}
export function purchaseMachine(s:GameState,m:Machine,mode:BuyMode):GameState {
 const {qty,cost}=quote(s,m,mode);
 if(s.total<m.unlock||qty===0||!Number.isFinite(cost)||cost>s.energy)return s;
 return {...s,energy:s.energy-cost,machines:{...s.machines,[m.id]:owned(s,m.id)+qty}};
}
export function purchaseUpgrade(s:GameState,u:Upgrade):GameState {
 if(s.upgrades.includes(u.id)||s.total<u.req||s.energy<u.cost)return s;
 return {...s,energy:s.energy-u.cost,upgrades:[...s.upgrades,u.id]};
}
