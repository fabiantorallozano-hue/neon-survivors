export function Toast(props:{message:string}){return <div class="toast" classList={{show:!!props.message}} role="status" aria-live="polite">{props.message}</div>;}
