'use strict'
const $=id=>document.getElementById(id),cv=$('screen'),c=cv.getContext('2d'),{sin,cos,PI,min,max,abs,hypot,random}=Math
const clamp=(x,a,b)=>max(a,min(x,b)),tau=2*PI
const pilots='姜小暖 云奶冻 桃乐乐 鹿小铃 樱桃酱 松果果 橘子糖 芋圆圆 飞小酷 莓可可 栗子卷 蓝豆豆'.split(' ')
const guns='蜂蜜锥 冰晶梭 绯红环 流金箭 樱桃心 翡翠刃 橘焰弹 蝴蝶星 蓝电脉冲 糖霜球 青柠针 雷霆镖'.split(' ')
const colors='ffcb22 69dfff ff4640 ffa461 ff5cbd 5fff81 ff801f c898ff 00ffff ff89a5 c6ff34 6789ff'.split(' ').map(t=>'#'+t)
const zones=['晴风空港','霓虹雷城','赤焰星环'],bosses=['蜂巢卫兵','风暴鳐','熔核巨蝎','巨鲸航母','电弧章鱼','日蚀魔龙']
const gear=[
 ['速','射速提升',25,'#ffe054','最多升 3 次'],['双','追加弹道',19,'#76ffb7','最高 3 排'],
 ['散','扇形散弹',14,'#80eaff','两侧增射'],['爆','爆炸弹',11,'#ff9b60','范围伤害'],
 ['磁','磁暴弹',7,'#db99ff','连锁攻击'],['＋','维修包',14,'#ff8894','恢复 1 点'],['盾','防御罩',10,'#57efff','无敌 5 秒']]
