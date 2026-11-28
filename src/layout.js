import ELK from 'elkjs/lib/elk-api.js';
import workerUrl from 'elkjs/lib/elk-worker.min.js?url';
import {W,H,partitions} from './data.mjs';
const elk=new ELK({workerUrl});
// ELK owns both levels of placement. Semantic groups use native box packing;
// a tiny ELK layered group graph orders the groups. Its edges are layout-only,
// never presented or saved as scientific relationships.
export async function layout(data,lens){
 const t=performance.now(),groups=new Map();
 for(const node of data.nodes){const k=partitions(node,lens);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(node)}
 const packed=await Promise.all([...groups].sort((a,b)=>a[0]-b[0]).map(async ([k,items])=>{
  const ordered=[...items].sort((a,b)=>lens===0?a.year-b.year||a.id.localeCompare(b.id):a.id.localeCompare(b.id));
  return elk.layout({id:'group-'+k,layoutOptions:{'elk.algorithm':'box','elk.spacing.nodeNode':'48','elk.padding':'[top=28,left=28,bottom=28,right=28]','elk.aspectRatio':lens===0?'0.8':'1.2'},children:ordered.map(n=>({id:n.id,width:W,height:H}))})
 }));
 const outer=await elk.layout({id:'root',layoutOptions:{'elk.algorithm':'layered','elk.direction':['LEFT','DOWN','RIGHT','UP','LEFT'][lens],'elk.spacing.nodeNode':'60','elk.layered.spacing.nodeNodeBetweenLayers':'100'},children:packed.map(g=>({id:g.id,width:g.width,height:g.height})),edges:packed.slice(1).map((g,i)=>({id:'layout-only-'+i,sources:[packed[i].id],targets:[g.id]}))});
 const positions={},bounds=[];
 for(const g of packed){const p=outer.children.find(n=>n.id===g.id);bounds.push({id:g.id,x:p.x,y:p.y,width:g.width,height:g.height});for(const n of g.children)positions[n.id]={x:p.x+n.x,y:p.y+n.y}}
 if(Object.keys(positions).length!==data.nodes.length||Object.values(positions).some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('Invalid ELK positions');
 return {positions,groups:bounds,layoutMs:performance.now()-t,overlaps:overlaps(positions)};
}
export function overlaps(p){const a=Object.values(p);let c=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.abs(a[i].x-a[j].x)<W-.1&&Math.abs(a[i].y-a[j].y)<H-.1)c++;return c}
