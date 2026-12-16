import type { Machine } from '../types';
export const machines: readonly Machine[] = [
{id:'spark',name:'Colector de chispas',icon:'⚡',desc:'Recoge energía residual.',base:15,growth:1.15,rate:.2,unlock:0},
{id:'drone',name:'Dron extractor',icon:'🛸',desc:'Extracción automatizada.',base:110,growth:1.15,rate:1.5,unlock:30},
{id:'reactor',name:'Reactor de plasma',icon:'🔮',desc:'Fusión en una cámara estable.',base:1100,growth:1.15,rate:12,unlock:450},
{id:'factory',name:'Fábrica de antimateria',icon:'🏭',desc:'Producción industrial cuántica.',base:12000,growth:1.15,rate:95,unlock:5500},
{id:'planet',name:'Cosechadora planetaria',icon:'🪐',desc:'Absorbe energía de planetas.',base:150000,growth:1.15,rate:800,unlock:70000},
{id:'star',name:'Forja estelar',icon:'🌟',desc:'Construye y alimenta estrellas.',base:2200000,growth:1.15,rate:6500,unlock:900000},
{id:'galaxy',name:'Tejedora de galaxias',icon:'🌌',desc:'Escala la producción al cosmos.',base:50000000,growth:1.15,rate:150000,unlock:15000000}
];