let mode='load',W,H=720,unit,T=0,last=0,id=0,best=0,G,drag,keys=new Set(),sound=true,ac,track
const skins=[],planes=[],chiefs=[],skies=[],music=[0,1,2].map(i=>{let m=new Audio('air'+i+'.mp3');m.loop=true;m.volume=.36;m.preload=i?'none':'auto';return m})
try{best=Number(localStorage.aceBest)||0;id=clamp(parseInt(localStorage.acePilot)||0,0,11)}catch{}
function resize(){

 W=max(innerWidth/innerHeight*720,1024);H=W*innerHeight/innerWidth;unit=innerWidth/W
 if(G&&innerWidth>=innerHeight&&G.view){
 let sx=W/G.view[0],sy=H/G.view[1]
 for(let b of [G,...G.items,...G.enemies,...G.fire,...G.bad,...G.fx]){b.x*=sx;b.y*=sy;if(b.base)b.base*=sy}
 for(let b of G.beams)b.y*=sy
 G.tx*=sx;G.ty*=sy;G.view=[W,H]
 }
 const d=min(devicePixelRatio*unit,Math.sqrt(2800000/(W*H)))
 cv.width=Math.round(W*d);cv.height=Math.round(H*d);c.setTransform(d,0,0,d,0,0)
 if(mode==='play')pause()
}
onresize=resize;resize()
function wake(){if(!sound)return;try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
function play(i){
 wake();if(track!==music[i]){track?.pause();track=music[i];track.currentTime=0}
 if(sound&&!document.hidden)track.play().catch(()=>{})
}
function tone(f,to,len,vol=.05,type='sine',delay=0){
 if(!ac||!sound||document.hidden)return
 let o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+len+.02)
}
function boom(heavy=false){
 tone(heavy?155:210,30,heavy?.52:.19,heavy?.16:.07,'triangle')
 if(!ac||!sound||document.hidden)return
 const n=ac.createBufferSource(),buf=ac.createBuffer(1,Math.floor(ac.sampleRate*(heavy?.42:.15)),ac.sampleRate),b=buf.getChannelData(0)
 for(let j=0;j<b.length;j++)b[j]=(random()-.5)*.18*(1-j/b.length)**3
 n.buffer=buf;n.connect(ac.destination);n.start()
}
document.addEventListener('click',e=>{if(e.target.closest('button')&&e.isTrusted){wake();tone(500,1040,.09)}},true)
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫ 声音开':'声音关';if(sound){play(0);tone(620,940,.1)}else track?.pause()}
if(!document.documentElement.requestFullscreen)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})
function panel(name,html,action,fn){
 mode='panel';drag=null;keys.clear();$('menu').hidden=$('pause').hidden=true;$('modal').hidden=false
 $('title').textContent=name;$('info').innerHTML=html;$('ok').textContent=action;$('ok').onclick=fn
}
function home(){
 mode='home';G=null;$('modal').hidden=$('pause').hidden=true;$('menu').hidden=false
 $('best').textContent='最高分 '+best;play(0)
}
$('back').onclick=home
$('manual').onclick=()=>panel('作战手册','按住任意位置拖动 · 自动开火 · 方向键或 WASD<br>机身白点是判定中心。每关 3 点血，自动复活 2 次。<br>击落金环敌机，15 秒内碰到补给即可装备。'+gear.map(([s,n,p,col,d])=>'<div class="row"><b style="background:'+col+'">'+s+'</b>'+n+'　'+d+'<span style="margin-left:auto">'+p+'%</span></div>').join('')+'武器可叠加，阵亡重置。过关补满血量和复活次数。','知道了',home)
$('route').onclick=()=>panel('航线情报',zones.map((n,i)=>'<div class="row"><img style="width:36%;height:4.5em" src="sky'+i+'.jpg"><div><strong>0'+(i+1)+'　'+n+'</strong><br>'+bosses[i]+' → '+bosses[i+3]+'</div></div>').join('')+'每关前后各五波，首领携八架护航机。<br>大首领半血变招，击落敌机后仍要躲避余弹。','返回机库',home)
function select(i){
 id=i;try{localStorage.acePilot=i}catch{}
 $('hero').src=skins[i].src;$('callsign').innerHTML=pilots[i]+'　<span style="color:'+colors[i]+'">◆ '+guns[i]+'</span>'
 Array.from($('grid').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
function load(src){return new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src})}
function slice(img,xs,ys,out,threshold){
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
 const el=document.createElement('canvas'),p=el.getContext('2d'),w=el.width=Math.round((xs[i+1]-xs[i])*img.width/405),h=el.height=Math.round((ys[j+1]-ys[j])*img.height/ys[ys.length-1])
 p.drawImage(img,-Math.round(xs[i]*img.width/405),-Math.round(ys[j]*img.height/ys[ys.length-1]))
 let data=p.getImageData(0,0,w,h),a=data.data,l=w,r=0,t=h,b=0
 for(let k=0;k<w*h;k++){
 let n=k*4+3
 if(a[n]<threshold){a[n]=0;continue}
 let x=k%w,y=Math.floor(k/w)
 l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
 }
 el.width=r-l+1;el.height=b-t+1;p.putImageData(data,-l,-t)
 el.src=el.toDataURL();out.push(el)
 }
}
async function init(){
 try{
 let [p,e,b,...world]=await Promise.all(['fleet0.png','fleet1.png','fleet2.png','sky0.jpg','sky1.jpg','sky2.jpg'].map(load))
 skies.push(...world)
 slice(p,[0,100,199,301,405],[0,106,195,303],skins,65)
 slice(e,[0,103,203,304,405],[0,101,197,303],planes,60)
 slice(b,[0,135,270,405],[0,131,270],chiefs,206)
 skins.forEach((im,i)=>{let btn=document.createElement('button');btn.innerHTML='<img alt="" src="'+im.src+'"><span>'+pilots[i]+'</span>';btn.onclick=()=>{select(i);play(0)};$('grid').append(btn)})
 select(id);$('best').textContent='最高分 '+best;$('go').textContent='出击  ▶';$('go').disabled=false;mode='home'
 }catch{$('go').textContent='载入失败 · 点此重试';$('go').disabled=false;$('go').onclick=()=>location.reload()}
}
function start(z=0){
 let old=z?G:null
 G={z,view:[W,H],t:0,x:W*.17,y:H/2,tx:W*.17,ty:H/2,tilt:0,hp:3,lives:2,inv:1.6,shield:old?.shield||0,
 rate:old?.rate||0,rows:old?.rows||1,mods:old?.mods||[],score:old?.score||0,kills:old?.kills||0,
 enemies:[],fire:[],bad:[],items:[],fx:[],beams:[],wave:-1,delay:1.8,cd:0,shake:0,flash:0,wait:0,msg:'0'+(z+1)+'  /  '+zones[z],notice:1.8,combo:0,chain:0}
 mode='play';$('menu').hidden=$('modal').hidden=true;$('pause').hidden=false;drag=null;keys.clear();play(z)
}
$('go').onclick=()=>start()
function pause(){
 if(mode!=='play')return
 track?.pause()
 panel('暂停飞行','第 '+(G.z+1)+' 关 · '+zones[G.z]+'　'+G.score+' 分<br>拖动控制方向，自动开火。<br>返回机库将结束本次挑战。','继续出击',()=>{
 G.x=G.tx=clamp(G.x,48,W-48);G.y=G.ty=clamp(G.y,82,H-48)
 $('modal').hidden=true;$('pause').hidden=false;mode='play';G.wait=.85;play(G.z)
 })
}
$('pause').onclick=pause
document.onvisibilitychange=()=>{if(document.hidden){pause();track?.pause()}else if(mode==='home'&&ac)play(0)}
window.onpagehide=()=>{pause();track?.pause()}
function record(){best=max(best,G.score);try{localStorage.aceBest=best}catch{}}
function over(dead){
 record();track?.pause()
 let g=G,next=!dead&&g.z<2
 tone(dead?450:420,dead?65:1420,.63,.09,'triangle')
 panel(dead?'机队失联':next?'空域夺回！':'全线胜利！','<img src="sky'+g.z+'.jpg"><br>'+zones[g.z]+'　·　击落 '+g.kills+' 架<br><strong>'+g.score+' 分　　最高 '+best+' 分</strong><br>'+(next?'武器保留，生命和复活次数补满':dead?'复活次数已用完，从第一关重新出击':'三片空域全部夺回，六大首领已击破'),next?'下一关 · '+zones[g.z+1]:'重新出击',()=>start(next?g.z+1:0))
}
function say(s,t=1.35){G.msg=s;G.notice=t}
function burst(x,y,color,n=10){
 for(let i=0;i<n;i++){
 let a=random()*tau,v=40+random()*285
 G.fx.push({x,y,vx:v*cos(a),vy:v*sin(a),r:2+random()*7,life:.25+random()*.38,color:i%3?color:'#fff4b1'})
 }
}
function hurt(){
 let g=G
 if(g.inv>0||g.shield>0)return
 g.hp--;g.inv=1.95;g.shake=.28;g.flash=.29;g.combo=0;boom(true);burst(g.x,g.y,'#ff6538',20)
 if(g.hp){say('中弹！剩余 '+g.hp+' 点生命');return}
 if(!g.lives){over(true);return}
 g.lives--;g.hp=3;g.inv=3.4;g.rate=0;g.rows=1;g.mods=[];drag=null
 g.x=g.tx=W*.15;g.y=g.ty=H/2;say('重新入场 · 剩余复活 '+g.lives+' 次',2);tone(180,1250,.55,.1,'triangle',.15)
}
function drop(e){
 let value=random()*100,k=gear.findIndex(a=>(value-=a[2])<0)
 G.items.push({x:e.x,y:e.y,k,age:0,vx:-115,vy:random()<.5?-47:47})
 tone(750,1180,.21)
}
function equip(k){
 const g=G
 let extra=false
 if(k===0){extra=g.rate===3;g.rate=min(3,g.rate+1)}
 if(k===1){extra=g.rows===3;g.rows=min(3,g.rows+1)}
 if(k>=2&&k<=4){extra=g.mods.includes(k);if(!extra)g.mods.push(k)}
 if(k===5){extra=g.hp===3;g.hp=min(3,g.hp+1)}
 if(k===6)g.shield=5
 if(extra)g.score+=500
 burst(g.x,g.y,gear[k][3],15);say(gear[k][1]+(extra?'已满 · +500':'  已获得'))
 tone(560,1000,.16,.08);tone(810,1630,.26,.08,'sine',.09)
}
const tactics=['平射','交叉火网','扇形扩散','环形齐射','追踪焰弹','速射弹链','螺旋阵','分裂火球','波浪弹','蜂群围攻']
function wing(j,w,guard=false,gold=false){
 const g=G,hp=guard?2+g.z:3+g.z+(gold?1:0)
 const type=(w+g.z*3)%10,base=guard?106+j%4*(H-190)/3:110+j*(H-190)/4
 return {x:W+40+(guard?j%2*55:j*23),y:base,base,r:guard?25:32,hp,max:hp,k:4*g.z+(j+w)%4,age:0,j,w,type,guard,gold,cycle:0,cd:guard?2.1+(j%4)*.54:1.52}
}
function wave(){
 const g=G,w=++g.wave,z=g.z
 g.reinforce=3.6;g.spawned=0;g.waveTime=0;g.delay=.42
 if(w===5||w===11){
 const big=w===11,k=z+(big?3:0),hp=(big?194:94)+z*(big?68:33)
 g.enemies.push({x:W+170,y:H/2,r:big?128:89,hp,max:hp,k,boss:true,big,age:0,cd:2.15,cycle:0,phase:1})
 for(let j=0;j<8;j++)g.enemies.push(wing(j,w,true,j===0))
 say('警报  /  '+bosses[k]+' · 八机护航',1.75)
 tone(320,650,.42,.07,'triangle');tone(320,650,.42,.07,'triangle',.45)
 }else{
 const n=w>5?w-1:w,gold=Math.floor(random()*5)
 for(let j=0;j<5;j++)g.enemies.push(wing(j,n,false,j===gold))
 say('第 '+(n+1)+' 波  ·  '+tactics[(n+3*z)%10],1.05)
 }
}
function bullet(e,a,s=200,r=7,turn=0,color='#ff3157',kind=''){
 G.bad.push({x:e.x-e.r*.64,y:e.y,a,s:s*(1+.105*G.z),r,turn,color,kind,age:0})
}
function aim(e){return Math.atan2(G.y-e.y,G.x-e.x+e.r*.64)}
function fan(e,a,n,space,s,r=7,col){
 for(let i=0;i<n;i++)bullet(e,a+(i-(n-1)/2)*space,s,r,0,col)
}
function ring(e,count,offset,speed,turn=0){
 for(let i=0;i<count;i++)bullet(e,offset+i*tau/count,speed,6,turn,'#ea38cb')
}
function flame(e,a,s=180,split=false){
 bullet(e,a,s,split?13:10,0,'#ff6200',split?'split':'flame')
}
function laser(y,delay,width){
 G.beams.push({y:clamp(y,70,H-40),delay,width,time:.36})
 tone(250,1140,delay,.025)
}
function salvo(e){
 const a=aim(e),n=e.cycle++,j=e.j
 if(e.guard){
 switch((j+G.z+n)%6){
 case 0:fan(e,PI,2,.29,196);break
 case 1:flame(e,a,167);break
 case 2:bullet(e,PI,186,7,0,'#ff5091','wave');break
 case 3:bullet(e,a,222);break
 case 4:bullet(e,PI,240);break
 case 5:bullet(e,a,147,8,.14,'#ff62cc');break
 }
 e.cd=5.25-G.z*.30
 return
 }
 if(j===0||n===0&&j===2)tone(340,125,.15,.043,'triangle')
 switch(e.type){
 case 0:bullet(e,PI,225);break
 case 1:fan(e,PI+(j-2)*.095,2,.14,199);break
 case 2:fan(e,a,3,.24,171);break
 case 3:ring(e,8,n*.22+j*.17,152);break
 case 4:if(j%2)bullet(e,a+.36,162,9,1.2,'#ee49ff');else flame(e,a,181);break
 case 5:for(let k=0;k<5;k++)bullet(e,PI,165+k*37,6);break
 case 6:ring(e,9,n*.29,169,j%2?.32:-.32);break
 case 7:flame(e,a,190,true);break
 case 8:for(let i=-1;i<=1;i++)bullet(e,PI+i*.13,190,7,0,'#ef44b8','wave');break
 case 9:if(j===2)ring(e,14,n*.3,180);else if(j%2)fan(e,a,5,.15,204);else flame(e,a,216,true)
 }
 e.cd=[1.62,1.89,2.18,2.7,1.93,2.15,2.63,2.46,2.32,2.64][e.type]-.14*G.z
}
function attack(e){
 const n=e.cycle++,a=aim(e),rage=e.phase===2
 tone(295,90,.25,.06,'triangle')
 switch(e.k){
 case 0:
 if(n%3===0)fan(e,a,7,.195,203)
 else if(n%3===1)ring(e,16,n*.19,162)
 else for(let i=-2;i<=2;i++)flame(e,PI+i*.27,177)
 e.cd=1.46;break
 case 1:
 if(n%3===0)for(let i=-2;i<=2;i++)bullet(e,a+i*.44,165,9,1.2,'#eb43ff')
 else if(n%3===1)for(let i=-3;i<=3;i++)bullet(e,PI+i*.18,176,7,0,'#ff3abe','wave')
 else {laser(G.y,1.02,31);ring(e,12,n*.13,147,.19)}
 e.cd=1.63;break
 case 2:
 if(n%4===3)for(let i=-1;i<=1;i++)flame(e,a+i*.45,182,true)
 else ring(e,15,n*.33,151,n%2?.38:-.33)
 e.cd=1.21;break
 case 3:
 if(n%3===0){laser(G.y,1.12,48);if(rage)laser(G.y+(G.y>H/2?-156:156),1.12,41)}
 else if(n%3===1)for(let i=-2;i<=2;i++)for(let v of [191,249])bullet({...e,y:e.y+i*55},PI,v,8)
 else if(rage){ring(e,24,n*.44,178);flame(e,a,202,true)}
 else fan(e,a,7,.2,212)
 e.cd=1.54;break
 case 4:
 if(n%5===4){for(let i=-1;i<=1;i++)laser(G.y+i*163,1.09,27)}
 else if(rage&&n%2)for(let j=-2;j<=2;j++)bullet(e,a+j*.54,155,9,1.2,'#ec2aca')
 else {ring(e,rage?20:14,n*.23,158,.16);if(rage)ring(e,10,-n*.23,132,-.22)}
 e.cd=1.18;break
 case 5:
 if(n%4===0){
 let gap=clamp(Math.round(G.y/H*8),1,7)
 for(let i=1;i<=7;i++)if(abs(i-gap)>1)laser(i*H/8,1.17,30)
 if(rage)flame(e,a,206,true)
 }else if(n%4===1)for(let j=-2;j<=2;j++)flame(e,a+j*.29,205,rage&&j%2===0)
 else if(n%4===2){ring(e,rage?28:18,n*.34,168);if(rage)fan(e,a,5,.15,238)}
 else for(let j=-3;j<=3;j++)bullet(e,PI+j*.22,211,8,0,'#ff3675','wave')
 e.cd=1.42
 }
 if(rage)e.cd*=.77
}
function enemyStep(dt){
 const g=G,leader=g.enemies.find(e=>e.boss)
 g.waveTime=(g.waveTime||0)+dt
 if(leader){
 if((g.reinforce-=dt)<=0){
 let open=[]
 for(let j=0;j<8;j++)if(!g.enemies.some(e=>e.guard&&e.j===j))open.push(j)
 if(!open.length){
 // Rotate out a pair even if the player concentrates fire on the boss.
 for(const e of g.enemies.filter(e=>e.guard&&!e.retreat).sort((a,b)=>b.age-a.age).slice(0,2))e.retreat=true
 g.reinforce=1.22
 }else{
 for(let j of open.slice(0,leader.phase===2?3:2))g.enemies.push(wing(j,g.wave,true,++g.spawned%5===0))
 g.reinforce=leader.phase===2?2.9:4.05-.2*g.z
 }
 }
 }else if(!g.enemies.length){
 if((g.delay-=dt)<=0){if(g.wave===11)return over(false);wave()}
 }else if(g.wave!==5&&g.wave!==11&&g.wave%6<4&&g.enemies.length<=5&&g.waveTime>1.6&&
 (g.enemies.length<=2||g.waveTime>6.6-.62*g.z))wave()
 for(let e of g.enemies){
 e.age+=dt;e.hit=max(0,(e.hit||0)-dt)
 let t=e.age
 if(e.retreat){e.x+=dt*W*.67;if(e.x>W+70)e.hp=0;continue}
 if(e.boss){
 let rage=e.phase===2
 let target=W*.787+sin(t*.95)*W*.045-(rage?max(0,sin(t*1.6))*W*.13:0)
 e.x+=clamp(target-e.x,-W*.39*dt,W*.39*dt)
 e.y=H*(.526+sin(t*(.8+g.z*.14+(rage?.32:0)))*(e.big?.229:.27))
 if((e.cd-=dt)<=0)attack(e)
 }else{
 const j=e.j,drift=t*(1.12+.12*g.z)+j
 let target
 if(e.guard){
 target=W*((j<4?.53:.92)+.038*sin(drift))-(j<4?W*.12*max(0,sin(t+j)):0)
 e.y=clamp(e.base+43*sin(drift),99,H-57)
 }else{
 let offset=[abs(j-2),j%2,2-abs(j-2),j*.55,(4-j)*.55][e.w%5]
 target=W*(.857-offset*.061+.04*sin(drift)-(e.w%2?.19:0))
 if(e.k%4===3)target-=W*.136*max(0,sin(t*1.3))
 e.y=clamp(e.base+sin(drift+e.type*.61)*(34+e.type*2),100,H-71)
 }
 e.x+=clamp(target-e.x,-W*.64*dt,W*.64*dt)
 if((e.cd-=dt)<=0&&e.x<W-15)salvo(e)
 }
 if(hypot(e.x-g.x,e.y-g.y)<e.r*.86+14)hurt()
 if(mode!=='play')return
 }
}
function damage(e,d){
 if(e.hp<=0||e.retreat)return
 e.hp-=d;e.hit=.07
 if(e.big&&e.phase===1&&e.hp<=e.max/2){
 e.phase=2;e.cycle=0;e.cd=.94;e.r=143
 G.shake=.32;G.reinforce=.4
 burst(e.x,e.y,'#ff375b',44);tone(175,925,.63,.12,'triangle')
 say(bosses[e.k]+' · 二阶段暴走',1.6)
 }
 if(e.hp>0)return
 const g=G
 g.kills++;g.combo=g.chain>0?g.combo+1:1;g.chain=3.2
 g.score+=(e.boss?e.big?3500:1800:100)+25*min(g.combo-1,8)
 burst(e.x,e.y,'#ff8031',e.boss?76:20);boom(e.boss)
 if(e.gold)drop(e)
 if(e.boss){
 g.shake=.42;g.delay=2.1
 for(let v of g.enemies)if(v.guard)v.retreat=true
 say(bosses[e.k]+'  击破！',1.45)
 }
}
function shoot(){
 let g=G
 const fire=(angle,y,scale=1)=>g.fire.push({x:g.x+(g.reverse?-32:32),y:g.y+y,vx:(g.reverse?-1:1)*cos(angle)*max(840,W*.67),vy:sin(angle)*max(840,W*.67),d:scale})
 for(let n=0;n<g.rows;n++)fire(0,(n-(g.rows-1)/2)*17)
 if(g.mods.includes(2)){fire(.22,7,.78);fire(-.22,-7,.78)}
 tone(690+id*23,180,.085,.022,'triangle');g.cd=.154/(1+g.rate*.27)
}
function moveShots(dt){
 const g=G
 for(let b of g.fire){
 b.x+=dt*b.vx;b.y+=dt*b.vy
 for(let e of g.enemies){
 if(e.retreat||e.hp<=0||e.x>W+10||hypot(b.x-e.x,b.y-e.y)>e.r+7)continue
 b.gone=true;damage(e,b.d);burst(b.x,b.y,colors[id],3)
 tone(140,60,.04,.015)
 if(g.mods.includes(3)){
 burst(b.x,b.y,'#ff7f34',9)
 for(let v of g.enemies)if(hypot(v.x-e.x,v.y-e.y)<166)damage(v,.52)
 }
 if(g.mods.includes(4)){
 let v=g.enemies.filter(v=>v!==e&&v.hp>0&&hypot(v.x-e.x,v.y-e.y)<340).sort((a,b)=>abs(a.y-e.y)-abs(b.y-e.y))[0]
 if(v){damage(v,.85);g.fx.push({arc:true,x:e.x,y:e.y,u:v.x,v:v.y,life:.14})}
 else damage(e,.28)
 }
 break
 }
 }
 g.fire=g.fire.filter(b=>!b.gone&&b.x<W+20&&b.y>-10&&b.y<H+10)
 g.enemies=g.enemies.filter(e=>e.hp>0)
 const fragments=[]
 for(let b of g.bad){
 b.age+=dt
 if(b.turn===1.2&&b.age<1.18){
 let a=Math.atan2(g.y-b.y,g.x-b.x)-b.a
 b.a+=clamp(Math.atan2(sin(a),cos(a)),-1.4*dt,1.4*dt)
 }else if(b.turn!==1.2)b.a+=b.turn*dt
 b.x+=cos(b.a)*b.s*dt;b.y+=sin(b.a)*b.s*dt
 if(b.kind==='wave')b.y+=cos(b.age*5.5)*155*dt
 if(b.kind==='split'&&b.age>=1.18){
 b.gone=true;burst(b.x,b.y,'#ff7a21',8)
 for(let i=-2;i<=2;i++)fragments.push({...b,a:b.a+i*.27,s:b.s*.94,age:0,r:6,kind:'flame',gone:false})
 continue
 }
 if(hypot(g.x-b.x,g.y-b.y)<b.r+(g.shield>0?52:12)){
 b.gone=true
 if(g.shield>0){burst(b.x,b.y,'#7dfaff',6);tone(980,400,.11)}else hurt()
 if(mode!=='play')return
 }
 }
 g.bad=g.bad.filter(b=>!b.gone&&b.x>-20&&b.x<W+35&&b.y>-30&&b.y<H+30&&b.age<10)
 g.bad.push(...fragments)
 for(let b of g.beams){
 b.delay-=dt
 if(b.delay<=0){
 if(!b.on){b.on=true;tone(1150,74,.39,.08,'sawtooth')}
 b.time-=dt;if(abs(g.y-b.y)<b.width/2+10)hurt()
 }
 }
 g.beams=g.beams.filter(b=>b.time>0)
}
function step(dt){
 let g=G
 if(g.wait>0){g.wait-=dt;return}
 g.t+=dt;if(g.shield>0&&g.shield<=dt)burst(g.x,g.y,'#79fcff',22);g.inv-=dt;g.notice-=dt;g.cd-=dt;g.flash-=dt;g.shake-=dt;g.chain-=dt
 if(g.shield>0&&(g.shield-=dt)<=0)tone(800,230,.24)
 const dx=+(keys.has('ArrowRight')||keys.has('KeyD'))- +(keys.has('ArrowLeft')||keys.has('KeyA'))
 const dy=+(keys.has('ArrowDown')||keys.has('KeyS'))- +(keys.has('ArrowUp')||keys.has('KeyW'))
 g.tx=clamp(g.tx+dx*dt*570,45,W-45);g.ty=clamp(g.ty+dy*dt*510,75,H-41)
 const vy=clamp((g.ty-g.y)*16,-860,860)
 g.tilt+=(clamp(vy*.00058,-.39,.39)-g.tilt)*dt*10
 g.x+=clamp((g.tx-g.x)*16,-980,980)*dt;g.y+=vy*dt
 enemyStep(dt);if(mode!=='play')return
 const active=g.enemies.filter(e=>!e.retreat)
 if(active.length){
 let target=active.reduce((a,b)=>abs(a.y-g.y)<abs(b.y-g.y)?a:b)
 if(abs(target.x-g.x)>28)g.reverse=target.x<g.x
 if(g.cd<=0)shoot()
 }
 moveShots(dt);if(mode!=='play')return
 for(let p of g.items){
 p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt
 if(p.x<48||p.x>W-48)p.vx=abs(p.vx)*(p.x<48?1:-1)
 if(p.y<95||p.y>H-46)p.vy=abs(p.vy)*(p.y<95?1:-1)
 if(p.age<15&&hypot(p.x-g.x,p.y-g.y)<55){equip(p.k);p.age=15}
 }
 g.items=g.items.filter(p=>p.age<15)
 g.fx=g.fx.filter(p=>{p.life-=dt;if(!p.arc){p.x+=p.vx*dt;p.y+=p.vy*dt}return p.life>0})
}
function rect(x,y,w,h,col,r=0){
 c.fillStyle=col;c.beginPath()
 if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)
 c.fill()
}
function circle(x,y,r,col,line=0){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(line){c.lineWidth=line;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function line(x,y,u,v,col,w){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(s,x,y,size,color='#fff',align='center'){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.font='bold '+size+'px puff, sans-serif';c.fillText(s,x,y)
}
function sprite(im,x,y,w,angle=0,flip=false){
 let h=w*im.height/im.width
 c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1)
 c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
function scene(z,t){
 let im=skies[z]
 if(!im)return rect(0,0,W,H,'#123455')
 let q=max(W/im.width,H/im.height)*1.13,w=im.width*q,h=im.height*q
 c.drawImage(im,(W-w)*(.5+.48*sin(.054*t)),(H-h)*(.5+.1*cos(t*.09)),w,h)
 rect(0,0,W,H,mode==='home'?'#09214217':['#123d5960','#13153947','#260e2060'][z])
 if(z===1&&sin(t*1.16)>.978){
 c.globalAlpha=clamp((sin(t*1.16)-.978)*44,0,1)
 let x=W*(.35+.22*cos(Math.floor(t/5.42)*3.1))
 for(let w of [12,3]){let col=w===3?'#d8faff':'#95bcff50';line(x,0,x-97,H*.22,col,w);line(x-97,H*.22,x-34,H*.2,col,w);line(x-34,H*.2,x-146,H*.43,col,w)}
 rect(0,0,W,H,'#b0e7ff27');c.globalAlpha=1
 }
 if(z===2)for(let k=0;k<4;k++){
 let u=(t*.32+k*.27)%1,x=W*(1.15-1.45*u),y=H*(.12+.18*k+.35*u)
 const tail=c.createLinearGradient(x,y,x+174,y-68);tail.addColorStop(0,'#ffd18b99');tail.addColorStop(1,'#ff5a0000');line(x,y,x+174,y-68,tail,6)
 }
 for(let i=0;i<W*.075;i++){
 let v=1+(i%5)*.47
 let x=W+40-((t*(z===1?227:78)*v+i*367)%(W+80)),y=((i*117+t*[8,350,-48][z]*v)%(H+80)+H+80)%(H+80)-40
 if(z===1)line(x,y,x+v*8,y-v*14,'#c0eeff61',1.6)
 else if(z===2){line(x,y,x+v*4,y+v*2,'#ff703482',v);circle(x,y,v,'#ffd071ab')}
 else{line(x,y+sin(i+t)*16,x+v*5,y+cos(i+t)*14,'#fff8',v)}
 }
 for(let i=0;i<7;i++){
 let x=W+260-((t*98+i*457)%(W+570)),y=H+53+31*sin(i*13)
 circle(x,y,104,z===0?'#eaffff36':z===1?'#14133675':'#ff673524')
 }
}
function drawBullet(b){
 let col=colors[id]
 c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.vy,b.vx));c.scale(1.25,1.25);c.lineCap='round'
 line(-26,0,0,0,col+'64',9);line(-17,0,0,0,col,6)
 c.fillStyle=col;c.beginPath()
 const shapes=[[[13,0],[-9,-9],[-4,0],[-9,9]],[[14,0],[0,7],[-13,0],[0,-7]],null,[[16,0],[-8,-6],[-1,0],[-8,6]],null,[[9,-6],[-5,8],[-9,0]],null,null,null,null,[[17,0],[-11,4],[-11,-4]],[[13,-7],[4,0],[13,7],[-10,0]]]
 let p=shapes[id]
 if(p){for(let a of p)c.lineTo(...a);c.closePath();c.fill()}
 else if(id===2){circle(0,0,8,col,5)}
 else if(id===4){circle(3,-4,5,col);circle(3,4,5,col);c.beginPath();c.moveTo(4,-9);c.lineTo(-10,0);c.lineTo(4,9);c.fill()}
 else if(id===7){for(let i=0;i<10;i++){let a=i*PI/5,r=i%2?5:11;c.lineTo(cos(a)*r,sin(a)*r)}c.fill()}
 else if(id===8){line(-8,-4,11,-4,col,4);line(-8,4,11,4,col,4)}
 else if(id===9){circle(0,0,8,col);circle(-9,0,4,'white')}
 else{circle(0,0,7,col);line(-14,0,0,0,col,10)}
 line(-4,0,5,0,'#fff',3)
 if(G.mods.includes(3))circle(0,0,11,'#ffb45a',2)
 if(G.mods.includes(4))line(-16,5,0,-6,'#cdb9ff',3)
 c.restore()
}
function hud(g){
 rect(14,12,272,51,'#071c3ee8',25)
 for(let i=0;i<3;i++)text('♥',44+32*i,39,29,i<g.hp?'#ff6581':'#5b6981')
 text('复活 × '+g.lives,203,38,23)
 rect(W-318,12,235,51,'#071c3ee8',25);text(String(g.score).padStart(7,'0')+' 分',W-201,38,26,'#ffe16b')
 const boss=g.enemies.find(e=>e.boss)
 let w=min(W-635,518)
 rect(W/2-w/2,12,w,51,'#071c3ee8',24)
 if(boss){
 text(bosses[boss.k]+(boss.big?(boss.phase===2?' · 二阶段':' · 一阶段'):'')+'   '+Math.ceil(boss.hp)+' / '+boss.max,W/2,29,20,boss.phase===2?'#ffbb63':'#fff')
 rect(W/2-w*.44,44,w*.88,10,'#6b4254',6);rect(W/2-w*.44,44,w*.88*boss.hp/boss.max,10,boss.big?'#ff4562':'#ffb22b',6)
 }else text('0'+(g.z+1)+'  /  '+zones[g.z]+'    '+(g.wave<0?'出击':g.wave===5||g.wave===11?'首领战':'编队 '+(g.wave<5?g.wave+1:g.wave)+' / 10'),W/2,38,23)
 const items=['速 '+(g.rate+1),'排 '+g.rows,...g.mods.map(i=>gear[i][1])]
 if(g.shield>0)items.push('盾 '+Math.ceil(g.shield)+' s')
 let a=18
 for(let s of items){let w=s.length*18+34;rect(a,H-49,w,34,'#071c3edb',15);text(s,a+w/2,H-32,19,'#cbfbff');a+=w+7}
 if(g.chain>0&&g.combo>1)text(g.combo+' 连击',W-80,H-36,28,'#ffeb8e')
 if(g.notice>0||g.wait>0){
 let msg=g.wait>0?'准备继续':g.msg,w=msg.length*24+66
 let y=g.y<170?H-100:105
 c.globalAlpha=.84;rect(W/2-w/2,y-23,w,46,'#0d203be6',14);c.globalAlpha=1;text(msg,W/2,y,23,'#ffdf66')
 }
}
function render(g){
 c.save()
 if(g.shake>0)c.translate((random()-.5)*g.shake*23,(random()-.5)*g.shake*23)
 for(let l of g.beams){
 if(l.delay>0){
 rect(0,l.y-l.width/2,W,l.width,'#ff203035');c.setLineDash([14,9]);line(0,l.y,W,l.y,'#ffb15a',3);c.setLineDash([])
 }else{rect(0,l.y-l.width/2,W,l.width,'#ff143f');rect(0,l.y-l.width*.29,W,l.width*.58,'#fffadf')}
 }
 for(let b of g.fire)drawBullet(b)
 for(let e of g.enemies){
 if(e.gold){rect(e.x-20,e.y-51,40,15,'#ffbf24',6);text('✦',e.x,e.y-44,15,'#492317');circle(e.x,e.y,49+sin(g.t*6)*3,'#ffd238',5);circle(e.x,e.y,45,'#fff29b',2)}
 if(!e.boss&&!e.retreat&&e.cd<.38)circle(e.x-34,e.y,8+sin(g.t*19)*3,'#ff314c')
 if(e.phase===2){
 circle(e.x,e.y,e.r+8*sin(g.t*7),'#ff491c44')
 c.lineWidth=5;c.strokeStyle='#ffad49'
 for(let i=0;i<6;i++){
 let a=g.t*1.6+tau*i/6;c.beginPath();c.arc(e.x,e.y,e.r*1.04,a,a+.57);c.stroke()
 }
 }
 if(e.hit)c.globalAlpha=.78
 sprite(e.boss?chiefs[e.k]:planes[e.k],e.x,e.y,e.boss?e.r*2.48:e.guard?70:89,sin(e.age*3+e.k)*.07)
 c.globalAlpha=1
 if(!e.boss&&e.hp<e.max){rect(e.x-22,e.y-37,44,5,'#372546');rect(e.x-22,e.y-37,44*e.hp/e.max,5,'#ffb648')}
 }
 for(let p of g.items){
 let color=gear[p.k][3]
 if(p.age>12)c.globalAlpha=.68+.32*sin(g.t*14)
 circle(p.x,p.y,29+sin(g.t*7)*3,color+'40');circle(p.x,p.y,24,'#14234a');circle(p.x,p.y,22,color,4)
 text(gear[p.k][0],p.x,p.y,24,color);c.beginPath();c.arc(p.x,p.y,29,-PI/2,tau*(1-p.age/15)-PI/2);c.strokeStyle='white';c.lineWidth=2;c.stroke();c.globalAlpha=1
 }
 for(let p of g.fx){
 c.globalAlpha=clamp(p.life*4,0,1)
 if(p.arc){let x=p.x,y=p.y;for(let i=1;i<=7;i++){let u=p.x+(p.u-p.x)*i/7+(i<7?random()*30-15:0),v=p.y+(p.v-p.y)*i/7;line(x,y,u,v,'#a555ff',9);line(x,y,u,v,'#ebffff',4);x=u;y=v}}
 else circle(p.x,p.y,p.r*min(1,p.life*3),p.color)
 }
 c.globalAlpha=1
 const dir=g.reverse?-1:1
 c.save();c.translate(g.x,g.y);c.rotate(g.tilt*dir);c.scale(dir,1)
 for(let i=0;i<3;i++)line(-32,6,-93-i*7+sin(g.t*41)*12,6,['#41e6ff44','#89ffffbb','#fff'][i],19-i*7)
 if(g.inv>0)c.globalAlpha=.7+.3*sin(g.t*19)
 sprite(skins[id],0,sin(g.t*5)*2,108);c.restore()
 if(g.shield>0||g.inv>0){circle(g.x,g.y,57,'#5ffaff26');circle(g.x,g.y,57,g.shield>0?'#7ffaff':'#fff9',3)}
 circle(g.x,g.y,7,'#142449');circle(g.x,g.y,4.5,'white')
 for(let b of g.bad){
 if(b.kind==='flame'||b.kind==='split'){
 const u=cos(b.a),v=sin(b.a)
 for(let n=4;n>0;n--)circle(b.x-n*8*u,b.y-n*8*v+sin(g.t*27+n)*3,b.r*(1.1-n*.17),n>2?'#ff301573':'#ff8a17de')
 circle(b.x,b.y,b.r+5,'#ff79176b')
 if(b.kind==='split')circle(b.x,b.y,b.r+5+sin(b.age*15)*3,'#ffe183',2)
 }
 line(b.x,b.y,b.x-18*cos(b.a),b.y-18*sin(b.a),b.color+'99',b.r)
 circle(b.x,b.y,b.r+3,'#62143c');circle(b.x,b.y,b.r+1,'white');circle(b.x,b.y,b.r,b.color);circle(b.x,b.y,b.r*.41,'#fff3b9')
 }
 c.restore()
 if(g.flash>0){c.globalAlpha=g.flash*2;rect(0,0,W,H,'#ff214a65');c.globalAlpha=1}
 hud(g)
}
function down(x,y){if(mode==='play'){wake();drag={x,y,u:G.tx,v:G.ty}}}
function move(x,y){
 if(!drag||mode!=='play')return
 let nx=drag.u+(x-drag.x)*1.35/unit,ny=drag.v+(y-drag.y)*1.35/unit
 G.tx=clamp(nx,45,W-45);G.ty=clamp(ny,75,H-41)
 drag={x,y,u:G.tx,v:G.ty}
}
if(window.PointerEvent){
 cv.onpointerdown=e=>{if(e.isPrimary&&e.button===0){cv.setPointerCapture(e.pointerId);down(e.clientX,e.clientY)}}
 cv.onpointermove=e=>{if(e.isPrimary)move(e.clientX,e.clientY)}
 cv.onlostpointercapture=cv.onpointercancel=cv.onpointerup=e=>{if(e.isPrimary)drag=null}
}else{
 cv.ontouchstart=e=>down(e.touches[0].clientX,e.touches[0].clientY)
 cv.ontouchmove=e=>{e.preventDefault();move(e.touches[0].clientX,e.touches[0].clientY)}
 cv.ontouchend=cv.ontouchcancel=()=>drag=null
 cv.onmousedown=e=>down(e.clientX,e.clientY);cv.onmousemove=e=>move(e.clientX,e.clientY);onmouseup=()=>drag=null
}
onkeydown=e=>{
 if(mode!=='play')return
 if(e.code==='Escape'||e.code==='Space'){e.preventDefault();pause();return}
 if(e.code.startsWith('Arrow'))e.preventDefault()
 keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
function loop(ms){
 let dt=min(.075,(ms-last)/1000);last=ms;T+=dt
 if(mode==='play')for(let t=dt;t>0&&mode==='play';t-=1/120)step(min(t,1/120))
 scene(G?.z||0,G?G.t:T)
 if(G)render(G)
 requestAnimationFrame(loop)
}
init();requestAnimationFrame(loop)
