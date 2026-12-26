const $=id=>document.getElementById(id)
const units=[
 ['Air 01','Main Gate','Ethan Brooks','84','96 ft','7.2','22','72'],
 ['Air 02','Loading Docks','Maya Chen','82','120 ft','5.4','63','31'],
 ['Ground 01','West Parking','Andre Wilson','91','','3.1','21','35'],
 ['Ground 02','East Perimeter','Leo Garcia','68','','2.6','82','65']
].map(([id,name,operator,power,height,speed,x,y],i)=>({i,id,name,operator,power,height,speed,x,y,type:i<2?'air':'ground',role:i<2?'Drone pilot':'Robot operator',chat:[],hold:false,zoom:false}))
const fmt=new Intl.DateTimeFormat('en-US',{hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/New_York'})
const time=(d=Date.now())=>fmt.format(d)
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll(String.fromCharCode(34),'&quot;').replaceAll(String.fromCharCode(39),'&#39;')
const modal=$('modal'),pages=['feeds','map','activity'],events=[]
let page='feeds',filter='all',sel=0,focus=false,wall=false,call=null,seen=false,mode='',toastTimer,user='Jordan Davis',logged=true
const chosen=()=>units[sel],shown=()=>units.filter(u=>filter=='all'||filter==u.type)
function btn(a,content,cls='',label=''){return `<button type="button" data-do="${a}" class="${cls}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${content}</button>`}
function avatar(u){return `<span class="avatar"><img alt="" src="op${u.i}.webp"></span>`}
function person(u){return `<div class="avatarRow">${avatar(u)}<div><h3>${u.operator}</h3><small>${u.role} · ${u.id}</small></div></div>`}
const closeBtn=()=>btn('close',icon('close'),'icon','Close')
function notify(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function log(u,g,title,detail='',min=0){
 if(!min)recordLinkedEvent(u,g,title,detail)
 events.unshift({i:u.i,g,title,detail,at:time(Date.now()-60000*min)})
 if(!min){seen=false;recent();if(page==='activity')bodyView()}
}
log(units[2],'ground','Patrol started','West Parking',12)
log(units[0],'air','Drone launched','Main Gate',9)
log(units[3],'ground','Checkpoint reached','East Perimeter',5)
log(units[1],'air','Patrol started','Loading Docks',2)
function eventList(list,brief=false){return '<ul class="events">'+list.map(e=>`<li>${icon(e.g,19)}<div>${escapeText(e.title)}<small>${units[e.i].id}${brief?'':' · '+escapeText(e.detail)}</small></div><span class="stamp">${e.at.slice(0,brief?5:8)}</span></li>`).join('')+'</ul>'}
function recent(){
 $('bell').classList.toggle('unread',!seen)
 $('recent').innerHTML=`<div class="between"><h2>Recent activity</h2>${btn('activity','View all','link')}</div>`+eventList(events.slice(0,3),true)
}
function originalHead(){
 $('nav').innerHTML=pages.map((key,i)=>`<a class="${page===key?'active':''}" href="#${key}" ${page===key?'aria-current="page"':''}>${icon(['feed','map','log'][i])}${['Live feeds','Site map','Activity log'][i]}</a>`).join('')
 $('bell').innerHTML=icon('bell',21)
 $('account').innerHTML='<b>'+user.split(' ').map(s=>s[0]).join('')+'</b>'+icon('down',16)
 $('subtitle').innerHTML=icon('pin',16)+' Hauppauge, NY <i></i><span class="dot"></span> 4 units online'
 $('toolbar').innerHTML=`<div class="seg">${['all','air','ground'].map((f,i)=>btn('filter-'+f,(i?icon(f,19):'')+['All (4)','Air (2)','Ground (2)'][i],filter===f?'active':'')).join('')}</div>`+btn('wall',icon('panel',20),'box',wall?'Show operator panel':'Hide operator panel')
 document.body.classList.toggle('wall',wall)
}
function baseFeed(u){return `<article id="tile${u.i}" class="feed ${sel===u.i?'selected':''} ${u.hold?'paused':''}" style="--delay:-${u.i*7}s;--z:${u.zoom?1.7:1}">
 <img alt="" src="${picture(u.i)}" draggable="false"><span class="shade"></span>
 <button data-do="select-${u.i}" aria-pressed="${sel===u.i}" aria-label="Select ${u.id}, ${u.name}">
 <span class="top"><span class="live"><span class="dot"></span>LIVE</span><span class="readings">${icon('signal',17)}<span class="battery"><i style="width:${u.power}%"></i></span>${u.power}%</span></span>
 <span class="foot"><strong>${u.name}</strong><span class="unit">${icon(u.type,19)} ${u.id} <i>·</i> ${u.height?u.height+' <i>·</i> ':''}${u.hold?'Holding':u.speed+' mph'}${u.zoom?' · 1.7×':''}</span></span>
 </button>${btn('expand-'+u.i,icon(focus?'shrink':'expand',19),'zoomFeed',focus?'Restore grid':'Expand '+u.name)}</article>`}
function originalBody(){
 let list=shown()
 if(page==='feeds')$('content').innerHTML=`<div class="feeds ${focus?'focus':list.length===2?'dual':''}">${(focus?[chosen()]:list).map(feed).join('')}</div>`
 if(page==='activity')$('content').innerHTML=`<div class="panel log"><div class="between"><h2>Activity log</h2><small>Current session · ET</small></div>${eventList(events.filter(e=>list.includes(units[e.i])))}</div>`
 if(page==='map')$('content').innerHTML=`<div class="siteMap"><div class="plot">
 <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true">
 <defs><pattern id="lot" width="13" height="75" patternUnits="userSpaceOnUse"><path d="M0 0v50" stroke="#535f69" stroke-width="4"/></pattern></defs>
 <rect x="76" y="55" width="650" height="450" rx="12" fill="#252d33" stroke="#66736e" stroke-dasharray="6 7" stroke-width="2"/>
 <path d="M0 560H800M175 600V115H630V470H175M50 315H300V110" stroke="#394149" stroke-width="42" fill="none" stroke-linejoin="round"/>
 <path d="M0 560H800M175 600V115H630V470H175" stroke="#7f8785" stroke-dasharray="9 8" fill="none"/>
 <rect x="90" y="143" width="180" height="147" fill="url(#lot)"/>
 <path d="M345 180H580V423H427V357H345Z M260 364H380V420H260Z" fill="#495461" stroke="#77818c" stroke-width="2"/>
 <path d="M387 180V150h28v30m17 0v-30h28v30m17 0v-30h28v30m17 0v-30h28v30" fill="#65727f"/>
 <path d="M110 100H665V460H110Z" stroke="#ff9350" stroke-width="2" stroke-dasharray="7 6" fill="none" opacity=".68"/>
 </svg>${list.map(u=>`<button style="left:${u.x}%;top:${u.y}%" class="mark ${u.i===sel?'current':''}" data-do="map-${u.i}">${icon(u.type,22)}${u.id}<span>${u.name}</span></button>`).join('')}</div><div class="between mapBottom"><small>Simulated property map</small>${btn('watch','Open '+chosen().id+' feed','secondary')}</div></div>`
}
function unitSelect(u){return `<label class="select">${icon(u.type,19)} ${u.id} · ${u.name}${icon('down',16)}<select aria-label="Contact unit" class="unitChoice">${units.map(d=>`<option value="${d.i}" ${u===d?'selected':''}>${d.id} · ${d.name}</option>`).join('')}</select></label>`}
function requestButtons(u){
 return '<div class="requests">'+[['hold',u.hold?'Resume patrol':'Hold position'],['zoom',u.zoom?'Restore wide view':'Zoom in'],['scan','Scan area']].map(([key,label])=>btn('req-'+key,icon(key,18)+label+(u.pending===key?'<span>Sent</span>':''),'request')).join('')+'</div>'
}
function contact(u){return `<div class="row">${btn('call',icon('phone')+(u.i<2?'Call pilot':'Call operator'),'primary')+btn('chat',icon('chat',20),'box','Message '+u.operator)+btn('urgent',icon('siren',20),'box alert','Priority call')}</div>`}
function panel(){
 let u=chosen()
 $('comms').innerHTML=`<h2>${icon('headset',21)}Operator comms</h2>${unitSelect(u)}${person(u)}${contact(u)}<hr><h3>Quick requests</h3>${requestButtons(u)}`
 $('mobile').innerHTML=btn('options',avatar(u)+'<span>'+u.id+'<small>'+u.operator+'</small></span>'+icon('down',15),'contact')+btn('call',icon('phone')+'Call','primary')+btn('urgent',icon('siren',20),'box alert','Priority call')
}
function render(){head();bodyView();panel();recent();}
function select(i){
 sel=i;if(chosen().type!=filter)filter='all'
 if(!focus&&page==='feeds'&&$('tile'+i)){
 document.querySelectorAll('.feed').forEach(t=>{let yes=t.id==='tile'+i;t.classList.toggle('selected',yes);t.querySelector('button').setAttribute('aria-pressed',yes)})
 panel()
 }else render()
}
function show(type,html){mode=type;modal.className=type;modal.innerHTML=html;if(!modal.open)modal.showModal()}
function dialogBox(type,title,body){show(type,`<div class="between"><h2>${title}</h2>${closeBtn()}</div>`+body)}
function hide(){if(call)endCall();mode='';modal.close();modal.innerHTML=''}
function go(view){hide();history.pushState(null,"","#"+view);navigate();window.scrollTo(0,0)}
function auth(){
 logged=false;$('console').hidden=true;$('signin').hidden=false
 $('signin').innerHTML=`<div class="login"><div class="logo">${document.querySelector('.logo').innerHTML}</div><h1>Choose a demo role</h1><p>${property().title} · ${property().town}</p><label>Demo account<select id="identity"><option value="Jordan Davis">Jordan Davis · Supervisor</option><option value="Sam Rivera">Sam Rivera · Officer</option><option value="Alex Morgan">Alex Morgan · Viewer</option></select></label>${btn('signin',icon('shield')+'Sign in to demo','primary')}<small>Public demo with fictional accounts. No password or microphone needed.</small></div>`
}
function navigate(){
 let hash=location.hash.slice(1);if(hash==="signin")sessionStorage.setItem("irgRole","signedout")
 if(hash==="signin"||!logged){stopReplay();unpin();auth();return}
 $('console').hidden=false;$('signin').hidden=true;page=pages.includes(hash)?hash:'feeds';focus=false;render()
}
function openChat(){
 const u=chosen()
 dialogBox('chat',u.id+' · '+u.name,person(u)+`<div class="messages"></div><form id="send"><input autocomplete="off" aria-label="Message operator" placeholder="Request a camera view…" maxlength="240" required>${btn('send','Send','primary')}</form><small>Simulated messages · This session only</small>`)
 chatMessages();modal.querySelector('input').focus()
}
function chatMessages(){
 let m=modal.querySelector('.messages');if(!m)return
 m.innerHTML=chosen().chat.map(([mine,txt])=>`<p class="${mine?'mine':''}">${escapeText(txt)}</p>`).join('')||'<small>Send a request to '+chosen().operator.split(' ')[0]+'.</small>';m.scrollTop=m.scrollHeight
}
function request(key,text){
 const u=chosen()
 if(u.pending){$('announce').textContent='Request pending';return}
 const [msg,answer]={
 hold:u.hold?['Resume patrol','Copy. Resuming patrol.']:['Hold position','Copy. Holding at '+u.name+'.'],
 zoom:u.zoom?['Restore wide view','Wide view restored.']:['Zoom in','Copy. Zooming in on '+u.name+'.'],
 scan:['Scan area','Copy. Scanning '+u.name+'.'],
 text:[text,'Copy. I received your request for '+u.name+'.']
 }[key]
 u.pending=key;u.chat.push([true,msg]);log(u,'chat',key==='text'?'Message sent':msg+' requested',msg)
 if(mode==='chat'){chatMessages();modal.querySelector('input').value='';modal.querySelector('[data-do="send"]').disabled=true}
 else if(mode==='options')hide()
 if(call)call.caption='You · '+msg
 panel();if(call)callContent()
 if(!modal.open)notify(u.id+' · Request sent to '+u.operator)
 const session=userSession
 setTimeout(()=>{
 if(session!==userSession)return
 u.pending='';if(key==='zoom'||key==='hold')u[key]=!u[key]
 u.chat.push([false,answer]);log(u,'check','Request acknowledged',u.operator+' · '+answer)
 if(chosen()===u){
 panel();if(mode==='chat'){chatMessages();modal.querySelector('[data-do="send"]').disabled=false}
 if(call){call.caption=u.operator+' · '+answer;callContent();if(key==='scan')modal.querySelector('.miniFeed').classList.add('scanning');speak(answer)}
 }
 if(pinned===u.i)pin(pinned);if(page==='feeds'&&$('tile'+u.i)){let t=$('tile'+u.i);t.outerHTML=feed(u);if(key==='scan')$('tile'+u.i).classList.add('scanning')}
 if(!modal.open)notify(u.operator.split(' ')[0]+' · '+answer)
 },1500)
}
let userSession=0
function speak(text){
 if(!call?.speaker||!window.speechSynthesis)return
 try{speechSynthesis.cancel();const line=new SpeechSynthesisUtterance(text);line.lang='en-US';line.rate=.98;line.pitch=sel===1?1.1:.9;speechSynthesis.speak(line)}catch{}
}
function startCall(urgent){
 const u=chosen()
 call={urgent,muted:false,speaker:true,start:0,caption:urgent?'Priority call requested…':'Calling '+u.operator+'…'}
 callContent()
 log(u,urgent?'siren':'phone',urgent?'Priority call placed':'Call placed',u.operator)
 call.timer=setTimeout(()=>{
 call.start=Date.now()
 let words=(urgent?'Priority received. ':'')+'This is '+u.operator.split(' ')[0]+' on '+u.id+'. Go ahead.'
 call.caption=words;callContent();speak(words)
 },1100)
}
function endCall(){
 let c=call;clearTimeout(c.timer);window.speechSynthesis?.cancel()
 log(chosen(),'phone',c.start?'Call ended':'Call cancelled',chosen().operator+' · '+duration())
 call=null
}
function duration(){
 const t=call?.start?Math.max(0,Math.floor((Date.now()-call.start)/1000)):0;return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function callContent(){
 let u=chosen(),c=call
 show('calling',`<div class="callhead ${c.urgent?'red':''}">${icon(c.urgent?'siren':'wave',20)} ${c.urgent?'Priority · ':''}Simulated VoIP</div><div class="miniFeed feed ${u.thermal?"thermal":""} ${u.hold?"paused":""}" style="--z:${u.zoom?1.7:1}"><img src="${picture(u.i)}" alt="${u.name} simulated view"><div class="shade"></div><span class="live"><span class="dot"></span>LIVE</span><strong>${u.id} · ${u.name}</strong></div><div class="peer">${avatar(u)}<h2>${u.operator}</h2><div class="voice ${c.start?'talk':''}">${Array.from({length:21},(_,i)=>`<i style="animation-delay:-${i*.17}s"></i>`).join('')}</div>
 <div class="duration">${c.start?duration():'Connecting…'}</div></div>
 <p aria-live="polite">${c.caption}</p>
 <div class="callbuttons">${btn('mute',icon('mic',20,c.muted)+(c.muted?'Unmute':'Mute'),'secondary')+btn('sound',icon('speaker',20,!c.speaker)+(c.speaker?'Audio on':'Audio off'),'secondary')+btn('close',icon('phone',18)+'End','danger')}</div>
 <hr><h3>Simulate a voice request</h3>${requestButtons(u)}<small>Demo only · Microphone off · No emergency dispatch</small>`)
 modal.querySelectorAll('.request').forEach(b=>b.disabled=!!(c.muted||u.pending||!c.start))
}
function tick(){$('clock').innerHTML=time()+' <span>ET</span>';let t=modal.querySelector('.duration');if(t&&call?.start)t.textContent=duration()}
setInterval(tick,1000);tick()
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id!=="send")return;let msg=e.target.querySelector('input').value.trim();if(msg)request('text',msg)})
document.addEventListener('change',e=>{if(e.target.classList.contains('unitChoice')){select(+e.target.value);if(mode==='options')options()}})
function options(){dialogBox('options','Operator comms',unitSelect(chosen())+person(chosen())+contact(chosen())+'<hr><h3>Quick requests</h3>'+requestButtons(chosen()))}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]');if(!target)return
 const [action,arg]=target.dataset.do.split('-'),u=chosen()
 switch(action){
 case 'filter':filter=arg;focus=false;if(!shown().includes(u))sel=shown()[0].i;render();break
 case 'select':select(+arg);break
 case 'map':select(+arg);break
 case "watch":jumpFeed(sel);break
 case 'expand':sel=+arg;focus=!focus;render();if(focus)window.scrollTo(0,0);break
 case 'wall':wall=!wall;head();break
 case 'activity':go('activity');break
 case 'options':options();break
 case 'bell':seen=true;recent();dialogBox('bell','Notifications',eventList(events.slice(0,5))+btn('activity','View activity log','link'));break
 case 'demo':dialogBox('info','Patrol Console demo','<p>Explore two drones in flight and two autonomous ground robots on patrol. Select a camera to reach its assigned operator.</p><p>All images, telemetry, calls and responses are simulated. No microphone access or emergency dispatch. Select Dispatch to run a sample alarm. Changes stay in this tab.</p>'+btn('logout','Try demo sign-in','secondary'));break
 case "account":account();break
 case "logout":audit("Signed out");sessionStorage.setItem("irgRole","signedout");hide();unpin();stopReplay();userSession++;units.forEach(d=>{d.chat=[];d.pending='';d.zoom=d.hold=false});events.splice(0,events.length-4);filter='all';sel=0;wall=false;seen=false;$('toast').classList.remove('show');location.hash='signin';auth();break
 case "signin":user=$("identity").value;sessionStorage.setItem("irgRole",user);audit("Signed in");logged=true;location.hash='feeds';navigate();break
 case 'call':startCall(false);break
 case 'urgent':dialogBox('info',icon('siren')+'Priority call',person(u)+'<p>Simulate an urgent call to the operator at '+u.name+'. This does not contact emergency services.</p>'+btn('priority','Start priority call','danger'));break
 case 'priority':startCall(true);break
 case 'mute':call.muted=!call.muted;callContent();break
 case 'sound':call.speaker=!call.speaker;if(!call.speaker)window.speechSynthesis?.cancel();else speak(call.caption);callContent();break
 case 'req':request(arg);break
 case 'chat':openChat();break
 case 'send':$('send').requestSubmit();break
 case 'close':hide();break
 }
})
modal.oncancel=e=>{e.preventDefault();hide()}
modal.addEventListener('click',e=>{if(e.target===modal&&!call){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hide()}})
window.addEventListener('hashchange',()=>{hide();navigate()})
document.addEventListener("keydown",e=>{if(page==="feeds"&&!modal.open&&e.key==='Escape'){wall=false;focus=false;render()}})
