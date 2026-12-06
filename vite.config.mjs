import {defineConfig} from 'vite';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {staticDemo} from './scripts/static-demo.mjs';
export default defineConfig({
  root:'client',
  build:{outDir:'../dist',emptyOutDir:true},
  publicDir:false,
  server:{
    host:'127.0.0.1',
    fs:{strict:true,allow:['client','node_modules','Ek-J-Dori-MERN-Kit/kankotri-kit/data/ui.json','Ek-J-Dori-MERN-Kit/kankotri-kit/design/tokens.css'].map(p=>path.resolve(p))},
    proxy:{'/api':process.env.API_ORIGIN || 'http://127.0.0.1:4000','/media':process.env.API_ORIGIN || 'http://127.0.0.1:4000'}
  },
  plugins:[{name:'font-licences',async generateBundle(){
    for(const family of ['noto-sans-gujarati','noto-serif-gujarati','cormorant-garamond','plus-jakarta-sans']) {
      this.emitFile({type:'asset',fileName:'licenses/'+family+'.txt',source:await readFile('node_modules/@fontsource-variable/'+family+'/LICENSE','utf8')});
    }
  }},staticDemo()]
});
