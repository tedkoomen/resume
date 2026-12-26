Object.assign(glyphs,{
 play:'<path d="M6 4v16l14-8Z"/>',stop:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 flag:'<path d="M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0"/>',
 pip:'<rect x="2" y="4" width="20" height="16" rx="2"/><rect x="11" y="11" width="8" height="6" rx="1"/>',
 temp:'<path d="M14.5 13.5V5a2.5 2.5 0 0 0-5 0v8.5a4.5 4.5 0 1 0 5 0ZM12 10v8M18 5h3m-3 4h2"/>',
 cloud:'<path d="M6 19a5 5 0 0 1-.2-10A6.5 6.5 0 0 1 18 11a4 4 0 0 1 0 8z"/>',
 chart:'<path d="M3 20h18M6 16v-5m6 5V4m6 12V8"/>',
 doc:'<path d="M5 2h10l4 4v16H5zM14 2v5h5M9 11h6m-6 4h6"/>',
 gear:'<path d="M4 6h9m5 0h2M4 12h3m5 0h8M4 18h10m5 0h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
 cross:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="8"/>',
 camera:'<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
 plus:'<path d="M4 12h16M12 4v16"/>'
})
const E=escapeText,B=btn,I=icon
const sites=[
 {title:'Harbor Point Logistics',town:'Hauppauge, NY',zones:units.map(u=>u.name),prefix:'view',wind:8,temp:42},
 {title:'Northshore Marina',town:'Port Jefferson, NY',zones:['Marina Entrance','North Slips','Visitor Parking','Sea Wall'],prefix:'pier',wind:16,temp:39}]
