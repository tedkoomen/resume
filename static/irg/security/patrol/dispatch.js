
const dx=DispatchEngine
const drill=()=>profile().dispatch??=dx.init(site)
const dxConditions={clear:'Normal conditions',wind:'High wind',rain:'Rain',restricted:'Airspace restricted',busy:'Pilots busy',offline:'Dock offline',battery:'Low drone batteries',ground:'Ground crew busy'}
const dxLabel={idle:'Ready for alarm',review:'Awaiting review',launch:'Deploying',moving:'En route',onsite:'On scene',returning:'Returning',closed:'Response closed'}
const dButton=(k,t,ico='',style='secondary',off=false)=>`<button type="button" class="${style}" data-dx="${k}" ${off?'disabled':''}>${ico?I(ico,17):''}${t}</button>`
const dOpt=(k,t,value)=>`<option value="${k}" ${String(value)===String(k)?'selected':''}>${t}</option>`
function dTrace(s){
 const z=dx.zones(s.site)
 return [...s.hits.slice(-6).map(h=>z[h.i].code)].join(' · ')
}
function dMap(s){
 const z=dx.zones(site),sel=dx.target(s),a=dx.assess(s),unit=s.unit??a.choice?.i,home=dx.bases[unit],has=s.unit!==null,active=!dx.locked(s),returning=s.status==='returning'
 const pos=has&&!returning&&active?s.location:home
 const xy=p=>[p[0]*10,p[1]*6].join(',')
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const route=(p,q,color,dash)=>`<path d="M${xy(p)} L${xy(q)}" stroke="${color}" fill="none" stroke-width="3" stroke-dasharray="${dash}" />`
 const path=has&&active?route(returning?s.location:s.origin,pos,'#6fe1c4',returning?'9 6':''):''
 const time=Date.now()-s.since
 const moving=active&&['moving','returning'].includes(s.status)
 const marker=(p,c,html)=>`<div class="dx-marker ${c}" style="left:${p[0]}%;top:${p[1]}%">${html}</div>`
 const clipped=active&&has&&s.approved!==sel&&!returning
 const proposed=(!has||clipped||!active)&&pos?route(pos,z[sel].pos,'#ff995b','10 8'):''
 const trail=s.hits.slice(-5).map(h=>xy(z[h.i].pin)).join(' ')
 const start=returning?s.location:s.origin
 const duration=returning?5000:6000
 const currentPos=moving?pos.map((v,i)=>start[i]+(v-start[i])*Math.min(1,time/duration)):s.status==='launch'?home:pos
 const assignments=dx.bases.map((p,i)=>i===unit?'':marker(p,'dx-base',I(i<2?'air':'ground',17))).join('')
 const fleetMark=unit!=null?`<div class="dx-marker dx-selected" style="left:${currentPos[0]}%;top:${currentPos[1]}%;--mx:${pos[0]}%;--my:${pos[1]}%;${moving?'animation:dxmove '+Math.max(0,duration-time)+'ms linear forwards':''}">${I(unit<2?'air':'ground',21)}</div>`:''
 return `<div class="dx-map">
 <svg class="dx-plan" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
 <defs>
  <pattern id="dxLines" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#b5c9dc" opacity=".065" fill="none"/></pattern>
  <pattern id="dxRoof" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#38444e"/><path d="M0 2H14" stroke="#8498ab" opacity=".19"/></pattern>
  <pattern id="dxLot" width="28" height="110" patternUnits="userSpaceOnUse"><path d="M0 0v45h28M0 65v45m0-45h28" stroke="#82939f" stroke-width="2" opacity=".5" fill="none"/></pattern>
  <pattern id="dxSea" width="48" height="15" patternUnits="userSpaceOnUse"><rect width="48" height="15" fill="#142f42"/><path d="M0 8Q12 1 24 8T48 8" fill="none" stroke="#38708a" opacity=".32"/></pattern>
 </defs>
 <rect width="1000" height="600" fill="#182625"/>
 ${repeat(115,i=>`<circle cx="${(i*113)%1000}" cy="${i%2?(i*67)%91:492+(i*13)%108}" r="${9+i%13}" fill="${['#213432','#233936','#223130'][i%3]}"/>`)}
 <rect x="63" y="62" width="875" height="469" rx="25" fill="#1e292e" stroke="#648880" stroke-width="2" stroke-dasharray="8 6"/>
 <path d="M-30 577H1040 M430 579V465H865V153H240V465H432M870 315H1040" fill="none" stroke="#333e45" stroke-width="48" stroke-linejoin="round"/>
 <path d="M-30 577H1040 M430 579V465H865V153H240V465H432M870 315H1040" fill="none" stroke="#7e8b92" opacity=".6" stroke-width="2" stroke-dasharray="14 12"/>
 <rect x="84" y="170" width="115" height="232" fill="url(#dxLot)"/>
 ${repeat(12,i=>`<rect x="${91+i%4*28}" y="${176+Math.floor(i/4)*110}" width="13" height="31" rx="3" fill="${['#59707b','#374552','#74828b'][i%3]}"/>`)}
 ${site?`<rect x="0" width="1000" height="200" fill="url(#dxSea)"/>${repeat(8,i=>`<path d="M${80+i*120} 35v167" stroke="#57666a" stroke-width="13"/><rect x="${95+i*120}" y="80" width="22" height="79" rx="10" fill="#91a2a9"/>`)}`:`<rect x="547" y="174" width="256" height="106" fill="url(#dxLot)"/>${repeat(8,i=>`<rect x="${550+i*32}" y="${181+(i%3)*7}" width="20" height="69" rx="3" fill="#72838d" stroke="#13212a" stroke-width="2"/>`)}`}
 ${[[321,208,188,194],[529,278,236,124],[584,493,174,40]].map(([x,y,w,h],i)=>`<rect x="${x+9}" y="${y+13}" width="${w}" height="${h}" fill="#101a21"/><rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="#586a78" stroke-width="2" fill="url(#dxRoof)"/>${repeat(4,j=>`<rect x="${x+13+24*j}" y="${y+12}" width="16" height="14" fill="#25323d" stroke="#687680"/>`)}`).join('')}
 <rect width="1000" height="600" fill="url(#dxLines)"/>
 <polyline points="${trail}" stroke="#ffac70" stroke-width="2" stroke-dasharray="3 7" fill="none"/>
 ${path+proposed}${route(z[sel].pin,z[sel].pos,'#f5af7a','4 4')}
 </svg>
 ${assignments+fleetMark}
 ${marker(z[sel].pos,'dx-target',I('cross',25))}
 ${z.map((v,i)=>`<button type="button" data-dx="zone:${i}" aria-label="${v.code} ${v.name}" title="${v.name} · ${v.type}" aria-pressed="${s.zone===i}" class="dx-pin ${s.zone===i?'picked':active&&s.hits.some(h=>h.i===i)?'hit':''}" style="left:${v.pin[0]}%;top:${v.pin[1]}%" ${viewer()||returning?'disabled':''}>${v.code}<span>${v.name}</span></button>`).join('')}
 <div class="dx-north">N<svg width="16" height="22" viewBox="0 0 16 22"><path fill="currentColor" d="M8 1 16 21 8 16 0 21Z"/></svg></div>
 </div>`
}


