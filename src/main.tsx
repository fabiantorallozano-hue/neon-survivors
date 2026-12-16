import {render} from 'solid-js/web';
import App from './app/App';
import './shared/styles/global.css';
const root=document.getElementById('root');
if(!root)throw new Error('Missing app root');
root.replaceChildren();
render(()=> <App/>,root);
