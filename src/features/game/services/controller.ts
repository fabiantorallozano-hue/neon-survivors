import {createSignal,createMemo,onMount,onCleanup} from 'solid-js';
import {freshState,type GameState} from '../types';
import {advance,gain} from './simulation';
import {clickValue,purchaseMachine,purchaseUpgrade} from '../../shop/services/economy';
import {summarize} from '../../resources/services/summary';
import {ascend,prestigeProgress} from '../../prestige/services/prestige';
import {loadSave,save,decodeSave,exportSave} from '../../persistence/services/storage';
import type {SaveStatus} from '../../persistence/types';
import type {Machine,Upgrade,BuyMode} from '../../shop/types';
import {formatNumber as fmt} from '../../../shared/utils/format';
export function createGameController(){
 const loaded=loadSave();const [state,setState]=createSignal(loaded.state);
 const [message,setMessage]=createSignal(''),[status,setStatus]=createSignal<SaveStatus>('Guardado automático activo');
 const summary=createMemo(()=>summarize(state())),progress=createMemo(()=>prestigeProgress(state()));
 let toastTimer:ReturnType<typeof setTimeout>|undefined;let hidden=document.hidden;
 function notify(text:string){setMessage(text);clearTimeout(toastTimer);toastTimer=setTimeout(()=>setMessage(''),2300);}
 function settle(){setState(s=>advance(s,Date.now()));}
 function persist(){setStatus(save(state())?'Partida guardada ✓':'Guardado no disponible');}
 function update(action:(s:GameState)=>GameState){if(!hidden)settle();const before=state(),next=action(before);if(next===before)return false;setState(next);persist();return true;}
 function visibility(){if(document.hidden){settle();hidden=true;persist();}else{const before=state().total;hidden=false;settle();const amount=state().total-before;if(amount>=1)notify('Producción en ausencia: +'+fmt(amount));persist();}}
 function pagehide(){if(!hidden)settle();persist();}
 onMount(()=>{if(loaded.earned>=1)notify('Mientras estabas fuera has generado '+fmt(loaded.earned)+' ⚡');persist();const tick=setInterval(()=>{if(!hidden)settle();},100);const autosave=setInterval(()=>{if(!hidden){settle();persist();}},5000);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',pagehide);onCleanup(()=>{clearInterval(tick);clearInterval(autosave);clearTimeout(toastTimer);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',pagehide);});});
 return {state,summary,progress,message,status,
 generate(){settle();const n=clickValue(state());setState(s=>gain(s,n));return n;},
 machine(m:Machine,mode:BuyMode){update(s=>purchaseMachine(s,m,mode));},
 upgrade(u:Upgrade){if(update(s=>purchaseUpgrade(s,u)))notify(u.name+' desbloqueada');},
 prestige(){const r=progress().reward;if(r&&confirm('¿Renacer y ganar '+r+' estrellas? Se reiniciarán las máquinas y mejoras.')){update(s=>ascend(s));notify('¡Renacimiento estelar!');}},
 toggleSound(){update(s=>({...s,sound:!s.sound}));},
 reset(){if(confirm('¿Borrar todo tu progreso de NEON FORGE? Esta acción no se puede deshacer.')){setState(freshState());persist();notify('Nueva partida iniciada');}},
 export(){if(!hidden)settle();exportSave(state());},
 async import(file:File){try{if(file.size>1000000)throw new Error('Archivo demasiado grande');const result=decodeSave(await file.text());if(confirm('¿Reemplazar la partida actual por la importada?')){setState(result.state);persist();notify('Partida importada correctamente');}}catch{notify('No se pudo importar: partida no válida');}}
 };
}
