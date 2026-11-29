
const SRC={
  "catcherMask": "assets/runtime/match/catcherMask.png",
  "shoeR": "assets/runtime/match/shoeR.webp",
  "ball": "assets/runtime/match/ball.webp",
  "bat": "assets/runtime/match/bat.webp",
  "glove": "assets/runtime/match/glove.webp",
  "shoeL": "assets/runtime/match/shoeL.webp",
  "shadow": "assets/runtime/match/shadow.webp",
  "handR": "assets/runtime/match/handR.webp",
  "body": "assets/runtime/match/body.webp",
  "handL": "assets/runtime/match/handL.webp",
  "batter_01_front": "assets/runtime/match/batter_01_front.webp",
  "batter_01_back": "assets/runtime/match/batter_01_back.webp",
  "batter_02_front": "assets/runtime/match/batter_02_front.webp",
  "batter_02_back": "assets/runtime/match/batter_02_back.webp",
  "batter_03_front": "assets/runtime/match/batter_03_front.webp",
  "batter_03_back": "assets/runtime/match/batter_03_back.webp",
  "batter_04_front": "assets/runtime/match/batter_04_front.webp",
  "batter_04_back": "assets/runtime/match/batter_04_back.webp",
  "batter_05_front": "assets/runtime/match/batter_05_front.webp",
  "batter_05_back": "assets/runtime/match/batter_05_back.webp",
  "batter_06_front": "assets/runtime/match/batter_06_front.webp",
  "batter_06_back": "assets/runtime/match/batter_06_back.webp",
  "batter_07_front": "assets/runtime/match/batter_07_front.webp",
  "batter_07_back": "assets/runtime/match/batter_07_back.webp",
  "batter_08_front": "assets/runtime/match/batter_08_front.webp",
  "batter_08_back": "assets/runtime/match/batter_08_back.webp",
  "batter_09_front": "assets/runtime/match/batter_09_front.webp",
  "batter_09_back": "assets/runtime/match/batter_09_back.webp",
  "pitcher_01_front": "assets/runtime/match/pitcher_01_front.webp",
  "pitcher_01_back": "assets/runtime/match/pitcher_01_back.webp",
  "pitcher_02_front": "assets/runtime/match/pitcher_02_front.webp",
  "pitcher_02_back": "assets/runtime/match/pitcher_02_back.webp",
  "pitcher_03_front": "assets/runtime/match/pitcher_03_front.webp",
  "pitcher_03_back": "assets/runtime/match/pitcher_03_back.webp",
  "stadium": "assets/runtime/match/stadium.webp",
  "reverse": "assets/runtime/match/reverse.webp",
  "field": "assets/runtime/match/field.webp"
}, I={}, cv=document.getElementById('cv'), C=cv.getContext('2d'), W=1600,H=900;
const $=id=>document.getElementById(id), mix=(a,b,t)=>a+(b-a)*t, clamp=(x)=>Math.max(0,Math.min(1,x)), rad=x=>x*Math.PI/180, smooth=t=>t*t*(3-2*t);

const durations={sequence:5200,swing:1380,pitch:1800,run:2800};
let batter=1,pitcher=1, audit=false;
// Shared rig: position, independent rotation, squash/stretch. No pre-rendered animation frames.
// Frame fields: t,x,y,body rotation, squash, head rotation, lead foot x/y/angle, trail foot x/y/angle, grip x/y, bat angle.
const SW=[
[0,0,0,-3,1,0,-28,-10,0,27,-10,0,24,-91,22,1],
[.17,5,-1,-5,.97,2,-28,-10,0,28,-10,0,30,-94,37,1],
[.32,12,4,-14,.88,7,-34,-15,-8,29,-10,0,47,-88,92,1],
[.40,13,3,-13,.89,5,-40,-10,-5,29,-10,2,48,-78,125,.85],
[.45,5,0,-5,.99,2,-40,-10,-6,29,-11,8,32,-81,168,.49],
[.48,-5,-2,6,1.08,-2,-40,-10,-8,30,-12,14,4,-86,216,.76],
[.50,-13,-3,13,1.13,-5,-40,-10,-8,30,-13,18,-24,-91,255,1],
[.57,-19,0,21,1.04,-9,-40,-10,-8,25,-21,38,-42,-92,282,1],
[.70,-15,4,15,.91,-6,-40,-10,-6,22,-15,22,-32,-105,313,.94],
[.86,-7,-1,6,1.05,-2,-33,-10,-2,26,-10,6,2,-100,350,1],
[1,0,0,-3,1,0,-28,-10,0,27,-10,0,24,-91,382,1]];
// t,x,y,rotation,squash,head angle, left shoe x/y/a, right shoe x/y/a, throw x/y, glove x/y/angle
const PI=[
[0,0,0,0,1,0,-24,-10,0,24,-10,0,3,-74,-13,-77,-8],
[.17,6,-4,-8,1.03,3,-21,-48,-25,26,-10,0,1,-88,-12,-87,-13],
[.32,13,-8,-17,1.12,6,-12,-66,-35,27,-10,0,44,-86,-26,-88,-20],
[.41,15,2,-19,.91,9,-39,-31,-12,27,-10,0,63,-111,-44,-74,-35],
[.47,9,-1,-6,.99,4,-46,-10,-10,28,-11,5,59,-137,-25,-68,-10],
[.53,-5,-4,12,1.12,-6,-48,-10,-10,29,-15,14,34,-155,-10,-63,4],
[.57,-13,0,20,1.04,-8,-48,-10,-10,35,-32,38,2,-143,0,-61,12],
[.64,-19,4,27,.92,-10,-48,-10,-10,39,-47,54,-43,-87,4,-61,15],
[.74,-14,7,19,.85,-8,-44,-10,-5,31,-28,38,-39,-46,-4,-60,5],
[.86,-6,-2,5,1.07,-2,-30,-10,0,27,-11,5,-13,-65,-9,-70,-5],
[1,0,0,0,1,0,-24,-10,0,24,-10,0,3,-74,-13,-77,-8]];
function sample(a,t){let j=1;while(j<a.length-1&&t>a[j][0])j++;const p=a[j-1],q=a[j],h=q[0]-p[0],u=clamp((t-p[0])/h),e=smooth(u);
function slope(k,i){if(k===0||k===a.length-1)return 0;let l=(a[k][i]-a[k-1][i])/(a[k][0]-a[k-1][0]),r=(a[k+1][i]-a[k][i])/(a[k+1][0]-a[k][0]);return l*r<=0?0:2*l*r/(l+r);}
return p.map((v,i)=>{if(i===0)return t;if(i<12)return mix(v,q[i],e);let m0=slope(j-1,i)*h,m1=slope(j,i)*h;return (2*u*u*u-3*u*u+1)*v+(u*u*u-2*u*u+u)*m0+(-2*u*u*u+3*u*u)*q[i]+(u*u*u-u*u)*m1;});}
function image(k,x,y,w,h,angle=0,ax=.5,ay=.5){
const shoe=k==='shoeL'||k==='shoeR';
const im=shoe?teamData(awayArt?1-own():own()).shoeImage:I[k];if(!im)return; C.save();C.translate(x,y);C.rotate(rad(angle));if(shoe&&k==='shoeR')C.scale(-1,1);C.drawImage(im,-w*ax,-h*ay,w,h);C.restore();}
function hand(k,x,y,a=0){image(k,x,y,29,28,a);}
const HEAD_CAL={"batter_01_front":{"ax":0.45,"ay":0.8,"capWidth":0.85},"batter_01_back":{"ax":0.55,"ay":0.81,"capWidth":0.91},"batter_02_front":{"ax":0.5,"ay":0.79,"capWidth":0.94},"batter_02_back":{"ax":0.5,"ay":0.81,"capWidth":0.96},"batter_03_front":{"ax":0.43,"ay":0.79,"capWidth":0.81},"batter_03_back":{"ax":0.57,"ay":0.82,"capWidth":0.8},"batter_04_front":{"ax":0.5,"ay":0.85,"capWidth":0.95},"batter_04_back":{"ax":0.5,"ay":0.85,"capWidth":0.96},"batter_05_front":{"ax":0.5,"ay":0.65,"capWidth":0.94},"batter_05_back":{"ax":0.5,"ay":0.65,"capWidth":0.95},"batter_06_front":{"ax":0.49,"ay":0.61,"capWidth":0.86},"batter_06_back":{"ax":0.5,"ay":0.62,"capWidth":0.87},"batter_07_front":{"ax":0.5,"ay":0.82,"capWidth":0.95},"batter_07_back":{"ax":0.5,"ay":0.82,"capWidth":0.96},"batter_08_front":{"ax":0.49,"ay":0.68,"capWidth":0.87},"batter_08_back":{"ax":0.5,"ay":0.65,"capWidth":0.88},"batter_09_front":{"ax":0.43,"ay":0.84,"capWidth":0.8},"batter_09_back":{"ax":0.43,"ay":0.81,"capWidth":0.8},"pitcher_01_front":{"ax":0.49,"ay":0.89,"capWidth":0.9},"pitcher_01_back":{"ax":0.5,"ay":0.9,"capWidth":0.92},"pitcher_02_front":{"ax":0.48,"ay":0.85,"capWidth":0.86},"pitcher_02_back":{"ax":0.49,"ay":0.84,"capWidth":0.94},"pitcher_03_front":{"ax":0.43,"ay":0.79,"capWidth":0.8},"pitcher_03_back":{"ax":0.5,"ay":0.79,"capWidth":0.94}};
function drawRig(role,x,y,s,t,active,rear=false,mirror=1,player=null){C.save();C.translate(x,y);C.scale(s*mirror,s);let bob=active?0:Math.sin(clock*2.4)*1.5;
let p=sample(role==='pitch'?PI:SW,active?t:0);let [_,bx,by,rot,sq,hr,lx,ly,la,rx,ry,ra]=p;let runPhase=t*2*Math.PI*5;
if(role==='run'||role==='field'){let z=active?runPhase:0;let stride=Math.sin(z),air=Math.abs(Math.sin(z));bx=0;by=active?-13*air:0;rot=active?8+5*Math.sin(z):0;sq=active?1+.13*air-.13*Math.max(0,1-air*3):1;hr=active?-4+4*Math.sin(z-.4):0;lx=-24+stride*13;rx=24-stride*13;ly=-10-23*Math.max(0,stride);ry=-10-23*Math.max(0,-stride);la=18*stride;ra=-18*stride;}
if(role==='catch'){by=11;sq=.82;lx=-29;rx=29;rot=0;hr=0}
image('shadow',0,2,106+(by<0?by*.7:0),14,0);image('shoeL',lx,ly,53,29,la);image('shoeR',rx,ry,55,29,ra);
const hw=99,hh=96;const bodyH=70*sq,bodyW=65/Math.sqrt(sq),bodyY=-48+by+bob;
image('body',bx,bodyY,bodyW,bodyH,rot);const headY=bodyY-bodyH*.48-32;const pk=player||(role==='pitch'||role==='field'?'pitcher_'+String(pitcher).padStart(2,'0'):'batter_'+String(batter).padStart(2,'0'));const hk=pk+'_'+(rear?'back':'front'), hi=I[hk];
if(awayArt){
  const pitching=pk.startsWith('pitcher'), index=Number(pk.slice(-2))-1+(pitching?9:0);
  const team=teamData(1-own()), key=team.code+'Head'+(headSlot(team,index)+(rear?4:0));
  const head=I[key], width=pitching?99:107;
  image(key,bx+Math.sin(rad(rot))*10,headY+hh*.5,width,width*head.height/head.width,hr,.5,.88);
}else{
  const hc=HEAD_CAL[hk];
  const width=(pk.startsWith('pitcher')?90:96)/hc.capWidth;
  image(hk,bx+Math.sin(rad(rot))*10,headY+hh*.5,width,width*hi.height/hi.width,hr,hc.ax,hc.ay);
}
if(role==='catch'){
  if(!rear)image('catcherMask',0,headY+hh*.5-20,76,75);
  hand('handL',-31,-49,0);
  image('glove',29,-52,44,43,-12);
}
else if(role==='swing'){let gx=p[12],gy=p[13]+bob,angle=p[14],a=rad(angle);image('bat',gx,gy,30,127*p[15],angle,.5,.82);let dx=Math.sin(a)*9,dy=-Math.cos(a)*9;hand('handL',gx+dx,gy+dy,angle);hand('handR',gx-dx,gy-dy,angle);}
else if(role==='pitch'){let hx=p[12],hy=p[13]+bob,gx=p[14],gy=p[15]+bob;hand('handR',hx,hy,rot);image('glove',gx,gy,44,45,p[16]);if(!active||t<.53)image('ball',hx-5,hy-6,15,15,0);}
else{let v=active?Math.sin(runPhase):0;hand('handL',-43+v*12,-56+by+v*12,0);if(role==='field')image('glove',43-v*12,-56+by-v*12,40,41,-v*10);else hand('handR',43-v*12,-56+by-v*12,0);}
C.restore();}
function point(x,y,s,mirror,lx,ly){return [x+s*mirror*lx,y+s*ly];}
function releasePoint(x,y,s,mirror){let p=sample(PI,.53);return point(x,y,s,mirror,p[12]-5,p[13]-6);}
function contactPoint(x,y,s,mirror){let p=sample(SW,.50),a=rad(p[14]),d=100*p[15];return point(x,y,s,mirror,p[12]+Math.sin(a)*d,p[13]-Math.cos(a)*d);}
function ball(x,y,r,ang){image('ball',x,y,r,r,ang);}
const names=['한서윤','강하린','윤세아','백도연','차유진','문채원','서이솔','오나경','정다온','임해린','유시온','신가을'];
const rival=['민지우','하예린','김라온','노수빈','신채영','최아란','송하진','이소율','류은재','장연우','심가현','홍다인'];
const positions=['CF','2B','SS','1B','DH','RF','3B','C','LF','P','P','P'];
// Contact, power, running speed and throwing strength per lineup slot.
const grades=[[.82,.44,.97,.68],[.92,.37,.83,.61],[.80,.73,.75,.83],[.64,.98,.45,.76],[.72,.89,.61,.54],[.69,.71,.82,.98],[.78,.65,.70,.80],[.75,.48,.50,.91],[.85,.49,.91,.65]];
let awayArt=false,clock=0,S,jet=null,stick=[0,0],blocked=true,ledger=[],pitchPick=0,kind=0,aim=[0,0],power=false,swing=null,wing=0,runExtra=false,active=0,manual=0,throwChoice=0,autoDemo=false,lastUI='',lastFrame=0,acc=0,zoomG=1,camX=800,camY=450,camStamp=0,innings=3,relayMode=false;
const id=x=>document.getElementById(x),between=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=(a,b)=>a+(b-a)*Math.random(),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),pt=(x,y)=>({x,y});
const B=[pt(0,0),pt(19.4,19.4),pt(0,38.8),pt(-19.4,19.4),pt(0,0)];
const formation=[[0,18.4,9],[0,-2,7],[17,24,3],[10,34,1],[-17,24,6],[-10,34,2],[-35,57,8],[0,72,0],[35,57,5]];
const pitches=['직구','슬라이더','체인지업'];
const art=n=>(n<9?'batter_':'pitcher_')+String(n<9?n+1:n-8).padStart(2,'0');
function rig(team,...args){awayArt=team!==own();drawRig(...args);awayArt=false}
function phase(k){S.phase=k;S.t=0;jet=null;stick=[0,0];id('knob').style.transform='';lastUI=''}
const matchAudio={
  "ambience": "assets/runtime/sound/effects/ambience.mp3",
  "bat1": "assets/runtime/sound/effects/bat1.mp3",
  "bat2": "assets/runtime/sound/effects/bat2.mp3",
  "bat3": "assets/runtime/sound/effects/bat3.mp3",
  "bat4": "assets/runtime/sound/effects/bat4.mp3",
  "batCrowd": "assets/runtime/sound/effects/batCrowd.mp3",
  "mitt1": "assets/runtime/sound/effects/mitt1.mp3",
  "mitt2": "assets/runtime/sound/effects/mitt2.mp3",
  "mitt3": "assets/runtime/sound/effects/mitt3.mp3",
  "fieldMitt": "assets/runtime/sound/effects/fieldMitt.mp3",
  "rally": "assets/runtime/sound/effects/rally.mp3",
  "homeRun": "assets/runtime/sound/effects/homeRun.mp3",
  "boo": "assets/runtime/sound/effects/boo.mp3",
  "ump_play_ball": "assets/runtime/sound/umpire/ump_play_ball.mp3",
  "ump_ball": "assets/runtime/sound/umpire/ump_ball.mp3",
  "ump_strike": "assets/runtime/sound/umpire/ump_strike.mp3",
  "ump_strikeout": "assets/runtime/sound/umpire/ump_strikeout.mp3",
  "ump_foul": "assets/runtime/sound/umpire/ump_foul.mp3",
  "ump_out": "assets/runtime/sound/umpire/ump_out.mp3",
  "ump_safe": "assets/runtime/sound/umpire/ump_safe.mp3",
  "ump_ball_four": "assets/runtime/sound/umpire/ump_ball_four.mp3",
  "ump_hit_by_pitch": "assets/runtime/sound/umpire/ump_hit_by_pitch.mp3",
  "ump_game_set": "assets/runtime/sound/umpire/ump_game_set.mp3",
  "comment_intro": "assets/runtime/sound/commentary/comment_intro.mp3",
  "comment_first_batter": "assets/runtime/sound/commentary/comment_first_batter.mp3",
  "comment_single": "assets/runtime/sound/commentary/comment_single.mp3",
  "comment_double": "assets/runtime/sound/commentary/comment_double.mp3",
  "comment_triple": "assets/runtime/sound/commentary/comment_triple.mp3",
  "comment_home_run": "assets/runtime/sound/commentary/comment_home_run.mp3",
  "comment_run": "assets/runtime/sound/commentary/comment_run.mp3",
  "comment_tie": "assets/runtime/sound/commentary/comment_tie.mp3",
  "comment_comeback": "assets/runtime/sound/commentary/comment_comeback.mp3",
  "comment_defense": "assets/runtime/sound/commentary/comment_defense.mp3",
  "comment_side_change": "assets/runtime/sound/commentary/comment_side_change.mp3",
  "comment_last_attack": "assets/runtime/sound/commentary/comment_last_attack.mp3",
  "comment_extras": "assets/runtime/sound/commentary/comment_extras.mp3",
  "comment_win": "assets/runtime/sound/commentary/comment_win.mp3",
  "comment_walkoff": "assets/runtime/sound/commentary/comment_walkoff.mp3",
  "comment_loss": "assets/runtime/sound/commentary/comment_loss.mp3",
  "comment_draw": "assets/runtime/sound/commentary/comment_draw.mp3"
};
let audioCtx,audioLoad,audioOn=true,stadiumNoise,umpireVoice,commentaryVoice,queuedCommentary;
const audioBuffers=new Map(),audioSources=new Set();
const batSamples=['bat1','bat2','bat3','bat4','batCrowd'];
const mittSamples=['mitt1','mitt2','mitt3'];
let batIndex=0,mittIndex=0;
const musicClips={
  "game": "assets/runtime/sound/bgm/Sports_Digest.mp3",
  "menu": "assets/runtime/sound/bgm/Summer_Baseball.mp3"
};
let musicPlayer,musicKey;
const musicURL=key=>musicClips[key];
function syncMusicVolume(){
 if(!musicPlayer)return;
 const base=musicKey==='game'?.22:.31;
 musicPlayer.volume=base*(umpireVoice||commentaryVoice?.source?.buffer? .44:1);
}
function syncMusic(){
 if(!musicPlayer)return;
 const key=playing&&control!=='auto'?'game':'menu';
 if(musicKey!==key){
  musicKey=key;
  musicPlayer.src=musicURL(key);
 }
 syncMusicVolume();
 if(!audioOn||(key==='game'&&blocked)){
  musicPlayer.pause();
 }else if(musicPlayer.paused){
  musicPlayer.play().catch(()=>{});
 }
}
function unlockMusic(){
 if(!musicPlayer&&window.Audio){
  musicPlayer=new window.Audio();
  musicPlayer.loop=true;
 }
 syncMusic();
}

