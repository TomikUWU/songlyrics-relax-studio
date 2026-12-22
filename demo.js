const play=document.querySelector('#play'),bar=document.querySelector('#scrub'),line=document.querySelector('#line'),time=document.querySelector('#time');
const verse=['Stay until the sky turns gold','Let the waves erase the road','When the last light leaves the shore','We can sing it back once more'];
const notes=[60,64,67,71,69,67,57,60,64,67,64,60,53,60,65,69,67,65,55,59,62,67,64,60];
let audio,begin,frame,voices=[],running=false;
function draw(t){
 bar.value=t;
 line.textContent=verse[Math.min(3,Math.floor(t/3))];
 time.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:12';
}
function stop(){
 running=false;cancelAnimationFrame(frame);
 voices.forEach(v=>v.stop());voices=[];
 play.textContent='▶';play.setAttribute('aria-label','Play example');
}
function tick(){
 const t=Math.min(12,audio.currentTime-begin);
 draw(t);
 if(t>=12)stop();else frame=requestAnimationFrame(tick);
}
play.onclick=()=>{
 if(running){stop();return;}
 audio??=new AudioContext();audio.resume();
 const offset=Number(bar.value)%12;
 begin=audio.currentTime-offset;
 notes.forEach((note,i)=>{
  if(i*.5<offset)return;
  const at=begin+i*.5,osc=audio.createOscillator(),gain=audio.createGain();
  osc.frequency.value=440*2**((note-69)/12);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.12,at+.025);
  gain.gain.exponentialRampToValueAtTime(.00001,Math.min(at+1.4,begin+12));
  osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(Math.min(at+1.45,begin+12));voices.push(osc);
 });
 running=true;play.textContent='Ⅱ';play.setAttribute('aria-label','Pause example');tick();
};
bar.oninput=()=>{stop();draw(Number(bar.value));};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
