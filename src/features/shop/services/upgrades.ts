import type { Upgrade } from '../types';
export const upgrades: readonly Upgrade[] = [
{id:'tap1',name:'Pulso reforzado',icon:'👆',desc:'Duplica la energía de los clics.',cost:50,req:15,type:'click',factor:2},
{id:'spark2',name:'Bobinas mejoradas',icon:'🧲',desc:'Colectores de chispas ×2.',cost:350,req:150,type:'machine',target:'spark',factor:2},
{id:'tap2',name:'Contacto resonante',icon:'💫',desc:'Clics 3 veces más fuertes.',cost:1700,req:600,type:'click',factor:3},
{id:'drone2',name:'Drones sincronizados',icon:'📡',desc:'Drones extractores ×2.',cost:4500,req:1600,type:'machine',target:'drone',factor:2},
{id:'all1',name:'Red energética',icon:'🔗',desc:'Toda producción automática ×2.',cost:20000,req:7000,type:'auto',factor:2},
{id:'reactor2',name:'Cámara supercrítica',icon:'🧪',desc:'Reactores de plasma ×3.',cost:95000,req:35000,type:'machine',target:'reactor',factor:3},
{id:'all2',name:'Singularidad controlada',icon:'🌀',desc:'Toda producción automática ×3.',cost:900000,req:300000,type:'auto',factor:3},
{id:'click3',name:'Pulso cuántico',icon:'✨',desc:'Clics 10 veces más fuertes.',cost:4500000,req:1000000,type:'click',factor:10},
{id:'all3',name:'Red de universos',icon:'🌠',desc:'Toda producción automática ×5.',cost:200000000,req:40000000,type:'auto',factor:5}
];