function unlockMatchAudio(){
 unlockMusic();
 if(!audioCtx){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{audioCtx=new Audio()}catch{return}
 }
 if(audioCtx.state!=='running')audioCtx.resume().then(()=>{syncStadiumNoise();flushCommentary()}).catch(()=>{});
 audioLoad??=Promise.all(Object.entries(matchAudio).map(async([key,source])=>{
  try{
   const response=await fetch(source);
   if(!response.ok)throw new Error('Could not load audio '+source);
   audioBuffers.set(key,await audioCtx.decodeAudioData(await response.arrayBuffer()));
   if(key==='ambience')syncStadiumNoise();
   if(key.startsWith('comment_'))flushCommentary();
  }catch{}
 }));
}
document.addEventListener('pointerdown',unlockMatchAudio);
document.addEventListener('keydown',unlockMatchAudio);
function matchIsAudible(){
 return audioOn&&audioCtx?.state==='running'&&playing&&!blocked&&control!=='auto';
}
function playMatchSound(key,level,loop=false,finalCall=false,offset=0){
 const buffer=audioBuffers.get(key);
 const audible=finalCall?audioOn&&audioCtx?.state==='running'&&control!=='auto':matchIsAudible();
 if(!buffer||!audible)return null;
 const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
 source.buffer=buffer;source.loop=loop;gain.gain.value=level;
 source.connect(gain);gain.connect(audioCtx.destination);
 source.onended=()=>{
  audioSources.delete(source);
  source.disconnect();gain.disconnect();
  if(source===stadiumNoise)stadiumNoise=null;
  if(source===umpireVoice){umpireVoice=null;flushCommentary()}
  if(source===commentaryVoice?.source){
   const finished=commentaryVoice;
   commentaryVoice=null;
   if(finished.key==='intro'&&current?.openingBatterPending){
    current.openingBatterPending=false;
    announce('first_batter',0);
   }
   flushCommentary();
  }
  syncMusicVolume();
 };
 audioSources.add(source);
 source.start(0,offset);
 return source;
}
function stopMatchSounds(){
 stadiumNoise=null;umpireVoice=null;commentaryVoice=null;queuedCommentary=null;
 for(const source of audioSources)source.stop();
 audioSources.clear();
 syncMusicVolume();
}
function syncStadiumNoise(){
 if(!matchIsAudible()||mode==='practice')return;
 stadiumNoise??=playMatchSound('ambience',current?.away?.16:.23,true);
}
function batSound(){playMatchSound(batSamples[batIndex++%batSamples.length],.75)}
function mittSound(){playMatchSound(mittSamples[mittIndex++%mittSamples.length],.63)}
function umpireCall(key,finalCall=false){
 const source=playMatchSound('ump_'+key,.88,false,finalCall);
 if(!source)return;
 const previous=umpireVoice;
 umpireVoice=source;
 syncMusicVolume();
 previous?.stop();
 if(commentaryVoice){
  const interrupted=commentaryVoice;
  commentaryVoice=null;
  const offset=interrupted.offset+audioCtx.currentTime-interrupted.started;
  if(offset<interrupted.source.buffer.duration-.18&&(!queuedCommentary||interrupted.priority>=queuedCommentary.priority)){
   if(queuedCommentary?.key==='first_batter')current.openingBatterPending=true;
   queuedCommentary={...interrupted,offset};
  }
  interrupted.source.stop();
 }
}
function announce(key,priority=1,finalCall=false){
 if(!audioOn||control==='auto'||mode==='practice')return;
 if(!queuedCommentary||priority>=queuedCommentary.priority){
  queuedCommentary={key,priority,finalCall,offset:0};
 }
 flushCommentary();
}
function flushCommentary(){
 if(umpireVoice||commentaryVoice||!queuedCommentary)return;
 const cue=queuedCommentary;
 const source=playMatchSound('comment_'+cue.key,.80,false,cue.finalCall,cue.offset);
 if(!source)return;
 queuedCommentary=null;
 commentaryVoice={...cue,source,started:audioCtx.currentTime};
 syncMusicVolume();
}
const hitCommentary={'안타':'single','2루타':'double','3루타':'triple'};
function announcePlay(label,before){
 if(S.half!==own())return;
 const ours=S.score[S.half],theirs=S.score[1-S.half];
 if(S.half===1&&S.inning>=innings&&before<=theirs&&ours>theirs){
  current.walkoff=true;
  return;
 }
 if(label.startsWith('홈런'))announce('home_run',3);
 else if(ours>before&&before<theirs&&ours>theirs)announce('comeback',3);
 else if(ours>before&&before<theirs&&ours===theirs)announce('tie',3);
 else if(ours===before+1)announce('run',2);
 else if(hitCommentary[label])announce(hitCommentary[label]);
}
const pitchCalls={'볼':'ball','스트라이크':'strike','헛스윙':'strike','삼진 아웃':'strikeout',
 '파울':'foul','볼넷':'ball_four','몸에 맞는 공':'hit_by_pitch'};
function msg(s){S.message=s;S.until=clock+2}
function name(team,n){return teamData(team).players[n]}
function lineupPlayer(team,slot){return S.lineups[team][(slot+9)%9]}
function batterId(){return lineupPlayer(S.half,S.order[S.half]%9)}
function grade(n){const row=teamData(S.half).batters[n];return S.half!==own()?row:[grown(n,'c',row[0]),grown(n,'p',row[1]),grown(n,'run',row[2]),row[3]]}
function userBat(){return S.half===own()&&!autoDemo}
function userDef(){return S.half!==own()&&!autoDemo}
function reset(){S={inning:1,half:0,score:[0,0],hits:[0,0],order:[0,0],lineups:[[0,1,2,3,4,5,6,7,8],selectedLineup.length?selectedLineup.slice():recommendedLineup()],pitcher:[9,starter],used:[[9],[starter]],loads:[[0,0,0],[0,0,0]],bases:[null,null,null,null],outs:0,balls:0,strikes:0,message:'',until:0};clock=0;ledger=[];pitchPick=0;power=false;S.lines=[[],[]];S.halfRuns=0;S.halfHits=0;enterBatter()}
function enterBatter(){
 ready();S.lastPitch='';S.pa=false;phase('walkup');
 if(playing&&current?.opened&&!current.firstBatter&&S.half===own()){
  current.firstBatter=true;
  if(commentaryVoice?.key==='intro'||queuedCommentary?.key==='intro')current.openingBatterPending=true;
  else announce('first_batter',1);
 }
}
function lineTable(){let row=(v,tag)=>'<tr>'+v.map(x=>'<'+tag+'>'+x+'</'+tag+'>').join('')+'</tr>';let start=Math.max(1,S.inning-5),innings=Array.from({length:S.inning-start+1},(_,i)=>start+i);return '<table class="line">'+row(['',...innings,'R','H'],'th')+[0,1].map(tm=>row([teamData(tm).name,...innings.map(i=>S.lines[tm][i-1]??(i===S.inning&&tm===S.half?S.score[tm]-S.halfRuns:'–')),S.score[tm],S.hits[tm]],'td')).join('')+'</table>'}
function ready(){phase('ready');relayMode=false;aim=[0,0];swing=null;throwChoice=0;runExtra=false;wing=0;kind=pitchPick;S.runs=[];S.ball=null;S.swingAim=null}
function panel(title,body,buttons){blocked=true;stopMatchSounds();syncMusic();jet=null;stick=[0,0];id('overlay').hidden=false;let p=id('panel');p.innerHTML='<div id="splash">GAIA BASEBALL GIRLS</div><h1>'+title+'</h1>'+body;for(const [label,fn] of buttons){let b=document.createElement('button');b.textContent=label;b.onclick=fn;p.append(b)}}
function resume(){blocked=false;lastFrame=0;id('overlay').hidden=true;syncMusic();syncStadiumNoise();sync()}
const pitcherSlots=[9,10,11];
const pitcherProfiles=[
  {control:.80, velocity:.72, stamina:.90, best:0, note:'균형형. 직구가 주무기이며 여러 이닝을 맡기 좋습니다.'},
  {control:.68, velocity:.92, stamina:.63, best:1, note:'강속구형. 빠른 공과 크게 휘는 슬라이더가 강점입니다.'},
  {control:.91, velocity:.60, stamina:.74, best:2, note:'제구형. 코너 공략과 낙차 큰 체인지업에 강합니다.'},
];
const hitterNotes=[
  '빠른 발로 출루를 득점 기회로 바꾸는 리드오프.',
  '미트가 넓고 타이밍에 여유가 있는 교타자.',
  '컨택트와 장타가 고른 중심 타자.',
  '팀에서 가장 멀리 치는 장타자. 정확한 타이밍이 필요합니다.',
  '장타력에 비해 조준과 타이밍이 안정적인 중심 타자.',
  '장타와 주루를 함께 갖춘 타자.',
  '빠른 타구에도 안정적으로 대응하는 균형형 타자.',
  '큰 스윙보다 공을 정확히 맞히는 쪽에 강한 포수.',
  '출루하면 빠른 발로 다음 타순에 기회를 잇는 타자.',
];
let selectedLineup=[], starter=9, focusedPlayer=0, swapSlot=null;
function recommendedLineup(date=new Date()){
  const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  const pool=grades.map((_,i)=>i);
  const form=i=>(((day*17+i*31)%19)-9)*.005;
  const take=score=>{
    pool.sort((a,b)=>score(b)-score(a)||a-b);
    return pool.shift();
  };
  const weights=[[.32,.07,.37,.24],[.43,.08,.15,.34],[.39,.39,.10,.12],[.14,.72,.03,.11],[.20,.60,.08,.12],[.34,.41,.12,.13],[.34,.30,.23,.13],[.43,.19,.17,.21],[.33,.09,.38,.20]];
  return weights.map(([contact,power,run,eye])=>take(i=>
    grades[i][0]*contact+grades[i][1]*power+grades[i][2]*run+plateDiscipline[i]*eye+form(i)));
}
const dugoutArt={
  "locker": "assets/runtime/scenes/locker.webp",
  "pause": "assets/runtime/scenes/pause.webp"
};
function lineupCard(i,slot=null){
 const club=league[0], batting=slot!==null, selected=batting?swapSlot===slot:starter===i;
 const action=batting?'data-lineup="'+slot+'"':'data-starter="'+i+'"';
 return '<button class="portrait-card dugout-card" '+action+' aria-pressed="'+selected+'" aria-label="'+
 (batting?(slot+1)+'번 ':'선발 ')+club.players[i]+'">'+artTag(menuPortrait(club,i,'card'),originalPortraitMode?'original-card':'')+
 (batting?'<b class="order-number">'+(slot+1)+'</b>':selected?'<b class="order-number">선발</b>':'')+
 '<strong><span>'+positions[i]+'</span>'+club.players[i]+'</strong></button>';
}
function changeLineup(from,to){
 if(from!==to){
  [selectedLineup[from],selectedLineup[to]]=[selectedLineup[to],selectedLineup[from]];
 }
 focusedPlayer=selectedLineup[to];swapSlot=null;
 locker();
 id('panel').querySelector('[data-lineup="'+to+'"]')?.focus({preventScroll:true});
}
function enableLineupDrag(card){
 let gesture,dragged=false;
 const targetAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-lineup]');
 const clear=()=>{
  gesture?.target?.classList.remove('drop-target');
  gesture?.ghost?.remove();
  card.classList.remove('dragging');
  gesture=null;
 };
 card.onpointerdown=e=>{
  if(e.button!==0)return;
  dragged=false;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,target:null};
  card.setPointerCapture(e.pointerId);
 };
 card.onpointermove=e=>{
  if(gesture?.id!==e.pointerId)return;
  if(!dragged&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<9)return;
  if(!dragged){
   dragged=true;card.classList.add('dragging');
   const ghost=document.createElement('div'),rect=card.getBoundingClientRect();
   ghost.className='lineup-ghost';
   ghost.setAttribute('aria-hidden','true');
   ghost.style.width=rect.width+'px';ghost.style.height=rect.height+'px';
   ghost.innerHTML=card.innerHTML;
   document.body.append(ghost);
   gesture.ghost=ghost;
  }
  gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
  gesture.target?.classList.remove('drop-target');
  gesture.target=targetAt(e);
  if(gesture.target!==card)gesture.target?.classList.add('drop-target');
 };
 card.onpointerup=e=>{
  if(gesture?.id!==e.pointerId)return;
  const target=dragged?targetAt(e):null;
  clear();
  if(target&&target!==card)changeLineup(+card.dataset.lineup,+target.dataset.lineup);
 };
 card.onpointercancel=clear;
 card.onlostpointercapture=clear;
 card.onclick=e=>{
  if(dragged&&e.detail!==0){dragged=false;return}
  const slot=+card.dataset.lineup;
  if(swapSlot!==null){changeLineup(swapSlot,slot);return}
  swapSlot=slot;focusedPlayer=selectedLineup[slot];locker();
  id('panel').querySelector('[data-lineup="'+slot+'"]')?.focus({preventScroll:true});
 };
}
function locker(){
 const club=league[0],n=focusedPlayer,pitcher=n>=9;
 const skills=pitcher?statsPitch:n===4?statsBat:[...statsBat,...statsField];
 const stats=skills.map(([label,key])=>'<span>'+label+' <b>'+Math.round(grown(n,key,baseValue(n,key))*100)+'</b></span>').join('');
 const note=pitcher?club.pitchers[n-9].note:hitterNotes[n];
 uiPage('locker','<div class="locker-stage"><div class="screen-heading"><h1>'+ico(14)+'가이아 레드 락커룸</h1></div>'+
 '<div class="locker-layout"><section class="glass lineup-deck"><div class="locker-section-title"><h2>타순</h2><small aria-live="polite">'+
 (swapSlot===null?'카드를 끌어서 놓거나 두 장을 차례로 선택':(swapSlot+1)+'번과 바꿀 카드를 선택')+'</small></div>'+
 '<div class="lineup-grid">'+selectedLineup.map((i,slot)=>lineupCard(i,slot)).join('')+'</div></section>'+
 '<section class="glass pitchers-deck"><div class="locker-section-title"><h2>선발투수</h2></div>'+
 '<div class="locker-pitchers">'+pitcherSlots.map(i=>lineupCard(i)).join('')+'</div>'+
 '<div class="locker-profile">'+artTag(menuPortrait(club,n,'card'),'locker-face')+
 '<div><h3>'+club.players[n]+' <small>'+positions[n]+'</small></h3><p>'+note+'</p><div class="locker-stats">'+stats+'</div></div></div></section></div>'+
 '<footer class="locker-actions"><button class="arcade-tab" id="recommend">'+mini('추천 타순',14)+'</button>'+
 '<button class="arcade-tab primary-tab" id="backRoster">'+mini('선수로 돌아가기',1)+'</button></footer></div>');
 const element=id('panel');
 element.querySelectorAll('[data-lineup]').forEach(enableLineupDrag);
 element.querySelectorAll('[data-starter]').forEach(button=>button.onclick=()=>{
  starterOverride=starter=focusedPlayer=+button.dataset.starter;swapSlot=null;locker();
  id('panel').querySelector('[data-starter="'+starter+'"]')?.focus({preventScroll:true});
 });
 id('recommend').onclick=()=>{selectedLineup=recommendedLineup();focusedPlayer=selectedLineup[0];swapSlot=null;locker()};
 id('backRoster').onclick=()=>{swapSlot=null;playersPage()};
}
function pause(){
 if(blocked||!S)return;
 const mine=own();
 const bullpen=userDef()&&S.phase==='ready'?pitcherSlots.filter(n=>!S.used[mine].includes(n)):[];
 const score=[0,1].map(side=>'<div>'+artTag(teamData(side).logo)+'<span>'+teamData(side).name+'</span><strong>'+
 S.score[side]+'</strong></div>').join('');
 panel('<span class="visually-hidden">일시정지</span>','<div class="pause-screen" style="'+tabStyle+';--pause-art:'+cssImage(dugoutArt.pause)+'">'+
 '<div class="pause-scoreboard">'+artTag(ui.logo,'pause-logo')+'<div class="pause-score">'+score+'</div><span class="pause-inning">'+
 S.inning+'회 '+(S.half?'말':'초')+' · '+S.outs+'아웃</span></div><section class="pause-menu"><h2>일시정지</h2>'+
 '<div class="pause-buttons"><button class="pause-action pause-main" id="pauseResume">'+mini('경기 계속',0)+'</button>'+
 '<button class="pause-action" id="pauseAudio">'+(audioOn?'소리 끄기':'소리 켜기')+'</button>'+
 '<button class="pause-action" id="pauseExit">'+mini('경기 나가기',3)+'</button></div>'+
 (bullpen.length?'<div class="pause-bullpen"><h3>투수 교체</h3><div>'+bullpen.map(i=>
 '<button class="pause-pitcher" data-relief="'+i+'">'+artTag(menuPortrait(league[0],i,'card'))+'<span>'+name(mine,i)+'</span></button>').join('')+
 '</div></div>':'')+'</section></div>',[]);
 id('pauseResume').onclick=resume;
 id('pauseAudio').onclick=()=>{
  audioOn=!audioOn;
  syncMusic();
  id('pauseAudio').textContent=audioOn?'소리 끄기':'소리 켜기';
 };
 id('pauseExit').onclick=()=>{
  playing=false;
  pages[mode==='practice'?'practice':mode==='friendly'?'friendly':mode==='cup'?'cup':'league']();
 };
 id('panel').querySelectorAll('[data-relief]').forEach(card=>card.onclick=()=>{
  const n=+card.dataset.relief;
  S.pitcher[mine]=n;S.used[mine].push(n);resume();
 });
}

