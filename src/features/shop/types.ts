export type BuyMode = 1 | 10 | 25 | 'max';
export type ShopTab = 'machines' | 'upgrades';
export interface Machine { id:string; name:string; icon:string; desc:string; base:number; growth:number; rate:number; unlock:number }
interface UpgradeBase { id:string; name:string; icon:string; desc:string; cost:number; req:number; factor:number }
export type Upgrade = UpgradeBase & ({type:'click'|'auto'}|{type:'machine';target:string});
export interface Quote { qty:number; cost:number }
