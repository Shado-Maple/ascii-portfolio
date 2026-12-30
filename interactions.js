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
const tracks=[['life','Side A · Strawberry Guy'],['Bit by Bit','Side B · Chiptune']];
let playing=false,track=0,source=null;
function update(){
  el('.deck').classList.toggle('playing',playing);el('.deck').classList.toggle('second',!!track);
  el('#playback use').setAttribute('href',playing?'#pause':'#play');
  const action=(playing?'Pause ':'Play ')+tracks[track][0];el('#playback').setAttribute('aria-label',action);el('#playback').title=action;
  el('#side').textContent=tracks[track][1];el('.track strong').textContent=tracks[track][0];el('.label span').textContent='0'+(track+1);
}
const song=el('.deck audio'),seek=el('.timeline input');
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function sync(){
  if(Number.isFinite(song.duration)) seek.max=song.duration;
  seek.value=song.currentTime;
  seek.style.setProperty('--played',100*song.currentTime/seek.max+'%');
  seek.setAttribute('aria-valuetext',clock(song.currentTime)+' of '+clock(+seek.max));
  el('#elapsed').textContent=clock(song.currentTime);el('#length').textContent=clock(+seek.max);
}
seek.oninput=()=>{if(song.readyState){song.currentTime=+seek.value;sync()}};
song.ontimeupdate=song.onloadedmetadata=sync;sync();
function state(on){playing=on;update();el('.timeline').hidden=!!track;el('#switch').title=track?'Play side A · life':'Play side B · Bit by Bit';el('#switch').setAttribute('aria-label',el('#switch').title)}
let revision=0;
async function toggle(){
  const id=++revision,on=!playing;
  state(on);
  try{
    if(track){if(!source){source=radio(true);source.volume(.38)}await source.run(on)}
    else if(on)await song.play();else song.pause();
  }catch{if(id===revision){state(false);el('#side').textContent='Tap to retry'}}
}
song.onpause=()=>{if(!track&&song.paused)state(false)};
song.onerror=()=>{if(!track){state(false);el('#side').textContent='Audio unavailable'}};
el('#playback').onclick=toggle;
function stopDeck(){revision++;song.pause();source?.stop();source=null;state(false)}
el('#switch').onclick=()=>{const resume=playing;stopDeck();track=1-track;state(false);if(resume)void toggle()};
window.addEventListener('pagehide',stopDeck);state(false);
el('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('#address').textContent);el('#copy').textContent='Copied';setTimeout(()=>{el('#copy').textContent='Copy email'},2000)}catch{el('#address').hidden=false;el('#copy').textContent='Select email';const r=document.createRange();r.selectNodeContents(el('#address'));const s=getSelection();s.removeAllRanges();s.addRange(r)}};
