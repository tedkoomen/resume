
// A visitor can share a section, never their temporary notes or demo account.
const embedded = window.self !== window.top
document.documentElement.classList.toggle('embedded',embedded)
$('reset-demo').onclick=()=>$('restart').showModal()
$('cancel-reset').onclick=()=>$('restart').close()
$('do-reset').onclick=()=>{
 for(const key of [storeKey,'irgRole','irgProperty'])sessionStorage.removeItem(key)
 location.replace('/irg/security/dashboard/?reset=1#feeds')
}
$('copy-demo').onclick=async()=>{
 const url=new URL('/irg/security/dashboard/',location.origin)
 if(logged && pages.includes(page) && page!=='feeds')url.hash=page
 try{
   if(navigator.share){await navigator.share({title:'IRG Security dashboard',url:url.href});return}
   await navigator.clipboard.writeText(url.href)
   notify('Dashboard link copied')
 }catch(err){
   if(err.name==='AbortError')return
   dialogBox('entry','Share dashboard','<p>Copy this link to open the same demo section with fresh sample data.</p><input aria-label="Dashboard link" readonly id="public-url">')
   $('public-url').value=url.href;$('public-url').select()
 }
}
if(location.search==='?reset=1')history.replaceState(null,'','/irg/security/dashboard/#feeds')
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})

