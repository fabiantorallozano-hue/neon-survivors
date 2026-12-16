import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const paths=['services/engine.js','services/profile.js','services/renderer.js','components/arena.js'];
const code=paths.map(p=>readFileSync('src/features/survival/'+p,'utf8').replace(/^import .*?;\r?\n/gm,'').replace(/^export /gm,'')).join('\n');
mkdirSync('standalone',{recursive:true});
writeFileSync('standalone/survivor.bundle.js','(()=>{\n'+code+'\nmountSurvival(document.getElementById("root"));\n})();\n');
writeFileSync('standalone/survivor.css',readFileSync('src/features/survival/survival.css'));
