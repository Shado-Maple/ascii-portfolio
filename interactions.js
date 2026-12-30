const el = s => document.querySelector(s);
const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function time(){el('time').textContent=fmt.format(new Date())+' PHT'}
time(); setInterval(time,10000);
const pic=el('#cover'), poster=pic.getAttribute('src'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let moving=false;
function motion(on){
  moving=on;pic.src=on?pic.dataset.motion:poster;
  const label=(on?'Pause':'Play')+' cover animation';el('#motion').setAttribute('aria-label',label);el('#motion').title=label;
  el('#motion use').setAttribute('href',on?'#pause':'#play');
}
motion(!reduced.matches);reduced.addEventListener('change',()=>motion(!reduced.matches));
el('#motion').onclick=()=>motion(!moving);
const tracks=[['Sundown Drift','Side A · Slowed lo-fi'],['Bit by Bit','Side B · Chiptune']];
let playing=false,track=0,source=null;
function update(){
  el('.deck').classList.toggle('playing',playing);el('.deck').classList.toggle('second',!!track);
  el('#playback use').setAttribute('href',playing?'#pause':'#play');
  const action=(playing?'Pause ':'Play ')+tracks[track][0];el('#playback').setAttribute('aria-label',action);el('#playback').title=action;
  el('#side').textContent=tracks[track][1];el('.track strong').textContent=tracks[track][0];el('.label span').textContent='0'+(track+1);
}
async function toggle(){
  try{
    if(!source){source=radio(!!track);source.volume(.38)}
    await source.run(!playing);playing=!playing;update();
  }catch{playing=false;update();el('#side').textContent='Audio unavailable'}
}
el('#playback').onclick=toggle;
el('#switch').onclick=()=>{const resume=playing;source?.stop();source=null;playing=false;track=1-track;update();if(resume)void toggle()};
window.addEventListener('pagehide',()=>{if(source){source.stop();source=null;playing=false;update()}});
el('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('#address').textContent);el('#copy').textContent='Copied';setTimeout(()=>{el('#copy').textContent='Copy email'},2000)}catch{el('#address').hidden=false;el('#copy').textContent='Select email';const r=document.createRange();r.selectNodeContents(el('#address'));const s=getSelection();s.removeAllRanges();s.addRange(r)}};
