
// Pure local state machine. No vendor endpoints, credentials or control messages.
const DispatchEngine=(()=>{
 const inputs=typeof module!=='undefined'?require('./inputs.js'):{identify,fixture}
 const layouts=[
  [['North fence','Fence vibration','Fence overlook',0],['Loading docks','Bay door contact','Dock apron',1],['Rear entrance','Access denied','East lane',3],['West parking','Motion','Parking aisle',2],['Interior motion','PIR motion','Main gate exit',0]],
  [['Sea wall','Fence vibration','Coastal path',3],['North slips','Pier motion','Pier entrance',1],['Service gate','Access denied','Gate approach',0],['Visitor parking','Motion','Parking aisle',2],['Office motion','PIR motion','Marina exit',0]]
 ]
 const pins=[[30,14],[67,31],[85,56],[16,52],[47,61]],points=[[30,22],[68,40],[80,62],[24,55],[43,82]]
 const code=i=>'Z00'+(i+1)
 const zones=site=>layouts[site].map(([name,type,point,feed],i)=>({name,type,point,feed,code:code(i),pin:pins[i],pos:points[i]}))
 const init=site=>({source:'provider',keys:['001','002','003','004','005'],site,zone:0,mapping:[0,1,2,3,4],requested:'auto',condition:site?'wind':'clear',status:'idle',hits:[],history:[],unit:null,approved:null,seq:0,revision:0,packets:[]})
 const locked=s=>['idle','closed'].includes(s.status)
 const target=s=>s.mapping[s.zone]
 const bases=[[11,84],[89,15],[10,68],[90,81]]
 const fleet=['Air 01','Air 02','Ground 01','Ground 02']
 function assess(s){
  const [x,y]=points[target(s)],f=s.condition
  const checks=[['Weather',f==='wind'?'22 mph gusts':f==='rain'?'Rain detected':'8 mph · 9 mi visibility',!['wind','rain'].includes(f)],
    ['Airspace',f==='restricted'?'Restriction active':'Demo area clear',f!=='restricted'],
    ['Flight crew',f==='busy'?'Pilots occupied':'Pilot available',f!=='busy'],
    ['Dock link',f==='offline'?'Disconnected':'Connected',f!=='offline']]
  const vehicles=fleet.map((name,i)=>{
   const air=i<2,battery=air?(f==='battery'?24:[84,82][i]):[91,68][i-2],ok=air?battery>=75&&checks.every(c=>c[2]):f!=='ground'
   const distance=Math.hypot(bases[i][0]-x,(bases[i][1]-y)*0.61)
   return {name,i,air,battery,ok,distance,why:ok?'Ready':air?(battery<75?'Low battery':checks.find(c=>!c[2])[1]):'Operator busy'}
  })
  checks.push(['Air battery',vehicles[0].battery+'% / '+vehicles[1].battery+'%',f!=='battery'])
  const options=vehicles.filter(v=>v.ok&&(s.requested==='auto'||v.i===Number(s.requested)))
  options.sort((a,b)=>Number(b.air)-Number(a.air)||a.distance-b.distance)
  const choice=options[0]
  const ok=choice&&checks.every(c=>c[2])
  return {vehicles,checks,choice,reason:!choice?'No eligible unit. Change the selection or conditions.':s.requested!=='auto'?'Operator selection passed the readiness checks.':ok?'Nearest available drone to the observation point.':checks.find(c=>!c[2])[1]+'. Ground response recommended.'}
 }
 function log(s,now,text,by='Dispatch agent'){
  s.history.push({at:now,text,by})
 }
 function alert(s,i,now,source,sequence=false){
  if(!zones(s.site)[i]||s.status==='returning')return false
  if(locked(s)){
   Object.assign(s,{history:[],hits:[],packets:[],location:null,unit:null,approved:null,status:'review',start:now,seq:sequence?1:0})
  }else if(!sequence)s.seq=0
  if(s.hits.at(-1)?.i===i&&now-s.hits.at(-1).at<10000){
   log(s,now,'Duplicate '+code(i)+' suppressed',source);return true
  }
  s.zone=i;s.hits.push({i,at:now,source,raw:inputs.fixture(s,i)});s.revision++
  const z=zones(s.site)
  log(s,now,`${code(i)} · ${z[i].name} · ${z[i].type}`,source)
  const n=new Set(s.hits.map(h=>h.i)).size
  log(s,now,`${s.unit===null?'Proposed':'Review'} · ${z[target(s)].point} · ${n} distinct zone${n===1?'':'s'}`)
  return true
 }
 function send(s,now,revision,by,ready){
  if(!ready||locked(s)||s.revision!==revision||s.status==='returning')return false
  const first=s.unit===null, a=assess(s),v=first?a.choice:a.vehicles[s.unit]
  if(!v?.ok||(!first&&s.approved===target(s)))return false
  s.unit=v.i;s.approved=target(s);s.seq=0;s.revision++
  const p=zones(s.site)[s.approved],sensor=zones(s.site)[s.zone],name=v.air?'FlightHub 2':'Ground controller'
  const packet={simulated:true,controller:name,unit:v.name,action:first?'dispatch':'reposition',zone:sensor.code,observation:p.point,
    // Synthetic training grid, never real property coordinates
    params:{latitude:+(0.001+(100-p.pos[1])*.00001).toFixed(6),longitude:+(0.001+p.pos[0]*.00001).toFixed(6),level:Math.min(5,2+new Set(s.hits.map(h=>h.i)).size),desc:sensor.name+' · '+sensor.type}}
  s.packets.push(packet)
  log(s,now,`Approved ${first?'dispatch':'reposition'} · ${v.name} to ${p.point}`,by)
  log(s,now,`Level ${packet.params.level} · ${first?'Dispatch':'Reroute'} accepted in simulation`,name)
  s.origin=s.location||bases[v.i];s.location=p.pos;s.status=first?'launch':'moving';s.since=now
  return true
 }
 function tick(s,now){
  if(s.seq&&s.status==='review'&&now>=s.start+s.seq*4200){
   const i=inputs.identify(s,inputs.fixture(s,[0,3,1][s.seq]));if(i<0){s.seq=0;return false}
   alert(s,i,now,s.hits[0].source,true)
   s.seq=(s.seq+1)%3;return true
  }
  if(now-s.since<({launch:2200,moving:6000,returning:5000}[s.status]||Infinity))return false
  const air=s.unit<2
  if(s.status==='launch'){s.status='moving';log(s,now,air?'Takeoff complete · en route':'Robot deployed · en route','Telemetry')}
  else if(s.status==='moving'){s.status='onsite';log(s,now,'On scene · '+zones(s.site)[s.approved].point+' · recording','Telemetry')}
  else if(s.status==='returning'){s.status='closed';log(s,now,'Back at base · response complete','Telemetry')}
  else return false
  s.since=now;return true
 }
 function end(s,now,who){
  if(locked(s)||s.status==='returning')return
  s.seq=0;s.revision++
  if(s.unit===null){s.status='closed';log(s,now,'Declined · no unit sent',who)}
  else{s.status='returning';s.since=now;log(s,now,'Return to base requested',who)}
 }
 return {init,zones,bases,locked,assess,alert,send,tick,log,end,target}
})()
if(typeof module!=='undefined')module.exports=DispatchEngine

