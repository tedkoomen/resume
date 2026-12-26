
// Training fixtures. Existing monitoring stays outside IRG. No alarm control path.
const alarmSources={
 provider:['Monitoring provider','Receive a copy of a zone event when the existing monitoring provider offers a feed.'],
 gateway:['Panel gateway','Read zone events from a compatible interface installed by the alarm contractor.'],
 contact:['Individual relay outputs','Each mapped input represents a separate zone output from the existing panel.'],
 general:['Common alarm relay','A single alarm output identifies the site only. Confirm the location with security.'],
 verkada:['Verkada New Alarms','Use a device ID from an existing New Alarms webhook.'],
 unifi:['UniFi Protect','Use the triggering camera or sensor from an existing alarm rule.'],
 axis:['Axis event rule','Use an existing camera event with an assigned rule identifier.']
}
const siteKey=s=>['HP','NM'][s.site]
function fixture(s,i){
 const site=siteKey(s),num=s.keys[i],source=s.source
 switch(source){
 case 'provider':return {account:site,zone:num,event:'alarm'}
 case 'gateway':return {panel:site,partition:'01',zone:num,state:'alarm'}
 case 'contact':return {site,input:num,active:true}
 case 'general':return {site,common_alarm:true}
 case 'verkada':return {webhook_type:'new_alarms',data:{event_type:'alarm_raised',site_id:site,trigger_device_id:num}}
 case 'unifi':return {console:site,alarm:{triggers:[{device:num,key:'motion'}]}}
 case 'axis':return {site,rule:num,active:true}
 }
}
function identify(s,event){
 const list={provider:[event.account,event.zone,event.event==='alarm'],gateway:[event.panel,event.zone,event.partition==='01'&&event.state==='alarm'],contact:[event.site,event.input,event.active===true],general:[event.site,null,event.common_alarm===true],verkada:[event.data?.site_id,event.data?.trigger_device_id,event.data?.event_type==='alarm_raised'],unifi:[event.console,event.alarm?.triggers?.[0]?.device,event.alarm?.triggers?.[0]?.key==='motion'],axis:[event.site,event.rule,event.active===true]}
 const [site,key,active]=list[s.source]
 if(site!==siteKey(s)||!active)return -2
 return key&&s.keys.filter(n=>n===key).length===1?s.keys.indexOf(key):-1
}
function inputKeys(source){
 return Array.from({length:5},(_,i)=>({provider:'00',gateway:'00',contact:'IN-',general:'',verkada:'dev-',unifi:'CAM-',axis:'rule-'})[source]+(i+1))
}
if(typeof module!=='undefined')module.exports={fixture,identify,inputKeys}

