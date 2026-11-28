export const lenses=['الزمن','الادعاءات','المصادر','التعارض','الأدلة'];
export const W=220,H=116;
export function fixture(n){
 if(![100,1000].includes(n))throw Error('unsupported fixture size');
 const kinds=['شاهد','مصدر','ادعاء','فجوة','تعارض'];
 const nodes=Array.from({length:n},(_,i)=>({id:'n'+i,kind:kinds[i%5],title:kinds[i%5]+' اصطناعي '+(i+1),text:'نص عربي تمثيلي للاختبار فقط؛ الموضع '+(i+1)+' ليس نقلًا من كتاب.',year:200+(i*37)%1000,claim:i%5,source:(i*7)%9,conflict:(i*3)%4,part:1+i%8,page:1+Math.floor(i/3)}));
 const edges=nodes.flatMap((a,i)=>[1,7,19].map((step,j)=>({id:'e'+i+'-'+j,source:a.id,target:nodes[(i+step)%n].id,type:['إحالة','اشتراك','تعارض'][j]})));
 return {nodes,edges};
}
export function partitions(node,lens){return [Math.floor((node.year-200)/200),node.claim,node.source,node.conflict,['شاهد','مصدر','ادعاء','فجوة','تعارض'].indexOf(node.kind)][lens]}
