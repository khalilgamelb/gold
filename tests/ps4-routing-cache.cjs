const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function env(fw,status=1,online=true){
 const els={},events={},ace={},storage={};let reloads=0,swaps=0;
 const el=id=>els[id]||(els[id]={hidden:false,disabled:false,textContent:'',events:{},classList:{added:[],add(name){this.added.push(name)}},addEventListener(k,f){this.events[k]=f},focus(){},scrollIntoView(){this.scrolledIntoView=true},contentWindow:{focus(){}},contentDocument:{createElement(){return{}},head:{appendChild(){}}}});
 const ac={status,addEventListener(k,f){ace[k]=f},swapCache(){swaps++}};
 const win={applicationCache:ac,addEventListener(k,f){events[k]=f},setTimeout(fn){fn()},dispatchEvent(e){if(events[e.type])events[e.type]()}};
 const ctx={window:win,parent:win,navigator:{userAgent:fw===null?'Desktop':`Mozilla PlayStation 4/${fw}`,onLine:online},document:{readyState:'loading',getElementById:el,addEventListener(){},createEvent(){return{initEvent(t){this.type=t}}}},sessionStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},location:{reload(){reloads++}},console};
 vm.createContext(ctx);return{ctx,el,ac,ace,win,events,reloads:()=>reloads,swaps:()=>swaps};
}
const run=(e,p)=>vm.runInContext(read(p),e.ctx);
{const e=env('14.02');run(e,'assets/app.js');assert(!e.el('startup-screen').classList.added.includes('is-hidden'));e.events.load();assert(e.el('startup-screen').classList.added.includes('is-hidden'));}
const supported=['13.00','13.02','13.04','13.50','13.52','14.00','14.02','14.04','14.05'];
const removed=['9.00','9.03','9.04','9.50','9.51','9.60','10.00','10.01','10.50','10.70','10.71','11.00','11.02','11.50','11.52','12.00','12.02','12.50','12.52'];
const after=['13.00','13.02','13.04','13.50','13.52','14.00','14.02'];
const options=[...read('index.html').matchAll(/<option value="(\d+\.\d{2})">/g)].map(m=>m[1]);
assert.deepStrictEqual(options,['14.05','14.04','14.02','14.00','13.52','13.50','13.04','13.02','13.00']);
const cacheEntries=read('offline.appcache').split(/\r?\n/).reduce((entries,line)=>{
  const value=line.trim();
  if(value==='CACHE:') return {section:'CACHE',items:entries.items};
  if(value==='FALLBACK:'||value==='NETWORK:') return {section:value.slice(0,-1),items:entries.items};
  if(entries.section==='CACHE'&&value&&!value.startsWith('#')) entries.items.push(value.split(/\s+/)[0]);
  return entries;
},{section:'',items:[]}).items;
const deploymentRoot=new URL('https://offline.test/project/');
const manifestUrl=new URL('offline.appcache',deploymentRoot);
const cacheKeys=new Set(cacheEntries.map(value=>{const url=new URL(value,manifestUrl);return url.pathname+url.search;}));
const fallbackLines=read('offline.appcache').split(/\r?\n/).reduce((state,line)=>{
 const value=line.trim();
 if(value==='FALLBACK:')return {active:true,items:state.items};
 if(value==='NETWORK:')return {active:false,items:state.items};
 if(state.active&&value&&!value.startsWith('#'))state.items.push(value.split(/\s+/));
 return state;
},{active:false,items:[]}).items;
for(const [source,target] of fallbackLines){
 const sourceUrl=new URL(source,manifestUrl),targetUrl=new URL(target,manifestUrl);
 assert(fs.existsSync(path.resolve(root,decodeURIComponent(sourceUrl.pathname.slice(deploymentRoot.pathname.length)))),`missing fallback source ${source}`);
 assert(cacheKeys.has(targetUrl.pathname+targetUrl.search),`fallback target ${target} must be cached`);
}
for(const entry of cacheEntries){
 const pageUrl=new URL(entry,manifestUrl);
 const file=path.resolve(root,decodeURIComponent(pageUrl.pathname.slice(deploymentRoot.pathname.length)));
 if(!fs.existsSync(file)||!file.endsWith('.html'))continue;
 const html=fs.readFileSync(file,'utf8');
 for(const match of html.matchAll(/(?:href|src)\s*=\s*['"]([^'"]+)['"]/gi)){
  if(/^(?:[a-z]+:|\/\/|data:|#)/i.test(match[1]))continue;
  const resource=new URL(match[1],pageUrl);
  assert(cacheKeys.has(resource.pathname+resource.search),`${entry} links to uncached resource ${match[1]}`);
 }
}
for(const [page,reference] of [['index.html','offline.appcache'],['host/index.html','../offline.appcache'],['host/cache-slopkit.html','../offline.appcache'],['host/ps4-13/index.html','../../offline.appcache'],['host/ps4-13/jb.html','../../offline.appcache'],['host/raw13g/index.html','../../offline.appcache'],['host/raw13g/jb.html','../../offline.appcache'],['host/ps4-14/index.html','../../offline.appcache'],['host/ps4-14/jb.html','../../offline.appcache']]){
 const html=read(page),match=html.match(/<html\b[^>]*\bmanifest="([^"]+)"/i);
 assert(match,`${page} must declare the offline manifest`);
 assert.equal(new URL(match[1],new URL(page,deploymentRoot)).href,manifestUrl.href,`${page} must use the repository-relative offline manifest`);
}
for(const fw of supported){const e=env(fw);run(e,'assets/offline.js');run(e,'assets/app.js');assert(!e.el('launch').disabled,fw);e.el('launch').events.click();assert.equal(e.el('run-frame').src,fw==='14.05'?'host/1405/index.html':fw==='14.04'?'host/1404/index.html':fw.startsWith('14.')?'host/ps4-14/index.html':'host/index.html');assert(e.el('run-panel').scrolledIntoView,fw);assert.equal(e.ctx.location.href,undefined);}
for(const fw of supported.slice(0,5)){const e=env(fw);run(e,'host/guard.js');assert.equal(e.ctx.omarGroup,'slopkit',fw);}
for(const fw of supported.slice(5)){const e=env(fw);run(e,'host/guard.js');assert.equal(e.ctx.omarGroup,null,fw);}
for(const fw of removed){const e=env(fw);run(e,'assets/app.js');assert(e.el('launch').disabled,fw);e.el('launch').events.click();assert.equal(e.el('run-frame').src,undefined);run(e,'host/guard.js');assert.equal(e.ctx.omarGroup,null,fw);run(e,'host/loader.js');assert(e.el('msgs').textContent.includes('غير مدرج'),fw);run(e,'host/ps4-14/launch.js');assert.equal(e.el('start').events.click,undefined,fw);}
for(const fw of after){const e=env(fw);run(e,'assets/app.js');e.el('launch-method').events.change.call({value:'afterglow'});e.el('launch').events.click();assert.equal(e.el('run-frame').src,'host/ps4-14/index.html');run(e,'host/ps4-14/launch.js');e.el('start').events.click();assert.equal(e.ctx.location.href,'jb.html?log=1&afterglow=run&mode=goldhen');}
for(const fw of ['14.01','14.03','14.20','14.020','13.51','12.01','15.00',null]){const e=env(fw);run(e,'assets/app.js');assert(e.el('launch').disabled,fw);e.el('launch').events.click();assert.equal(e.el('run-frame').src,undefined);if(fw!==null){run(e,'host/ps4-14/launch.js');assert.equal(e.el('start').events.click,undefined);}}
for(const online of [true,false])for(const status of [0,1,2,3,4,5]){const e=env('14.02',status,online);run(e,'assets/offline.js');run(e,'assets/app.js');if(!online)assert.equal(e.win.OmarOffline.blocked(),status!==1);if([2,3,4].includes(status))assert(e.win.OmarOffline.blocked());e.el('launch').events.click();if(e.win.OmarOffline.blocked())assert.equal(e.el('run-frame').src,undefined);}
for(const status of [2,3]){const e=env('14.02',status);run(e,'host/ps4-14/launch.js');e.el('start').events.click();assert.equal(e.ctx.location.href,undefined);e.ac.status=1;e.ace.cached();assert.equal(e.ctx.location.href,'jb.html?log=1&afterglow=run&mode=goldhen');}
for(const status of [0,2,3,5]){const e=env('14.02',status,false);run(e,'host/ps4-14/launch.js');e.el('start').events.click();assert.equal(e.ctx.location.href,undefined);}
{const e=env('14.02',4);run(e,'host/ps4-14/launch.js');assert.equal(e.reloads(),1);assert.equal(e.swaps(),1);e.el('start').events.click();assert.equal(e.reloads(),1);assert.equal(e.ctx.location.href,undefined);}
{const e=env('14.02',2);run(e,'assets/offline.js');e.ac.status=1;e.ace.error();assert(!e.win.OmarOffline.blocked());e.ac.status=4;e.ace.updateready();assert(e.win.OmarOffline.blocked());}
console.log('PASS: 8 supported routes, 7 Afterglow routes, 19 removed firmware routes and 8 rejected/desktop gates; 12 portal cache states and launcher cache/update handling. No exploit executed.');
