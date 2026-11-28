// Headless runner proxies, five repetitions per engine and scale. No product calls.
import {chromium} from 'playwright';
import {writeFile,mkdir} from 'node:fs/promises';
import {cpus,totalmem,platform,arch,release} from 'node:os';
import {spawn} from 'node:child_process';
const n=Number(process.argv.find(v=>v.startsWith('--nodes='))?.split('=')[1]||100);
if(![100,1000].includes(n))throw Error('unsupported scale');
const engines=process.argv.includes('--finalists')?['flow','cyto']:['flow','cyto','sigma'];
const lensCount=n===1000?2:5;
const repetitions=n===1000?1:5, base='http://127.0.0.1:4173', out='benchmark-results';
const timeout=n===100?25000:90000, sleep=ms=>new Promise(r=>setTimeout(r,ms));
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
const result={at:new Date().toISOString(),environment:{cpu:cpus()[0]?.model,logicalCpus:cpus().length,totalRam:totalmem(),platform:platform(),osRelease:release(),arch:arch(),node:process.version,viewport:[1440,900],headless:true,repetitions,warmup:1,order:'rotating',lensCount},n,rows:[]};
const save=()=>writeFile(out+'/results-'+n+'.json',JSON.stringify(result,null,2));
async function waitReady(p,lens,edgeCount=n*3){
 await p.waitForFunction(({lens,edgeCount})=>{const s=document.querySelector('.metrics')?.textContent||'';return s.startsWith('فشل')||(window.__last?.lens===lens&&window.__last?.edgeCount===edgeCount&&s.startsWith('جاهز'))},{lens,edgeCount},{timeout});
 const state=await p.locator('.metrics').textContent();if(state.startsWith('فشل'))throw Error(state);
}
async function motion(p){
 const before=await p.evaluate(()=>spike.viewport());const box=await p.locator('.surface').boundingBox();
 await p.evaluate(()=>{window.__frames=[];window.__raf=true;let last=performance.now();function f(t){if(!window.__raf)return;window.__frames.push(t-last);last=t;requestAnimationFrame(f)}requestAnimationFrame(f)});
 await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await p.mouse.wheel(0,-250);await p.mouse.move(box.x+30,box.y+30);await p.mouse.down();await p.mouse.move(box.x+130,box.y+90,{steps:20});await p.mouse.up();await sleep(400);
 const frames=await p.evaluate(()=>{window.__raf=false;const a=window.__frames.sort((a,b)=>a-b);return {sampleCount:a.length,droppedFrameProxy:a.reduce((s,t)=>s+Math.max(0,Math.round(t/16.667)-1),0),p95FrameMs:a[Math.max(0,Math.ceil(a.length*.95)-1)]??null,framesOver50ms:a.filter(t=>t>50).length}});
 const after=await p.evaluate(()=>spike.viewport());return {...frames,before,after,viewportChanged:JSON.stringify(before)!==JSON.stringify(after)};
}
async function interactions(p){
 const data=await p.evaluate(()=>{const b=document.querySelector('.surface').getBoundingClientRect();return Object.keys(spike.positions()).map(id=>({id,...spike.screen(id)})).filter(v=>v.x>b.left+45&&v.x<b.right-45&&v.y>b.top+45&&v.y<b.bottom-45).slice(0,2)});
 if(data.length<2)return {status:'INCONCLUSIVE',reason:'two visible node centers not found'};
 const [a,b]=data;await p.mouse.click(a.x,a.y);await p.keyboard.down('Shift');await p.mouse.click(b.x,b.y);await p.keyboard.up('Shift');
 const picked=await p.evaluate(()=>spike.get().state.selected);const before=await p.evaluate(id=>spike.positions()[id],a.id);
 await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(a.x+40,a.y+25,{steps:12});await p.mouse.up();await sleep(300);
 const after=await p.evaluate(id=>spike.positions()[id],a.id);
 const dragged=!!before&&!!after&&Math.hypot(after.x-before.x,after.y-before.y)>1;
 // UI fallback is tested separately and not credited as native multi-select.
 await p.evaluate(([a,b])=>spike.select([a,b]),[a.id,b.id]);await p.getByRole('button',{name:'مقارنة 2',exact:true}).click();const comparison=await p.locator('.comparison article').count();
 await p.getByRole('button',{name:'إضافة علاقة',exact:true}).click();await waitReady(p,0,n*3+1);await sleep(500);await p.reload();await waitReady(p,0,n*3+1);
 return {status:'MEASURED',nativeMulti:picked.includes(a.id)&&picked.includes(b.id),nativeDrag:dragged,comparisonCards:comparison,localEdgeRestored:await p.evaluate(()=>spike.get().state.data.edges.length===Number(new URLSearchParams(location.search).get('n'))*3+1)};
}
const stats=a=>{const x=a.filter(Number.isFinite).sort((a,b)=>a-b);return {samples:x.length,median:x.length?(x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2:null,p95:x.length?x[Math.ceil(.95*x.length)-1]:null}};
try{
 let listening=false;for(let i=0;i<50;i++){try{if((await fetch(base)).ok){listening=true;break}}catch{}await sleep(300)}if(!listening)throw Error('preview did not start');
 browser=await chromium.launch({headless:true});result.environment.browser=browser.version();
 const layoutPage=await browser.newPage();await layoutPage.goto(base+'/?layoutOnly=1');await layoutPage.waitForFunction(()=>typeof window.labLayout==='function');
 const shared=[],layoutRuns=[];for(let l=0;l<lensCount;l++){await layoutPage.evaluate(([n,l])=>window.labLayout(n,l),[n,l]);const rows=[];for(let r=0;r<repetitions;r++)rows.push(await layoutPage.evaluate(([n,l])=>window.labLayout(n,l),[n,l]));shared[l]=rows[0];layoutRuns.push({lens:l,time:stats(rows.map(x=>x.layoutMs)),maxOverlaps:Math.max(...rows.map(x=>x.overlaps)),deterministic:rows.every(x=>JSON.stringify(x.positions)===JSON.stringify(rows[0].positions))})}await layoutPage.close();result.sharedLayouts=layoutRuns;console.log('SHARED_ELK_LAYOUTS',JSON.stringify(layoutRuns));
 for(let rep=0;rep<=repetitions;rep++){
  for(const engine of [...engines.slice(rep%engines.length),...engines.slice(0,rep%engines.length)]){
   const row={engine,n,rep,warmup:rep===0,status:'IN_PROGRESS',lenses:[],errors:[]};result.rows.push(row);const context=await browser.newContext({viewport:{width:1440,height:900}});await context.addInitScript(v=>window.__sharedLayouts=v,shared);const page=await context.newPage();page.on('pageerror',e=>row.errors.push(String(e)));try{
    const nav=performance.now();await page.goto(base+'/?engine='+engine+'&n='+n);await waitReady(page,0);row.firstRenderWallMs=performance.now()-nav;row.lenses.push(await page.evaluate(()=>window.__last));
    for(let l=1;l<lensCount;l++){const prev=await page.evaluate(()=>spike.positions());await page.evaluate(l=>spike.lens(l),l);await waitReady(page,l);const next=await page.evaluate(()=>spike.positions());row.lenses.push({...await page.evaluate(()=>window.__last),changedNodes:Object.keys(next).filter(id=>prev[id]&&(Math.abs(prev[id].x-next[id].x)>1||Math.abs(prev[id].y-next[id].y)>1)).length})}
    row.frameProxy=await motion(page);row.surface=await page.evaluate(()=>({rtlCardCount:document.querySelectorAll('.graph-card[dir=rtl]').length,domEdges:document.querySelectorAll('.react-flow__edge-path').length,canvasCount:document.querySelectorAll('.surface canvas').length}));const cdp=await context.newCDPSession(page);row.heap=await cdp.send('Runtime.getHeapUsage');
    row.resourceBytes=await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.startsWith(location.origin)).map(e=>({url:e.name,encodedBodySize:e.encodedBodySize,decodedBodySize:e.decodedBodySize,transferSize:e.transferSize})));
    if(rep===1){await page.screenshot({path:out+'/'+engine+'-'+n+'.png'});if(n===100){await page.evaluate(()=>spike.lens(0));await waitReady(page,0);row.interactions=await interactions(page)}else{const ids=await page.evaluate(()=>{const b=document.querySelector('.surface').getBoundingClientRect();return Object.keys(spike.positions()).map(id=>({id,...spike.screen(id)})).filter(v=>v.x>b.left+45&&v.x<b.right-45&&v.y>b.top+45&&v.y<b.bottom-45).slice(0,1)});if(ids.length){await page.mouse.click(ids[0].x,ids[0].y);row.pressureSelection=await page.evaluate(id=>spike.get().state.selected.includes(id),ids[0].id)}else row.pressureSelection=null}}
    row.status=row.errors.length?'FAILED_OR_INCOMPLETE':'MEASURED';
   }catch(e){row.status='FAILED_OR_INCOMPLETE';row.errors.push(String(e))}finally{await context.close();await save()}
   console.log('BAKE_OFF_ROW',engine,n,rep,row.status,JSON.stringify(row.lenses.map(x=>({lens:x.lens,layoutMs:x.layoutMs,readyMs:x.renderReadyMs,overlaps:x.overlaps}))));
  }
 }
 for(const engine of engines){
  if(n===100){
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});await context.addInitScript(v=>window.__sharedLayouts=v,shared);const page=await context.newPage();const row={engine,n,mobile:true,errors:[]};result.rows.push(row);page.on('pageerror',e=>row.errors.push(String(e)));
   try{await page.goto(base+'/?engine='+engine+'&n=100');await waitReady(page,0);row.horizontalOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);await page.getByLabel('اختيار شاهد').selectOption('n0');await page.getByLabel('اختيار شاهد').selectOption('n1');await page.getByRole('button',{name:'مقارنة 2',exact:true}).click();row.comparisonCards=await page.locator('.comparison article').count();await page.screenshot({path:out+'/'+engine+'-mobile.png',fullPage:true});row.status=row.errors.length?'FAILED_OR_INCOMPLETE':'MEASURED';row.touchGesture='NOT_TESTED'}catch(e){row.status='FAILED_OR_INCOMPLETE';row.errors.push(String(e))}finally{await context.close();await save()}
  }
 }
 result.summary=engines.map(engine=>{const all=result.rows.filter(r=>r.engine===engine&&!r.mobile&&!r.warmup),ok=all.filter(r=>r.status==='MEASURED');return {engine,completed:ok.length,required:repetitions,firstRender:stats(ok.map(r=>r.firstRenderWallMs)),lenses:Array.from({length:lensCount},(_,i)=>i).map(l=>({lens:l,sharedLayout:layoutRuns[l],renderer:stats(ok.map(r=>r.lenses[l]?.rendererFirstFrameProxyMs)),fit:stats(ok.map(r=>r.lenses[l]?.fitFrameProxyMs)),transition:stats(ok.map(r=>r.lenses[l]?.renderReadyMs)),maxOverlaps:ok.length?Math.max(...ok.map(r=>r.lenses[l]?.overlaps??Infinity)):null})),p95FrameProxy:stats(ok.map(r=>r.frameProxy?.p95FrameMs)),heapUsedBytes:stats(ok.map(r=>r.heap?.usedSize)),droppedFrames:stats(ok.map(r=>r.frameProxy?.droppedFrameProxy)),viewportChanged:ok.every(r=>r.frameProxy?.viewportChanged),pressureSelection:all.find(r=>r.rep===1)?.pressureSelection??null,surface:all.find(r=>r.rep===1)?.surface,interaction:all.find(r=>r.rep===1)?.interactions??null,mobile:result.rows.find(r=>r.engine===engine&&r.mobile)??null}});
 console.log('BAKE_OFF_SUMMARY',JSON.stringify(result.summary));if(result.rows.some(r=>r.status!=='MEASURED')||layoutRuns.some(r=>r.maxOverlaps!==0||!r.deterministic))process.exitCode=1;
}finally{if(browser)await browser.close();server.kill();await save()}