function dispatchPage(){
 const s=drill(),z=dx.zones(site),aim=z[dx.target(s)],sensor=z[s.zone],a=dx.assess(s),active=!dx.locked(s),has=s.unit!==null&&active,returning=s.status==='returning',retarget=has&&s.approved!==dx.target(s)&&!returning
 const v=has?a.vehicles[s.unit]:a.choice,available=profile().alarms,on=active||s.status==='closed'
 const view=has?z[s.approved]:aim
 const reason=returning?'The operator recalled the unit. Follow its return on the map.':retarget?'The current route stays in place until the operator accepts the new point.':has?'Monitoring '+view.point+'. Select another sensor to simulate a related alarm.':a.reason
 const title=returning?'Returning to base':retarget?'New location proposed':has?view.point:aim.point
 const count=new Set(s.hits.map(h=>h.i)).size
 const common=s.source==='general'
 const step=has?['launch','moving'].includes(s.status)?2:returning?4:3:active?1:on?4:0
 return `<div class="dx">
 <div class="dx-heading">
 <div><h2>Alarm dispatch ${chip('Simulation','orange')}</h2>
 <div class="dx-desc">${viewer()?'Read-only view of simulated responses.':active?s.seq?'Following alarms from the same property. Review after the third signal.':'Select a sensor to add an alarm to this incident.':common?'A common relay requires manual zone confirmation.':'Choose a sensor or run the three-alarm scenario.'}</div></div>
 <div class="actions">${dButton('settings','Scenario settings','gear')}${!viewer()&&!active&&!common?dButton('run','Run scenario','play','primary',!available):''}${on?dButton('review','Review #'+s.id,'log'):''}</div></div>
 ${!available?`<div class="dx-block">Alarm panel offline. ${action('settings','View integrations','gear')}</div>`:''}
 <div class="dx-grid">
 <section class="panel dx-sensors"><div class="dx-strip"><h3>${I('map')} Sensor map</h3>${chip(active?count+' of 5 triggered':'5 zones',active?'orange':'')}</div>
 ${dMap(s)}
 <div class="dx-legend"><span>${I('air')} Air unit</span><span>${I('ground')} Ground unit</span><span>${I('cross')} Observation point</span></div>
 <div class="dx-provider"><div><b>Existing alarm system</b><small>${alarmSources[s.source][0]} · ${common?'Site only':'Zone detection'} · Demo</small></div><div class="dx-tools">${available&&!viewer()&&!returning?dButton('signal','Test input','signal','link'):''}${dButton('settings','Configure','gear','link')}</div></div>
 <div class="dx-inputs">
 <label>${common?"Location to confirm":"Test sensor"}<select id="dx-zone" ${viewer()||returning?'disabled':''}>${z.map((v,i)=>dOpt(i,v.code+' · '+v.name,s.zone)).join('')}</select></label>
 ${!viewer()?dButton('trigger',common?'Test relay':active?'Repeat alarm':'Trigger alarm','siren',active?'secondary':'primary',!available||returning):''}
 </div></section>
 <section class="panel dx-decision">
 <div class="dx-strip"><h3>${I('wave')} Dispatch agent</h3>${chip(s.seq?'Scenario running':dxLabel[s.status],active?'orange':'')}</div>
 <div class="dx-inner">
 <div class="dx-preview ${s.thermal?'thermal':''}"><img alt="Simulated camera view near ${view.point}" src="${picture(view.feed)}"><span>${units[view.feed].name} · ${s.thermal?'Thermal sim':'Sample'}</span>${dButton('heat',s.thermal?'Color':'Thermal','temp','dx-temp')}</div>
 <div class="dx-sub">${on&&active?'#'+s.id+' · Level '+Math.min(5,2+count)+'/5 · ':''}${sensor.code} · ${sensor.type}</div>
 <h2>${title}</h2><p>${E(reason)}</p>
 ${!has?`<label>Response unit<select id="dx-unit" ${viewer()?'disabled':''}>${dOpt('auto','Auto · '+(v?v.name:'No unit ready'),s.requested)}${a.vehicles.map(v=>dOpt(v.i,v.name+' · '+v.battery+'% · '+v.why,s.requested)).join('')}</select></label>`:`<div class="dx-crew">${avatar(units[v.i])}<div>${v.name} · ${units[v.i].operator}<small>${v.air?'FlightHub 2':'Ground controller'} · ${v.battery}%</small></div>${viewer()?'':dButton('call','Call','phone')}</div>`}
 ${dButton('checks',(a.checks.every(c=>c[2])?'Flight checks passed':'Flight unavailable')+' · '+dxConditions[s.condition],a.checks.every(c=>c[2])?'check':'cloud','dx-check '+(a.checks.every(c=>c[2])?'pass':'fail'))}
 <div class="dx-buttons">
 ${!active?dButton('feed','View nearby feed','camera'):viewer()?dButton('feed','View feed','camera'):returning?dButton('feed','Watch feed','camera'):has&&!retarget?dButton('feed','Watch feed','camera','primary')+dButton('return','Recall','pin','secondary',!supervisor()):dButton('approve',s.seq?'Receiving alarms…':!supervisor()?'Supervisor review needed':!v?'Dispatch blocked':retarget?'Review reroute':v.air?'Pilot review':'Operator review','shield','primary',s.seq||!supervisor()||!v||!v.ok||!available)+dButton(has?'return':'end',has?'Recall':'Decline','','secondary',!supervisor())}
 </div>
 ${s.seq&&!viewer()?dButton('pause','Stop automatic alarms','stop','link'):''}
 </div></section>
 <section class="panel dx-log">
 <div class="dx-strip"><h3>${I('log')} Incident timeline</h3>${on?dButton('packet','Dispatch data','doc','link'):chip('ET')}</div>
 <div class="dx-steps">${['Alarm','Review','En route','On scene','Closed'].map((l,i)=>`<span class="${step===i?'now':step>i&&s.approved!==null?'past':''}">${l}</span>`).join('')}</div>
 ${s.history.length?s.history.slice().reverse().map(h=>`<div class="dx-event"><time>${time(h.at)}</time><b>${E(h.by)}</b><span>${E(h.text)}</span></div>`).join(''):`<p>Waiting for the first alarm. Sensor events, checks and operator decisions will appear here.</p>`}
 </section></div>
 <small class="dx-disclaimer">Training console · Sample imagery and conditions. All events stay in this browser. No real equipment is connected.</small>
 </div>`
}
function dxRefresh(){
 if(!logged)return
 if(page==='dispatch')bodyView()
 if(['fleet','map','feeds','incidents'].includes(page))bodyView()
}
function dxRecord(s){
 const c=cases().find(c=>c.id===s.id)
 if(!c)return
 const z=dx.zones(s.site),dest=z[s.approved??dx.target(s)]
 c.zone=dest.feed
 c.dispatch={status:s.status,trail:dTrace(s),location:dest.point,vehicle:s.unit!==null?units[s.unit].id:'',sent:s.packets.length,packets:s.packets}
 c.notes=c.notes.filter(n=>!n.dispatch)
 for(const h of s.history)c.notes.push({time:Math.min(40,Math.floor((h.at-s.start)/1000)),txt:time(h.at)+' · '+h.text,user:h.by,src:0,dispatch:true})
 for(const h of s.history.slice(s.synced))profile().audits.unshift({user:h.by,at:time(h.at),day:localDate(),text:h.text,id:c.id})
 s.synced=s.history.length
 save()
}
function dxAlarm(i,sequence=false,custom={}){
 const s=drill()
 if(!profile().alarms||viewer()||s.status==='returning')return
 const fresh=dx.locked(s),now=Date.now(),z=dx.zones(site)
 const raw=fixture(s,i),zone=custom.manual?-1:identify(s,raw)
 if(zone===-2)return
 if(zone===-1&&!custom.manual){dxUnmapped(s,i);return}
 if(zone>=0)i=zone
 if(!dx.alert(s,i,now,zone===-1?'Manual confirmation':alarmSources[s.source][0],sequence))return
 if(zone===-1&&s.hits.at(-1)?.at===now)s.hits.at(-1).raw={site:siteKey(s),reason:s.source==='general'?'No zone provided':'Unmapped source',confirmed:z[i].code}
 if(zone===-1)dx.log(s,now,'Site alarm only · zone confirmed by security',user)
 if(fresh){
  s.id=Math.max(0,...cases().map(c=>c.id))+1;s.synced=0
  const c={id:s.id,zone:z[i].feed,title:custom.title||z[i].name+' alarm',source:'Alarm',at:time(),day:localDate(),notes:[],hold:false,done:false,cctv:profile().camera&&!site,actions:[],manual:true,startMs:now}
  cases().unshift(c)
 }
 if(custom.text)dx.log(s,now,custom.text,user)
 if(custom.title&&!fresh)dx.log(s,now,custom.title,user)
 if(fresh)dx.log(s,now,dx.assess(s).reason,'Readiness')
 activeId=alertId=s.id;seconds=0
 dxRecord(s);log(units[z[i].feed],'cross',z[i].name+' alarm',z[i].type)
 if(page!=='dispatch')route('dispatch');else dxRefresh()
 if(fresh&&matchMedia('(max-width:800px)').matches)document.querySelector('.dx-decision').scrollIntoView({block:'start'})
}
function dxChecks(s){
 const a=dx.assess(s)
 return a.checks.map(([k,t,ok])=>`<div class="step between"><small>${k}</small>${chip(t,ok?'green':'orange')}</div>`).join('')+note('Simulated flight rules use dry weather, wind below 13 mph, at least 5 mi visibility and 75% battery. Ground units have separate readiness checks.')
}
function dxSetup(s){
 const z=dx.zones(site),locked=!supervisor()||!dx.locked(s)
 dialogBox('entry','Scenario settings',`<p>Keep the current panel and monitoring service. Choose how IRG receives a read-only copy of each signal. ${locked?'Only a supervisor can edit between responses.':''}</p>
 <fieldset ${locked?'disabled':''} class="dx-field"><label>Existing alarm connection<select id="dx-source">${Object.entries(alarmSources).map(([k,v])=>dOpt(k,v[0],s.source)).join('')}</select></label>
 <small id="dx-guide">${alarmSources[s.source][1]}</small>
 <label>Conditions<select id="dx-weather">${Object.entries(dxConditions).map(([k,t])=>dOpt(k,t,s.condition)).join('')}</select></label>
 <h3>Sensor assignments</h3><small>Match the existing zone or device ID to a viewpoint. Choose unique IDs for each input.</small>${z.map((v,i)=>`<label>${v.code} · ${v.name}<div class="dx-mapping"><input aria-label="${v.name} source ID" maxlength="28" id="dx-key${i}" value="${s.keys[i]}" ${s.source==='general'?'hidden':''}><select aria-label="${v.name} viewpoint" id="dx-m${i}">${z.map((p,k)=>dOpt(k,p.point,s.mapping[i])).join('')}</select></div></label>`).join('')}
 ${locked?'':dButton('save','Save scenario','check','primary')}</fieldset>`)
}
function dxApprove(s){
 const a=dx.assess(s),v=s.unit===null?a.choice:a.vehicles[s.unit]
 if(s.seq||!v?.ok||!supervisor()||dx.locked(s)||s.status==='returning')return
 const z=dx.zones(site),u=units[v.i],re=s.unit!==null
 
 dialogBox('entry',v.air?'Pilot review':'Operator review',`<p>Acting as ${u.operator} in this simulation.</p>
 <h2>${I(u.type)}${u.id} · ${z[dx.target(s)].point}</h2>
 <p>${dTrace(s)} · ${z[s.zone].name}</p>
 ${v.air?dxChecks(s):`<div class="step between">Ground route ${chip('Available','green')}</div><div class="step between">Battery ${v.battery}%</div>`}
 <label class="check"><input id="dx-verify" type="checkbox">I reviewed the location, crew and ${v.air?'flight conditions':'ground route'}.</label>
 ${dButton('confirm:'+s.revision,re?'Approve repositioning':'Approve dispatch','check','primary',true)}
 ${note('Simulated only. Approval sends no command to a real device.')}`)
}
function dxSummary(c){
 const d=c.dispatch
 return `<div class="summary"><h3>${I('wave')} Dispatch record ${chip('Simulation')}</h3><p>${E(d.trail)} · ${E(d.location)} · ${dxLabel[d.status]} · ${d.sent?E(d.vehicle)+' assigned':'No unit dispatched'}</p>${drill().id===c.id?dButton('back','Open dispatch','map','link'):''}</div>`
}


