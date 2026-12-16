import type { ParentProps } from 'solid-js';
export function Panel(props:ParentProps<{class?:string}>){return <section class={'panel'+(props.class?' '+props.class:'')}>{props.children}</section>;}
