export type Desk={next:number,serving:number,waiting:number[],away:number[],completed:number,missed:number,minutes:number,open:boolean}
export function fresh(sample=true):Desk{
 return {next:sample?25:1,serving:sample?21:0,waiting:sample?[22,23,24]:[],away:[],completed:0,missed:0,minutes:5,open:true}
}
export function apply(current:Desk,op:string,id=0):Desk{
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
export function status(d:Desk,id:number){
 if(!id)return 'new'
 if(d.serving===id)return 'called'
 if(d.away.includes(id))return 'away'
 if(d.waiting.includes(id))return 'waiting'
 return 'closed'
}
export function wait(d:Desk,id=0):number{
 const ahead=id?d.waiting.indexOf(id):d.waiting.length
 return ahead<0?0:(ahead+Number(!!d.serving))*d.minutes
}
