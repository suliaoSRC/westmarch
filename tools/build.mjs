import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const has=arg=>process.argv.includes('--'+arg);
const qa=has('qa')||has('preview'),offline=qa||has('offline');
const target=offline?'checks':'docs';
fs.mkdirSync(target,{recursive:true});
const read=f=>fs.readFileSync(f,'utf8');
const asset=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
let art=[null];
for(let i=1;i<=24;i++){
 let file='art/'+String(i).padStart(2,'0')+'.png';
 if(!offline){
  fs.mkdirSync('docs/art',{recursive:true});
  fs.copyFileSync(file,path.join('docs',file));
 }
 art.push(offline?asset(file,'image/png'):file);
}
const b=await build({entryPoints:[has('preview')?'checks/mock.js':'src/main.js'],bundle:true,write:false,format:'iife',target:'es2022',minify:!qa,legalComments:'none',define:{__ART__:JSON.stringify(art),__QA__:JSON.stringify(qa)}});
let code=b.outputFiles[0].text;
let styles=read('src/style.css')+'\n'+read('src/chart.css');
if(offline)styles=styles.replace('fusion.woff2',asset('vendor/fusion.woff2','font/woff2'));
else{
 fs.copyFileSync('vendor/fusion.woff2','docs/fusion.woff2');
 fs.writeFileSync('docs/.nojekyll','');
 fs.writeFileSync('docs/LICENSE.txt',read('vendor/OFL.txt')+'\n\n'+read('vendor/THREE.txt'));
}
const html=read('src/shell.html').replace('<!--style-->',()=>'<style>'+styles+'</style>').replace('<!--script-->',()=>'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>');
const file=path.join(target,qa?'index.html':offline?'中土行记.html':'index.html');
fs.writeFileSync(file,html);
console.log(file,Math.round(fs.statSync(file).size/1024)+' KiB');
