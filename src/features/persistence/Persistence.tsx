import {SaveButtons} from './components/SaveButtons';
export function Persistence(props:{onExport:()=>void;onImport:(file:File)=>void}){return <SaveButtons onExport={props.onExport} onImport={props.onImport}/>;}
