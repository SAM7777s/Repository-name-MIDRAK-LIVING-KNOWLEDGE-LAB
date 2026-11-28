import React,{useState,useEffect,useRef,useCallback,lazy,Suspense,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {fixture,lenses} from './data.mjs';
import {layout} from './layout.js';
import type {KnowledgeData,KnowledgeEdge,Lens,LayoutResult,Point,RendererAPI} from './contracts';
import './style.css';
const engines={flow:lazy(()=>import('./flow.jsx')),cyto:lazy(()=>import('./cyto.jsx')),sigma:lazy(()=>import('./sigma.jsx'))};
type Engine=keyof typeof engines;
const STORAGE_NAMESPACE='synthetic-knowledge-spike-v2', start=performance.now();
const load=()=>{try{return JSON.parse(localStorage.getItem(STORAGE_NAMESPACE)||'{}')}catch{return {}}};
const initial=load(),params=new URLSearchParams(location.search);
const safeEngine=(s:unknown):Engine=>typeof s==='string'&&Object.hasOwn(engines,s)?s as Engine:'flow';
const safeLens=(s:unknown):Lens=>Number.isInteger(s)&&Number(s)>=0&&Number(s)<=4?s as Lens:0;
const w=window as any;
w.labLayout=(n:number,lens:Lens)=>layout(fixture(n),lens);
function App(){
 const [engine,setEngine]=useState<Engine>(safeEngine(params.get('engine')||initial.engine));
 const [n,setN]=useState(params.get('n')==='1000'?1000:params.get('n')==='100'?100:initial.n===1000?1000:100);
 const [lens,setLens]=useState<Lens>(safeLens(initial.lens));
 const [extra,setExtra]=useState<KnowledgeEdge[]>(Array.isArray(initial.extra)?initial.extra:[]);
 const [selected,setSelected]=useState<string[]>([]),[reader,setReader]=useState<string|null>(null),[compare,setCompare]=useState(false);
 const [status,setStatus]=useState('جارٍ الترتيب'),[result,setResult]=useState<(LayoutResult&{engine:Engine;n:number;lens:Lens})|null>(null),[measure,setMeasure]=useState<any>(null),[error,setError]=useState('');
 const api=useRef<RendererAPI|null>(null),run=useRef(0),lastStart=useRef(start),renderStart=useRef(start),fitStart=useRef(start),timer=useRef<ReturnType<typeof setTimeout>|null>(null),saved=useRef(initial),first=useRef(true),current=useRef<any>({});
 const data:KnowledgeData=useMemo(()=>{const f=fixture(n) as KnowledgeData;return {...f,edges:[...f.edges,...extra.filter(e=>f.nodes.some(x=>x.id===e.source)&&f.nodes.some(x=>x.id===e.target))]}},[n,extra]);
 current.current={engine,n,lens,extra,selected,reader,data,result};
 const persist=()=>{const c=current.current;try{localStorage.setItem(STORAGE_NAMESPACE,JSON.stringify({engine:c.engine,n:c.n,lens:c.lens,extra:c.extra,views:saved.current.views||{}}))}catch{}};
 useEffect(()=>{window.addEventListener('pagehide',persist);return()=>window.removeEventListener('pagehide',persist)},[]);
 const viewKey=()=>{const c=current.current;return c.engine+':'+c.n+':'+c.lens};
 const schedule=()=>{if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(persist,400)};
 const onPosition=(id:string,p:Point)=>{const k=viewKey();saved.current.views??={};saved.current.views[k]??={};saved.current.views[k].positions??={};saved.current.views[k].positions[id]=p;schedule()};
 const onViewport=(v:unknown)=>{const k=viewKey();saved.current.views??={};saved.current.views[k]??={};saved.current.views[k].viewport=v;schedule()};
 const go=()=>{const id=++run.current;lastStart.current=performance.now();setStatus('جارٍ الترتيب الآلي');setError('');setResult(null);(data.edges.length===n*3&&w.__sharedLayouts?.[lens]?Promise.resolve(w.__sharedLayouts[lens] as LayoutResult):layout(data,lens)).then(v=>{if(id!==run.current)return;const manual=saved.current.views?.[viewKey()]?.positions||{};renderStart.current=performance.now();setResult({...v,positions:{...v.positions,...manual},engine,n,lens});setStatus('جارٍ العرض')}).catch(e=>{if(id===run.current){setError(String(e));setStatus('فشل الترتيب')}})};
 useEffect(()=>{setSelected([]);setReader(null);go();persist();return()=>{run.current++}},[engine,n,lens,data]);
 const beforeFit=useCallback(()=>{fitStart.current=performance.now()},[]);
 const ready=useCallback(()=>{const rid=run.current;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(rid!==run.current)return;const c=current.current;if(!c.result)return;const m={engine:c.engine,n:c.n,lens:c.lens,layoutMs:c.result.layoutMs,sharedLayout:!!w.__sharedLayouts,rendererFirstFrameProxyMs:fitStart.current-renderStart.current,fitFrameProxyMs:performance.now()-fitStart.current,overlaps:c.result.overlaps,renderReadyMs:performance.now()-lastStart.current,firstReadyMs:first.current?performance.now()-start:null,heap:w.performance.memory?.usedJSHeapSize??null,edgeCount:c.data.edges.length};first.current=false;setMeasure(m);setStatus('جاهز');w.__last=m}))},[]);
 const connect=(a:string,b:string)=>{if(a&&b&&a!==b)setExtra(old=>[...old,{id:'manual-'+crypto.randomUUID(),source:a,target:b,type:'يدوية'}])};
 const read=useCallback((id:string)=>{setReader(id);setCompare(false)},[]);
 const chosen=data.nodes.find(x=>x.id===reader),Engine=engines[engine];
 w.spike={get:()=>({state:current.current,measure:w.__last}),lens:(i:Lens)=>setLens(i),engine:setEngine,scale:setN,select:setSelected,read,connect,fit:()=>api.current?.fit(),zoom:()=>api.current?.zoom(),pan:()=>api.current?.pan(),positions:()=>api.current?.positions(),screen:(id:string)=>api.current?.screen(id),viewport:()=>api.current?.viewport(),reset:()=>{delete saved.current.views?.[viewKey()];go()}};
 return <><header><div><h1>مختبر سطح المعرفة الحي</h1><p>بيانات اصطناعية · لا اتصال بالمنتج · اختبار تقني فقط</p></div><div className="tools"><label>المحرك <select aria-label="المحرك" value={engine} onChange={e=>setEngine(safeEngine(e.target.value))}><option value="flow">XYFlow + ELK</option><option value="cyto">Cytoscape + ELK</option><option value="sigma">Sigma + ELK</option></select></label><label>الحجم <select aria-label="الحجم" value={n} onChange={e=>setN(Number(e.target.value))}><option>100</option><option>1000</option></select></label></div></header>
 <nav>{lenses.map((l,i)=><button className={i===lens?'active':''} key={l} onClick={()=>setLens(i as Lens)}>{l}</button>)}</nav>
 <section className="metrics" role="status">{status} · {data.nodes.length} عقدة · {data.edges.length} علاقة {measure&&'· ترتيب '+Math.round(measure.layoutMs)+'ms · جاهزية '+Math.round(measure.renderReadyMs)+'ms · تداخلات '+measure.overlaps} {error&&<strong>{error}</strong>}</section>
 <main><section className="surface" dir="ltr">{result&&result.engine===engine&&result.n===n&&result.lens===lens&&<Suspense fallback={<p>Loading renderer…</p>}><Engine key={engine+':'+n} data={data} positions={result.positions} selected={selected} select={setSelected} read={read} connect={connect} onPosition={onPosition} onViewport={onViewport} savedViewport={saved.current.views?.[viewKey()]?.viewport} beforeFit={beforeFit} ready={ready} api={api}/></Suspense>}</section>
 <aside dir="rtl"><h2>قارئ الشاهد</h2><div className="tools"><button onClick={()=>api.current?.fit()}>ملاءمة</button><button onClick={()=>api.current?.zoom()}>تكبير</button><button onClick={()=>{delete saved.current.views?.[viewKey()];go()}}>إعادة ترتيب</button></div><p>Shift / Ctrl للتحديد المتعدد. القائمة بديل للهاتف.</p><label>اختيار شاهد<select aria-label="اختيار شاهد" value="" onChange={e=>{const id=e.target.value;if(id)setSelected(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id])}}><option value="">أضف أو أزل عقدة</option>{data.nodes.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
 <div className="tools"><button disabled={selected.length!==2} onClick={()=>connect(selected[0],selected[1])}>إضافة علاقة</button><button disabled={selected.length<2||selected.length>4} onClick={()=>setCompare(true)}>مقارنة {selected.length}</button><button onClick={()=>setSelected([])}>مسح التحديد</button></div><p>{selected.length} محددة</p>{selected.map(id=><button key={id} onClick={()=>read(id)}>{id} · قراءة</button>)}
 {compare?<div className="comparison">{selected.map(id=><article key={id}><h3>{data.nodes.find(n=>n.id===id)?.title}</h3>{data.nodes.find(n=>n.id===id)?.text}</article>)}</div>:chosen?<article><h3>{chosen.title}</h3><p className="witness">{chosen.text}</p><p>مصدر اصطناعي {chosen.source+1}، ج {chosen.part}، ص {chosen.page}</p><small>CONTEXT_ONLY</small></article>:<p>اختر عقدة وافتح القراءة.</p>}<small>اختبار تقني. الترتيب مشترك عبر ELK لعزل التصيير.</small></aside></main></>
}
if(!params.has('layoutOnly'))createRoot(document.getElementById('root')!).render(<App/>);
