const services=['LiDAR', 'Sonar', 'Thermal', 'Multispectral', 'Visual imaging'], descriptions=['Map changes in ground elevation, stockpiles and shoreline contours using laser measurements from the air.', 'See submerged features around docks, pilings and channels, including areas where murky water limits a camera.', 'Locate surface temperature differences across roofs, solar arrays and exterior equipment for closer investigation.', 'Compare vegetation across fields, golf courses and landscaped properties using reflected light beyond the visible spectrum.', 'Document visible conditions above or below the waterline, from roof details to hulls and bulkheads.'], outputs=['Point cloud • Elevation model', 'Sonar scans • Labeled features', 'Thermograms • Matching visual images', 'Vegetation index maps • Band imagery', 'Annotated stills • Video by location'], brand="Autonomous Imaging Services";
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const brief=$('#brief'), form=$('form'), result=$('#result'), copy=$('#copy'), field=$('#result textarea');
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function edit(){form.hidden=false; result.hidden=true;copy.textContent="Copy brief"}
all('.brief,.choice').forEach(b=>b.onclick=()=>{
 if(b.dataset.i!==undefined){$('select').selectedIndex=Number(b.dataset.i);edit()}
 brief.showModal()
});
form.onsubmit=e=>{
 e.preventDefault();field.value=brand+'\n\n'+Array.from(new FormData(form)).filter(pair=>pair[1]).map(([k,v])=>k+': '+v).join('\n');
 form.hidden=true;result.hidden=false;copy.focus()
}
$('#edit').onclick=edit;
copy.onclick=async()=>{try{await navigator.clipboard.writeText(field.value);copy.textContent="Copied"}catch{field.focus();field.select();copy.textContent="Select and copy text"}}
const tabs=all('.tabs button');
tabs.forEach((b,i)=>b.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));
 $('#examples').href='/ais/services/#'+['lidar','sonar','thermal','multispectral','aerial'][i];
 $('#method').textContent=services[i];$('#desc').textContent=descriptions[i];$('#out').textContent=outputs[i];$('.choice').dataset.i=i;
});
tabs[0]?.click();
all('[data-pick]').forEach(control=>control.onclick=()=>{
 const zone=control.dataset.pick;
 all('button[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick===zone));
 all('[data-zone]').forEach(a=>a.hidden=zone!=='all'&&a.dataset.zone!==zone);
});
if($('.fleet')) {
 const sel=$('select');
 sel.replaceChildren(...Array.from(all('article h3'),h=>new Option(h.textContent)),new Option('Help me decide'));
 all('.choice').forEach((b,i)=>b.dataset.i=i);
}
