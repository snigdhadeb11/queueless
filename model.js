// Built from model.ts with Node 24
                                                                                                                                       
export function fresh(sample=true)     {
 return {next:sample?25:1,serving:sample?21:0,waiting:sample?[22,23,24]:[],away:[],completed:0,missed:0,minutes:5,open:true}
}
export function apply(current     ,op       ,id=0)     {
 const d=structuredClone(current)
 const i=d.waiting.indexOf(id)
 if(op==='join'&&d.open&&d.waiting.length<50)d.waiting.push(d.next++)
 if(op==='pause')d.open=!d.open
 if(op==='leave'||op==='away'){
   if(i>=0)d.waiting.splice(i,1)
   if(op==='away'&&i>=0)d.away.push(id)
   if(op==='leave')d.away=d.away.filter(n=>n!==id)
 }
 if(op==='return'&&d.away.includes(id)){
   d.away=d.away.filter(n=>n!==id)
   d.waiting.push(id)
 }
 if(op==='next'||op==='miss'){
   if(d.serving)op==='next'?d.completed++:d.missed++
   d.serving=d.waiting.shift()||0
 }
 return d
}
export function status(d     ,id       ){
 if(!id)return 'new'
 if(d.serving===id)return 'called'
 if(d.away.includes(id))return 'away'
 if(d.waiting.includes(id))return 'waiting'
 return 'closed'
}
export function wait(d     ,id=0)       {
 const ahead=id?d.waiting.indexOf(id):d.waiting.length
 return ahead<0?0:(ahead+Number(!!d.serving))*d.minutes
}
