import ELK from 'elkjs/lib/elk-api.js';
import workerUrl from 'elkjs/lib/elk-worker.min.js?url';
import {W,H,partitions} from './data.mjs';
const elk=new ELK({workerUrl});
export async function layout(data,lens){
 const t=performance.now();
 const ordered=[...data.nodes].sort((a,b)=>partitions(a,lens)-partitions(b,lens)||a.id.localeCompare(b.id));
 const opts=lens===4?{'elk.algorithm':'stress','elk.spacing.nodeNode':'40'}:{'elk.algorithm':'layered','elk.direction':['LEFT','DOWN','RIGHT','UP'][lens],'elk.partitioning.activate':'true','elk.spacing.nodeNode':'34','elk.layered.spacing.nodeNodeBetweenLayers':'70','elk.layered.considerModelOrder.strategy':'NODES_AND_EDGES'};
 const g=await elk.layout({id:'root',layoutOptions:opts,children:ordered.map(n=>({id:n.id,width:W,height:H,layoutOptions:lens===4?{}:{'elk.partitioning.partition':String(partitions(n,lens))}})),edges:data.edges.map(e=>({id:e.id,sources:[e.source],targets:[e.target]}))});
 const positions=Object.fromEntries(g.children.map(n=>[n.id,{x:n.x,y:n.y}]));
 if(Object.keys(positions).length!==data.nodes.length||Object.values(positions).some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('Invalid ELK positions');
 return {positions,layoutMs:performance.now()-t,overlaps:overlaps(positions)};
}
// Geometry measurement only; does not place nodes.
export function overlaps(p){const a=Object.values(p);let c=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.abs(a[i].x-a[j].x)<W-.1&&Math.abs(a[i].y-a[j].y)<H-.1)c++;return c}
