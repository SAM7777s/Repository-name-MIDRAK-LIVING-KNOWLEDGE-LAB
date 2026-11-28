import {W,H,semanticGroups} from './sim-data.mjs';
// Bounded semantic lane layouts, not a general graph layout engine.
// ELK is loaded only for claims, and places groups using the native box algorithm.
let elkPromise;
async function claimPack(groups){
 const ELK=await (elkPromise??=import('./sim-elk.mjs').then(m=>m.elk));
 return Promise.all(groups.map(async g=>{
 const r=await ELK.layout({id:'g',layoutOptions:{'elk.algorithm':'box','elk.spacing.nodeNode':'36','elk.padding':'[top=0,left=0,bottom=0,right=0]','elk.aspectRatio':'0.85'},children:g.nodes.map(n=>({id:n.id,width:W,height:H}))});
 return {...g,width:r.width,height:r.height,local:r.children.map(n=>({id:n.id,x:n.x,y:n.y}))}
 }))
}
export async function lensLayout(nodes,lens,evidenceDimension='organization'){
 const t=performance.now(),groups=semanticGroups(nodes,lens,evidenceDimension);
 const packs=lens===1?await claimPack(groups):groups.map(g=>{
 const cols=lens===0?2:lens===2?2:lens===3?2:lens===4&&g.label==='بنية التحقيق'?2:1;
 return {...g,width:cols*(W+26)-26,height:Math.ceil(g.nodes.length/cols)*(H+28)-28,local:g.nodes.map((n,i)=>({id:n.id,x:(i%cols)*(W+26),y:Math.floor(i/cols)*(H+28)}))}
 });
 const total=packs.reduce((s,g)=>s+g.width+100,0),positions={},bands=[];let right=total;
 for(const g of packs){right-=g.width;bands.push({label:g.label,x:right-20,y:0,width:g.width+40,height:g.height+104,count:g.nodes.length});for(const n of g.local)positions[n.id]={x:right+n.x,y:74+n.y};right-=100}
 let overlaps=0;const a=Object.values(positions);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(Math.abs(a[i].x-a[j].x)<W-.1&&Math.abs(a[i].y-a[j].y)<H-.1)overlaps++;
 return {positions,bands,overlaps,ms:performance.now()-t,usesElk:lens===1};
}
