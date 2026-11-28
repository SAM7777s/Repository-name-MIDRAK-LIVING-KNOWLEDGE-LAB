export const lensNames=['الزمن','الادعاءات','المصادر','التعارض','الأدلة'];
export const types=['يؤيد','يعارض','ينقل','يخصص','يشبه','يحتاج تحققًا','غير محسوم'];
export const organizationStates=['غير مضاف','مضاف','مستبعد'];
export const investigationStates=['غير مراجع','قيد المراجعة','موثق'];
export const argumentRoles=['غير محدد','مؤيد','معارض','مقيد','سياقي'];
// Legacy prototype stage conversion only; never infer a scientific role or documentation.
export function normalizeWitness(n){if(n.kind!=='شاهد')return n;const {stage,...rest}=n;return {...rest,organization:n.organization??(stage===3?2:stage===1||stage===2?1:0),investigation:n.investigation??(stage===2?1:0),argumentRole:n.argumentRole??0}}
export const stages=organizationStates;
export const W=260,H=156;
const nodes=[];
const add=(id,kind,title,text,year=null,extra={})=>nodes.push({id,kind,title,text,year,source:0,claim:0,stance:2,stage:0,...extra});
for(let i=0;i<12;i++)add('w'+i,'شاهد',['إشارة إلى أصل الكتاب','ذكر ترتيب الأبواب','نقل عن نسخة','وصف طريقة الجمع','إشارة إلى رواية','وصف إتمام العمل','نقل بلا تصريح','تسمية المؤلف','اختلاف في العبارة','إشارة متأخرة','قرينة على الترتيب','موضع يحتاج مراجعة'][i],'مقتطف اصطناعي '+(i+1)+' — مثال على بنية الشاهد والسياق، وليس نصًا من كتاب أو نقلًا تاريخيًا.',i===11?null:240+i*43,{source:i%4,claim:i%3,stance:i%3,stage:i%4,part:1+i%3,page:12+i*7});
for(let i=0;i<4;i++)add('s'+i,'مصدر','مصدر تمثيلي '+(i+1),'بطاقة مصدر اصطناعي، لا تنتمي إلى مؤلَّف حقيقي.',280+i*100,{source:i});
for(let i=0;i<3;i++)add('a'+i,'مؤلف','مؤلف تمثيلي '+(i+1),'هوية مؤلف افتراضية لأغراض المحاكاة.',260+i*160,{source:i});
for(let i=0;i<3;i++)add('c'+i,'ادعاء',['فرضية نسبة الوضع','فرضية إتمام العمل','فرضية انتقال النص'][i],'فرضية بحثية تمثيلية، لم تُثبت علميًا.',null,{claim:i});
for(let i=0;i<2;i++)add('g'+i,'فجوة',['البحث عن تصريح مبكر بالإتمام','تحديد تاريخ أقدم نقل'][i],'فجوة اصطناعية لا تمثل حكمًا على التراث الحقيقي.',null,{claim:i});
for(let i=0;i<3;i++)add('x'+i,'تعارض','موضع تعارض '+(i+1),'اختلاف تمثيلي بين روايتين يستلزم المقابلة.',null,{claim:i,stance:i});
for(let i=0;i<2;i++)add('t'+i,'خيط',['من وضع الكتاب ومن أتمه؟','كيف انتقل النص بين المصادر؟'][i],'سؤال فرعي · قيد التحقيق (تمثيلي).',null,{claim:i});
add('q0','سؤال','تحقيق إشارات كتاب العين','كيف نميز بين الشاهد المكتشف والحكم العلمي؟ نموذج اصطناعي فقط.');
const edges=[];const rel=(a,b,type)=>edges.push({id:'e'+edges.length,source:a,target:b,type});
for(let i=0;i<12;i++){rel('w'+i,'s'+i%4,'ينقل');rel('w'+i,'c'+i%3,i%3===1?'يعارض':'يؤيد');rel('w'+i,'t'+i%2,'يخصص')}
for(let i=0;i<4;i++)rel('s'+i,'a'+i%3,'ينقل');
for(let i=0;i<3;i++){rel('c'+i,'q0','يحتاج تحققًا');rel('x'+i,'c'+i,'يعارض');rel('w'+i,'x'+i,'يحتاج تحققًا');rel('w'+(i+3),'x'+i,'يعارض')}
for(let i=0;i<2;i++){rel('g'+i,'t'+i,'يحتاج تحققًا');rel('g'+i,'c'+i,'يحتاج تحققًا');rel('t'+i,'q0','يخصص')}
for(let i=0;i<12;i++)rel('w'+i,'w'+((i+5)%12),'يشبه');
export const initialNodes=nodes.map(normalizeWitness);export const initialEdges=edges;
if(nodes.length!==30||edges.length!==70)throw Error('fixture counts '+nodes.length+'/'+edges.length);
export function group(n,lens,evidenceDimension='organization'){
 if(lens===0)return n.year===null?'غير مؤرخ':String(Math.floor(n.year/200)*200)+'–'+(Math.floor(n.year/200)*200+199)+' هـ';
 if(lens===1)return ['فرضية الوضع','فرضية الإتمام','فرضية الانتقال'][n.claim%3];
 if(lens===2)return 'المصدر '+(n.source+1);
 if(lens===3)return ['مؤيد','معارض','غير محسوم'][n.stance];
 return n.kind==='شاهد'?(evidenceDimension==='investigation'?investigationStates[n.investigation??0]:evidenceDimension==='argumentRole'?argumentRoles[n.argumentRole??0]:organizationStates[n.organization??0]):'بنية التحقيق';
}
export function laneOrder(lens,labels,evidenceDimension='organization'){if(lens===0)return labels.sort((a,b)=>a==='غير مؤرخ'?1:b==='غير مؤرخ'?-1:parseInt(a)-parseInt(b));const order=lens===3?['مؤيد','معارض','غير محسوم']:lens===4?[...(evidenceDimension==='investigation'?investigationStates:evidenceDimension==='argumentRole'?argumentRoles:organizationStates),'بنية التحقيق']:lens===1?['فرضية الوضع','فرضية الإتمام','فرضية الانتقال']:[];return labels.sort((a,b)=>order.length?order.indexOf(a)-order.indexOf(b):a.localeCompare(b,'ar'))}
export function semanticGroups(nodes,lens,evidenceDimension='organization'){const m=new Map();for(const n of nodes){const label=group(n,lens,evidenceDimension);if(!m.has(label))m.set(label,[]);m.get(label).push(n)}return laneOrder(lens,[...m.keys()],evidenceDimension).map(label=>({label,nodes:m.get(label).sort((a,b)=>lens===0?(a.year??Infinity)-(b.year??Infinity)||a.id.localeCompare(b.id):lens===2?(a.kind==='مصدر'?-1:a.kind==='مؤلف'?0:1)-(b.kind==='مصدر'?-1:b.kind==='مؤلف'?0:1)||a.id.localeCompare(b.id):lens===1?(a.kind==='ادعاء'?-1:1)-(b.kind==='ادعاء'?-1:1)||a.id.localeCompare(b.id):a.id.localeCompare(b.id))}))}
