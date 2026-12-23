import {fresh,apply,status,wait} from './model.js'
const $=s=>document.querySelector(s), modal=$('dialog')
const room=new URLSearchParams(location.hash.slice(1)).get('desk')
const remote=!!room
let localOnly=false,operator=false,d=fresh(),ticket=0,host,client,channel,live=false,linked=false,pending=false
const visitors=new Map()
const label=n=>n?'A'+String(n).padStart(2,'0'):'—'
const button=(action,title,css='',disabled=false)=>`<button data-op="${action}" class="${css}" ${disabled?'disabled':''}>${title}</button>`
function popup(title,body){
 modal.innerHTML=`<div class="row"><h2>${title}</h2>${button('close','Close')}</div>${body}`
 if(!modal.open)modal.showModal()
}
function view(){
 $('#tabs').innerHTML=remote?'':button('guest','Customer',!operator?'on':'')+button('desk','Operator',operator?'on':'')
 $('#network').textContent=remote?(linked?'Connected to counter':'Counter disconnected'):localOnly?'Local desk · Keep this tab open':live?'Live desk · Keep this tab open':'Local demo · Refresh to reset'
 if(remote&&!linked){
 $('main').innerHTML=`<section class="panel"><h2>${pending?'Connecting to desk…':'No live connection'}</h2><p>${pending?'Waiting for the operator.':'Ask the operator to keep the desk open. If you already joined, check your ticket with staff before joining again.'}</p>${pending?'':button('retry','Reconnect')}</section>`;return}
 const st=status(d,ticket),guest=st==='new'||st==='closed'
 const ahead=guest?d.waiting.length:d.waiting.indexOf(ticket)
 const title=operator?'Counter console':guest?'Join the queue':st==='called'?'It’s your turn':st==='away'?'You’re away':'Your ticket'
 const queue=d.waiting.map(n=>`<span class="num ${ticket===n?'you':''}">${label(n)}</span>`).join('')
 const canJoin=d.open&&d.waiting.length<50
 const guestActions=guest?button('join',canJoin?'Get a ticket':d.open?'Line full':'Entry paused','primary',!canJoin||pending):
 st==='called'?'Please go to the counter now.':
 button(st==='away'?'return':'away',st==='away'?'Rejoin at the back':'Step away','',pending)+button('leave','Leave line','',pending)
 const card=`<section class="ticket"><small>${operator||guest?'NOW SERVING':'YOUR NUMBER'}</small>
 <strong>${label(operator||guest?d.serving:ticket)}</strong>
 <hr><div class="row">${operator?`<div><small>Completed</small><b>${d.completed}</b></div><div><small>Missed</small><b>${d.missed}</b></div><div><small>Away</small><b>${d.away.length}</b></div>`:
 st==='called'||st==='away'?`<b>${st==='called'?'Called to desk':'Place released'}</b>`:
 `<div><small>Waiting ahead</small><b>${ahead}</b></div><div><small>Estimated wait</small><b>${wait(d,guest?0:ticket)} min</b></div>`}</div>
 <p>${operator?'Call the next person when the counter is free.':st==='away'?'Keep this ticket. When you return, you’ll join the back of the line.':st==='closed'?'Your last ticket is closed.':st==='called'?'Show your ticket number to staff.':'Allow '+d.minutes+' minutes per ticket, including any current service. This is an estimate.'}</p>
 <div class="buttons">${operator?button('next',d.serving?'Finish & call next':'Call next','primary',!d.serving&&!d.waiting.length)+button('miss','Mark no-show','',!d.serving):guestActions}</div></section>`
 $('main').innerHTML=`<header><div class="row"><h1>${title}</h1><span class="badge ${d.open?'':'closed'}">${d.open?'Open for tickets':'Entry paused'}</span></div><p>Campus print desk · Single counter · ${live||remote?'Live session':'Sample queue'}</p></header>
 <div class="layout">${card}<div><section class="panel"><div class="row"><h2>Waiting line</h2><b>${d.waiting.length} waiting</b></div>
 <p>${queue||'The line is empty.'}</p><hr>
 ${operator?`<label>Minutes per ticket <select id="minutes">${[2,5,10,15,20].map(n=>`<option ${d.minutes===n?'selected':''}>${n}</option>`).join('')}</select></label>
 <div class="buttons">${button('pause',d.open?'Pause entry':'Resume entry')}${button('walk','Add walk-in','',!canJoin)}</div>`:
 `<div class="row"><small>Now serving</small><b class="big">${label(d.serving)}</b></div><p>${remote?'Keep this tab open for updates. Leaving the page can disconnect your ticket.':'Try both sides. Get a ticket, then switch to Operator to move the line.'}</p>${remote?'':button('desk','Open operator view')}`}</section>
 ${operator?`<section class="panel"><h2>${live?'Invite customers':'Open a live desk'}</h2><p>${live?'Share the join link while this tab stays open.':'Start an empty queue and share a QR code. This clears the sample tickets.'}</p><div class="buttons">${button(live?'share':'start',live?(localOnly?'Open invitation':'Show QR & link'):'Start live desk','primary',pending)}${!live?button('local','Two-tab demo','',pending):''}${button('reset',live?'End session':'Reset demo')}</div></section>`:''}</div></div>`
}
function send(c){
 if(c.open)c.send({desk:d,ticket:visitors.get(c)||0})
}
function update(){view();for(const c of visitors.keys())send(c)}
function move(op,c){
 const id=c?visitors.get(c):ticket
 if(op==='join'){
  if(!['new','closed'].includes(status(d,id))||!d.open||d.waiting.length>=50)return update()
  if(c)visitors.set(c,d.next);else ticket=d.next
 }
 d=apply(d,op,id)
 update()
}
function script(url){
 return new Promise((ok,fail)=>{const s=document.createElement('script');s.onload=ok;s.onerror=fail;s.src=url;document.head.append(s)})
}
async function peer(){
 if(!window.Peer)await script('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js')
 return new Peer({debug:0})
}
async function share(){
 const link=location.href.split('#')[0]+'#desk='+encodeURIComponent(host.id)
 popup('Join this desk','<p>Open the visitor tab here or scan on another device. Anyone with this link can take a ticket. Use sample data only.</p><div id="qr"></div><input readonly aria-label="Join link"><div class="buttons">'+button('copy','Copy link')+'</div>')
 modal.querySelector('input').value=link
 const a=document.createElement('a')
 a.href=link;a.target='_blank';a.rel='noopener';a.textContent='Open visitor tab'
 modal.querySelector('.buttons').append(a)
 if(localOnly){
  modal.querySelector('p').textContent='Open a second tab in this browser. Local demo links work only in the same browser profile.'
  return
 }
 try{
  if(!window.QRCode)await script('https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js')
  if($('#qr'))new QRCode($('#qr'),{text:link,width:190,height:190,correctLevel:QRCode.CorrectLevel.M})
 }catch{if($('#qr'))$('#qr').textContent='QR unavailable. Use the link below.'}
}
// Prefer a same-origin tab when available. Cross-device sessions still use WebRTC.
let localBus,localClient
function serveTabs(id){
 if(!window.BroadcastChannel)return
 localBus=new BroadcastChannel('queueless:'+id)
 const peers=new Map()
 localBus.onmessage=({data})=>{
  const {who,cmd}=data||{}
  if(!live||typeof who!=='string')return
  if(cmd==='hello'){
   if(!peers.has(who)){
    const c={open:true,send:payload=>localBus.postMessage({who,payload})}
    peers.set(who,c);visitors.set(c,0)
   }
   send(peers.get(who));return
  }
  const c=peers.get(who)
  if(!c)return
  if(cmd==='bye'){
   const id=visitors.get(c)
   visitors.delete(c);peers.delete(who)
   if(id){d=apply(d,'leave',id);update()}
  }else if(['join','leave','away','return'].includes(cmd))move(cmd,c)
 }
}
function endTabs(){
 if(localBus){localBus.postMessage({ended:true});localBus.close();localBus=null}
}
window.addEventListener('pagehide',()=>{
 if(localClient)localClient.send('bye')
 endTabs()
})
function tryTab(){
 if(!window.BroadcastChannel)return connect()
 const who=crypto.randomUUID()
 const bus=new BroadcastChannel('queueless:'+room)
 pending=true;view()
 localClient={open:true,send:cmd=>bus.postMessage({who,cmd})}
 const fallback=setTimeout(()=>{bus.close();localClient=null;if(room.startsWith('local-')){pending=false;view()}else connect()},900)
 bus.onmessage=({data})=>{
  if(data?.ended){
   clearTimeout(fallback);localClient=null;linked=pending=false;bus.close();view();return
  }
  if(data?.who!==who||!data.payload)return
  const {desk:v,ticket:id}=data.payload
  if(!v||!Array.isArray(v.waiting)||!Array.isArray(v.away)||![...v.waiting,...v.away,v.serving,v.completed,v.missed,v.minutes,id].every(Number.isSafeInteger))return
  clearTimeout(fallback)
  channel=localClient;d=v;ticket=id;linked=true;pending=false;view()
 }
 localClient.send('hello')
}

