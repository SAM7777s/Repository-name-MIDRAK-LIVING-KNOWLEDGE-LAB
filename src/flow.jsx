import React,{useState,useEffect,useRef,memo,useCallback} from 'react';
import {ReactFlow,Background,Controls,MiniMap,Handle,Position,applyNodeChanges,applyEdgeChanges} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {W,H} from './data.mjs';
const Card=memo(({data})=><div className="graph-card" dir="rtl"><Handle type="target" position={Position.Right}/><b>{data.title}</b><span>{data.year} هـ · مصدر {data.source+1}</span><p>{data.text}</p><button className="nodrag" onClick={()=>data.read(data.id)}>قراءة</button><Handle type="source" position={Position.Left}/></div>);
const nodeTypes={witness:Card};
export default function Flow({data,positions,select,selected,read,connect,onPosition,onViewport,savedViewport,beforeFit,ready,api}){
 const [instance,setInstance]=useState(null);
 const [nodes,setNodes]=useState(()=>data.nodes.map(n=>({id:n.id,type:'witness',position:positions[n.id],data:{...n,read},width:W,height:H,selected:selected.includes(n.id)})));
 const [edges,setEdges]=useState(()=>data.edges.map(e=>({...e,style:{stroke:e.type==='تعارض'?'#b45b4a':'#a7b9aa'},type:'smoothstep'})));
 useEffect(()=>{setNodes(data.nodes.map(n=>({id:n.id,type:'witness',position:positions[n.id],data:{...n,read},width:W,height:H,selected:selected.includes(n.id)})));setEdges(data.edges.map(e=>({...e,style:{stroke:e.type==='تعارض'?'#b45b4a':'#a7b9aa'},type:'smoothstep'})))},[data,positions]);
 useEffect(()=>{setNodes(old=>old.map(n=>n.selected===selected.includes(n.id)?n:{...n,selected:selected.includes(n.id)}))},[selected]);
 useEffect(()=>{if(!instance)return;let cancelled=false;const id=requestAnimationFrame(()=>requestAnimationFrame(async()=>{if(cancelled)return;beforeFit();if(savedViewport)await instance.setViewport(savedViewport);else await instance.fitView({padding:.15});if(!cancelled)ready()}));return()=>{cancelled=true;cancelAnimationFrame(id)}},[instance,positions]);
 const onInit=useCallback(r=>{setInstance(r);api.current={fit:()=>r.fitView({padding:.15}),zoom:()=>r.zoomIn(),pan:()=>r.setCenter(100,100,{zoom:.7}),viewport:()=>r.getViewport(),screen:id=>{const n=r.getNode(id);return n?r.flowToScreenPosition({x:n.position.x+W/2,y:n.position.y+H/2}):null},positions:()=>Object.fromEntries(r.getNodes().map(n=>[n.id,n.position]))}},[]);
 const onNodesChange=changes=>{setNodes(old=>applyNodeChanges(changes,old));if(changes.some(c=>c.type==='select'))select(applyNodeChanges(changes,nodes).filter(n=>n.selected).map(n=>n.id))};
 return <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} minZoom={.02} maxZoom={2} multiSelectionKeyCode={['Shift','Control','Meta']} selectionKeyCode="Shift" onInit={onInit} onNodesChange={onNodesChange} onEdgesChange={c=>setEdges(old=>applyEdgeChanges(c,old))} onNodeDoubleClick={(_,n)=>read(n.id)} onNodeDragStop={(_,n)=>onPosition(n.id,n.position)} onMoveEnd={(_,v)=>onViewport(v)} onConnect={c=>connect(c.source,c.target)} deleteKeyCode={null} onlyRenderVisibleElements={false}><Background/><Controls/><MiniMap pannable zoomable/></ReactFlow>
}
