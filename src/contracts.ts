export type Lens = 0|1|2|3|4;
export type Kind = 'شاهد'|'مصدر'|'ادعاء'|'فجوة'|'تعارض';
export interface KnowledgeNode {id:string;title:string;text:string;kind:Kind;year:number;claim:number;source:number;conflict:number;part:number;page:number;}
export interface KnowledgeEdge {id:string;source:string;target:string;type:string;}
export interface KnowledgeData {nodes:KnowledgeNode[];edges:KnowledgeEdge[];}
export interface Point {x:number;y:number;}
export interface LayoutResult {positions:Record<string,Point>;layoutMs:number;overlaps:number;}
export interface RendererAPI {fit:()=>void;zoom:()=>void;pan:()=>void;viewport:()=>unknown;screen:(id:string)=>Point|null;positions:()=>Record<string,Point>;}