function dxBanner(){
 const s=drill()
 if(dx.locked(s))return ''
 const d=dx.zones(site)
 return `<div class="alarmNotice">${I('siren')}<b>#${s.id} · ${d[s.zone].name} · ${dxLabel[s.status]}</b>${dButton('back','Dispatch','cross','link')}${dButton('review','Review','log','link')}</div>`
}
function dxStatus(i){
 const s=drill()
 return s.unit===i&&!dx.locked(s)?dxLabel[s.status]+' · '+dx.zones(site)[s.approved].point:''
}
document.addEventListener('change',e=>{
 const s=drill(),el=e.target
 if(el.id==='dx-manual')modal.querySelector('[data-dx=relay]').disabled=!el.value
 if(el.id==='dx-source'){
   $('dx-guide').textContent=alarmSources[el.value][1]
   inputKeys(el.value).forEach((v,i)=>{const k=$('dx-key'+i);k.value=el.value===s.source?s.keys[i]:v;k.hidden=el.value==='general'})
   return
 }
 if(el.id==='dx-verify'){modal.querySelector('[data-dx^="confirm"]').disabled=!el.checked;return}
 if(viewer())return
 if(el.id==='dx-zone'){
  if(dx.locked(s)){s.zone=+el.value;save();dxRefresh()}
  else if(profile().alarms)dxAlarm(+el.value)
 }else if(el.id==='dx-unit'&&(dx.locked(s)||s.unit===null)){
  s.requested=el.value;s.revision++
  if(!dx.locked(s)){dx.log(s,Date.now(),'Unit selection · '+(s.requested==='auto'?'Automatic':units[+s.requested].id),user);dxRecord(s)}
  save();dxRefresh()
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-dx]')
 if(!logged||!b||b.disabled)return
 const [cmd,arg]=b.dataset.dx.split(':'),s=drill(),now=Date.now(),z=dx.zones(site)
 switch(cmd){
 case 'back':route('dispatch');return
 case 'settings':dxSetup(s);return
 case 'checks':dialogBox('info','Response readiness',dxChecks(s)+dx.assess(s).vehicles.map(v=>`<div class="step between">${v.name} · ${v.battery}% ${chip(v.why,v.ok?'green':'orange')}</div>`).join('')+dButton('settings','Scenario settings','gear'));return
 case 'packet':dialogBox('info','Dispatch data',note('Simulated adapter records · Synthetic coordinates only. No network requests or real API credentials.')+`<p>${dTrace(s)} · ${z[s.zone].name}</p><h3>Incoming samples</h3>${s.hits.map(h=>'<pre class="dx-json">'+E(JSON.stringify(h.raw,null,2))+'</pre>').join('')}<h3>Response</h3>`+(s.packets.length?s.packets.map(p=>`<pre class="dx-json">${E(JSON.stringify(p,null,2))}</pre>`).join(''):note('Awaiting an approved response. No payload generated.')));return
 case 'heat':s.thermal=!s.thermal;dxRefresh();return
 case 'review':openCase(s.id);return
 case 'feed':jumpFeed(z[dx.locked(s)?dx.target(s):s.approved??dx.target(s)].feed);return
 }
 if(viewer())return
 switch(cmd){
 case 'relay':{const i=+$('dx-manual').value;if($('dx-manual').value!==''){hide();dxAlarm(i,false,{manual:true})}return}
 case 'run':if(dx.locked(s))dxAlarm(0,true);return
 case 'trigger':dxAlarm(s.zone);return
 case 'signal':{
  if(s.source==='general'){dxUnmapped(s);return}
  dialogBox('entry','Simulate incoming signal',`<p>${alarmSources[s.source][0]} · ${property().title}</p><label>Zone or device ID<input id="dx-incoming" maxlength="28" value="${s.keys[s.zone]}"></label>${note('Try '+s.keys.join(', ')+'. Unrecognized IDs require a location check.')}${dButton('receive','Receive test signal','siren','primary')}`);return
 }
 case 'receive':{
  const k=$('dx-incoming').value.trim(),idx=s.keys.indexOf(k)
  if(idx<0){dxUnmapped(s,0,true);return}
  hide();dxAlarm(idx);return
 }
 case 'zone':if(dx.locked(s)){s.zone=+arg;save();dxRefresh()}else if(profile().alarms)dxAlarm(+arg);else notify('Alarm panel offline');return
 case 'call':sel=s.unit;startCall(false);return
 case 'pause':s.seq=0;dx.log(s,now,'Automatic alarms stopped',user);dxRecord(s);dxRefresh();return
 }
 if(!supervisor())return
 switch(cmd){
 case 'save':
  if(!dx.locked(s))return
  const source=$('dx-source').value,keys=z.map((_,i)=>$('dx-key'+i).value.trim())
  if(source!=='general'&&(keys.some(k=>!/^[a-zA-Z0-9_:. -]+$/.test(k))||new Set(keys).size!==5)){ $('dx-guide').textContent='Use distinct IDs with letters, digits, spaces or . _ : -';$('dx-guide').scrollIntoView();return }
  s.keys=keys;s.source=source;s.condition=$('dx-weather').value;s.mapping=z.map((_,i)=>+$('dx-m'+i).value)
  audit('Changed dispatch scenario · '+dxConditions[s.condition]);hide();dxRefresh();return
 case 'approve':dxApprove(s);return
 case 'confirm':{
  const v=s.unit??dx.assess(s).choice?.i
  if(v==null||!dx.send(s,now,+arg,units[v].operator,$('dx-verify')?.checked&&profile().alarms)){
   hide();notify('Review is no longer valid. Check the current alarm and panel.');return
  }
  hide();sel=v;log(units[v],'cross','Response approved',z[s.approved].point);break
 }
 case 'return':case 'end':
  dx.end(s,now,user);break
 default:return
 }
 dxRecord(s);dxRefresh()
 if(cmd==='confirm')document.querySelector('.dx-map')?.scrollIntoView({block:'nearest'})
})
setInterval(()=>{
 if(!logged)return
 const s=drill()
 if(dx.locked(s))return
 if(!profile().alarms&&s.seq){s.seq=0;dx.log(s,Date.now(),'Alarm panel offline · sequence stopped');dxRecord(s);dxRefresh()}
 if(dx.tick(s,Date.now())){
  dxRecord(s)
  if(s.unit!==null)log(units[s.unit],'cross',dxLabel[s.status],dx.zones(site)[s.approved].point)
  else log(units[dx.zones(site)[s.zone].feed],'cross','Related alarm',dx.zones(site)[s.zone].name)
  if(page==='playback'&&current().id===s.id){notify('Dispatch updated · reopen for the latest timeline')}
  dxRefresh()
 }
},240)


function dxUnmapped(s,i,unknown=false){
 audit('Site alarm received · awaiting a confirmed location')
 dialogBox('entry','Location unknown',`<p>${property().title} reported an alarm. ${unknown?'The source ID is not mapped.':'No zone ID was included.'} Dispatch is on hold until security confirms a location.</p>
 <label>Confirmed location<select id="dx-manual"><option value="">Choose a verified zone</option>${dx.zones(site).map((z,i)=>dOpt(i,z.name,null)).join('')}</select></label>
 ${dButton('relay','Confirm location for review','check','primary',true)}`)
}