const fullScreenRoot=id('gameRoot'),fullscreenToggle=id('fullscreenToggle');
const activeFullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
function syncFullscreen(){
 const active=activeFullscreen()===fullScreenRoot;
 const label=active?'전체화면 종료':'전체화면';
 fullscreenToggle.setAttribute('aria-pressed',String(active));
 fullscreenToggle.setAttribute('aria-label',label);
 fullscreenToggle.title=label;
}
let fullscreenStatusTimer;
fullscreenToggle.onclick=async()=>{
 const status=id('fullscreenStatus');
 status.textContent='';
 try{
  if(activeFullscreen()===fullScreenRoot){
   const exit=document.exitFullscreen||document.webkitExitFullscreen;
   if(!exit)throw Error();
   await exit.call(document);
  }else{
   const enter=fullScreenRoot.requestFullscreen||fullScreenRoot.webkitRequestFullscreen;
   if(!enter)throw Error();
   await enter.call(fullScreenRoot);
  }
  syncFullscreen();
 }catch{
  status.textContent='이 화면에서는 전체화면으로 전환할 수 없습니다.';
  clearTimeout(fullscreenStatusTimer);
  fullscreenStatusTimer=setTimeout(()=>{status.textContent=''},2600);
 }
};
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('webkitfullscreenchange',syncFullscreen);
id('pause').setAttribute("aria-label","일시정지");id('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function summary(){return teamData(0).name+' '+S.score[0]+' : '+S.score[1]+' '+teamData(1).name+'　'+S.inning+'회'+(S.half?'말':'초')}
function pitchHUD(){
 const n=S.pitcher[1-S.half];
 const reading=S.lastPitch?.split(/\s+/)??[];
 return '<div class="pitch-name">'+name(1-S.half,n)+' <b>'+S.loads[1-S.half][n-9]+'구</b></div>'+
 (reading.length?'<div class="speed"><span>'+reading[0]+'</span><strong>'+reading.slice(1).join(' ')+'</strong></div>':'');
}
function sync(){
 syncRelease();
 let k=S.phase,signature=[k,S.half,power,pitchPick,runExtra,throwChoice,relayMode,autoDemo,Boolean(S.owner),Boolean(S.throwing)].join('/');
 const scoreboard=[0,1].map(i=>'<div class="club '+(S.half===i?'at-bat':'')+'">'+artTag(teamData(i).logo)+'<span>'+teamData(i).name+'</span><strong>'+S.score[i]+'</strong></div>').join('');
 const board=scoreboard+'<div class="inning"><b>'+S.inning+'</b>'+ (S.half?'회 말':'회 초')+'</div>';
 if(id('score')._html!==board){id('score').innerHTML=board;id('score')._html=board}
 let shown=k==='result'&&S.pa?S.finishedBatter:batterId();
 const lights=(label,cls,n,max)=>'<div class="count '+cls+'"><b>'+label+'</b>'+Array.from({length:max},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</div>';
 const info='<div class="occupied" aria-label="주자 현황">'+[1,2,3].map(i=>'<i class="base'+i+(S.bases[i]!=null?' on':'')+'"></i>').join('')+'</div>'+
 '<div class="counts">'+lights('B','ball-count',S.balls,3)+lights('S','strike-count',S.strikes,2)+lights('O','out-count',S.outs,2)+'</div><strong class="batter-name">'+name(S.half,shown)+' <small>타석</small></strong>';
 let card='',detail='',banner='';
 if(k==='walkup'){
  banner='<strong>'+(S.order[S.half]%9+1)+'번 · '+name(S.half,shown)+'</strong><small>'+
    positions[shown]+' · '+teamData(S.half).name+'　·　다음 '+name(S.half,lineupPlayer(S.half,(S.order[S.half]+1)%9))+'</small>';
 }else if(k==='live'){
  const fielder=S.owner??S.throwing?.recv??(userDef()?S.field?.[active]:null);
  const runner=S.runs.filter(r=>!r.out&&!r.done).reduce((lead,r)=>!lead||r.target>lead.target?r:lead,null);
  if(fielder)banner='<strong>'+name(1-S.half,fielder.n)+'</strong><small>'+positions[fielder.n]+' · 수비</small>';
  else if(runner)banner='<strong>'+name(S.half,runner.n)+'</strong><small>주자</small>';
 }else if(k==='result'){
  card=S.message;
  if(S.pa)banner='<strong>'+name(S.half,shown)+'</strong><small>'+positions[shown]+' · '+teamData(S.half).name+'</small>';
  detail=S.pa?S.outs+'아웃':S.balls+'볼 '+S.strikes+'스트라이크';
 }else if(k==='change'){
  card=S.inning+'회'+(S.half?'말':'초')+' 종료';
  detail='세 번째 아웃　·　'+(S.score[S.half]-S.halfRuns)+'득점 '+(S.hits[S.half]-S.halfHits)+'안타';
  const final=S.inning>=innings&&(S.half?S.score[1]!==S.score[0]:S.score[1]>S.score[0]);
  detail+='<br>'+(final?'경기 종료':'다음은 '+teamData(1-S.half).name+' 공격')+lineTable();
 }
 const content=card?'<strong>'+card+'</strong><small>'+detail+'</small>':'';
 const signalPitch=k==='wind'?kind:pitchPick;
 const signal=userDef()&&(k==='ready'||k==='wind')?
   '<small aria-hidden="true">'+(signalPitch+1)+'</small><strong>'+pitches[signalPitch]+'</strong>':'';
 for(const [key,html] of [['info',info],['callout',content],['pitchRead',pitchHUD()],['playerBanner',banner],['catcherSign',signal]]){
  const element=id(key);
  if(element._html!==html){element.innerHTML=html;element._html=html}
 }
 id('toast').textContent=k==='live'&&clock<S.until?S.message:'';

 if(signature===lastUI)return;
 lastUI=signature;
 const a=id('acts');
 const layout=userDef()&&k==='live'?'diamond':userDef()&&['ready','wind'].includes(k)||userBat()&&['ready','wind','flight'].includes(k)?'duel':'utility';
 a.className=layout;
 a.replaceChildren();
 function add(label,f,style,icon,pressed){
  const button=document.createElement('button');
  button.className=style;
  button.innerHTML=(icon==null?'':ico(icon))+'<span>'+label+'</span>';
  if(pressed!==undefined)button.setAttribute('aria-pressed',pressed);
  button.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();if(!blocked){f();sync()}};
  button.onclick=e=>{if(e.detail===0&&!blocked){f();sync()}};
  a.append(button);
  return button;
 }
 if(userDef()&&(k==='ready'||k==='wind')){
  add(pitches[pitchPick]+' ▸',()=>{if(S.phase==='ready')pitchPick=(pitchPick+1)%3},'secondary').disabled=k==='wind';
  add(k==='ready'?'투구':'릴리스',k==='ready'?startPitch:releaseTap,'action pitch-action',0);
 }
 if(userBat()&&['ready','wind','flight'].includes(k)){
  add(power?'강타':'일반',()=>{if(swing===null)power=!power},'secondary',null,power);
  add('스윙',batTap,'action swing-action',5);
 }
 if(layout==='diamond'){
  for(const i of [1,2,3,4])add(i===4?'홈':i+'루',()=>{throwChoice=i},'bag bag'+i,null,throwChoice===i);
  add('중계',()=>{relayMode=!relayMode},'relay',null,relayMode);
  if(!S.owner&&!S.throwing)add('다이빙',dive,'dive',13);
 }
 if(k==='live'&&userBat()){
  add('멈춤',hold,'secondary');
  add('한 루 더',more,'action run-action',null,runExtra);
 }
}
function pad(e){let r=id('pad').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.47),y=(e.clientY-r.top-r.height/2)/(r.height*.47),m=Math.max(1,Math.hypot(x,y));stick=[x/m,y/m];id('knob').style.transform='translate('+stick[0]*42+'%,'+stick[1]*42+'%)'}
id('pad').onpointerdown=e=>{if(blocked)return;jet=e.pointerId;e.target.setPointerCapture(jet);pad(e)};id('pad').onpointermove=e=>{if(jet===e.pointerId)pad(e)};id('pad').onpointerup=id('pad').onpointercancel=()=>{jet=null;stick=[0,0];id('knob').style.transform=''};
function startPitch(){if(S.phase!=='ready')return;let tm=1-S.half,n=S.pitcher[tm];const backup=pitcherSlots.find(i=>!S.used[tm].includes(i));
if(!userDef()&&backup!==undefined&&S.loads[tm][n-9]>=fatigueStart(pitcherData(tm,n-9))+3){
  n=S.pitcher[tm]=backup;
  S.used[tm].push(n);
}
kind=userDef()?pitchPick:(Math.random()<.48?pitcherData(tm,n-9).best:Math.floor(rand(0,3)));let target=userDef()?aim.slice():[Math.random()<.035?(batterId()%3===0?-1:1)*rand(1.45,1.83):rand(-1.22,1.22),rand(-1.15,1.15)];S.pitch={target,x:0,z:0,release:null,secs:0,decision:false};phase('wind')}
function syncRelease(){
  const button=id('releaseControl');
  const visible=S.phase==='wind'&&userDef();
  button.hidden=!visible;
  if(!visible)return;
  const half=releaseWindow(pitcherData(1-S.half,S.pitcher[1-S.half]-9).control);
  const locked=S.pitch.release!==null;
  const label=locked?(Math.abs(S.pitch.release-releaseCenter)<=half?'정확한 릴리스':'타이밍 빗나감'):'금색 구간에서 한 번 더';
  if(id('releaseLabel').textContent!==label)id('releaseLabel').textContent=label;
  button.dataset.locked=locked;
  id('releaseZone').style.left=(releaseCenter-half)/.95*100+'%';
  id('releaseZone').style.width=2*half/.95*100+'%';
  id('releaseMarker').style.left=clamp((S.pitch.release??S.t)/.95)*100+'%';
}
function releaseTap(){
  if(blocked||!S||S.phase!=='wind'||!userDef()||S.pitch.release!==null)return;
  S.pitch.release=S.t;
  syncRelease();
}

function batTap(){if(!['wind','flight'].includes(S.phase)||swing!==null)return;swing=clock;S.swingAim=aim.slice()}
const releaseCenter = .5225;
const fatigueStart = profile => Math.round(10+profile.stamina*19);
const battingTechnique = [.76, .89, .73, .49, .60, .68, .65, .56, .81];
const plateDiscipline = [.77, .85, .73, .59, .67, .65, .70, .54, .80];
function releaseWindow(control){return .034 + control * .031}
function pitchSpread(release, profile, load){
  const control=profile.control;
  const timingError = release === null ? 2.0 : Math.max(0, Math.abs(release-releaseCenter)-releaseWindow(control))/.25;
  return .075 + (1-control)*.14 + timingError*.31 + Math.max(0,load-fatigueStart(profile))*.009;
}
function launch(){let p=S.pitch,n=S.pitcher[1-S.half]-9,load=++S.loads[1-S.half][n];const profile=pitcherData(1-S.half,n), release=userDef()?p.release:releaseCenter+rand(-.23,.23);const prior=playing&&(mode==='league'||mode==='post')&&1-S.half===own()?career.fatigue[n]:0;let spread=pitchSpread(release,profile,load+prior/3);p.x=p.target[0]+rand(-spread,spread);p.z=p.target[1]+rand(-spread,spread);const pace=(profile.velocity-.72)*.18;
  const fatigue=Math.min(.065,Math.max(0,load-fatigueStart(profile))*.002);
  p.realSecs=[.54,.62,.70][kind]-pace+fatigue;
  p.secs=[.77,.86,.95][kind]-pace+fatigue;
  p.movement=kind===profile.best?1.17:.94;recordPitch(1-S.half,n,p,load,prior);phase('flight');let bat=batterId(),strong=grade(bat)[1]>.80,r=hitRadius(bat,strong),old=(.52+.53*grade(bat)[0])*(strong?.72*1.20:1.35);p.cpuAim=[p.x+rand(-.66,.66)*r[0]/old,p.z+rand(-.70,.70)*r[1]/(old*.83)];p.cpuTime=p.secs-swingLead(strong)+rand(-.17,.17)*swingWindow(bat,strong)/(strong?.120:.160);p.chase=Math.max(Math.abs(p.cpuAim[0]),Math.abs(p.cpuAim[1]))<rand(.90,1.32)}
