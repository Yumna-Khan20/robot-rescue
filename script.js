const $=id=>document.getElementById(id),cvx=$('cv').getContext('2d'),hx=$('hero').getContext('2d'),inp=$('type');
let X=cvx;
function hero(dt){X=hx;S={words:Array(5),i:0,x:.08,jump:0,state:'demo',pops:[]};draw(dt);
 const t=clock%2.4,x=950-Math.min(t,1.9)*260,y=215+Math.sin(clock*5)*15;
 if(t<1.9){drone(x,y,28);
  if(t>1.4){X.strokeStyle='#2ff3ff';X.lineWidth=6;X.shadowColor='#2ff3ff';X.shadowBlur=22;X.beginPath();X.moveTo(robotX()+45,268);X.lineTo(x,y);X.stroke();X.shadowBlur=0}}
 else if(t-dt<1.9){burst(x,y,'#ffb020',40);burst(x,y,'#ff4d7d',30)}
 S=null;X=cvx}
const MODES=[
{n:'City Rescue',t:75,pen:0,tip:'Move forward',w:'run jump move scan city help fast road robot signal rescue bridge shelter survivor'},
{n:'Emergency Hacking',t:90,pen:2,tip:'Break the lock',w:'open door|unlock|1010|access granted|0110 1001|Nova#42|run firewall.exe|11001010|sudo override|Qu4ntum!|reboot --safe|0101 1100 0011'},
{n:'Final Rescue Mission',t:120,pen:1,tip:'Clear the hazard',w:'enter|climb|shield up|cut power|1101|vent smoke|Zx9!core|disable lasers|extinguish fire|10011010|bypass --alarm|activate jetpack|secure the beam|0111 0010 1110|carry survivor home'}];
let S=null,mode=0,muted=false,ac,last=0,clock=0,parts=[];
function beep(f,d=.08,type='square',delay=0){if(muted)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const tune=(a,type)=>a.forEach((f,i)=>beep(f,.2,type,i*.13));
const load=()=>{try{return JSON.parse(localStorage.getItem('rr_scores'))||[]}catch(e){return[]}};
function board(){const l=load();$('board').innerHTML=MODES.map((m,i)=>{const r=l.filter(s=>s.m===i).slice(0,5);return `<p class="f">${m.n}</p>`+(r.length?'<table><tr><th>Player<th>Score<th>WPM<th>Accuracy</tr>'+r.map(s=>`<tr><td>${s.name}<td>${s.score}<td>${s.wpm}<td>${s.acc}%`).join('')+'</table>':'<p>No scores yet. Be the first.</p>')}).join('')}
function show(game){$('menu').hidden=game;$('game').hidden=!game;['intro','paused','end'].forEach(i=>$(i).hidden=true)}
function start(m){mode=m;const M=MODES[m];
 const sep=m?'|':' ',extra=['laser drone energy shield city power tower metal','firewall|0011 1010|grant entry|K3y!lock|ping server|1111 0001','open hatch|seal the leak|R3scue#7|1001 0110|override locks|restore power'][m];
 const words=(M.w+sep+extra).split(sep).sort(()=>Math.random()-.5).slice(0,[13,12,15][m]).sort((a,b)=>a.length-b.length+Math.random()*6-3);words.unshift('fire');
 S={words,i:0,time:M.t,energy:100,score:0,combo:0,keys:0,good:0,chars:0,used:0,prev:'',f:1,zap:0,shake:0,beat:0,pops:[],practice:10,emp:0,freeze:0,miss:false,x:0,jump:0,state:'intro',count:3,end:0};
 parts=[];show(true);$('intro').hidden=false;$('brief').textContent=M.n+': '+M.tip.toLowerCase()+' with every prompt. Get ready to type.';$('pause').textContent='Pause';next();beep(440,.2)}
function next(){S.f=1;S.miss=false;S.freeze=0;inp.value='';S.prev='';paint();$('msg').textContent=S.practice>0?'Practice drone: type FIRE and watch your laser. No damage yet.':MODES[mode].tip+': '+(S.i+1)+' of '+S.words.length}
function endPractice(){S.practice=0;S.words.shift();S.keys=S.good=S.combo=S.emp=0;S.energy=100;S.time=MODES[mode].t;next()}
function paint(){const t=S.words[S.i]||'',v=inp.value;$('word').innerHTML=[...t].map((c,i)=>`<span class="${i>=v.length?'':v[i].toLowerCase()===c.toLowerCase()?'y':'n'}">${c}</span>`).join('')}
function burst(x,y,col,n=20){for(let i=0;i<n;i++)parts.push({x,y,vx:Math.random()*240-120,vy:Math.random()*240-160,l:1,col})}
function typed(){if(!S||S.state!=='play'){inp.value='';return}
 const t=S.words[S.i].toLowerCase(),v=inp.value.toLowerCase();
 if(v.length>S.prev.length){for(let i=S.prev.length;i<v.length;i++){S.keys++;if(v[i]===t[i]){S.good++;S.zap=.12;burst(foe().x,foe().y,'#2ff3ff',5);beep(700+i*45,.05)}else{S.combo=0;S.miss=true;S.energy-=6;S.time-=MODES[mode].pen;beep(120,.15,'sawtooth');$('word').classList.remove('shake');void $('word').offsetWidth;$('word').classList.add('shake');burst(robotX(),280,'#ff4d7d',8)}}}
 S.prev=v;paint();if(S.practice>0){S.energy=100;if(v===t){kill();endPractice()}return}
 if(S.energy<=0)return finish(false);
 if(v===t){S.chars+=t.length;S.combo++;S.score+=t.length*10*Math.min(S.combo,5);S.energy=Math.min(100,S.energy+5);kill();if(!S.miss&&S.emp<3&&++S.emp===3)pop('EMP READY! PRESS ENTER','#2ff3ff',500,150);S.i++;S.jump=1;burst(robotX()+40,290,'#2ff3ff');tune([520,780],'triangle');
  if(S.i===S.words.length)finish(true);else next()}}
const wpm=()=>Math.round(S.chars/5/Math.max(S.used/60,1/60)),acc=()=>S.keys?Math.round(S.good/S.keys*100):100;
function finish(win){S.state=win?'rescue':'lost';S.end=0;inp.value='';S.win=win;
 if(win){S.score+=Math.ceil(S.time)*20+acc()*5;$('msg').textContent='Survivor reached. Lifting off!';tune([523,659,784,1047,1319],'triangle')}else tune([300,220,150],'sawtooth');
 const l=load();l.push({m:mode,name:($('name').value.replace(/[<>&]/g,'').trim()||'Rookie'),score:S.score,wpm:wpm(),acc:acc()});l.sort((a,b)=>b.score-a.score);
 try{localStorage.setItem('rr_scores',JSON.stringify(l.filter((s,i)=>l.slice(0,i).filter(q=>q.m===s.m).length<5)))}catch(e){}board()}
function results(){const w=S.win;S.state='done';$('end').hidden=false;$('title').textContent=w?'RESCUE SUCCESSFUL!':'MISSION FAILED';$('title').style.color=w?'var(--ok)':'var(--red)';
 const rank=!w?'Try again':acc()>=97&&wpm()>=40?'S, Legendary':acc()>=93&&wpm()>=25?'A, Elite':acc()>=85?'B, Skilled':'C, Rookie';
 $('result').innerHTML=`<b class="big">${rank}</b><br>`+(w?'The survivor is safe.':S.energy<=0?'The robot ran out of energy. Type carefully and try again.':'Time ran out. Try again.')+`<br><br><b class="f">Score ${S.score}</b><br>Speed: ${wpm()} WPM<br>Accuracy: ${acc()}%<br>Status: ${w?'Rescued':'Not rescued'}`}
const robotX=()=>60+(S?S.x:0)*760;
const boss=()=>(S.i+1)%5===0||S.i===S.words.length-1;
function foe(){const a=robotX()+90;return{x:a+S.f*Math.max(960-a,60),y:175+Math.sin(clock*4)*14+(1-S.f)*80}}
function pop(t,c,x=500,y=110){S.pops.push({t,c,x,y,l:1})}
function kill(){const p=foe(),big=boss();for(const c of ['#ffb020','#ff4d7d','#2ff3ff'])burst(p.x,p.y,c,big?45:18);S.shake=big?.5:.2;S.zap=.2;beep(90,big?.5:.25,'sawtooth');
 pop(S.combo===4?'OVERDRIVE!':big?'BOSS DESTROYED!':S.combo>1?'COMBO x'+S.combo:'DRONE DOWN!',S.combo>=4?'#ffb020':'#4dffb0')}
function hit(){S.energy-=boss()?25:16;S.combo=0;S.f=1;S.shake=.5;burst(robotX()+25,270,'#ff4d7d',50);tune([200,90],'sawtooth');pop('ROBOT HIT!','#ff4d7d');if(S.energy<=0)finish(false)}
function fx(dt){if(!S)return;S.zap-=dt;S.shake=Math.max(S.shake-dt,0);$('cv').style.transform=S.shake?`translate(${(Math.random()-.5)*S.shake*30}px,${(Math.random()-.5)*S.shake*30}px)`:'';
 X.textAlign='center';
 if(S.state==='play'){const p=foe(),b=boss(),r=b?38:22,rx=robotX()+25,word=S.words[S.i],done=inp.value.length;
  if(S.f<.3&&Math.sin(clock*18)>0){box(0,0,1000,6,'#ff4d7d',20);box(0,374,1000,6,'#ff4d7d',20)}
  if(S.zap>0){X.strokeStyle='#2ff3ff';X.shadowColor='#2ff3ff';X.shadowBlur=20;X.lineWidth=5;X.beginPath();X.moveTo(rx,246);X.lineTo(p.x,p.y);X.stroke();X.shadowBlur=0}
  drone(p.x,p.y,r,b);
  X.font='900 '+(b?28:22)+'px Orbitron';const w=X.measureText(word).width||200,tx=Math.min(Math.max(p.x,w/2+15),985-w/2),ty=p.y-r-28;
  box(tx-w/2-10,ty-27,w+20,37,'#070518dd');X.fillStyle=b?'#ffb020':'#fff';X.fillText(word,tx,ty);box(tx-w/2,ty+4,w*Math.min(done/word.length,1),4,'#4dffb0',10);
  if(S.combo>=4){X.fillStyle='#ffb02022';X.fillRect(0,0,1000,380);for(let i=0;i<8;i++)box(rx-50-i*14,235+i*7%45,26,3,'#ffb020',10)}}
 if(S.state==='play'){X.textAlign='left';X.font='900 14px Orbitron';X.fillStyle='#fff';X.fillText(S.emp===3?'EMP READY: PRESS ENTER':'EMP CHARGE',16,26);for(let i=0;i<3;i++)box(16+i*34,34,28,8,i<S.emp?'#2ff3ff':'#ffffff33',i<S.emp?12:0);X.textAlign='center';
  if(S.freeze>0){X.fillStyle='#2ff3ff22';X.fillRect(0,0,1000,380);const p=foe();X.strokeStyle='#2ff3ff';X.lineWidth=3;X.beginPath();X.arc(p.x,p.y,48+Math.sin(clock*20)*5,0,7);X.stroke()}}
 S.pops=S.pops.filter(q=>q.l>0);for(const q of S.pops){q.l-=dt;q.y-=dt*35;X.globalAlpha=Math.max(q.l,0);X.font='900 34px Orbitron';X.fillStyle=q.c;X.fillText(q.t,q.x,q.y)}X.globalAlpha=1;X.textAlign='left'}
function box(x,y,w,h,c,g=0){X.shadowColor=c;X.shadowBlur=g;X.fillStyle=c;X.fillRect(x,y,w,h);X.shadowBlur=0}
function rr(x,y,w,h,r,c,g=0){X.shadowColor=g?c:'transparent';X.shadowBlur=g;X.fillStyle=c;X.beginPath();X.roundRect(x,y,w,Math.max(h,1),r);X.fill();X.shadowBlur=0}
function drone(x,y,r,b){for(const s of [-1,1]){rr(x+s*r-3,y-r*.8,6,r*.7,3,'#a45cff');rr(x+s*r-18,y-r*.85,36,4,2,Math.sin(clock*40)>0?'#fff':'#2ff3ff',8)}
 rr(x-r,y-r*.55,r*2,r*1.1,r*.55,b?'#8a1650':'#4b32a0',20);rr(x-r*.6,y-r*.4,r*1.2,r*.25,4,'#ffffff44');rr(x-r*.3,y-r*.15,r*.6,r*.5,r*.25,'#ff4d7d',24);rr(x-4,y+r*.5,8,10,3,'#8795d8')}
function scene(n){if(mode===1){rr(16,58,190,112,8,'#021b18ee',10);X.font='13px monospace';X.fillStyle='#4dffb0';for(let i=0;i<6;i++)X.fillText(i<5?'> node '+(S.i+i)+(i<2?' breached':' locked'):'> '+(Math.sin(clock*6)>0?'_':''),28,78+i*17)}
 if(mode===2){rr(770,40,215,280,4,'#1c0b1f');for(let i=0;i<20;i++){const x=785+i%4*50,y=55+(i/4|0)*38;rr(x,y,30,22,3,(i+(clock*5|0))%3?'#ff7a1a':'#ffd23f',12)}
  for(let i=0;i<22;i++){const x=i*47;rr(x,312-Math.abs(Math.sin(clock*5+i))*(x>740?55:18),16,60,8,i%2?'#ff5a1f99':'#ffb02099',14)}}
 for(let i=0;i<n;i++){const x=60+(i+.6)/n*760+25,open=i<S.i;
  if(mode===0){if(!open){rr(x-4,303,24,18,5,'#8a7068');rr(x+5,292,15,15,4,'#ff8a5c',8)}}
  else if(mode===1){rr(x-6,222,20,8,2,'#5a48b0');rr(x-3,230,14,open?12:90,2,'#7c4dff',open?0:10);rr(x,224,8,4,2,open?'#4dffb0':'#ff4d7d',12)}
  else{rr(x-6,228,14,8,3,'#777');rr(x-6,314,14,8,3,'#777');if(!open)rr(x-1,236,4,78,2,Math.sin(clock*20+i)>0?'#ff4d7d':'#ffb0c0',18)}}}
function draw(dt){clock+=dt;const g=X.createLinearGradient(0,0,0,380);g.addColorStop(0,mode===2?'#2a0a3d':'#0b0a35');g.addColorStop(1,'#43206f');X.fillStyle=g;X.fillRect(0,0,1000,380);
 box(815,45,54,54,'#e9d8ff',60);for(let i=0;i<40;i++)box(i*173%1000,i*59%150,2,2,Math.sin(clock*2+i)>0?'#fff':'#ffffff44');
 for(const [bx,k] of [[200,1],[720,-1]]){X.fillStyle='#2ff3ff12';X.beginPath();X.moveTo(bx,320);const a=bx+Math.sin(clock*.7*k)*260;X.lineTo(a-50,0);X.lineTo(a+50,0);X.fill()}
 for(let layer=0;layer<2;layer++)for(let i=0;i<16;i++){const w=60+i*13%35,h=80+(i*67+layer*40)%150+(1-layer)*50,x=i*70-(S?S.x*30*(layer+1):0);box(x,320-h,w,h,layer?'#140d38':'#24175a');for(let y=330-h;y<300;y+=22)for(let k=8;k<w-10;k+=18)if((y*k+i)%7<2)box(x+k,y,6,9,(i+k)%3?'#2ff3ff99':'#a45cff99')}
 for(let i=0;i<14;i++){X.fillStyle='#b9a8ff14';X.beginPath();X.arc((i*97+clock*20)%1100-50,300-(clock*25+i*41)%220,18+i%4*9,0,7);X.fill()}
 box(0,320,1000,60,'#0d0926');box(0,320,1000,3,'#2ff3ff',15);for(let i=0;i<14;i++)box(i*80+20,350,40,3,'#3d6bff');
 for(let i=0;i<60;i++)box((i*131-clock*120%1000+1000)%1000,(i*47+clock*420)%320,1,12,'#9fd8ff55');
 if(!S)return;const n=S.words.length;
 scene(n);
 const up=S.state==='rescue'?Math.min(S.end*90,260):0;
 box(890,215,90,105,'#2b1d68');box(890,215,90,4,'#a45cff',12);
 const px=S.state==='rescue'?robotX()+55:925,py=255-up;
 rr(px+2,py+43,7,22,3,'#4a5ac8');rr(px+12,py+43,7,22,3,'#4a5ac8');rr(px,py+18,21,29,8,'#ffb020',8);rr(px+1,py-3,19,16,8,'#3b2418');rr(px+3,py+2,15,16,8,'#ffd1a8');rr(px+6,py+8,3,3,1,'#222');rr(px+13,py+8,3,3,1,'#222');
 X.strokeStyle='#ffd1a8';X.lineWidth=5;X.lineCap='round';X.beginPath();X.moveTo(px+18,py+24);X.lineTo(px+30,py+8+Math.sin(clock*8)*7);X.stroke();
 if(!up){X.fillStyle='#fff';X.font='bold 14px sans-serif';X.fillText('HELP!',912,200+Math.sin(clock*4)*4)}
 const rx=robotX(),ry=250+Math.sin(clock*5)*3-Math.sin(S.jump*Math.PI)*55-up,step=Math.sin(clock*14)*(S.jump?6:1);
 for(const [dx,s] of [[8,step],[30,-step]]){rr(rx+dx,ry+46,12,22+s,6,'#7d8cf0');rr(rx+dx-3,ry+64+s,19,8,4,'#2ff3ff',8)}
 rr(rx-10,ry+17,11,28-step,6,'#3d6bff');rr(rx+49,ry+17,11,28+step,6,'#3d6bff');
 const m=X.createLinearGradient(rx,0,rx+50,0);m.addColorStop(0,'#fff');m.addColorStop(1,'#8795d8');
 rr(rx,ry+13,50,37,14,m,12);rr(rx+3,ry-18,44,31,15,m,8);rr(rx+9,ry-10,34,14,7,'#10143a');rr(rx+17,ry-7,7,7,4,'#2ff3ff',16);rr(rx+31,ry-7,7,7,4,'#2ff3ff',16);rr(rx+23,ry-30,3,13,1,'#a45cff');rr(rx+20,ry-35,9,9,5,'#ff4d7d',16);rr(rx+17,ry+23,16,16,8,'#a45cff',20);rr(rx+21,ry+27,8,8,4,'#fff',10);
 if(up){box(rx+8,ry+72,12,20+Math.random()*25,'#ffb020',25);box(rx+30,ry+72,12,20+Math.random()*25,'#ffb020',25);if(Math.random()<.15)burst(Math.random()*1000,Math.random()*180,['#2ff3ff','#a45cff','#4dffb0'][Math.random()*3|0],30)}
 parts=parts.filter(p=>p.l>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=150*dt;p.l-=dt;X.globalAlpha=Math.max(p.l,0);box(p.x,p.y,4,4,p.col)}X.globalAlpha=1}
let idle=0;['keydown','pointerdown','pointermove'].forEach(e=>document.addEventListener(e,()=>idle=0));
function loop(ms){const dt=Math.min((ms-last)/1000||0,.1);last=ms;
 idle+=dt;if(idle>45&&(S||$('name').value)){menu();$('name').value='';idle=0}
 if(S&&S.state!=='paused'){
  if(S.state==='intro'){S.count-=dt;$('count').textContent=Math.ceil(S.count)||'GO!';if(S.count<=0){S.state='play';$('intro').hidden=true;beep(880,.3);inp.focus()}}
  if(S.state==='play'&&S.practice>0){S.practice-=dt;if(S.practice<=0)endPractice()}
  else if(S.state==='play'){S.time-=dt;S.used+=dt;if(S.time<=0){S.time=0;finish(false)}
   else{S.freeze-=dt;if(S.freeze<=0)S.f-=dt/(3+S.words[S.i].length*[.8,.7,.62][mode])*(S.combo>=4?.75:1)*(boss()?.8:1);if(S.f<=0)hit();
    S.beat-=dt;if(S.beat<=0&&S.state==='play'){S.beat=S.time<20?.25:.45;beep(S.combo>=4?110:65,.12,'triangle')}}}
  if(S.state==='rescue'||S.state==='lost'){S.end+=dt;if(S.end>(S.win?3.5:1))results()}
  S.x+=(S.i/S.words.length-S.x)*Math.min(dt*5,1);S.jump=S.jump>0&&S.jump>dt*2?S.jump-dt*2:0;
  $('stats').textContent=`Time ${Math.ceil(Math.max(S.time,0))}s | Score ${S.score} | ${wpm()} WPM | ${acc()}% | Energy ${Math.max(S.energy,0)}`;
  $('tbar').style.width=Math.max(S.time,0)/MODES[mode].t*100+'%';$('ebar').style.width=Math.max(S.energy,0)+'%';draw(dt);fx(dt)}
 if(!S)hero(dt);
 requestAnimationFrame(loop)}
function pause(){if(!S)return;if(S.state==='play'){S.state='paused';$('paused').hidden=false;$('resume').focus()}else if(S.state==='paused'){S.state='play';$('paused').hidden=true;inp.focus()}}
function menu(){S=null;show(false);board()}
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>start(+b.dataset.m));
inp.oninput=typed;inp.onpaste=e=>e.preventDefault();
$('pause').onclick=$('resume').onclick=pause;
$('restart').onclick=$('again').onclick=()=>start(mode);
$('quit').onclick=$('home').onclick=menu;
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Sound off':'Sound on';inp.focus()};
$('cv').onclick=()=>inp.focus();
document.addEventListener('keydown',e=>{if(e.key==='Escape')pause();if(e.key==='Enter'&&S&&S.state==='play'&&S.emp===3){S.emp=0;S.freeze=5;S.energy=Math.min(100,S.energy+20);S.shake=.4;tune([300,600,1200],'sine');pop('EMP! DRONE FROZEN','#2ff3ff')}});
board();requestAnimationFrame(loop);