const navItems={feeds:['Live feeds','feed'],map:['Site map','map'],dispatch:['Dispatch','cross'],incidents:['Incidents','flag'],playback:['Playback','play'],patrols:['Patrols','shield'],analytics:['Analytics','chart'],reports:['Reports','doc'],fleet:['Fleet','air']}
pages.push(...Object.keys(navItems).slice(2),'settings')
const pad=n=>String(n).padStart(2,'0')
const hms=t=>[Math.floor(t/3600)%24,Math.floor(t/60)%60,Math.floor(t%60)].map(pad).join(':')
const ET=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)
const localDate=(back=0)=>ET(new Date(Date.now()-back*86400000))
const labelDate=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
const supervisor=()=>user==='Jordan Davis',viewer=()=>user==='Alex Morgan'
const role=()=>supervisor()?'Supervisor':viewer()?'Viewer':'Security officer'
const action=(key,text,img='',primary=false)=>B(key,(img?I(img,17):'')+text,primary?'primary op':'secondary op')
const up=(n,arr)=>arr.map(x=>`<option ${n==x?'selected':''}>${E(x)}</option>`).join('')
const note=(s,c='')=>`<small class="note ${c}">${s}</small>`
const chip=(s,c='')=>`<span class="badge ${c}">${s}</span>`
const storeKey='irg-public-demo-v1'
let site=+(sessionStorage.getItem("irgProperty")==="1"),activeId=0,search='',queue='All',range=7,layer='Coverage',pinned=-1,alertId=null,patrolTab='All',shift=0,brand,config,choice,seconds=0,point=null,rail=0,lastRoute='',recentSpeech=false,queryTag='',selectedDay=0
const property=()=>sites[site],picture=i=>property().prefix+i+'.webp'
const profile=()=>config[site],cases=()=>profile().cases,current=()=>cases().find(c=>c.id===activeId)||cases()[0]
function createData(i){
 const records=[[1,'Dock motion alarm','02:14:08',false],[3,'Perimeter sensor','01:42:12',false],[2,'Vehicle check','00:38:14',true],[0,'Gate access alarm','23:28:00',true],[1,'Delivery check','22:04:03',true],[0,'Entrance motion','21:50:21',true]]
 return {brand:'IRG',retain:30,schedule:'07:00',camera:!i,alarms:true,redact:true,notes:[],audits:[],patrolNotes:{},cases:records.map(([zone,title,at,done],k)=>({zone,title:i&&zone===1?'Pier check':title,at,day:localDate(k>2?1:0),id:1048-k-i*200,done,source:k===2||k===4?'Patrol':'Alarm',notes:[],hold:false,cctv:!i,actions:[]}))}
}
try{config=JSON.parse(sessionStorage.getItem(storeKey))}catch{}
if(!config||config[0]?.seed!==localDate()){
 let old=config;config=sites.map((_,i)=>{
 let d=createData(i),p=old?.[i];d.seed=localDate()
 if(p){d=p;d.seed=localDate();d.cases=d.cases.filter(c=>(d.dispatch?.id===c.id&&!dx.locked(d.dispatch))||c.hold||Date.parse(c.day)>=Date.parse(localDate(+p.retain)));let id=Math.max(1048,...p.cases.map(c=>c.id));if(d.dispatch&&!d.cases.some(c=>c.id===d.dispatch.id)&&d.dispatch.status==='closed')Object.assign(d.dispatch,{status:'idle',history:[],hits:[],unit:null,approved:null,packets:[]});d.cases.unshift(...createData(i).cases.filter(c=>!p.cases.some(r=>r.day===c.day&&r.title===c.title&&r.at===c.at)).map(c=>({...c,id:++id,cctv:p.camera&&!i})))}
 return d})
}
function save(){try{sessionStorage.setItem(storeKey,JSON.stringify(config))}catch{notify('Browser storage is unavailable. Changes last for this tab only.')}}
function audit(text,id=null){profile().audits.unshift({user,at:time(),day:localDate(),text,id});save()}
function setUnits(){units.forEach((u,i)=>{u.name=property().zones[i];u.thermal=false;u.chat=[];u.zoom=u.hold=false;u.pending=''})}
function jumpFeed(i){hide();filter='all';sel=i;history.pushState(null,'','#feeds');navigate();focus=true;render();scrollTo(0,0)}
function route(key){go(key)}
function unpin(){pinned=-1;$('pip').innerHTML=''}
function pin(i){
 pinned=i;let u=units[i]
 $('pip').innerHTML=`<div class="floating ${u.thermal?'thermal':''}"><img src="${picture(i)}" alt=""><span>${u.id} · ${u.name}</span>${B('returnfeed-'+i,I('expand'),'icon','Open feed')+B('unpin',I('close'),'icon','Unpin feed')}</div>`
}
function feed(u){
 let html=baseFeed(u).replace('class="feed ','class="feed '+(u.thermal?'thermal ':'')).replace('>LIVE<',u.thermal?'>THERMAL · SIM<':'>LIVE<')
 return html.replace('</article>',`<div class="tileActions">${B('heat-'+u.i,I('temp',17),'',u.thermal?'Visible light':'Simulate thermal')+B('pip-'+u.i,I('pip',17),'','Pin floating feed')+(viewer()?'':B('flag-'+u.i,I('flag',16),'','Tag incident'))}</div></article>`)
}
function head(){
 originalHead()
 const live=['feeds','map'].includes(page),compact=!live
 document.body.classList.toggle('detail',compact)
 document.body.classList.toggle('wall',wall&&live)
 document.body.classList.toggle('readOnly',viewer())
 document.body.dataset.page=page
 $('full-view').href='/irg/security/dashboard/#'+page
 document.querySelector('.logo').lastChild.textContent=profile().brand
 document.querySelector('.logo').classList.toggle('partner',profile().brand!='IRG')
 $('nav').innerHTML=Object.entries(navItems).map(([key,[name,ico]])=>`<a class="${key===page?'active':''}" href="#${key}">${I(ico,16)}${name}</a>`).join('')
 document.querySelector('h1').innerHTML=B('switchsite',property().title+I('down',19),'property')
 $('subtitle').innerHTML=I('pin',15)+property().town+'<i></i><span class="dot"></span>4 units online'
 if(!$('settingsLink'))$('bell').insertAdjacentHTML('beforebegin','<a class="icon" href="#settings" id="settingsLink" title="Settings" aria-label="Settings">'+I('gear',19)+'</a>')
 if(page==='feeds'){
 $('toolbar').insertAdjacentHTML('afterbegin',B('weather',I('cloud')+property().temp+'°F','meteo','Weather & flight outlook')+(!viewer()?B('alarm',I('siren')+'Test alarm','box drill','Simulate a property alarm'):''))
 }else if(page!=='map'&&page!=='activity'){
 $('toolbar').innerHTML=B('weather',I('cloud')+property().temp+'°F · '+property().wind+' mph','meteo')+B('audit',I('log')+'Activity log','secondary op')
 }
 if(!document.querySelector('.sections'))$('nav').insertAdjacentHTML('afterend',B('sections','Sections '+I('down',14),'sections'))
 if(page!==lastRoute){
 search='';queue='All';if(page==='incidents')activeId=current().id
 if(page==='playback')audit('Opened playback',current().id)
 lastRoute=page
 requestAnimationFrame(()=>{let el=document.querySelector('nav .active');if(el)$('nav').scrollLeft=Math.max(0,el.offsetLeft-$('nav').offsetLeft-30)})
 }
}
function bodyView(){
 stopReplay()
 if(['feeds','map','activity'].includes(page)){
 originalBody()
 if(page==='map'){enhanceMap();document.querySelector('.mapBottom').insertAdjacentHTML('beforeend',dButton('back','Dispatch','cross','secondary op'))}
 if(page==='feeds'&&dxBanner())$('content').insertAdjacentHTML('afterbegin',dxBanner())
 else if(page==='feeds'&&alertId){let a=cases().find(c=>c.id===alertId)
 if(a)$('content').insertAdjacentHTML('afterbegin',`<div class="alarmNotice">${I('siren')}<b>${E(a.title)} · ${units[a.zone].name}</b>${B('open-'+a.id,'Review #'+a.id,'link')+B('dismiss',I('close'),'icon','Dismiss alarm banner')}</div>`)}
 if(page==='activity')$('content').querySelector('.log').insertAdjacentHTML('beforeend',auditList())
 return
 }
 $('content').innerHTML=({dispatch:dispatchPage,incidents:incidentPage,playback:playbackPage,patrols:patrolPage,analytics:analyticsPage,reports:reportsPage,fleet:fleetPage,settings:settingsPage}[page])()
 if(page==='playback')setupReplay()
}
function account(){
 dialogBox('info','Security account',`<p>${user}<br>${role()} · ${property().title}</p>${note('Demo account · Permissions are simulated locally.')}<hr>${action('settings','Workspace settings','gear')+action('logout','Switch account or sign out')}`)
}
function auditList(id){
 let log=profile().audits.filter(a=>!id||id===a.id)
 return `<div class="auditList"><h3>Access history</h3>${log.length?log.map(a=>`<div><span>${E(a.text)} ${a.id?' · #'+a.id:''}<small>${E(a.user)} · ${a.day}</small></span><time>${a.at}</time></div>`).join(''):note('No actions recorded yet.')}</div>`
}
function enhanceMap(){
 const plot=document.querySelector('.plot')
 plot.insertAdjacentHTML('afterbegin',`<div class="layers">${['Coverage','Heatmap','Units'].map(l=>B('layer-'+l,l,layer===l?'on':'')).join('')}</div>`)
 const deco=layer==='Coverage'?shown().map(u=>`<i style="left:${u.x}%;top:${u.y}%" class="range ${u.type}"></i>`).join('')+'<span class="gapFlag">Coverage gap</span>':layer==='Heatmap'?'<div class="heatmap"></div>':''
 plot.querySelector('svg').insertAdjacentHTML('afterend',deco+`<button class="guard" data-do="guard">${I('shield',16)} Guard 1</button>`)
 document.querySelector('.mapBottom small').innerHTML=layer==='Coverage'?'Blue · Air &nbsp; Green · Ground':layer==='Heatmap'?'Patrol frequency · Low <span class="scale"></span> High':'Simulated positions'
}
function recordLinkedEvent(u,g,title,detail){
 if(!['siren','phone','chat','check'].includes(g))return
 const c=cases().find(d=>d.id===alertId&&d.zone===u.i&&!d.done)
 if(!c||Date.now()-c.startMs>40000)return
 const at=Math.min(40,Math.floor((Date.now()-c.startMs)/1000))
 c.notes.push({txt:title+(detail?' · '+detail:''),time:at,user:g==='check'?u.operator:user,src:0,comm:true})
 audit(title,c.id)
 if(page==='playback'&&current()===c)bodyView()
}
function newIncident(i,alarm){
 dialogBox('entry',alarm?'Simulate an alarm':'Tag incident',`<p>${alarm?'Choose the first sensor to start a simulated response. No emergency services are contacted.':'Bookmark the current camera and create a review item.'}</p>
 <label>Location<select id="zone">${alarm?dx.zones(site).map((z,j)=>dOpt(j,z.code+" · "+z.name,[0,1,3,2][i])).join(""):units.map(u=>`<option value="${u.i}" ${u.i===i?'selected':''}>${u.name} · ${u.id}</option>`).join('')}</select></label>
 <label>Event<input id="incidentName" maxlength="70" value="${alarm?'Motion sensor alarm':'Patrol observation'}"></label>
 <label>Notes<textarea id="reportNote" rows="2" maxlength="350" placeholder="Optional details"></textarea></label>
 ${action(alarm?'trigger':'marknow',alarm?'Trigger test alarm':'Save bookmark',alarm?'siren':'flag',true)}`)
}
function record(alarm){
 const i=+$('zone').value,u=units[i],text=$('reportNote').value.trim()
 if(alarm){const title=$('incidentName').value.trim();hide();dxAlarm(i,false,{title,text});return}
 const c={id:Math.max(...cases().map(c=>c.id))+1,zone:i,title:$('incidentName').value.trim()||'Patrol event',source:alarm?'Alarm':'Bookmark',at:time(),day:localDate(),notes:text?[{time:0,txt:text,user,src:0}]:[],hold:false,done:false,cctv:profile().camera&&!site,actions:[],manual:true,startMs:Date.now()}
 cases().unshift(c);audit('Created '+c.source,c.id);activeId=c.id;seconds=0
 log(u,alarm?'siren':'flag',c.title,u.name)
 if(alarm){alertId=c.id;jumpFeed(i)}else{hide();route('incidents')}
}
function sectionTitle(title,desc,buttons=''){return `<div class="ophead"><div><h2>${title}</h2>${note(desc)}</div><div class="actions">${buttons}</div></div>`}
function desc(c){return `#${c.id} · ${units[c.zone].name} · ${labelDate(c.day)} · ${c.at} ET`}
function title(c){return E(c.title)}
function clips(c){
 let i=c.zone,other=[2,3,0,1][i]
 return [{name:units[i].id+' · '+units[i].name,url:picture(i)},{name:units[other].id+' · '+units[other].name,url:picture(other)},...c.cctv?[{name:'CCTV · '+units[i].name,url:'cam'+i+'.webp'}]:[]]
}
const transcript=[[0,'Event logged'],[6,'Control requests a view'],[13,'Operator confirms position'],[31,'Patrol resumes']]
function summary(c){
 if(c.dispatch)return dxSummary(c)
 const count=c.notes.filter(n=>n.comm).length
 return `<div class="summary"><h3>${I('wave')} AI summary ${chip('Simulated')}</h3><p>${title(c)} at ${units[c.zone].name}. Control requested a camera check at ${B('seek-6','00:06','link')}. The operator confirmed position at ${B('seek-13','00:13','link')} and was cleared to resume at ${B('seek-31','00:31','link')}. ${count?count+" linked communication events.":""}</p></div>`
}
function matches(c){
 let q=search.trim().toLowerCase()
 if(queue==='Open'&&c.done||queue==='Reviewed'&&!c.done||queue==='On hold'&&!c.hold)return false
 const hour=+c.at.split(':')[0],minutes=hour*60+ +c.at.split(':')[1]
 q=q.replaceAll('midnight','12 am').replaceAll('noon','12 pm')
 let times=[...q.matchAll(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)?\b/g)].filter(m=>m[2]||m[3]||q.match(/between|from|after|before/))
 if(times.length){
 let list=times.map(m=>((m[3]||times.at(-1)[3])?(+m[1]%12+((m[3]||times.at(-1)[3])==='pm'?12:0)):+m[1])*60+ +(m[2]||0))
 if(list.length>1?(list[0]<=list[1]?minutes<list[0]||minutes>list[1]:minutes<list[0]&&minutes>list[1]):q.includes('after')?minutes<list[0]:q.includes('before')?minutes>list[0]:hour!==Math.floor(list[0]/60))return false
 for(const m of times)q=q.replace(m[0],' ')
 }
 let words=q.match(/[a-z0-9]+/g)||[]
 let text=[c.title,c.source,units[c.zone].name,c.id,units[c.zone].id,c.at,...c.notes.map(n=>n.txt),c.cctv?'cctv camera van employee':'',c.done?'reviewed':'open'].join(' ').toLowerCase()
 return words.filter(w=>!'show find from at of the a all for before during and on after footage anything activity between around near to me in events event last night incidents incident am pm today'.split(' ').includes(w)).every(w=>text.includes(w.replace(/s$/,'')))
}
function caseItem(c){
 return `<button class="caseItem ${c===current()?'chosen':''}" data-do="case-${c.id}"><img src="${picture(c.zone)}" alt=""><span><b>${title(c)}</b><small>${units[c.zone].name} · ${c.at.slice(0,5)} ET</small></span>${statusBadge(c)}</button>`
}
function statusBadge(c){return c.hold?chip('On hold','blue'):c.done?chip('Reviewed','green'):chip('Open','orange')}
function reviewActions(c){
 return `<div class="actions">${viewer()?'':action('review',c.done?'Reopen':'Mark reviewed','check')+action('export','Export','doc')+ (supervisor()?action('holdcase',c.hold?'Release hold':'Legal hold','shield'):'')}${action('history','History','log')}</div>`
}
function caseResults(){
 let list=cases().filter(matches)
 if(!list.length)return '<div class="panel empty">No matching events. Try a location or another time range.</div>'
 if(!list.includes(current()))activeId=list[0].id
 let c=current()
 return `<div class="caseGrid"><section class="panel list"><div class="between"><h3>Review queue</h3>${chip(list.length+' events')}</div>${list.map(caseItem).join('')}</section>
 <section class="panel caseDetail">${sectionTitle(title(c),desc(c),statusBadge(c))}
 <button data-do="open-${c.id}" class="heroClip"><img src="${clips(c).at(-1).url}" alt=""><span>${I('play',23)} Review playback</span><small>${clips(c).length} feeds · 00:40</small></button>
 ${summary(c)}${c.notes.map(n=>`<p class="noteline">${B('seek-'+n.time,hms(n.time).slice(3),'link')} ${E(n.user)} · ${E(n.txt)}</p>`).join('')}${reviewActions(c)}</section></div>`
}
function incidentPage(){
 return sectionTitle('Incidents','Search by location, event, notes or time in ET.',viewer()?'':action('flag-'+sel,'Tag incident','flag',true))+`<div class="searchrow"><input type="search" id="search" aria-label="Find incidents" value="${E(search)}" placeholder="Search by area or time"><select id="queue" aria-label="Review status">${up(queue,['All','Open','Reviewed','On hold'])}</select></div><button class="trySearch" data-do="example">Try “Show me activity around the ${site?"north slips":"loading docks"} between midnight and 3 AM”</button><div id="results">${caseResults()}</div>`
}