function advanceOrder(){S.finishedBatter=batterId();S.pa=true;S.order[S.half]++;S.balls=0;S.strikes=0}
function finishPlay(label){
 ledger.push(summary()+' · '+label);phase('result');msg(label);
 const call=pitchCalls[label.split(' · ')[0]];
 if(call)umpireCall(call);
}
function walk(label='볼넷'){const before=S.score[S.half];let n=batterId();if(label==='볼넷')eventXP(S.half,n,'eye');for(let b=1;b<=3;b++){let old=S.bases[b];S.bases[b]=n;if(old==null){n=null;break}n=old}if(n!=null){S.score[S.half]++;playMatchSound('rally',.30)}advanceOrder();finishPlay(label+' · 1루 출루');announcePlay(label,before)}
// R16: reticle and collision share the same normalized radii. No auto aim.
function hitRadius(n,strong){let r=(.32+.20*grade(n)[0])*(strong?.72:1);return [r,r*.64]}
function swingLead(strong){return strong?.112:.09}
function swingWindow(bat,strong){return (strong?.092:.125)*(.78+.32*technique(S.half,bat))}
function timingScale(p,strong,t){return between(1+(p.secs-swingLead(strong)-t)*3.5,.24,3.7)}
function bodyHit(p,bat){let side=bat%3===0?-1:1;return ((p.x-side*2.12)/.65)**2+((p.z-.24)/.95)**2<=1&&Math.abs(p.x)>1.0}
function judge(){S.lastPitch=pitches[kind]+"　"+Math.round(16.8/S.pitch.realSecs*3.6)+" km/h";let p=S.pitch,zone=Math.abs(p.x)<=1&&Math.abs(p.z)<=1,bat=batterId(),[ct,pw]=grade(bat),strong=userBat()?power:pw>.80;let delta=swing===null?9:clock-swing-swingLead(strong),a=S.swingAim||[0,0],dx=p.x-a[0],dz=a[1]-p.z,r=hitRadius(bat,strong),d2=(dx/r[0])**2+(dz/r[1])**2+(delta/swingWindow(bat,strong))**2;
if(bodyHit(p,bat)&&swing===null){playMatchSound('boo',.22);walk('몸에 맞는 공');return}
if(d2<=1){let q=1-d2,angle=(delta/swingWindow(bat,strong)*46+dx/r[0]*23)*(bat%3===0?-1:1),speed=(22+15*pw+(strong?2+3*pw:0))*(.62+.38*q),loft=12+dz*52+rand(-4,4);if(Math.abs(angle)>45){batSound();S.strikes=Math.min(2,S.strikes+1);finishPlay('파울');return}if(q>.65)eventXP(S.half,bat,'c');if(speed>=31)eventXP(S.half,bat,'p');if(Math.abs(delta)<.055)eventXP(S.half,bat,'tech',.5);startLive(angle,speed,loft);return}
mittSound();
if(zone||swing!==null){S.strikes++;if(S.strikes>=3){S.outs++;advanceOrder();finishPlay('삼진 아웃')}else finishPlay(swing===null?'스트라이크':'헛스윙')}else{S.balls++;if(S.balls>=4)walk();else finishPlay('볼')}}
function runner(n,b,target){return {n,base:b,from:b,target,progress:0,speed:0,pos:{...B[b]},out:false,done:false}}
function startLive(angle,speed,loft){batSound();phase('live');let a=angle*Math.PI/180,l=loft*Math.PI/180;S.ball={x:0,y:0,z:1,vx:Math.sin(a)*Math.cos(l)*speed,vy:Math.cos(a)*Math.cos(l)*speed,vz:Math.sin(l)*speed,bounced:false};S.original=S.bases.slice();S.runs=[runner(batterId(),0,1)];let forced=true;for(let b=1;b<=3;b++){if(S.bases[b]==null){forced=false;continue}S.runs.push(runner(S.bases[b],b,forced||loft<18?b+1:b))}S.field=formation.map(([x,y,n],i)=>({...pt(x,y),n:i===0?S.pitcher[1-S.half]:n,i}));S.owner=null;S.throwing=null;S.caught=false;S.firstOut=false;S.scoreBefore=S.score[S.half];S.diveEnd=-1;S.diveReady=0;S.lastThrow=0;S.relayNext=0;S.lastContest=null;relayMode=false;manual=0;zoomG=1.43;camX=800;camY=650;camStamp=clock;active=5;msg('인플레이')}
function more(){runExtra=true;for(let r of S.runs)if(!r.out&&!r.done)r.target=Math.min(4,r.target+1)}
function hold(){runExtra=false;for(let r of S.runs)r.target=Math.min(r.target,Math.min(4,r.base+(r.progress>.01||force(r)?1:0)));for(let r of S.runs){for(let lead of S.runs)if(!lead.out&&!lead.done&&lead.from>r.from&&lead.target<=r.target)lead.target=Math.min(4,r.target+1)}}
function dive(){if(S.t>S.diveReady){S.diveEnd=S.t+.28;S.diveReady=S.t+1.1}}
function move(f,p,s,dt){let d=dist(f,p);if(d<.001)return;let k=Math.min(1,s*dt/d);f.x+=(p.x-f.x)*k;f.y+=(p.y-f.y)*k}
function ground(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=9.81*dt;let drag=Math.exp(-(b.bounced?.9:.095)*dt);b.vx*=drag;b.vy*=drag;if(b.z<=0){b.bounced=true;b.z=0;b.vz=Math.abs(b.vz)>.95?-b.vz*.34:0}}
function force(r){for(let b=0;b<r.from;b++)if(!S.runs.some(o=>o.from===b&&!o.out))return false;return r.base===r.from}
// P, C, 1B, 2B, 3B, SS, LF, CF, RF in formation order.
const positionTraits = [
  {reaction:.71, fielding:.59, arm:.68, accuracy:.71, speed:.63},
  {reaction:.77, fielding:.87, arm:.86, accuracy:.87, speed:.56},
  {reaction:.66, fielding:.92, arm:.61, accuracy:.83, speed:.57},
  {reaction:.87, fielding:.85, arm:.69, accuracy:.91, speed:.77},
  {reaction:.93, fielding:.78, arm:.91, accuracy:.77, speed:.64},
  {reaction:.90, fielding:.88, arm:.86, accuracy:.85, speed:.82},
  {reaction:.70, fielding:.79, arm:.68, accuracy:.74, speed:.74},
  {reaction:.89, fielding:.85, arm:.79, accuracy:.79, speed:.94},
  {reaction:.74, fielding:.79, arm:.96, accuracy:.80, speed:.75},
];
const traits = f => defenseOf(1-S.half,f.i,f.n);
const reactionDelay = f => .34 - traits(f).reaction*.31;
const fieldSpeed = f => 6.25 + traits(f).speed*2.35;
const gloveReach = f => 1.05 + traits(f).fielding*.55;
function canField(f,b,diving){
  const skill=traits(f).fielding;
  const difficulty=clamp(Math.max(0,Math.hypot(b.vx,b.vy)-9)/30);
  const reach=gloveReach(f)*(1-difficulty*(1-skill)*.52);
  return dist(f,b)<reach+(diving?1.48:0) &&
    b.z<1.65+skill*.76 && b.vz<1.6+skill*1.85;
}
function throwFlight(f,target){
  const distance=dist(f,target), skill=traits(f);
  const miss=(.30+distance*.12)*(1-skill.accuracy);
  const to=pt(target.x+rand(-miss,miss),target.y+rand(-miss,miss));
  return {to,len:Math.max(.12,dist(f,to)/(18+skill.arm*16))};
}
function runStep(dt){for(let r of [...S.runs].reverse()){if(r.out||r.done||r.base>=r.target)continue;if(!S.ball.bounced&&!S.caught&&!S.owner&&r.from>0&&S.ball.z>2)continue;let next=r.base+1;if(next<4&&S.runs.some(o=>o!==r&&!o.out&&!o.done&&o.base===next&&o.progress<.04))continue;r.speed=Math.min(6.5+grade(r.n)[2]*1.9,r.speed+(3.7+grade(r.n)[2]*2.5)*dt);r.progress+=r.speed*dt/27.43;r.pos=pt(mix(B[r.base].x,B[next].x,clamp(r.progress)),mix(B[r.base].y,B[next].y,clamp(r.progress)));if(r.progress>=1){r.base=next;r.progress=0;if(next>r.from+1)eventXP(S.half,r.n,'run');if(next===4){r.done=true;S.score[S.half]++}}}}
function chooseThrow(){let choices=S.runs.filter(r=>!r.out&&!r.done&&r.target>r.base);choices.sort((a,b)=>{let val=r=>(r.from===0?.2:0)+(force(r)?1:0)+r.base*.23-r.progress*.8-dist(S.owner,B[r.base+1])*.012;return val(b)-val(a)});return choices.length?choices[0].base+1:0}
function endLive(){if(S.score[S.half]>S.scoreBefore)playMatchSound('rally',.32);let br=S.runs[0];S.bases=[null,null,null,null];if(S.outs<3)for(let r of S.runs)if(!r.out&&!r.done&&r.base>0)S.bases[r.base]=r.n;let safe=!br.out&&br.base>0;if(safe&&!S.firstOut)S.hits[S.half]++;advanceOrder();
 const result=S.caught?'뜬공 아웃':S.firstOut?(safe?'야수 선택':'아웃'):safe?(br.base>=3?'3루타':br.base===2?'2루타':'안타'):'플레이 종료';
 finishPlay(result);announcePlay(result,S.scoreBefore);
}
const baseTouch=.65;
function advancingRunner(dest){
 return S.runs.find(r=>!r.out&&!r.done&&r.base+1===dest&&r.target>=dest);
}
function startFieldThrow(owner,dest,field){
 const bag=B[dest];
 const runner=advancingRunner(dest);
 const relayRequested=S.relayNext===0&&(relayMode||(!userDef()&&dist(owner,bag)>48));
 throwChoice=0;S.relayNext=0;relayMode=false;
 const from={...owner};
 if(runner&&force(runner)&&dist(owner,bag)<=2){
  S.throwing={from,target:bag,to:bag,dest,recv:owner,via:false,t:0,len:.12,secured:true};
 }else{
  let target=bag,via=false;
  const teammates=field.filter(f=>f!==owner);
  let recv=teammates.reduce((a,f)=>dist(f,bag)<dist(a,bag)?f:a);
  if(relayRequested&&dist(owner,bag)>25){
   const mid=pt(mix(owner.x,bag.x,.53),mix(owner.y,bag.y,.53));
   const candidates=teammates.filter(f=>f!==recv&&f.i>=2&&f.i<=5);
   if(candidates.length){
    const cut=candidates.reduce((a,f)=>dist(f,mid)<dist(a,mid)?f:a);
    if(dist(cut,mid)<Math.max(13,dist(owner,bag)*.38)){
     target=mid;recv=cut;via=true;msg('중계 송구');
    }
   }
  }
  S.throwing={from,target,dest,recv,via,t:0,...throwFlight(owner,target)};
 }
 S.owner=null;lastUI='';
}
function receiveFieldThrow(dt){
 const t=S.throwing,b=S.ball,receiver=t.recv,bag=B[t.dest];
 const runner=advancingRunner(t.dest);
 const needsBase=!t.via&&runner&&force(runner);
 if(!t.secured){
  t.t+=dt;
  const catchTarget=t.via||dist(t.target,t.to)>gloveReach(receiver)?t.to:t.target;
  move(receiver,catchTarget,fieldSpeed(receiver),dt);
  const u=clamp(t.t/t.len);
  b.x=mix(t.from.x,t.to.x,u);b.y=mix(t.from.y,t.to.y,u);
  b.z=1.25+Math.sin(Math.PI*u)*2;
  if(u<1||dist(receiver,t.to)>gloveReach(receiver))return;
  playMatchSound('fieldMitt',.58);
  t.secured=true;
 }else if(needsBase){
  move(receiver,bag,fieldSpeed(receiver),dt);
 }
 b.x=receiver.x;b.y=receiver.y;b.z=1.1;
 if(t.via){
  S.relayNext=t.dest;msg('중계 포구');
 }else{
  const forced=needsBase&&dist(receiver,bag)<=baseTouch;
  const tagged=runner&&dist(runner.pos,receiver)<.72;
  if(needsBase&&!forced&&!tagged)return;
  if(forced||tagged){
   if(S.outs===2&&needsBase)S.score[S.half]=S.scoreBefore;
   if(t.from.i!==receiver.i){
    eventXP(1-S.half,t.from.n,'accuracy');
    if(dist(t.from,t.to)>=25)eventXP(1-S.half,t.from.n,'arm');
   }
   runner.out=true;S.outs++;S.firstOut=true;msg('아웃!');umpireCall('out');
   if(t.dest===4&&S.half!==own())announce('defense',2);
  }else if(S.runs.some(r=>!r.out&&((!r.done&&r.base===t.dest)||(r.done&&t.dest===4)))){
   msg('세이프!');umpireCall('safe');
  }
  S.lastContest=t.dest;
 }
 S.owner=receiver;S.grab=S.t;S.lastThrow=S.t;S.throwing=null;
}
function live(dt){let b=S.ball,fs=S.field;
if(!S.owner&&!S.throwing){ground(b,dt);if(Math.hypot(b.x,b.y)>91){if(!b.bounced){if(playing&&S.half===own())current.homer=true;let runs=S.runs.length;S.score[S.half]=S.scoreBefore+runs;S.hits[S.half]++;advanceOrder();playMatchSound('homeRun',.39);finishPlay('홈런 · '+runs+'득점');announcePlay('홈런',S.scoreBefore);return}b.vx*=-.4;b.vy*=-.4;let k=90.8/Math.hypot(b.x,b.y);b.x*=k;b.y*=k}
let look=pt(b.x+b.vx*.38,b.y+b.vy*.38);let best=fs.reduce((a,f)=>dist(f,look)<dist(a,look)?f:a,fs[active]);if(manual<=0&&dist(best,look)+.6<dist(fs[active],look))active=best.i;
const f=fs[active], reacting=S.t>=reactionDelay(f);
if(userDef()&&Math.hypot(...stick)>.18){
  manual=.25;
  if(reacting)move(f,pt(f.x+stick[0]*4,f.y-stick[1]*4),fieldSpeed(f),dt);
}else{
  manual-=dt;
  if(reacting&&S.t>S.diveReady-.74)move(f,look,fieldSpeed(f),dt);
}
for(let f of fs){if(f.i===active)continue;let base=({0:1,1:4,2:1,3:2,4:3,5:2})[f.i];let dest=base?B[base]:pt(formation[f.i][0]*.65+b.x*.35,formation[f.i][1]*.8+b.y*.2);if(S.t>=reactionDelay(f))move(f,dest,fieldSpeed(f)*.63,dt)}
if(reacting&&canField(f,b,S.diveEnd>S.t)){playMatchSound('fieldMitt',.67);S.owner=f;S.grab=S.t;if(!b.bounced){eventXP(1-S.half,f.n,'fielding');if(dist(f,pt(formation[f.i][0],formation[f.i][1]))>=3)eventXP(1-S.half,f.n,'reaction');S.caught=true;S.firstOut=true;S.outs++;S.runs[0].out=true;umpireCall('out');if(S.outs===3&&S.bases[3]!=null&&S.half!==own())announce('defense',2);for(let r of S.runs.slice(1)){r.base=r.from;r.pos={...B[r.from]};r.progress=0;r.target=r.base}msg('플라이 포구')}else msg('포구 · 송구할 루 선택')}}
runStep(dt);if(S.outs>=3){endLive();return}
if(S.owner){let o=S.owner;b.x=o.x;b.y=o.y;b.z=1.1;
let dest=throwChoice||S.relayNext||((!userDef()||S.t-S.grab>1.05)?chooseThrow():0);
if(dest&&S.t-S.grab>.30&&S.t-S.lastThrow>.35)startFieldThrow(o,dest,fs);
}else if(S.throwing)receiveFieldThrow(dt);
if(S.outs>=3||(S.owner&&!S.relayNext&&S.t-S.grab>.42&&S.runs.every(r=>r.out||r.done||r.base>=r.target)))endLive()}
function next(){
if(playing&&mode==='practice'){
 if(drill==='field'){S.outs=0;S.bases=[null,null,null,null];startLive(rand(-26,26),rand(22,29),rand(6,22));return}
 if(S.outs>=3){S.outs=0;S.bases=[null,null,null,null]}
}
if(playing&&control==='late'&&S.inning>=innings)autoDemo=false;
if(playing&&mode==='league'&&S.half===1&&S.outs>=3&&S.inning>innings&&S.score[0]===S.score[1])return over();
if(S.outs>=3&&S.phase!=='change'){
 S.lines[S.half][S.inning-1]=S.score[S.half]-S.halfRuns;phase('change');
 const endsHere=S.inning>=innings&&(S.half?S.score[0]!==S.score[1]:S.score[1]>S.score[0]);
 if(!endsHere)announce('side_change',0);
 return;
}if(S.half&&S.inning>=innings&&S.score[1]>S.score[0])return over();if(S.outs>=3){if(S.inning>=innings&&(!S.half&&S.score[1]>S.score[0]||S.half&&S.score[1]!==S.score[0]))return over();S.half=1-S.half;if(!S.half)S.inning++;S.bases=[null,null,null,null];if(S.inning>innings){let order=S.order[S.half];S.bases[1]=lineupPlayer(S.half,(order+8)%9);S.bases[2]=lineupPlayer(S.half,(order+7)%9)}S.outs=0;S.balls=0;S.strikes=0;S.halfRuns=S.score[S.half];S.halfHits=S.hits[S.half];S.until=0;enterBatter();
 if(S.inning===innings+1&&S.half===0)announce('extras',2);
 else if(S.inning===innings&&S.half===own()&&S.score[own()]<=S.score[1-own()])announce('last_attack',2);
 return;
}if(S.pa)enterBatter();else ready()}
function over(){const ours=S.score[own()],theirs=S.score[1-own()];S.lines[S.half][S.inning-1]=S.score[S.half]-S.halfRuns;phase('end');
 const info=settle(),title=S.score[0]===S.score[1]?'무승부':teamData(Number(S.score[1]>S.score[0])).name+' 승리';
 playing=false;
 panel(title,'<p>'+summaryForResult()+'</p>'+(info?'<p>'+info+'</p>':''),[['계속',pages[mode==='friendly'?'friendly':mode==='cup'?'cup':'league']]]);
 umpireCall('game_set',true);
 announce(ours===theirs?'draw':ours<theirs?'loss':current.walkoff?'walkoff':'win',4,true);
}
function summaryForResult(){return league[current.opponent].name+' '+S.score[current.away?1:0]+' : '+S.score[current.away?0:1]+' 가이아 레드'}
function tick(dt){clock+=dt;S.t+=dt;let k=S.phase;if(k!=='live'&&(!userDef()||k==='ready')&&(!userBat()||swing===null)){let v=userBat()?3.6:4.05;aim[0]=between(aim[0]+stick[0]*dt*v*(userDef()?-1:1),-2.45,2.45);aim[1]=between(aim[1]+stick[1]*dt*v,-1.65,1.65)}
if(k==='walkup'&&S.t>=1.7)ready();else if(k==='change'&&S.t>=2.6)next();else if(k==='ready'&&!userDef()&&S.t>1.0)startPitch();else if(k==='wind'&&S.t>=.95)launch();else if(k==='flight'){let p=S.pitch;if(!userBat()&&p.chase&&S.t>=p.cpuTime&&swing===null){swing=clock;S.swingAim=p.cpuAim}if(S.t>=p.secs)judge()}else if(k==='live')live(dt);else if(k==='result'&&S.t>(S.pa?1.65:.88))next()}
function proj(p){let d=1+.054*p.y/2;return [800+32.3*p.x/d,(812+1.36*p.y)/d]}
function sceneBG(bg,z,x,y){C.save();C.translate(between(800-x*z,1600*(1-z),0),between(450-y*z,900*(1-z),0));C.scale(z,z);C.drawImage(I[bg],0,0,1600,900)}
function fieldCamera(b,draw){
 let z=1.3, focus=[draw[0],draw[1]-b.z*8], points=[focus];
 const runner=S.runs.filter(r=>!r.out&&!r.done&&r.target>r.base).sort((a,b)=>b.progress-a.progress)[0];
 const actor=p=>{let q=proj(p);return [q[0],q[1]-34]};
 const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 if(S.phase==='result'&&S.lastContest){z=2.18;focus=actor(B[S.lastContest]);points=[focus,draw];}
 else if(S.throwing){let t=S.throwing,u=clamp(t.t/t.len),receiver=actor(t.recv),dest=actor(t.to);z=mix(1.28,2.12,smooth(clamp((u-.25)/.75)));points=[focus,receiver,dest];let r=S.runs.find(r=>!r.out&&!r.done&&r.base+1===t.dest&&r.target>=t.dest);if(r&&!t.via)points.push(actor(r.pos));focus=[mix(focus[0],dest[0],.58),mix(focus[1],dest[1],.58)];}
 else if(S.owner){let o=actor(S.owner);z=1.85;focus=o;points=[o,draw];let target=throwChoice||S.relayNext||chooseThrow();if(target){let d=actor(B[target]);if(near(o,d)<310){points.push(d);z=2.0;focus=[mix(o[0],d[0],.45),mix(o[1],d[1],.45)]}}}
 else {let f=actor(S.field[active]);let airborne=!b.bounced&&b.z>3;z=airborne?1.08:1.68;points=[focus,f];if(S.t<.42){z=mix(1.43,z,smooth(clamp(S.t/.42)));points.push(actor(B[0]))}else if(runner&&(near(f,actor(runner.pos))<220||b.bounced&&b.y<42)){points.push(actor(runner.pos));points.push(proj(runner.pos))}focus=[mix(focus[0],f[0],airborne?.2:.45),mix(focus[1],f[1],airborne?.2:.45)];}
 let xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 z=between(Math.min(z,1280/(xmax-xmin+170),660/(ymax-ymin+130)),1,2.25);
 let x=between(focus[0],xmax-620/z,xmin+620/z),y=between(focus[1],ymax-290/z,ymin+290/z);
 let dt=between(clock-camStamp,0,.12);camStamp=clock;let blend=1-Math.exp(-dt*(S.throwing?9:6));
 zoomG=mix(zoomG,z,blend);camX=mix(camX,x,blend);camY=mix(camY,y,blend);
 // Ensure projected ball stays inside the canvas whenever its source art coordinate permits.
 if(S.phase==='live'){camX=between(camX,draw[0]-680/zoomG,draw[0]+680/zoomG);camY=between(camY,focus[1]-330/zoomG,focus[1]+330/zoomG)}
}
function diamond(){let b=S.ball,f=S.field,draw=proj(b);fieldCamera(b,draw);sceneBG('field',zoomG,camX,camY);let objects=f.map(o=>({p:o,n:o.n,def:true})).concat(S.runs.filter(r=>!r.out&&!r.done).map(r=>({p:r.pos,n:r.n,def:false,r})));objects.sort((a,b)=>b.p.y-a.p.y);
for(let o of objects){let [x,y]=proj(o.p),size=between(.63-o.p.y*.005,.25,.67),moving=o.def?(!S.owner&&!S.throwing)||(S.throwing?.secured&&S.throwing.recv===o.p):o.r.target>o.r.base;let dy=o.def&&o.p.i===active&&S.diveEnd>S.t?10:0;rig(o.def?1-S.half:S.half,o.def?'field':'run',x,y+dy,size,clock*.31+(o.n%3)*.14,moving,!o.def,1,art(o.n));if(o.def&&o.p.i===active){C.strokeStyle='#ffda75';C.lineWidth=3;C.beginPath();C.ellipse(x,y,23,6,0,0,7);C.stroke()}}
let [x,y]=draw;if(!S.owner&&!S.throwing?.secured&&b.z>.8){C.beginPath();C.moveTo(x,y-b.z*8);C.lineTo(x-b.vx*.22,y-b.z*8+b.vy*.09+b.vz*.22);C.strokeStyle='#fff5c49c';C.lineWidth=5;C.stroke()}C.fillStyle='#16250f77';C.beginPath();C.ellipse(x,y,7,3,0,0,7);C.fill();ball(x,y-b.z*8,12,clock*500);C.restore()}
function drawPitch(){let tm=S.half,n=S.phase==='result'&&S.pa?S.finishedBatter:batterId(),pn=S.pitcher[1-tm],reverse=tm!==own(),k=S.phase,p=S.pitch,batSide=n%3===0?-1:1;
let wind=k==='wind'?S.t/.95*.53:k==='flight'?Math.min(1,.53+S.t*.85):0;
let strong=userBat()?power:grade(n)[1]>.80;let sw=swing===null?.32:between(.32+(clock-swing)*(.18/swingLead(strong)),.32,1);if(k==='ready')sw=.07+.022*Math.sin(S.t*3);if(k==='walkup')sw=.06*smooth(clamp((S.t-.9)/.7));
let z=k==='walkup'?1+.36*(1-smooth(clamp((S.t-.35)/1.3))):k==='result'&&S.pa?1+.30*smooth(clamp(S.t/.55)):1;let cx=k==='walkup'?(reverse?800:batSide===1?1020:580):800;sceneBG(reverse?'reverse':'stadium',z,cx,reverse?630:680);
let bx=reverse?(batSide===1?665:935):(batSide===1?1020:580),by=reverse?548:855,bs=reverse?.58:1.75,flip=reverse?-batSide:batSide,cp=contactPoint(bx,by,bs,flip);
let zx=800,zy=reverse?495:cp[1],zw=reverse?55:97,zh=reverse?62:110;
let offset=(S.swingAim&&swing!==null?S.swingAim:aim),shot=k==='flight'||k==='wind';
if(reverse)rig(1-tm,'catch',800,554,.58,0,false,false,1,art(7));
if(k==='walkup'&&S.t<.92){let u=smooth(clamp(S.t/.92));rig(tm,'run',bx+batSide*(1-u)*bs*125,by+(1-u)*bs*15,bs,S.t*.35,true,!reverse,-batSide,art(n))}else rig(tm,'swing',bx+(reverse?0:offset[0]*zw*.65),by+(reverse?0:offset[1]*zh*.65),bs,sw,true,!reverse,flip,art(n));
let px=800,py=reverse?877:510,ps=reverse?1.83:.60;rig(1-tm,'pitch',px,py,ps,wind,shot,reverse,1,art(pn));
if(['ready','wind','flight'].includes(k)){C.save();C.fillStyle='#fff';C.globalAlpha=.035;C.fillRect(zx-zw,zy-zh,2*zw,2*zh);C.globalAlpha=1;C.strokeStyle='#ffffffd9';C.lineWidth=2.5;C.strokeRect(zx-zw,zy-zh,2*zw,2*zh);C.strokeStyle='#ffffff39';C.lineWidth=1;C.beginPath();for(let a of [-1/3,1/3]){C.moveTo(zx+a*zw,zy-zh);C.lineTo(zx+a*zw,zy+zh);C.moveTo(zx-zw,zy+a*zh);C.lineTo(zx+zw,zy+a*zh)}C.stroke();
if(reverse||userBat()){
let ret=swing!==null&&S.swingAim?S.swingAim:aim,ax=zx+(reverse?-ret[0]:ret[0])*zw,ay=zy+ret[1]*zh;let [rx,rz]=hitRadius(n,strong),rw=reverse?10:rx*zw,rh=reverse?10:rz*zh;
// A faint ring indicates swing-input time (not contact time); no position hint.
if(!reverse&&userBat()&&k==='flight'&&swing===null&&p){const discipline=disciplineOf(S.half,batterId()), remaining=p.secs-swingLead(strong)-S.t;
let scale=timingScale(p,strong,S.t);
const opacity=(.42+.18*discipline)*clamp((.22+.34*discipline-remaining)/.08);
C.strokeStyle='rgba(245,250,255,'+opacity+')';C.lineWidth=2;C.beginPath();C.ellipse(ax,ay,rw*scale,rh*scale,0,0,7);C.stroke()}
C.strokeStyle=reverse?'#ffdb74':strong?'#ff876c':'#ffdb74';C.lineWidth=2.5;C.beginPath();C.ellipse(ax,ay,rw,rh,0,0,7);C.stroke();C.lineWidth=1.5;C.beginPath();C.moveTo(ax-5,ay);C.lineTo(ax+5,ay);C.moveTo(ax,ay-5);C.lineTo(ax,ay+5);C.stroke();}C.restore()}
if(k==='result'&&p&&S.lastPitch){C.strokeStyle='#fff9';C.lineWidth=2;C.strokeRect(zx-zw,zy-zh,2*zw,2*zh);ball(zx+(reverse?-p.x:p.x)*zw,zy+p.z*zh,reverse?11:22,0)}
if(k==='flight'){let u=clamp(S.t/p.secs),src=releasePoint(px,py,ps,1),bend=Math.sin(Math.PI*u)*(kind===1?zw*.72*p.movement:0);let x=mix(src[0],zx+(reverse?-p.x:p.x)*zw,u)+bend*(reverse?-1:1),y=mix(src[1],zy+p.z*zh,u)-Math.sin(Math.PI*u)*(kind===2?40*p.movement:13);ball(x,y,mix(reverse?26:8,reverse?10:27,u),clock*800)}
C.restore()}
function render(){if(!S)return;if(S.phase==='change'){sceneBG('field',1.025,800,450);C.restore()}else if(S.phase==='live'||S.phase==='result'&&S.ball)diamond();else drawPitch();sync()}
function frame(now){let dt=lastFrame?Math.min(.09,(now-lastFrame)/1000):0;lastFrame=now;if(!blocked){acc+=dt;while(acc>=1/120&&!blocked){tick(1/120);acc-=1/120}render()}requestAnimationFrame(frame)}
const league=[
  {
    "code": "RED",
    "name": "가이아 레드",
    "colors": "크림슨·아이보리",
    "style": "1번 한서윤의 출루와 4번 백도연의 장타",
    "players": [
      "한서윤",
      "강하린",
      "윤세아",
      "백도연",
      "차유진",
      "문채원",
      "서이솔",
      "오나경",
      "정다온",
      "임해린",
      "유시온",
      "신가을"
    ],
    "heads": [
      "assets/runtime/teams/RED_heads_1.webp",
      "assets/runtime/teams/RED_heads_2.webp",
      "assets/runtime/teams/RED_heads_3.webp",
      "assets/runtime/teams/RED_heads_4.webp",
      "assets/runtime/teams/RED_heads_5.webp",
      "assets/runtime/teams/RED_heads_6.webp",
      "assets/runtime/teams/RED_heads_7.webp",
      "assets/runtime/teams/RED_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/RED_logo.webp",
    "shoe": "assets/runtime/teams/RED_shoe.webp"
  },
  {
    "code": "BLU",
    "name": "블루 나인",
    "colors": "코발트·화이트",
    "style": "민지우와 하예린이 만드는 짧은 공격, 이소율 중심의 수비",
    "players": [
      "민지우",
      "하예린",
      "김라온",
      "노수빈",
      "신채영",
      "최아란",
      "송하진",
      "이소율",
      "류은재",
      "장연우",
      "심가현",
      "홍다인"
    ],
    "heads": [
      "assets/runtime/teams/BLU_heads_1.webp",
      "assets/runtime/teams/BLU_heads_2.webp",
      "assets/runtime/teams/BLU_heads_3.webp",
      "assets/runtime/teams/BLU_heads_4.webp",
      "assets/runtime/teams/BLU_heads_5.webp",
      "assets/runtime/teams/BLU_heads_6.webp",
      "assets/runtime/teams/BLU_heads_7.webp",
      "assets/runtime/teams/BLU_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/BLU_logo.webp",
    "shoe": "assets/runtime/teams/BLU_shoe.webp"
  },
  {
    "code": "ATH",
    "name": "아테나 아울스",
    "colors": "네이비·은색",
    "style": "유격수 권세린의 넓은 수비와 김서현의 제구",
    "players": [
      "백수아",
      "남예은",
      "권세린",
      "장혜주",
      "윤가람",
      "도유림",
      "문소정",
      "고하영",
      "이채아",
      "김서현",
      "정유나",
      "한예지"
    ],
    "heads": [
      "assets/runtime/teams/ATH_heads_1.webp",
      "assets/runtime/teams/ATH_heads_2.webp",
      "assets/runtime/teams/ATH_heads_3.webp",
      "assets/runtime/teams/ATH_heads_4.webp",
      "assets/runtime/teams/ATH_heads_5.webp",
      "assets/runtime/teams/ATH_heads_6.webp",
      "assets/runtime/teams/ATH_heads_7.webp",
      "assets/runtime/teams/ATH_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/ATH_logo.webp",
    "shoe": "assets/runtime/teams/ATH_shoe.webp"
  },
  {
    "code": "ART",
    "name": "아르테미스 애로우즈",
    "colors": "포레스트 그린·크림",
    "style": "전채린의 빠른 주루와 오서진의 강한 우익수 송구",
    "players": [
      "전채린",
      "서유안",
      "이예슬",
      "권다정",
      "김소희",
      "오서진",
      "송미루",
      "양혜원",
      "표지안",
      "차나린",
      "마지선",
      "신하은"
    ],
    "heads": [
      "assets/runtime/teams/ART_heads_1.webp",
      "assets/runtime/teams/ART_heads_2.webp",
      "assets/runtime/teams/ART_heads_3.webp",
      "assets/runtime/teams/ART_heads_4.webp",
      "assets/runtime/teams/ART_heads_5.webp",
      "assets/runtime/teams/ART_heads_6.webp",
      "assets/runtime/teams/ART_heads_7.webp",
      "assets/runtime/teams/ART_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/ART_logo.webp",
    "shoe": "assets/runtime/teams/ART_shoe.webp"
  },
  {
    "code": "NIKE",
    "name": "니케 윙스",
    "colors": "금색·차콜",
    "style": "4번 황세영과 5번 유다희의 연속 장타",
    "players": [
      "권나율",
      "윤하람",
      "최유정",
      "황세영",
      "유다희",
      "임하영",
      "장유민",
      "서나현",
      "변채은",
      "진수연",
      "송아윤",
      "강지현"
    ],
    "heads": [
      "assets/runtime/teams/NIKE_heads_1.webp",
      "assets/runtime/teams/NIKE_heads_2.webp",
      "assets/runtime/teams/NIKE_heads_3.webp",
      "assets/runtime/teams/NIKE_heads_4.webp",
      "assets/runtime/teams/NIKE_heads_5.webp",
      "assets/runtime/teams/NIKE_heads_6.webp",
      "assets/runtime/teams/NIKE_heads_7.webp",
      "assets/runtime/teams/NIKE_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/NIKE_logo.webp",
    "shoe": "assets/runtime/teams/NIKE_shoe.webp"
  },
  {
    "code": "HES",
    "name": "헤스티아 플레임스",
    "colors": "오렌지·버건디",
    "style": "포수 나서빈의 안정적인 수비와 홍예원의 긴 이닝 소화",
    "players": [
      "김보민",
      "신유라",
      "안세은",
      "장은설",
      "곽미진",
      "원혜령",
      "구예림",
      "나서빈",
      "홍수연",
      "홍예원",
      "박하경",
      "서다혜"
    ],
    "heads": [
      "assets/runtime/teams/HES_heads_1.webp",
      "assets/runtime/teams/HES_heads_2.webp",
      "assets/runtime/teams/HES_heads_3.webp",
      "assets/runtime/teams/HES_heads_4.webp",
      "assets/runtime/teams/HES_heads_5.webp",
      "assets/runtime/teams/HES_heads_6.webp",
      "assets/runtime/teams/HES_heads_7.webp",
      "assets/runtime/teams/HES_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/HES_logo.webp",
    "shoe": "assets/runtime/teams/HES_shoe.webp"
  },
  {
    "code": "DEM",
    "name": "데메테르 하베스트",
    "colors": "올리브·밀색",
    "style": "문해나와 도수진이 선구안으로 출루를 쌓는 팀",
    "players": [
      "문해나",
      "도수진",
      "황예진",
      "유세경",
      "최보라",
      "이주은",
      "박지원",
      "나유림",
      "심채린",
      "강현주",
      "배지혜",
      "안효정"
    ],
    "heads": [
      "assets/runtime/teams/DEM_heads_1.webp",
      "assets/runtime/teams/DEM_heads_2.webp",
      "assets/runtime/teams/DEM_heads_3.webp",
      "assets/runtime/teams/DEM_heads_4.webp",
      "assets/runtime/teams/DEM_heads_5.webp",
      "assets/runtime/teams/DEM_heads_6.webp",
      "assets/runtime/teams/DEM_heads_7.webp",
      "assets/runtime/teams/DEM_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/DEM_logo.webp",
    "shoe": "assets/runtime/teams/DEM_shoe.webp"
  },
  {
    "code": "IRIS",
    "name": "이리스 프리즘",
    "colors": "바이올렛·시안",
    "style": "차유경부터 노예림까지 어느 타순에서든 득점 기회를 만드는 팀",
    "players": [
      "최나은",
      "여민서",
      "차유경",
      "구다영",
      "백세진",
      "하유경",
      "진예주",
      "박소은",
      "노예림",
      "손혜주",
      "윤정연",
      "권민아"
    ],
    "heads": [
      "assets/runtime/teams/IRIS_heads_1.webp",
      "assets/runtime/teams/IRIS_heads_2.webp",
      "assets/runtime/teams/IRIS_heads_3.webp",
      "assets/runtime/teams/IRIS_heads_4.webp",
      "assets/runtime/teams/IRIS_heads_5.webp",
      "assets/runtime/teams/IRIS_heads_6.webp",
      "assets/runtime/teams/IRIS_heads_7.webp",
      "assets/runtime/teams/IRIS_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/IRIS_logo.webp",
    "shoe": "assets/runtime/teams/IRIS_shoe.webp"
  },
  {
    "code": "SEL",
    "name": "셀레네 크레센츠",
    "colors": "미드나이트 블루·은보라",
    "style": "선발 도은주가 낮게 던져 땅볼을 유도하고 한유빈이 마무리",
    "players": [
      "고유진",
      "강은솔",
      "임소희",
      "홍채아",
      "정혜인",
      "신서린",
      "백민지",
      "성하나",
      "안지율",
      "도은주",
      "서가빈",
      "한유빈"
    ],
    "heads": [
      "assets/runtime/teams/SEL_heads_1.webp",
      "assets/runtime/teams/SEL_heads_2.webp",
      "assets/runtime/teams/SEL_heads_3.webp",
      "assets/runtime/teams/SEL_heads_4.webp",
      "assets/runtime/teams/SEL_heads_5.webp",
      "assets/runtime/teams/SEL_heads_6.webp",
      "assets/runtime/teams/SEL_heads_7.webp",
      "assets/runtime/teams/SEL_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/SEL_logo.webp",
    "shoe": "assets/runtime/teams/SEL_shoe.webp"
  },
  {
    "code": "AUR",
    "name": "아우로라 스파크스",
    "colors": "코럴·연보라",
    "style": "리드오프 배하진과 하위 타선 남예서가 양쪽에서 주루 압박",
    "players": [
      "배하진",
      "임서아",
      "나민정",
      "표유나",
      "오민채",
      "도하린",
      "주세은",
      "구윤지",
      "남예서",
      "유혜진",
      "최서영",
      "이나경"
    ],
    "heads": [
      "assets/runtime/teams/AUR_heads_1.webp",
      "assets/runtime/teams/AUR_heads_2.webp",
      "assets/runtime/teams/AUR_heads_3.webp",
      "assets/runtime/teams/AUR_heads_4.webp",
      "assets/runtime/teams/AUR_heads_5.webp",
      "assets/runtime/teams/AUR_heads_6.webp",
      "assets/runtime/teams/AUR_heads_7.webp",
      "assets/runtime/teams/AUR_heads_8.webp"
    ],
    "logo": "assets/runtime/teams/AUR_logo.webp",
    "shoe": "assets/runtime/teams/AUR_shoe.webp"
  }
];
let opponent=1,scouting=false;
const leagueRatings=[
 [0,0,0,0,0,0,0,0,0],
 [6,-8,1,4,2,4,5,-3,5],
 [-3,-4,-1,1,3,10,10,3,6],
 [0,-4,11,-2,1,6,0,8,2],
 [-4,11,-5,-2,-2,0,-3,3,-2],
 [-1,2,-2,1,0,2,4,0,4],
 [6,-5,-2,1,11,0,3,-2,2],
 [3,3,2,4,2,2,2,1,1],
 [-2,-3,-2,0,2,4,7,-1,7],
 [1,-3,12,2,0,6,0,1,0]
];
const featured=[[0,3],[0,1],[2,3],[0,5],[3,4],[7,3],[0,1],[2,8],[3,4],[0,8]];
const rating=(base,delta)=>between(base+delta/100,.32,.99);
function teamData(side){return league[side===own()?0:opponent]}
function technique(side,n){const v=teamData(side).tech[n];return side===own()?grown(n,'tech',v):v}
function disciplineOf(side,n){const v=teamData(side).eye[n];return side===own()?grown(n,'eye',v):v}
function pitcherData(side,i){const row=teamData(side).pitchers[i];if(side!==own())return row;return {...row,control:grown(i+9,'control',row.control),velocity:grown(i+9,'velocity',row.velocity),stamina:grown(i+9,'stamina',row.stamina)}}
function headSlot(team,n){
  if(n>=9)return n===9?2:3;
  return n===team.featured[0]?0:n===team.featured[1]?1:n%2;
}
function portrait(team,n){return team===league[0]?SRC[art(n)+'_front']:team.heads[headSlot(team,n)]}
function defenseOf(side,position,n){
  const team=teamData(side),base=positionTraits[position];
  const [,,,,,reaction,fielding,arm,accuracy]=team.ratings;
  const individual=team===league[0]?0:(n*5+position*3)%9-4;
  const fieldValue=(key,value)=>side===own()?grown(n,key,value):value;
  return {
    reaction:fieldValue('reaction',rating(base.reaction,reaction+individual)),
    fielding:fieldValue('fielding',rating(base.fielding,fielding+individual+(team.code==='ATH'&&position===5||team.code==='HES'&&position===1?5:0))),
    arm:fieldValue('arm',rating(base.arm,arm-individual+(team.code==='ART'&&position===8?8:0))),
    accuracy:fieldValue('accuracy',rating(base.accuracy,accuracy+individual)),
    speed:rating(base.speed,team.ratings[2]*.6+individual)
  };
}
for(const [i,team] of league.entries()){
  team.ratings=leagueRatings[i];
  team.featured=featured[i];
  const [contact,power,speed,tech,eye]=team.ratings;
  const variation=n=>i===0?0:(i*3+n*7)%11-5;
  team.batters=grades.map(([c,p,r,a],n)=>[
    rating(c,contact+variation(n)),
    rating(p,power-variation(n)),
    rating(r,speed+variation(n)),a
  ]);
  team.tech=battingTechnique.map((value,n)=>rating(value,tech+variation(n)));
  team.eye=plateDiscipline.map((value,n)=>rating(value,eye-variation(n)));
  const starterControl=[0,0,9,0,-2,2,1,0,8,0][i];
  const starterStamina=[0,0,0,0,0,9,0,0,4,0][i];
  team.pitchers=pitcherProfiles.map((profile,n)=>i===0?profile:({
    ...profile,
    control:rating(profile.control,variation(n)+(n===0?starterControl:team.ratings[8]*.45)),
    velocity:rating(profile.velocity,variation(n+3)+(i===4?6:0)),
    stamina:rating(profile.stamina,variation(n+5)+(n===0?starterStamina:0)),
    best:(profile.best+(i===8?2:0))%3
  }));
}
async function loadArt(src){
  const image=new Image();image.src=src;await image.decode();return image;
}
async function boot(){
  await Promise.all([
    ...Object.entries(SRC).map(async([key,src])=>{I[key]=await loadArt(src)}),
    ...league.map(async team=>{
      team.shoeImage=await loadArt(team.shoe);
      await Promise.all(team.heads.map(async(src,i)=>{I[team.code+'Head'+i]=await loadArt(src)}));
    })
  ]);
  selectedLineup=recommendedLineup();reset();render();pages.title();requestAnimationFrame(frame);
}
const ui={
  "stadium": "assets/runtime/ui/stadium.webp",
  "office": "assets/runtime/ui/office.webp",
  "players": "assets/runtime/ui/players.webp",
  "matchCast": "assets/runtime/ui/matchCast.webp",
  "officeCast": "assets/runtime/ui/officeCast.webp",
  "logo": "assets/runtime/ui/logo.webp",
  "icons": [
    "assets/runtime/ui/icons_1.webp",
    "assets/runtime/ui/icons_2.webp",
    "assets/runtime/ui/icons_3.webp",
    "assets/runtime/ui/icons_4.webp",
    "assets/runtime/ui/icons_5.webp",
    "assets/runtime/ui/icons_6.webp",
    "assets/runtime/ui/icons_7.webp",
    "assets/runtime/ui/icons_8.webp",
    "assets/runtime/ui/icons_9.webp",
    "assets/runtime/ui/icons_10.webp",
    "assets/runtime/ui/icons_11.webp",
    "assets/runtime/ui/icons_12.webp",
    "assets/runtime/ui/icons_13.webp",
    "assets/runtime/ui/icons_14.webp",
    "assets/runtime/ui/icons_15.webp",
    "assets/runtime/ui/icons_16.webp"
  ]
};
let screen='title', mode='friendly', playing=false, control='full', drill='', current=null, filter='all';
const saveKey='gaia-baseball-career-v1';
function schedule(){
 let rotation=Array.from({length:10},(_,i)=>i), first=[];
 for(let r=0;r<9;r++){
  first.push(rotation.slice(0,5).map((a,i)=>{const b=rotation[9-i];return (r+i)%2?[a,b]:[b,a]}));
  rotation.splice(1,0,rotation.pop());
 }
 return [...first,...first.map(round=>round.map(([a,b])=>[b,a]))];
}
function fresh(season=1,bank=1800,up={},history=[]){
 return {season,bank,up,history,index:0,table:Array.from({length:10},()=>({w:0,l:0,t:0,rf:0,ra:0})),receipts:[],trained:-1,phase:'league',cup:[],series:null,last:[],fatigue:[0,0,0]};
}
let career;
try{career=JSON.parse(localStorage.getItem(saveKey))}catch{}
career ||= fresh();
function save(){try{localStorage.setItem(saveKey,JSON.stringify(career));return true}catch{return false}}
const cash=n=>n.toLocaleString('ko-KR')+' G';
const own=()=>playing&&current?.away?0:1;
const artTag=(src,cls='')=>'<img class="'+cls+'" alt="" src="'+src+'">';
const ico=i=>artTag(ui.icons[i],'ui-icon');
const tile=(label,i,extra='')=>ico(i)+'<span>'+label+'</span>'+extra;
const cssImage=path=>'url('+new URL(path,document.baseURI).href+')';
const tabArt=['pink','indigo','blue','gold'];
const mini=(label,index)=>'<span class="art-label">'+ico(index)+label+'</span>';
function uiPage(page,body,nav=true){
 screen=page;
 const category=page==='locker'?'players':['players','operations'].includes(page)?page:'games';
 const categories=[['games','경기',0],['players','선수',1],['operations','운영',2]];
 const navBar=nav?'<header class="arcade-header">'+artTag(ui.logo,'nav-logo')+'<nav aria-label="주 메뉴">'+
 categories.map(([key,label,i])=>'<button class="arcade-tab" data-go="'+key+'"'+(category===key?' aria-current="page"':'')+'>'+mini(label,i)+'</button>').join('')+
 '<button class="arcade-home" data-go="menu" aria-label="홈">'+ico(3)+'</button></nav></header>':'';
 panel('', '<div class="game-ui '+page+'" style="'+tabStyle+';--plate:'+cssImage(page==='locker'?dugoutArt.locker:ui[page==='operations'?'office':page==='players'?'players':'stadium'])+'">'+
 navBar+body+'</div>',[]);
 id('panel').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>pages[b.dataset.go]());
}
function coverPage(page,buttons){
 uiPage(page,'<div class="cover-stage">'+artTag(redesign[page],'cover-art')+buttons.map(([target,label])=>
  '<button class="cover-hit cover-'+target+'" data-go="'+target+'" aria-label="'+label+'"></button>').join('')+
  (page==='menu'?'<button id="portraitMode" class="portrait-mode" aria-label="19금 모드" aria-pressed="'+originalPortraitMode+'">19</button>':'')+
  '</div>',false);
 if(page==='menu')id('portraitMode').onclick=()=>{
  originalPortraitMode=!originalPortraitMode;
  id('portraitMode').setAttribute('aria-pressed',String(originalPortraitMode));
 };
}
const matchModes=[
 ['league','리그전',4,10,'pink'],['cup','컵 대회',7,3,'indigo'],
 ['friendly','연습경기',5,2,'blue'],['practice','훈련',6,5,'gold']
];
function gamesPage(){
 uiPage('games','<div class="mode-stage">'+artTag(ui.matchCast,'mode-hero')+
 '<section class="mode-gallery" aria-label="경기 모드">'+matchModes.map(([go,label,icon,player,tone])=>
 '<button class="mode-card tone-'+tone+'" data-go="'+go+'">'+mini(label,icon)+
 '<span class="mode-art">'+artTag(redesign.uniforms[player])+'</span></button>').join('')+'</section></div>');
}
const pages={
 title:()=>coverPage('title',[['menu','시작하기']]),
 menu:()=>coverPage('menu',[['games','경기'],['players','선수'],['operations','운영']]),
 games:gamesPage,players:()=>playersPage(),operations:()=>operationsPage(),
 league:()=>openLeague(),cup:()=>cupPage(),friendly:()=>friendlyPage(),practice:()=>practicePage()
};
const playerPortraits=[
  {
    "detail": "assets/runtime/portraits_19/1_detail.webp",
    "card": "assets/runtime/portraits_19/1_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/2_detail.webp",
    "card": "assets/runtime/portraits_19/2_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/3_detail.webp",
    "card": "assets/runtime/portraits_19/3_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/4_detail.webp",
    "card": "assets/runtime/portraits_19/4_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/5_detail.webp",
    "card": "assets/runtime/portraits_19/5_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/6_detail.webp",
    "card": "assets/runtime/portraits_19/6_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/7_detail.webp",
    "card": "assets/runtime/portraits_19/7_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/8_detail.webp",
    "card": "assets/runtime/portraits_19/8_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/9_detail.webp",
    "card": "assets/runtime/portraits_19/9_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/10_detail.webp",
    "card": "assets/runtime/portraits_19/10_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/11_detail.webp",
    "card": "assets/runtime/portraits_19/11_card.webp"
  },
  {
    "detail": "assets/runtime/portraits_19/12_detail.webp",
    "card": "assets/runtime/portraits_19/12_card.webp"
  }
];
let originalPortraitMode=false;
function menuPortrait(team,n,view='detail'){
 if(team!==league[0])return portrait(team,n);
 return (originalPortraitMode?playerPortraits[n]?.[view]:redesign.uniforms[n])??redesign.uniforms[n];
}
function representative(index){
 const team=league[index];
 return index===0?redesign.uniforms[team.featured[0]]:redesign.rivals[index-1];
}
const teamTone=['#ec4177','#328ef4','#a3b9fb','#41cf9e','#f5c75b','#fa7a58','#bec17a','#aa77ff','#858dfa','#ff85a7'];
function clubCard(index,venue=''){
 const team=league[index],player=team.featured[0];
 return '<div class="club-card'+(index===0?' gaia-club':'')+'" style="--club:'+teamTone[index]+'">'+
 (venue?'<span class="venue-tag">'+venue+'</span>':'')+artTag(representative(index),'club-portrait')+
 '<div class="club-caption">'+artTag(team.logo,'club-crest')+'<div><strong>'+team.name+'</strong>'+
 '<small>'+positions[player]+' · '+team.players[player]+'</small></div></div></div>';
}

const redesign={
  "title": "assets/runtime/redesign/title.webp",
  "menu": "assets/runtime/redesign/menu.webp",
  "rivals": [
    "assets/runtime/redesign/rivals_1.webp",
    "assets/runtime/redesign/rivals_2.webp",
    "assets/runtime/redesign/rivals_3.webp",
    "assets/runtime/redesign/rivals_4.webp",
    "assets/runtime/redesign/rivals_5.webp",
    "assets/runtime/redesign/rivals_6.webp",
    "assets/runtime/redesign/rivals_7.webp",
    "assets/runtime/redesign/rivals_8.webp",
    "assets/runtime/redesign/rivals_9.webp"
  ],
  "uniforms": [
    "assets/runtime/redesign/uniforms_1.webp",
    "assets/runtime/redesign/uniforms_2.webp",
    "assets/runtime/redesign/uniforms_3.webp",
    "assets/runtime/redesign/uniforms_4.webp",
    "assets/runtime/redesign/uniforms_5.webp",
    "assets/runtime/redesign/uniforms_6.webp",
    "assets/runtime/redesign/uniforms_7.webp",
    "assets/runtime/redesign/uniforms_8.webp",
    "assets/runtime/redesign/uniforms_9.webp",
    "assets/runtime/redesign/uniforms_10.webp",
    "assets/runtime/redesign/uniforms_11.webp",
    "assets/runtime/redesign/uniforms_12.webp"
  ],
  "tabs": [
    "assets/runtime/redesign/tabs_1.webp",
    "assets/runtime/redesign/tabs_2.webp",
    "assets/runtime/redesign/tabs_3.webp",
    "assets/runtime/redesign/tabs_4.webp"
  ]
};
const tabStyle=tabArt.map((tone,i)=>'--tab-'+tone+':'+cssImage(redesign.tabs[i])).join(';');

const statsBat=[['컨택트','c'],['파워','p'],['타격 기술','tech'],['선구안','eye'],['주력','run']];
const statsField=[['반응','reaction'],['수비','fielding'],['어깨','arm'],['송구 정확도','accuracy']];
const statsPitch=[['제구','control'],['구속','velocity'],['체력','stamina']];
function baseValue(n,key){
 const team=league[0];
 const attack={c:team.batters[n]?.[0],p:team.batters[n]?.[1],run:team.batters[n]?.[2],tech:team.tech[n],eye:team.eye[n]};
 const i=n>=9?0:formation.findIndex((e,j)=>j>0&&e[2]===n);
 return attack[key]??team.pitchers[n-9]?.[key]??positionTraits[i]?.[key];
}
function xp(n,k){return career.up[n+'-'+k]??{gain:0,xp:0,year:0}}
function grown(n,k,base){return base+xp(n,k).gain/100}
function threshold(v){return v<70?24:v<85?36:v<95?54:72}
function limit(n,k){
 const b=Math.round(baseValue(n,k)*100);
 return Math.min(99-b,b<70?12:b<85?10:b<95?7:4);
}
function award(n,k,amount){
 if(!Number.isFinite(baseValue(n,k)))return;
 const key=n+'-'+k, entry=career.up[key]??={gain:0,xp:0,year:0};
 if(entry.gain>=limit(n,k))return;
 const points=threshold(Math.round(grown(n,k,baseValue(n,k))*100));
 entry.xp+=amount;
 if(entry.xp>=points&&entry.year<4){entry.xp-=points;entry.gain++;entry.year++}
 if(entry.gain>=limit(n,k))entry.xp=0;
 else if(entry.year>=4)entry.xp=Math.min(entry.xp,threshold(Math.round(grown(n,k,baseValue(n,k))*100))-1);
}
function playersPage(){
 const n=focusedPlayer,team=league[0],list=n>=9?statsPitch:n===4?statsBat:[...statsBat,...statsField];
 const groups=[['all','전체'],['p','투수'],['c','포수'],['if','내야수'],['of','외야수'],['dh','DH']];
 const group=n=>n>=9?'p':n===7?'c':n===4?'dh':[0,5,8].includes(n)?'of':'if';
 const statIcons={c:5,p:4,tech:8,eye:15,run:13,reaction:0,fielding:13,arm:5,accuracy:12,control:12,velocity:0,stamina:6};
 const rows=list.map(([label,key])=>{
  const points=Math.round(grown(n,key,baseValue(n,key))*100);
  return '<div class="roster-stat">'+ico(statIcons[key])+'<span>'+label+'</span><meter min="0" max="99" value="'+points+'" aria-label="'+label+'"></meter><b>'+points+'</b></div>';
 }).join('');
 const cards=team.players.map((name,i)=>({name,i})).filter(({i})=>filter==='all'||group(i)===filter).map(({name,i})=>
 '<button class="portrait-card" data-person="'+i+'" aria-pressed="'+(i===n)+'">'+artTag(menuPortrait(team,i,'card'),originalPortraitMode?'original-card':'')+
 '<strong><span>'+positions[i]+'</span>'+name+'</strong></button>').join('');
 const note=n>=9?team.pitchers[n-9].note:hitterNotes[n];
 uiPage('players','<div class="roster-stage"><section class="glass roster-detail"><div class="roster-name">'+artTag(team.logo)+
 '<div><small>가이아 레드</small><h1>'+team.players[n]+'</h1></div></div><p class="position-bar">'+positions[n]+
 (n>=9?' · 피로 '+Math.round(career.fatigue[n-9])+'%':'')+'</p><div class="roster-numbers">'+rows+
 '</div><p class="player-note">'+note+'</p></section><div class="roster-hero">'+artTag(menuPortrait(team,n),'selected-art')+
 '<span>'+positions[n]+'</span></div><section class="glass roster-picker"><div class="roster-filters">'+groups.map(([key,label])=>
 '<button data-filter="'+key+'" aria-pressed="'+(filter===key)+'">'+label+'</button>').join('')+
 '</div><div class="roster-grid">'+cards+'</div><footer class="roster-tools"><button class="arcade-tab" id="playerTrain">'+mini('훈련',6)+
 '</button><button class="arcade-tab" id="lineupEdit">'+mini('편성',14)+'</button></footer></section></div>');
 id('panel').querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>{
  const scroll=id('panel').querySelector('.roster-grid');
  const previousTop=scroll?.scrollTop??0;
  focusedPlayer=+b.dataset.person;
  playersPage();
  const refreshed=id('panel').querySelector('.roster-grid');
  if(refreshed)refreshed.scrollTop=previousTop;
  id('panel').querySelector('[data-person="'+focusedPlayer+'"]')?.focus({preventScroll:true});
 });
 id('panel').querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;playersPage()});
 id('lineupEdit').onclick=()=>{scouting=false;swapSlot=null;locker()};
 id('playerTrain').onclick=trainPage;
}

function trainPage(){
 const n=focusedPlayer, list=n>=9?statsPitch:n===4?statsBat:[...statsBat,...statsField];
 const open=career.phase==='league'&&career.trained!==Math.floor(career.index/3)&&career.bank>=270;
 uiPage('operations','<section class="glass standard"><h1>'+league[0].players[n]+' 훈련</h1><p>'+cash(career.bank)+' · 1회 90 G · 경험치 +3</p>'+(!open?'<p>현재 시리즈의 훈련을 마쳤거나 가용 자금이 부족합니다.</p>':'')+
 list.map(([label,k])=>{const entry=xp(n,k);const allowed=open&&entry.year<4&&entry.gain<limit(n,k);return '<button data-train="'+k+'" '+(allowed?'':'disabled')+'>'+label+' · '+entry.xp+'/'+threshold(Math.round(grown(n,k,baseValue(n,k))*100))+'</button>'}).join('')+'<p><button data-go="players">선수로 돌아가기</button></p></section>');
 id('panel').querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{if(b.disabled)return;career.bank-=90;career.trained=Math.floor(career.index/3);award(n,b.dataset.train,3);save();trainPage()});
}
let operationView='net';
function operationsPage(){
 const recent=career.receipts.slice(-5),latest=recent.at(-1);
 const sum=key=>recent.reduce((value,r)=>value+(r[key]??0),0);
 const signed=n=>(n>0?'+':'')+cash(n);
 const figure=(title,value,icon)=>'<div class="finance-figure">'+ico(icon)+'<span>'+title+'</span><b>'+value+'</b></div>';
 const line=(title,value,icon)=>'<div class="finance-line">'+ico(icon)+'<span>'+title+'</span><b>'+value+'</b></div>';
 const categories=[
  ['wages','주급',10,10,'pink'],['goods','굿즈',9,5,'gold'],
  ['training','선수 훈련',6,2,'blue'],['net','경기 수익',11,0,'indigo']
 ];
 const chartScale=Math.max(1,...recent.map(r=>Math.abs(r.net)));
 const chart=recent.length?'<div class="finance-chart" aria-label="최근 경기 순수익">'+recent.map((r,i)=>
 '<div class="chart-match"><b class="'+(r.net<0?'negative':'')+'">'+signed(r.net)+'</b><div class="chart-track">'+
 '<span class="'+(r.net<0?'negative':'')+'" style="--amount:'+Math.max(3,Math.abs(r.net)/chartScale*100)+'%"></span></div>'+
 '<small>'+league[r.opponent].name+'</small></div>').join('')+'</div>':'<p class="quiet">공식 경기 종료 후 수익이 기록됩니다.</p>';
 const labels={wages:'경기별 주급',goods:'경기별 굿즈',net:'경기별 정산'};
 const history=recent.length?recent.slice().reverse().map(r=>'<div class="settlement-row">'+artTag(league[r.opponent].logo)+
 '<span>'+league[r.opponent].name+'</span><b>'+signed(operationView==='wages'?-r.wages:operationView==='goods'?r.goods:r.net)+'</b></div>').join(''):
 '<p class="quiet">기록된 경기가 없습니다.</p>';
 uiPage('operations','<div class="office-stage">'+artTag(ui.officeCast,'office-hero')+
 '<section class="office-board"><div class="screen-heading"><h1>'+ico(11)+'운영 관리</h1><span>시즌 '+career.season+' · '+career.index+' / 54 경기</span></div>'+
 '<div class="office-metrics"><section class="glass"><h2>최근 경기 수입</h2>'+
 line('관중 티켓',cash(sum('tickets')),8)+line('굿즈 판매',cash(sum('goods')),9)+'</section><section class="glass"><h2>최근 경기 지출</h2>'+
 line('경기 비용',cash(sum('cost')),12)+line('선수 주급',cash(sum('wages')),14)+'</section><section class="glass balance">'+
 figure('보유 자금',cash(career.bank),10)+figure('직전 경기 정산',latest?signed(latest.net):'—',11)+'</section></div>'+
 '<div class="office-reports"><section class="glass"><h2>'+ico(11)+'순수익 추이 <small>최근 최대 5경기</small></h2>'+chart+
 '</section><section class="glass"><h2>'+ico(15)+labels[operationView]+'</h2>'+history+'</section></div></section>'+
 '<footer class="office-tiles">'+categories.map(([key,label,icon,player,tone])=>'<button class="mode-card tone-'+tone+
 '" data-operation="'+key+'"'+(key!=='training'?' aria-pressed="'+(key===operationView)+'"':'')+'>'+mini(label,icon)+
 '<span class="mode-art">'+artTag(redesign.uniforms[player])+'</span></button>').join('')+'</footer></div>');
 id('panel').querySelectorAll('[data-operation]').forEach(b=>b.onclick=()=>{
  const selected=b.dataset.operation;
  if(selected==='training'){trainPage();return}
  operationView=selected;
  operationsPage();
  id('panel').querySelector('[data-operation="'+selected+'"]')?.focus({preventScroll:true});
 });
}

function orderTeams(){return career.table.map((r,i)=>({i,...r,rate:r.w+r.l?r.w/(r.w+r.l):.5})).sort((a,b)=>b.rate-a.rate||(b.rf-b.ra)-(a.rf-a.ra)||b.rf-a.rf||a.i-b.i)}
function pairNow(){
 const r=schedule()[Math.floor(career.index/3)];
 if(!r)return null;
 const [home,away]=r.find(p=>p.includes(0));
 return {opponent:home||away,away:away===0};
}
let viewedRound=0,viewedPair=0;
function openLeague(){
 viewedRound=Math.min(17,Math.floor(career.index/3));
 viewedPair=schedule()[viewedRound].findIndex(p=>p.includes(0));
 leaguePage();
}
function matchStrip(pair,selected,index,caption){
 return '<button class="fixture-card" data-fixture="'+index+'" aria-pressed="'+selected+'"><small>'+caption+'</small>'+
 '<span class="fixture-teams">'+pair.map(i=>'<span style="--club:'+teamTone[i]+'">'+artTag(league[i].logo)+
 '<strong>'+league[i].name+'</strong></span>').join('')+'</span></button>';
}
function leaguePage(){
 const rounds=schedule(),round=rounds[viewedRound],nextRound=Math.floor(career.index/3);
 const official=career.phase==='league'?pairNow():career.series?.opponent?{opponent:career.series.opponent,away:postAway()}:null;
 const postseason=career.phase==='post'&&official;
 const pair=postseason?(official.away?[official.opponent,0]:[0,official.opponent]):round[viewedPair];
 const playable=Boolean(official&&(postseason||(viewedRound===nextRound&&pair.includes(0))));
 const title=postseason?career.series.round:career.phase==='done'?'시즌 결산':'리그전';
 const matchIndex=career.index%3;
 const matchLabel=postseason?career.series.w+'승 '+career.series.l+'패':viewedRound<nextRound?'시리즈 종료':viewedRound>nextRound?'시리즈 예정':'시리즈 '+(matchIndex+1)+' / 3';
 const standings=orderTeams().map((r,j)=>'<div class="standing-card'+(r.i===0?' my-club':'')+'" style="--club:'+teamTone[r.i]+'"><b>'+
 (j+1)+'</b>'+artTag(representative(r.i),'standing-face')+artTag(league[r.i].logo,'standing-logo')+
 '<span><strong>'+league[r.i].name+'</strong><small>'+r.w+'승 '+r.l+'패 '+r.t+'무</small></span>'+
 '<em>'+r.rate.toFixed(3)+'</em></div>').join('');
 const selectors=postseason?'':'<div class="round-controls"><button data-round="-1" aria-label="이전 라운드"'+(viewedRound===0?' disabled':'')+
 '>‹</button><strong>'+String(viewedRound+1).padStart(2,'0')+' / '+rounds.length+' 라운드</strong><button data-round="1" aria-label="다음 라운드"'+
 (viewedRound===rounds.length-1?' disabled':'')+'>›</button></div>';
 const fixtures=postseason?'':'<div class="fixture-grid">'+round.map((p,i)=>matchStrip(p,i===viewedPair,i,p.includes(0)?'가이아 레드 경기':(i+1)+'경기')).join('')+'</div>';
 const controls=playable?'<button class="arcade-tab primary-tab" id="fullGame">'+mini('경기 시작',0)+'</button>'+
 '<button class="arcade-tab" id="lateGame">후반 조작</button><button class="arcade-tab" id="autoGame">자동 경기</button>':
 career.phase==='done'?'<button class="arcade-tab primary-tab" id="newSeason">다음 시즌</button>':
 '<button class="arcade-tab" id="currentRound">가이아 다음 경기</button>';
 uiPage('league','<div class="league-stage"><div class="screen-heading"><h1>'+ico(4)+title+'</h1><span>시즌 '+career.season+' · '+career.index+' / 54 경기</span></div>'+
 '<div class="league-body"><section class="league-draw"><div class="league-toolbar">'+selectors+'<span>'+matchLabel+'</span></div>'+
 '<div class="duel-card">'+clubCard(pair[0],'홈')+'<strong class="versus" aria-label="대">VS</strong>'+clubCard(pair[1],'원정')+'</div>'+
 '<div class="game-start-row">'+controls+'</div>'+fixtures+'</section><aside class="glass league-standings"><h2>'+ico(11)+'리그 순위</h2>'+standings+'</aside></div></div>');
 id('panel').querySelectorAll('[data-round]').forEach(b=>b.onclick=()=>{
  viewedRound+=+b.dataset.round;
  viewedPair=rounds[viewedRound].findIndex(p=>p.includes(0));
  leaguePage();
  id('panel').querySelector('[data-round="'+b.dataset.round+'"]:not(:disabled)')?.focus({preventScroll:true});
 });
 id('panel').querySelectorAll('[data-fixture]').forEach(b=>b.onclick=()=>{
  viewedPair=+b.dataset.fixture;leaguePage();
  id('panel').querySelector('[data-fixture="'+viewedPair+'"]')?.focus({preventScroll:true});
 });
 if(playable)for(const [key,choice] of [['fullGame','full'],['lateGame','late'],['autoGame','auto']]){
  id(key).onclick=()=>{
   starter=starterOverride??(career.phase==='league'?9+matchIndex:9+(career.series.w+career.series.l)%3);
   beginUI(career.phase,official.opponent,career.phase==='post'?5:3,choice,official.away);
  };
 }else if(career.phase==='done')id('newSeason').onclick=()=>{
  for(const e of Object.values(career.up))e.year=0;
  career=fresh(career.season+1,career.bank,career.up,career.history);save();openLeague();
 };else id('currentRound').onclick=openLeague;
}

function postAway(){const s=career.series,j=s.w+s.l;return s.high?(s.round==='준결승'?j===1:j===2||j===3):(s.round==='준결승'?j!==1:j!==2&&j!==3)}
function updateTable(a,b,x,y){
 const p=career.table[a],q=career.table[b];p.rf+=x;p.ra+=y;q.rf+=y;q.ra+=x;
 if(x===y){p.t++;q.t++}else if(x>y){p.w++;q.l++}else{p.l++;q.w++}
}
function randScore(team,seed){const avg=league[team].batters.reduce((v,p)=>v+p[0]+p[1],0)/18;return Math.floor(((Math.imul(seed+team*19,2654435761)>>>0)/4294967296)*(3+avg*4))}
function finishSeason(result){
 career.history.push({season:career.season,result,rank:orderTeams().findIndex(r=>r.i===0)+1,balance:career.bank});
 career.bank=between(career.bank,1800,2400);career.phase='done';career.series=null;
}
function settle(){
 if(!current||current.done)return '';
 current.done=true;
 const mine=own(), ours=S.score[mine], theirs=S.score[1-mine], win=ours>theirs;
 const type=mode, t=current.opponent;
 if(type==='friendly')return '';
 if(type==='cup'){
  career.cup.push({opponent:t,won:win});
  advanceCup(win);
  applyMatchXP();
  save();return career.bracket.result?'컵 · '+career.bracket.result:'컵 · 다음 라운드 진출';
 }
 if(type!=='league'&&type!=='post')return '';
 const round=Math.floor(career.index/3), third=type==='league'&&career.index%3===2;
 const draw=ours===theirs, crowd=current.crowd;
 const tickets=Math.round(crowd*.3),goods=2*Math.round(crowd*(.04+(win?.01:0)+(win&&theirs===0||current.homer?.01:0)));
 const wages=third?180:0,cost=current.away?55:130,net=tickets+goods-cost-wages;
 career.bank+=net;career.receipts.push({opponent:t,crowd,tickets,goods,wages,cost,net});
 career.fatigue=career.fatigue.map((f,i)=>Math.round(between(f+S.loads[mine][i]*1.2+(S.loads[mine][i]?4:0)-35-(third?35:0),0,100)));
 applyMatchXP();
 if(type==='league'){
  updateTable(0,t,ours,theirs);
  for(const [a,b] of schedule()[round])if(a&&b){
   const seed=career.season*100+career.index*7;
   updateTable(a,b,randScore(a,seed),randScore(b,seed+3));
  }
  career.last=[...career.last,win?1:draw?0:-1].slice(-3);career.index++;
  if(career.index===54){const ranks=orderTeams(),rank=ranks.findIndex(r=>!r.i);
   if(rank<4){career.phase='post';career.series={opponent:ranks[3-rank].i,round:'준결승',w:0,l:0,high:rank<2,rank}}
   else finishSeason('정규시즌 종료');
  }
 }else{
  const series=career.series;
  if(win)series.w++;else series.l++;
  if(series.round==='준결승'&&series.w===2){
   const ranks=orderTeams(), otherSeed=series.rank===0||series.rank===3?1:0;
   const rival=cpuWinner(ranks[otherSeed].i,ranks[3-otherSeed].i,career.season*153);
   career.series={round:'결승',opponent:rival,w:0,l:0,high:series.rank<ranks.findIndex(r=>r.i===rival)};
  }else if(series.l===(series.round==='준결승'?2:3))finishSeason(series.round+' 탈락');
  else if(series.round==='결승'&&series.w===3)finishSeason('우승');
 }
 const ok=save();
 return '티켓 '+tickets+' · 굿즈 '+goods+' · 비용 '+cost+' · 주급 '+wages+' · 순액 '+cash(net)+(ok?'':' · 저장 공간을 확인하세요');
}
function applyMatchXP(){
 for(const [key,count] of Object.entries(current.events)){
  const [n,k]=key.split(':');
  const group=mode==='league'?'L'+Math.floor(career.index/3):mode==='post'?'P'+career.series.round:'C';
  career.xpGroup??={id:group,entries:{}};
  if(career.xpGroup.id!==group)career.xpGroup={id:group,entries:{}};
  const previous=career.xpGroup.entries[key]??0;
  const points=Math.min(4-previous,count>=2-1e-8?2:count>=1-1e-8?1:0);
  if(points>0){award(+n,k,points);career.xpGroup.entries[key]=previous+points}
 }
}
function eventXP(side,n,k,amount=1){
 if(!playing||side!==own()||!current)return;
 const key=n+':'+k;current.events[key]=(current.events[key]??0)+amount;
}
function beginUI(type,against,count,choice='full',away=false){
 mode=type;opponent=against;innings=count;control=choice;playing=true;
 const boost=[0,120,60,0,100,30,-90,10,-60,-30];
 const crowd=away?0:between(850+boost[against]+career.last.reduce((a,b)=>a+b,0)*30,650,1150);
 current={opponent:against,away,crowd,done:false,events:{}};
 autoDemo=choice!=='full';reset();
 if(away){S.lineups.reverse();S.pitcher.reverse();S.used.reverse()}
 if(type==='practice'){if(drill==='bat'){S.half=own();enterBatter()}if(drill==='field')startLive(8,25,8)}
 if(choice==='auto'){
  for(let i=0;i<360000&&!current.done;i++)tick(1/60);
  if(!current.done){playing=false;uiPage('games','<section class="glass standard"><p>자동 경기가 종료되지 않았습니다.</p><button data-go="league">돌아가기</button></section>')}
 }else{
  resume();
  if(type!=='practice'){
   current.opened=true;
   umpireCall('play_ball');
   announce('intro',2);
   if(S.half===own()){current.firstBatter=true;current.openingBatterPending=true}
  }
 }
}
function friendlyPage(selected=1,inningsChoice=3){
 uiPage('friendly','<section class="glass quick standard"><div class="screen-heading"><h1>'+ico(5)+'연습경기</h1></div>'+
 '<div class="quick-duel">'+clubCard(0)+clubCard(selected)+'</div><div class="game-start-row">'+
 '<select id="friendlyRival" aria-label="상대 구단">'+league.slice(1).map((r,i)=>'<option value="'+(i+1)+'"'+
 (i+1===selected?' selected':'')+'>'+r.name+'</option>').join('')+'</select>'+
 '<select id="friendlyInnings" aria-label="이닝">'+[3,5,7].map(n=>'<option'+(n===inningsChoice?' selected':'')+
 ' value="'+n+'">'+n+'이닝</option>').join('')+'</select><button class="arcade-tab primary-tab" id="friendlyStart">'+
 mini('경기 시작',0)+'</button></div></section>');
 id('friendlyRival').onchange=()=>{
  friendlyPage(+id('friendlyRival').value,+id('friendlyInnings').value);
  id('friendlyRival').focus({preventScroll:true});
 };
 id('friendlyStart').onclick=()=>beginUI('friendly',+id('friendlyRival').value,+id('friendlyInnings').value);
}
function practicePage(){
 const choices=[['bat','타격',5,0,'pink'],['pitch','투구',0,10,'blue'],['field','수비',13,7,'gold']];
 uiPage('practice','<div class="mode-stage">'+artTag(ui.matchCast,'mode-hero')+
 '<section class="mode-gallery drill-gallery" aria-label="훈련 종목"><div class="screen-heading"><h1>'+ico(6)+'훈련</h1></div>'+
 choices.map(([key,label,icon,player,tone])=>'<button id="'+key+'Drill" class="mode-card tone-'+tone+'">'+mini(label,icon)+
 '<span class="mode-art">'+artTag(redesign.uniforms[player])+'</span></button>').join('')+'</section></div>');
 for(const [key] of choices)id(key+'Drill').onclick=()=>{drill=key;beginUI('practice',1,3)};
}

function cpuWinner(a,b,seed){
 const x=randScore(a,seed),y=randScore(b,seed+3);
 return x===y?(seed%2?a:b):x>y?a:b;
}
function initCup(){
 if(career.bracket)return;
 const seed=career.season*71, ranks=orderTeams().map(r=>r.i);
 const playIn=[[ranks[6],ranks[9]],[ranks[7],ranks[8]]];
 const qualifiers=playIn.map(([a,b],i)=>cpuWinner(a,b,seed+i));
 const stage=[[ranks[0],qualifiers[0]],[ranks[3],ranks[4]],[ranks[1],qualifiers[1]],[ranks[2],ranks[5]]];
 const qualifying=playIn.findIndex(pair=>pair.includes(0));
 career.bracket={stage,qualifying,playIn,round:qualifying>=0?-1:0,active:true,opponent:(qualifying>=0?playIn[qualifying]:stage.find(pair=>pair.includes(0))).find(Boolean)};
 save();
}
function advanceCup(won){
 const b=career.bracket;
 if(!won||b.round===2){b.active=false;b.result=won?'우승':'탈락';return}
 if(b.round===-1)b.stage[b.qualifying===0?0:2][1]=0;
 else{
  const winners=b.stage.map(([a,c],i)=>a&&c?cpuWinner(a,c,career.season*41+b.round*13+i):0);
  b.stage=winners.flatMap((a,i)=>i%2?[]:[[a,winners[i+1]]]);
 }
 b.round++;
 b.opponent=b.stage.find(pair=>pair.includes(0)).find(Boolean);
}
function cupPage(selected){
 initCup();
 const b=career.bracket,label=['8강','준결승','결승'][b.round]??'예선';
 const pairs=b.round===-1?b.playIn:b.stage;
 const ours=pairs.findIndex(p=>p.includes(0));
 const index=selected??Math.max(0,ours),pair=pairs[index];
 uiPage('cup','<section class="glass cup-board"><div class="screen-heading"><h1>'+ico(7)+'컵 대회</h1><span>'+
 (b.active?label:b.result)+'</span></div><div class="duel-card">'+clubCard(pair[0])+
 '<strong class="versus" aria-label="대">VS</strong>'+clubCard(pair[1])+'</div><div class="cup-items">'+
 pairs.map((p,i)=>matchStrip(p,i===index,i,p.includes(0)?'가이아 레드 경기':(i+1)+'경기')).join('')+'</div>'+
 (b.active&&pair.includes(0)?'<div class="game-start-row"><button class="arcade-tab primary-tab" id="cupStart">'+
 mini(label+' 시작',0)+'</button></div>':'')+'</section>');
 id('panel').querySelectorAll('[data-fixture]').forEach(el=>el.onclick=()=>cupPage(+el.dataset.fixture));
 if(b.active&&pair.includes(0))id('cupStart').onclick=()=>beginUI('cup',b.opponent,3);
}

let starterOverride;
function recordPitch(side,n,p,load,prior){
 const fatigue=prior+load*1.2+4;
 if(Math.hypot(p.x-p.target[0],p.z-p.target[1])<=.18)eventXP(side,n+9,'control',1/6);
 if(kind===0&&fatigue<55&&Math.abs(p.x)<=1&&Math.abs(p.z)<=1)eventXP(side,n+9,'velocity',.25);
 if(load===15&&fatigue<75)eventXP(side,n+9,'stamina');
 if(load===25&&fatigue<75)eventXP(side,n+9,'stamina');
}

boot().catch(e=>id('panel').textContent='경기장 로딩 실패 · '+e.message);