async function start(){
 pending=true;modal.close();view()
 let p
 function fail(){
  if(!pending||p!==host)return
  pending=false;p?.destroy();view();popup('Live desk unavailable','<p>The connection service could not be reached. The local demo still works.</p>')
 }
 try{p=host=await peer()}catch{pending=false;view();popup('Connection unavailable','<p>Try again on a network that permits PeerJS. The local demo still works.</p>');return}
 setTimeout(fail,14000)
 p.on('error',fail)
 p.on('open',()=>{
  if(p!==host||!pending)return
  pending=false;live=true;serveTabs(p.id);ticket=0;d=fresh(false);view();share()
 })
 p.on('connection',c=>{
  c.on('open',()=>{visitors.set(c,0);send(c)})
  c.on('data',op=>{if(visitors.has(c)&&['join','away','return','leave'].includes(op))move(op,c)})
  c.on('close',()=>{const id=visitors.get(c);visitors.delete(c);if(id&&live){d=apply(d,'leave',id);update()}})
 })
 p.on('disconnected',()=>{if(live&&host===p){popup('Connection interrupted','<p>New customers may not be able to join. Existing connections may still work. End the session to restart.</p>')}})
}
async function connect(){
 pending=true;view()
 let p
 const fail=()=>{if(p!==client)return;pending=false;linked=false;view()}
 try{p=client=await peer()}catch{pending=false;view();return}
 p.on('error',fail);setTimeout(()=>{if(!linked&&p===client){p.destroy();fail()}},15000)
 p.on('open',()=>{
  channel=p.connect(room,{reliable:true})
  channel.on('close',fail);channel.on('error',fail)
  channel.on('data',msg=>{
   if(client!==p)return
   const v=msg?.desk
   if(!v||!Array.isArray(v.waiting)||!Array.isArray(v.away)||![...v.waiting,...v.away,v.serving,v.completed,v.missed,v.minutes,msg.ticket].every(Number.isSafeInteger))return
   d=v;ticket=msg.ticket;linked=true;pending=false;view()
  })
 })
}
document.addEventListener('change',e=>{if(e.target.id==='minutes'){d.minutes=Number(e.target.value);update()}})
document.addEventListener('click',async e=>{
 const op=e.target.closest('[data-op]')?.dataset.op
 if(!op)return
 if(op==='close')return modal.close()
 if(op==='retry'){client?.destroy();return tryTab()}
 if(['join','away','return','leave'].includes(op)){
  if(op==='away'&&!confirm('Release your place? You will return at the back.'))return
  if(op==='leave'&&!confirm('Cancel this ticket?'))return
  if(remote){if(channel?.open)channel.send(op);return}
  return move(op)
 }
 if(remote)return
 if(op==='desk'||op==='guest')operator=op==='desk'
 if(op==='walk')d=apply(d,'join')
 if(['next','miss','pause'].includes(op))d=apply(d,op)
 if(op==='reset'&&confirm('Close all tickets and restore sample data?')){live=false;localOnly=false;pending=false;endTabs();visitors.clear();host?.destroy();ticket=0;d=fresh()}
 if(op==='local')return popup('Try two tabs?', '<p>Start an empty queue in this browser. This clears sample tickets. Keep the operator tab open.</p>'+button('beginlocal','Start local desk','primary'))
 if(op==='beginlocal'){
   localOnly=live=true
   host={id:'local-'+crypto.randomUUID(),destroy(){}}
   serveTabs(host.id);d=fresh(false);ticket=0;view();share();return
 }
 if(op==='start')return popup('Start an empty desk?', '<p>Sample tickets will be cleared. PeerJS Cloud helps connect tabs via WebRTC. Peers may learn network addresses. Keep the operator tab open. No personal details are required.</p>'+button('confirm','Start session','primary'))
 if(op==='confirm')return start()
 if(op==='share')return share()
 if(op==='copy'){
  const field=modal.querySelector('input')
  try{await navigator.clipboard.writeText(field.value);e.target.textContent='Copied'}catch{field.select()}
  return
 }
 update()
})
if(remote)tryTab();else view()