let player
const playerStyle=`
.viewer{background:#0c0e11;color:#f1f4fa;border:1px solid #373a40;overflow:hidden;border-radius:12px}
.angles{display:grid;grid-template-columns:2fr 1fr;gap:3px;background:black}
.angle{background:#15191c;width:100%;position:relative;display:block;aspect-ratio:16/9;overflow:hidden;border:0;padding:0;cursor:crosshair}
.angle:first-child{grid-row:span 2;align-self:center}
.angles.two{grid-template-columns:1fr 1fr}.angles.two .angle{grid-row:1}
.angle img{width:100%;height:100%;object-fit:cover;display:block}
.angle span{position:absolute;bottom:8px;left:9px;background:#11151cdb;padding:4px 8px;border-radius:5px;font:500 13px Arial;color:white}
.angle i{display:block;position:absolute;border:3px solid #ff8345;box-shadow:0 0 0 2px #1116;width:12%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
.transport{padding:15px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.viewer button:not(.angle),.viewer select{background:#272b32;border:none;color:white;border-radius:7px;padding:9px 12px;cursor:pointer;font:500 14px Arial}
.viewer .playbar{width:100%;position:relative;padding:0 0 10px}
.playbar input{cursor:pointer;display:block;padding:0;accent-color:#ff8345;margin:0;width:100%;height:16px}
.viewer .playbar button{position:absolute;top:17px;height:9px;width:9px;border-radius:50%;padding:0;background:#ff8345;transform:translateX(-50%)}
.viewer output{font:14px monospace;color:#d5dae4;margin-right:auto}
.caption{font:14px/1.5 Arial;padding:9px 15px;background:#1d2026;color:#d7dce4}
@media(max-width:850px){.angles,.angles.two{grid-template-columns:1fr 1fr}.angle:first-child,.angles.two .angle:first-child{grid-area:1/1/2/3}.angles.two .angle:last-child{grid-area:2/1/3/3}.angle span{font-size:12px;left:4px;bottom:4px}.transport{gap:7px;padding:10px}.viewer button:not(.angle):not(.tick){padding:9px}.viewer output{font-size:12px}}
`
function mountPlayer(root,data,onPoint,onTick){
 const f=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
 const audio=new Audio(data.audio)
 let raf,t=0,muted=false,speed=1,playing=false,origin=0,offset=0
 const $=selector=>root.querySelector(selector)
 root.innerHTML='<div class="angles '+(data.feeds.length===2?'two':'')+'">'+data.feeds.map((d,i)=>'<button class="angle" aria-label="'+d.name+'"><img draggable="false" alt="" src="'+d.url+'"><span>'+d.name+'</span></button>').join('')+'</div><div class="caption"></div><div class="transport"><div class="playbar"><input aria-label="Playback position" type="range" min="0" max="40" value="0" step=".05"></div><button class="run">Play</button><button class="back">−5s</button><output>00:00 / 00:40</output><select aria-label="Playback speed"><option>0.5×</option><option selected>1×</option><option>1.5×</option><option>2×</option></select><button class="sound">VoIP on</button></div>'
 const views=[...root.querySelectorAll('.angle')]
 views.forEach((v,i)=>{if(!onPoint)v.style.cursor='default';else v.onclick=e=>{pause();let r=v.getBoundingClientRect();onPoint(i,100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)}})
 function draw(){
 const second=Math.floor(t)
 $('input').value=t;$('output').textContent=f(t)+' / 00:40'
 let words=t>=6&&t<11?'Control · Please check the marked area.':t>=13&&t<19?'Patrol · Holding position. Camera on the requested area.':t>=31&&t<36?'Control · We have the video. Continue patrol.':''
 let start=data.at.split(':').reduce((p,c)=>p*60+Number(c),0),n=(start+second)%86400
 $('.caption').textContent=String(Math.floor(n/3600)).padStart(2,'0')+':'+f(n%3600)+' ET  ·  '+(words||'Simulated recording')
 views.forEach((v,k)=>{
 const s=t<13?t:t<31?13:13+(t-31),z=k===2?1:1.08+.018*Math.sin(s*.3)+(k===0?.35*Math.min(1,Math.max(0,(t-8)/5),Math.max(0,(35-t)/4)):0)
 v.firstChild.style.transform='scale('+z+') translateX('+(k===2?0:Math.sin(s*.15+k)*2.5)+'%)'
 v.querySelectorAll('i').forEach(m=>m.remove())
 data.notes.filter(a=>a.src===k&&a.x!=null&&Math.abs(a.time-t)<1.8).forEach(a=>{const m=document.createElement('i');m.style.left=a.x+'%';m.style.top=a.y+'%';v.append(m)})
 })
 if(onTick)onTick(t)
 }
 function pause(){playing=false;audio.pause();cancelAnimationFrame(raf);$('.run').textContent='Play'}
 function seek(value){t=Math.min(40,Math.max(0,value));origin=performance.now();offset=t;audio.currentTime=t;draw()}
 function frame(){
 if(!playing)return
 t=Math.min(40,offset+(performance.now()-origin)*speed/1000)
 if(!audio.paused&&Math.abs(audio.currentTime-t)>.28)audio.currentTime=t
 if(t===40)pause();draw();if(playing)raf=requestAnimationFrame(frame)
 }
 $('.run').onclick=()=>{if(playing){pause();return}seek(t>=40?0:t);playing=true;audio.playbackRate=speed;audio.play().catch(()=>{$('.sound').textContent='Captions only'});$('.run').textContent='Pause';frame()}
 $('.back').onclick=()=>seek(t-5);$('select').onchange=e=>{seek(t);speed=parseFloat(e.target.value);audio.playbackRate=speed}
 $('.sound').onclick=()=>{muted=!muted;audio.muted=muted;$('.sound').textContent=muted?'VoIP off':'VoIP on'}
 $('input').oninput=e=>seek(+e.target.value)
 ;[0,6,13,31,...data.notes.map(n=>n.time)].forEach(n=>{let b=document.createElement('button');b.className='tick';b.title='Jump to '+f(n);b.setAttribute('aria-label',b.title);b.style.left=(1+98*n/40)+'%';b.onclick=()=>seek(n);$('.playbar').append(b)})
 draw()
 return {seek,pause,destroy(){pause();audio.removeAttribute('src');audio.load()}}
}
function stopReplay(){if(player){player.destroy();player=null}}
function setupReplay(){
 const c=current(),resume=seconds
 player=mountPlayer($('viewer'),{feeds:clips(c),notes:c.notes,at:c.at,audio:'radio.mp3'},viewer()?null:(src,x,y)=>addNote(src,x,y),t=>{seconds=t;document.querySelectorAll('[data-stamp]').forEach(el=>el.classList.toggle('now',Math.abs(t-+el.dataset.stamp)<1.7))})
 player.seek(resume)
}
function addNote(src=0,x=null,y=null){
 player?.pause();point={src,x,y,time:Math.floor(seconds)}
 dialogBox('entry','Add annotation',`<p>${clips(current())[src].name} · ${hms(seconds).slice(3)}</p><label>Review note<textarea placeholder="What should the next reviewer see?" maxlength="320" id="annotation" rows="3"></textarea></label>${action('savenote','Save note','check',true)}`);$('annotation').focus()
}
function playbackPage(){
 const c=current()
 let stamps=[...(c.dispatch?[]:transcript).map(([t,txt])=>({time:t,txt,user:t?'Sample VoIP':c.source})),...c.notes].sort((a,b)=>a.time-b.time)
 return sectionTitle('Playback','Synchronized review · ET',`<select id="record" aria-label="Choose incident">${cases().map(d=>`<option value="${d.id}" ${d===c?'selected':''}>#${d.id} · ${title(d)}</option>`).join('')}</select>`)+
 `<div class="reviewGrid"><div><style>${playerStyle}</style><section id="viewer" class="viewer"></section>
 <div class="panel playbackInfo">${sectionTitle(title(c),desc(c),statusBadge(c))}${reviewActions(c)}${summary(c)}</div></div>
 <section class="panel timeline">${sectionTitle('Timeline','Select a timestamp to jump to it.',viewer()?'':action('note','Note','plus'))}
 ${stamps.map(n=>`<button data-do="seek-${n.time}" data-stamp="${n.time}"><time>${hms(n.time).slice(3)}</time><span>${E(n.txt)}<small>${E(n.user)}${n.x!=null?' · '+clips(c)[n.src].name:''}</small></span></button>`).join('')}
 ${note(viewer()?'Read-only review':'Select a point in any camera view to mark it and add a note. The replay uses a sample radio track.')}</section></div>`
}
function openCase(id,t=0){
 activeId=+id;seconds=+t
 if(page==='playback')audit('Opened playback',activeId)
 route('playback')
}
function download(blob,name){
 let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),8000)
}
async function hash(blob){
 const bytes=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
 return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
async function embed(url){
 let r=await fetch(url);if(!r.ok)throw Error();let blob=await r.blob()
 return new Promise((resolve,reject)=>{let f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(blob)})
}
const masks=[[[660,229,28,29],[134,278,44,32]],[[172,281,38,38],[675,219,87,42]],[[379,211,36,39],[147,237,45,32]],[[395,190,38,37],[722,241,45,35]]]
async function masked(d,i){
 const im=new Image();im.src=d.url;await im.decode()
 const canvas=document.createElement('canvas');canvas.width=im.width;canvas.height=im.height;let ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);ctx.fillStyle='#121317'
 for(const [x,y,w,h] of masks[i])ctx.fillRect(x,y,w,h)
 return canvas.toDataURL('image/jpeg',.94)
}
function exportDialog(){
 player?.pause();let c=current()
 dialogBox('entry','Export evidence',`<p>${desc(c)}</p>${note('Includes a self-contained simulated replay, audio, notes, timestamps and access history. The digest verifies the saved file against this browser’s export record.')}
 <label class="check"><input type="checkbox" id="redact" ${profile().redact||!supervisor()?'checked':''} ${!supervisor()||!c.cctv?'disabled':''}>Mask marked CCTV faces and plates</label>
 ${note(c.cctv?'Uses preset regions on the sample CCTV frame. Other views and notes are unchanged.':'No CCTV source in this recording.')}
 <div id="redactPreview"></div>${action('savefile','Download HTML evidence','doc',true)}
 <div id="verifyResult" role="status"></div><hr><label>Verify a previous export<input type="file" id="checkfile" accept=".html"></label><div id="verify"></div>`)
 showMask()
}
async function showMask(){
 const c=current();if(!c.cctv)return
 const d=clips(c)[2],el=$('redactPreview'),red=$('redact').checked
 let url=red?await masked(d,c.zone):d.url
 if($('redact')?.checked===red)el.innerHTML=`<img alt="CCTV export preview" src="${url}">`
}
async function exportCase(b){
 const c=current(),red=$('redact').checked&&c.cctv,idx=site,by=user,stamp=time(),output=$('verifyResult')
 b.disabled=true
 try{
 const feeds=await Promise.all(clips(c).map(async(d,i)=>({name:d.name,url:red&&i===2?await masked(d,c.zone):await embed(d.url)})))
 const data={feeds,notes:c.notes,at:c.at,audio:await embed('radio.mp3')}
 if(site!==idx||by!==user||!b.isConnected)return
 let html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Review #${c.id}</title><style>body{font:16px/1.5 system-ui;background:#101216;color:white;margin:3vw auto;padding:0 4vw;max-width:1050px}small,time{color:#adb8c9;display:block}p{overflow-wrap:anywhere}.auditList div{margin-top:10px;border-top:1px solid #444}.auditList time{display:inline-block}${playerStyle}</style>
 <body><b>${E(profile().brand)} · ${property().title} · DEMO</b><h1>${title(c)}</h1><p>${desc(c)} · ${c.done?'Reviewed':'Open'} · ${c.hold?'Legal hold':'Standard retention'}</p>
 <div class="viewer"></div><p>Exported by ${by} · ${localDate()} ${stamp} ET · ${red?'Sample CCTV masks applied':'No masks applied'}. Simulated footage and audio.</p>
 <h2>Annotations</h2>${c.notes.map(n=>`<p>${hms(n.time).slice(3)} · ${feeds[n.src].name} · ${E(n.user)} · ${E(n.txt)}</p>`).join('')||'No notes.'}${auditList(c.id)}
 <script>(${mountPlayer.toString()})(document.querySelector('.viewer'),${JSON.stringify(data).replaceAll('<',String.fromCharCode(92)+'u003c')})</script></body></html>`
 let blob=new Blob([html],{type:'text/html'}),digest=await hash(blob)
 if(site!==idx||user!==by||!b.isConnected)return
 c.actions.push(digest);audit('Exported evidence · '+(red?'CCTV masked':'No masks'),c.id)
 download(blob,'IRG-'+c.id+'-'+digest.slice(0,8)+'.html')
 output.innerHTML=note('SHA-256 · '+digest,'digest')
 }catch{output.textContent='Could not prepare the export. Please retry.'}finally{b.disabled=false}
}

function stats(items){return '<div class="stats">'+items.map(([k,n,s,ico])=>`<div class="panel"><div class="between"><small>${k}</small>${I(ico)}</div><strong>${n}</strong><small>${s}</small></div>`).join('')+'</div>'}
function patrols(day=0){
 return Array.from({length:36},(_,k)=>{
 const i=(k%3?2:0)+Math.floor(k/3)%2,start=(18*60+k*20)%1440
 const missing=(k===14||site&&k===9)&&day%2===0
 return {i,k,at:hms(start*60).slice(0,5),date:localDate(day+(start>=1080?1:0)),miss:!!missing,count:missing?3:4}
 })
}
function patrolPage(){
 const rows=patrols(),missed=rows.filter(r=>r.miss).length
 return sectionTitle('Patrols','Last overnight shift · 18:00 – 06:00 ET',`<select id="patrolfilter" aria-label="Filter patrols">${up(patrolTab,['All','Air','Ground','Missed checkpoint'])}</select>`)+
 stats([['Completed',36-missed+' / 36','Scheduled routes','shield'],['Air patrols','12','Two drones','air'],['Ground patrols','24','Two robots','ground'],['Missed checkpoints',missed,'Select a route to review','flag']])+
 `<div class="panel patrolRows"><div class="tableTitle"><b>Departure</b><b>Unit</b><b>Route</b><b>Checkpoints</b><b>Status</b></div>
 ${rows.reverse().filter(r=>patrolTab==='All'||patrolTab.toLowerCase()===units[r.i].type||patrolTab==='Missed checkpoint'&&r.miss).map(r=>`<button data-do="patrol-${r.k}"><span>${r.at} ET</span><span>${I(units[r.i].type)} ${units[r.i].id}</span><span>${units[r.i].name}</span><span>${r.count} / 4</span><span>${chip(r.miss?(profile().patrolNotes[r.k]?'Reviewed':'Partial'):'Complete',r.miss?'orange':'green')}</span></button>`).join('')}</div>`
}
function openRoute(k){
 let r=patrols()[k],u=units[r.i]
 dialogBox('entry','Patrol detail',`<p>${r.date} · ${r.at} ET · ${u.id}</p>${person(u)}<hr>
 ${['Departure','Access point',u.name,'Return'].map((n,i)=>`<div class="between step"><span>${n}</span>${r.miss&&i===2?chip('Missed','orange'):chip('Checked','green')}</div>`).join('')}
 <hr>${profile().patrolNotes[k]?note(E(profile().patrolNotes[k])):''}
 ${!viewer()?`<label>Review note<textarea id="patrolNote" maxlength="320" rows="2"></textarea></label>${action('reviewroute-'+k,'Save review','check',true)}`:''}
 ${action('routeevents-'+r.i,'View location incidents','flag')}`)
}
function night(n){
 const day=localDate(n)
 return cases().filter(c=>c.day===day&&c.at<'06:00:00'||c.day===localDate(n+1)&&c.at>='18:00:00')
}
function numbers(day){
 const rows=patrols(day),events=night(day),miss=rows.reduce((a,b)=>a+4-b.count,0)
 return {complete:36-miss,miss,cover:(98.7-day%5*.6-site*1.1).toFixed(1),uptime:(99.3-day%4*.3-site*.1).toFixed(1),delay:47+day%6+site*3,ack:8+day%4,events}
}
function graph(values,title,suffix){
 const max=Math.max(...values,1)
 return `<div class="panel chart"><h2>${title}</h2><div class="bars">${values.map((v,i)=>`<div><button data-do="bar-${values.length-1-i}" title="${localDate(values.length-1-i)} · ${v}${suffix}" style="height:${Math.max(2,v/max*85)}%"><span>${v}</span></button><small>${localDate(values.length-1-i).slice(-2)}</small></div>`).join('')}</div>${note('Overnight shifts · Select a bar for the daily report.')}</div>`
}
function analyticsPage(){
 const days=Array.from({length:range},(_,i)=>numbers(range-i-1)),mean=(k,p=1)=>(days.reduce((a,d)=>a+Number(d[k]),0)/range).toFixed(p)
 return sectionTitle('Analytics','Overnight shifts · '+labelDate(localDate(range-1))+' – '+labelDate(localDate()),`<select id="range" aria-label="Analytics period"><option value="7">7 nights</option><option value="14" ${range===14?'selected':''}>14 nights</option></select>`)+
 stats([['Coverage',mean('cover')+'%','Average area observed','map'],['Alarm to video',mean('delay')+'s','Average time to first feed','camera'],['Acknowledgment',mean('ack')+'s','Average operator response','headset'],['Fleet uptime',mean('uptime')+'%',((100-mean('uptime'))*range*12/100).toFixed(1)+' h average downtime per unit','air']])+
 `<div class="split">${graph(days.map(d=>d.events.length),'Incident trend',' events')}${graph(days.map(d=>d.delay),'Alarm to video',' seconds')}
 <div class="panel"><h2>Patrol completion</h2>${[['Routes completed',days.reduce((a,d)=>a+d.complete,0),36*range],['Checkpoints reached',days.reduce((a,d)=>a+144-d.miss,0),144*range]].map(([k,a,b])=>`<div class="meter"><div class="between">${k}<small>${a} / ${b}</small></div><progress max="${b}" value="${a}"></progress></div>`).join('')}</div>
 <div class="panel heat"><h2>Patrol coverage</h2>${note('Compare patrol frequency and uncovered areas on the property map.') }${action('heatmap','Open heatmap','map')}</div></div>`
}
function reportsPage(){
 const d=numbers(shift),l=d.events
 return sectionTitle('Daily reports','Local demo · Report prepared on opening after '+profile().schedule+' ET.',`<select id="shift" aria-label="Report date">${Array.from({length:14},(_,i)=>`<option value="${i}" ${shift===i?'selected':''}>${labelDate(localDate(i))}</option>`).join('')}</select>`+(supervisor()?action('schedule','Schedule','gear'):'')+(!viewer()?action('print','Print / PDF','doc',true):''))+
 `<section class="panel report"><div class="between"><div><small>${E(profile().brand)} &nbsp; / &nbsp; ${property().title}</small><h2>Overnight summary</h2>${note(labelDate(localDate(shift+1))+' 18:00 – '+labelDate(localDate(shift))+' 06:00 ET')}</div>${chip('Demo report','orange')}</div>
 <div class="rmetrics">${[['Aerial patrols',12],['Ground patrols',24],['Routes completed',d.complete+' / 36'],['Missed checkpoints',d.miss],['Property coverage',d.cover+'%'],['Alarm activations',l.filter(c=>c.source==='Alarm').length],['Average time to video',d.delay+' seconds'],['Operator response',d.ack+' seconds'],['Fleet availability',d.uptime+'%'],['Awaiting review',l.filter(c=>!c.done).length]].map(([k,n])=>`<div class="between"><span>${k}</span><b>${n}</b></div>`).join('')}</div>
 <h2>Shift incidents</h2>${l.map(c=>`<button class="reportLink" data-do="open-${c.id}"><span>${I('play')} ${c.at} · ${title(c)}<small>#${c.id} · ${units[c.zone].name}</small></span>${statusBadge(c)}</button>`).join('')||note('No retained incidents during this shift.')}
 ${note('All times Eastern · Fictional operations data · Demo only')}</section>`
}
function fleetPage(){
 return sectionTitle('Fleet','Two drones and two autonomous ground robots',action('weather','Flight outlook','cloud'))+`<div class="split">
 ${units.map((u,i)=>`<article class="panel fleet"><div class="between"><h2>${I(u.type,23)}${u.id}</h2>${chip(dxStatus(i)||(u.hold?'Holding':i<2?'In flight':'On patrol'),'green')}</div>
 <img src="${picture(i)}" alt="">${person(u)}
 <div class="meter"><div class="between">Battery<small>${u.power}%</small></div><progress value="${u.power}" max="100"></progress></div>
 <div class="between step"><small>Location</small>${u.name}</div><div class="between step"><small>Last shift downtime</small>${[4,6,5,5][i]+(site&&i<2?1:0)} min</div>
 <div class="actions">${action('returnfeed-'+i,'Live view','camera')+action('routeevents-'+i,'Incidents','flag')}</div></article>`).join('')}</div>`
}
function settingsPage(){
 const p=profile(),lock=supervisor()?'':'disabled'
 return sectionTitle('Workspace settings',user+' · '+role()+' · Demo configuration saved in this tab.',action('account','Switch role','shield'))+`<div class="split">
 <div class="panel form"><h2>Property settings</h2><fieldset ${lock}>
 <label>Agency name or initials<input id="brand" maxlength="18" value="${E(p.brand)}"></label>
 <label>Recording retention in days<select id="retention">${up(p.retain,[7,14,30,60,90])}</select></label>
 ${note('Days to keep local demo records. Cases on legal hold are preserved when the demo rolls over to a new day.')}
 <label>Daily report time · ET<input id="daily" type="time" min="06:00" value="${p.schedule}"></label>
 <label class="check"><input type="checkbox" id="privacy" ${p.redact?'checked':''}>Mask CCTV exports by default</label>
 ${action('saveconfig','Save settings','check',true)}</fieldset></div>
 <div class="panel form"><h2>Demo integrations</h2>${note('Toggle local sample data. No network connection to a security system.')}
 ${[['alarms','Alarm panel','Existing system · ' +alarmSources[drill().source][0]+''],['camera','Video management system',site?'No sample cameras at this property':'Four fixed cameras · CCTV in new reviews']].map(([k,label,sub])=>`<div class="connector"><b>${label}</b>${note(sub)}<button class="secondary op" data-do="toggle-${k}" ${lock||site&&k==='camera'?'disabled':''}>${p[k]?'Disconnect':'Connect'}</button></div>`).join('')}
 ${action('goto-dispatch','Alarm dispatch','cross')}
 ${p.camera?action('cctv','Open CCTV','camera'):''}
 <hr><h3>Demo roles</h3>${note('Jordan Davis · Supervisor, settings and legal holds')+note('Sam Rivera · Officer, review and masked export')+note('Alex Morgan · Viewer, read-only access')}
 ${action('audit','Access history','log')}</div></div>`
}
function recordHistory(){
 dialogBox('info','Evidence history',note(desc(current()))+auditList(current().id))
}
function switchSite(i){
 if(site===i){hide();return}
 audit('Switched property');userSession++;site=i;sessionStorage.setItem("irgProperty",String(i));unpin();filter='all';sel=0;wall=false;events.length=0;alertId=null;seconds=0;shift=0;layer="Coverage";activeId=current().id;setUnits()
 units.forEach(u=>log(u,u.type,'Patrol started',u.name,10-u.i))
 seen=false;search='';queue='All';audit('Opened property');route('feeds')
}
function weather(){
 dialogBox('info','Weather & flight outlook',`<p>${property().town} · Demo weather</p>
 <h2>${I('cloud',25)}${property().temp}°F · Partly cloudy</h2>
 ${[['Wind',property().wind+' mph NW'],['Gusts',property().wind+6+' mph'],['Visibility','9 mi'],['Air units','2 in flight'],['Next hour',site?'Wind advisory':'No demo alerts']].map(([k,v])=>`<div class="step between"><small>${k}</small>${v}</div>`).join('')}
 ${note('Simulated conditions only. The pilot makes flight decisions using current operational information.') }`)
}

document.addEventListener('input',e=>{
 if(e.target.id==='search'){search=e.target.value;$('results').innerHTML=caseResults()}
})
document.addEventListener('change',async e=>{
 const el=e.target,n=el.value
 switch(el.id){
 case 'record':openCase(+n);break
 case 'queue':queue=n;$('results').innerHTML=caseResults();break
 case 'patrolfilter':patrolTab=n;bodyView();break
 case 'range':range=+n;bodyView();break
 case 'shift':shift=+n;bodyView();break
 case 'redact':showMask();break
 case 'checkfile':{
 let f=el.files[0];if(!f)return;const dest=$('verify'),c=current()
 if(f.size>15000000){dest.textContent='File exceeds demo size limit.';return}
 const result=c.actions.includes(await hash(f))
 dest.textContent=result?'Verified · Exact match to a local export.':'No matching digest for this incident.'
 audit(result?'Verified export':'Unmatched file check',c.id);break}
 }
})
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(!b)return
 let [a,x]=b.dataset.do.split('-'),i=+x,c=current(),p=profile()
 if(viewer()&&['call','urgent','chat','req','priority','options','trigger','marknow','flag','alarm','review','note','savenote','export','savefile','print','reviewroute'].includes(a)){e.preventDefault();e.stopImmediatePropagation();notify('Viewer account · Read only');return}
 if(!supervisor()&&['holdcase','confirmhold','saveconfig','toggle','schedule'].includes(a))return
 switch(a){
 case 'sections':dialogBox('info','Sections',Object.entries(navItems).map(([k,[name,ico]])=>action('goto-'+k,name,ico)).join('')+action('goto-settings','Settings','gear'));break
 case 'goto':route(x);break
 case 'settings':route('settings');break
 case 'audit':route('activity');break
 case 'history':recordHistory();break
 case 'switchsite':dialogBox('info','Select property',sites.map((s,k)=>action('property-'+k,s.title,k===site?'check':'pin')).join(''));break
 case 'property':switchSite(i);break
 case 'heat':units[i].thermal=!units[i].thermal;bodyView();if(pinned===i)pin(i);break
 case 'pip':pin(i);break
 case 'unpin':unpin();break
 case 'returnfeed':unpin();jumpFeed(i);break
 case 'layer':layer=x;bodyView();break
 case 'heatmap':layer='Heatmap';filter='all';route('map');break
 case 'guard':dialogBox('info','Guard 1',note('Simulated location · On foot · Last update '+time()+' ET')+action('returnfeed-2','View nearby robot','ground'));break
 case 'weather':weather();break
 case 'alarm':if(drill().status==='returning'){route('dispatch');break}if(!p.alarms){dialogBox('info','Alarm panel offline',note('Connect the simulated alarm panel in settings.')+action('settings','Open settings'));break}newIncident(sel,true);break
 case 'flag':newIncident(i,false);break
 case 'trigger':record(true);break
 case 'marknow':record(false);break
 case 'dismiss':alertId=null;bodyView();break
 case 'example':search='Show me activity around the '+(site?'north slips':'loading docks')+' between midnight and 3 AM';queue='All';bodyView();break
 case 'case':activeId=i;audit('Viewed case',i);$('results').innerHTML=caseResults();if(matchMedia('(max-width:850px)').matches)document.querySelector('.caseDetail').scrollIntoView({block:'start'});break
 case 'open':openCase(i);break
 case 'seek':if(page==='playback')player.seek(i);else openCase(c.id,i);break
 case 'note':addNote();break
 case 'savenote':{
 let txt=$('annotation').value.trim();if(!txt){$('annotation').focus();return}
 c.notes.push({...point,user,txt});audit('Added annotation',c.id);hide();bodyView();break}
 case 'review':c.done=!c.done;audit(c.done?'Marked reviewed':'Reopened',c.id);if(c.done&&alertId===c.id)alertId=null;bodyView();notify('Incident #'+c.id+(c.done?' reviewed':' reopened'));break
 case 'holdcase':player?.pause();dialogBox('info',c.hold?'Release legal hold?':'Preserve this recording?',note('Incident #'+c.id+(c.hold?' will follow the normal retention period.':' will be excluded from simulated retention cleanup. This is a local demo, not a legal archive.'))+action('confirmhold',c.hold?'Release hold':'Place legal hold','shield',true));break
 case 'confirmhold':c.hold=!c.hold;audit(c.hold?'Applied legal hold':'Released legal hold',c.id);hide();bodyView();break
 case 'export':exportDialog();break
 case 'savefile':exportCase(b);break
 case 'patrol':openRoute(i);break
 case 'reviewroute':if(!$('patrolNote').value.trim()){$('patrolNote').focus();return}p.patrolNotes[i]=user+' · '+$('patrolNote').value.trim();audit('Reviewed patrol '+(i+1));hide();bodyView();break
 case 'routeevents':route('incidents');search=units[i].name;queue='All';bodyView();break
 case 'bar':shift=i;route('reports');break
 case 'schedule':route('settings');$('daily').focus();break
 case 'print':audit('Opened print view for '+localDate(shift));window.print();break
 case 'toggle':p[x]=!p[x];audit(x+' integration '+(p[x]?'enabled':'disabled'));bodyView();break
 case 'cctv':dialogBox('monitor','Fixed cameras · Demo',`<div class="camGrid">${units.map(u=>`<button data-do="routeevents-${u.i}"><img src="cam${u.i}.webp" alt="">${u.name} · Events</button>`).join('')}</div>`);break
 case 'saveconfig':if(!$('daily').value||!$('daily').reportValidity())return;p.brand=$('brand').value.trim()||'IRG';p.schedule=$('daily').value;p.retain=+$('retention').value;p.redact=$('privacy').checked;audit('Updated workspace settings');render();notify('Settings saved in this tab');break
 }
},true)
function generateDaily(){
 const p=profile()
 if(p.lastDaily!==localDate()&&time().slice(0,5)>=p.schedule){p.lastDaily=localDate();audit('Daily report prepared');if(logged){log(units[0],'doc','Daily report ready',localDate())}}
}
for(const [idx,p] of config.entries()){
 if(!p.archiveSeed){
 let id=Math.min(...p.cases.map(c=>c.id))
 for(let day=1;day<14;day++){
 const count=[3,5,2,7,3,4,1,4,3,5,2,6,4][day-1]
 for(let k=0;k<count;k++){
 let c={...p.cases[(k+day)%6],id:--id,day:localDate(day),at:hms(20400-2700*k+day*8),done:true,hold:false,actions:[],notes:[]}
 p.cases.push(c)
 }
 }
 p.archiveSeed=true
 }
}
const prevPanel=panel
panel=function(){
 prevPanel()
 if(viewer()){
 $('comms').innerHTML='<h2>Connected units</h2>'+unitSelect(chosen())+person(chosen())+'<hr>'+note('Viewer · Calls and requests are disabled.')+action('account','Switch role')
 $('mobile').innerHTML=action('account','Read only · Switch role','shield')
 }
}
const remembered=sessionStorage.getItem('irgRole')
if(['Jordan Davis','Sam Rivera','Alex Morgan'].includes(remembered))user=remembered
if(remembered==='signedout')logged=false
setUnits();activeId=current().id;save()
if(logged&&location.hash!=='#signin')audit('Opened dashboard')
navigate();generateDaily();setInterval(generateDaily,60000)

