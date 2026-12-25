  function atlas(id) {
    const src = document.getElementById(id);
    const rows = { sheet: [0, 310, 600, 941], pose0: [0, 130, 245, 371], pose1: [0, 122, 237, 371], props: [0, 118, 240, 371] }[id];
    const cols = id === "sheet" ? [0, 448, 839, 1214, 1672] : id === "props" ? [0, 178, 328, 501, 660] : [0, 166, 330, 494, 660];
    const x = (i) => Math.round(cols[i] * src.naturalWidth / cols[4]);
    const y = (i) => Math.round(rows[i] * src.naturalHeight / rows[3]);
    return Array.from({ length: 12 }, (_, i) => {
      const col = i % 4, row = Math.floor(i / 4), w = x(col + 1) - x(col), h = y(row + 1) - y(row);
      const tile = document.createElement("canvas"), p = tile.getContext("2d");
      tile.width = w;
      tile.height = h;
      p.drawImage(src, -x(col), -y(row));
      const im = p.getImageData(0, 0, w, h), a = im.data;
      let l = w, r = 0, t = h, b = 0;
      for (let j = 0; j < a.length; j += 4) {
        const green = a[j + 1] - Math.max(a[j], a[j + 2]);
        if (green > 60 && a[j + 1] > 145) {
          a[j + 3] = 0;
          continue;
        }
        if (green > 25 && a[j + 1] > 145) a[j + 1] -= green;
        const u = j / 4 % w, v = Math.floor(j / 4 / w);
        l = Math.min(l, u);
        r = Math.max(r, u);
        t = Math.min(t, v);
        b = Math.max(b, v);
      }
      tile.width = r - l + 1;
      tile.height = b - t + 1;
      p.putImageData(im, -l, -t);
      return tile;
    });
  }

const $=id=>document.getElementById(id),cv=$('stage'),c=cv.getContext('2d'),pi=Math.PI,{sin,cos,min,max,exp,round}=Math
let phase=0,W,X,D,clock=0,last=0,mode='home',selected=0,toys=[],game,voice=false,press=false,level=0,noise=.003,peak=.06,session=0,stream,ac,an,data,cal,records=[]
const clamp=(x,a=0,b=1)=>max(a,min(x,b))
const names='姜小暖 云奶冻 桃乐乐 鹿小铃 樱桃酱 松果果 橘子糖 芋圆圆 飞小酷 莓可可 栗子卷 蓝豆豆'.split(' ')
try{records=JSON.parse(localStorage.cloudFlight||'[]');selected=+localStorage.puff||0}catch{}
function resize(){
 W=720*innerWidth/innerHeight;X=min(610,W*.225);D=min(devicePixelRatio*innerHeight/720,Math.sqrt(3500000/(720*W)))
 cv.width=W*D;cv.height=720*D;c.setTransform(D,0,0,D,0,0)
 if(innerWidth<innerHeight)pause()
}
onresize=resize;resize()
function ellipse(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill()}
function path(points,fill,stroke,w=2){
 c.beginPath();points(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function star(x,y,r,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.lineJoin='round'
 const draw=()=>{for(let i=0;i<10;i++){let a=i*pi/5,b=i%2?.58*r:r;c.lineTo(sin(a)*b,-cos(a)*b)}c.closePath()}
 c.translate(0,r*.12);path(draw,'#ff9427','#c76428',r*.2);c.translate(0,-r*.14);path(draw,'#ffcd22','#fff5a6',r*.14);ellipse(-r*.19,-r*.3,r*.17,r*.11,'white');c.restore()
}
function doll(x,y,size,tilt,shield){
 const toy=toys[selected];if(!toy)return
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(size/100,size/100)
 if(shield){ellipse(0,0,64,64,'#55e7ff55');path(p=>p.arc(0,0,64,0,2*pi),null,'#fff',3);ellipse(-32,-44,9,5,'white')}
 for(let side of [-1,1]){
 c.save();c.scale(side,1);c.translate(36,9);c.rotate(-.32+.23*sin(clock*(size>110?4:14)))
 for(let i=2;i>=0;i--){c.save();c.rotate(i*.43);path(p=>{p.moveTo(0,-8);p.bezierCurveTo(19,-6,40,-26,42,-18);p.bezierCurveTo(45,2,17,19,0,10)},i?'#fff3cb':'#fffefa','#e29457',1.6);c.restore()}c.restore()
 }
 let scale=100/max(toy.width,toy.height);c.drawImage(toy,-toy.width*scale/2,-toy.height*scale/2,toy.width*scale,toy.height*scale);c.restore()
}
function homeDraw(){
 let u=min(1,W/1058.4),wide=W>=1512,x=W/2-(wide?min(W*.265,507.6)+36:266*u),y=(wide?446:365+86*u)+sin(clock*2)*12*u
 c.save();c.translate(x,y);c.scale(wide?1.1:u,wide?1.1:u)
 for(let i=0;i<8;i++){let a=i*pi/4+clock*.22;star(226*cos(a),155*sin(a),12+5*cos(i+clock*2),a)}
 doll(0,0,277,.06*sin(clock*2),false);c.restore()
}
function difficulty(x){return clamp(x/18800)}
function center(x){
 let d=difficulty(x)
 return 360+clamp(x/850)*((72+41*d)*sin(x/408+x*d/3100)+d*33*sin(x/174+.8+phase)+14*sin(x/231+phase))
}
function gap(x){return 204-99*difficulty(x)+10*cos(x/292)}
function edge(x,s){return center(x)+s*gap(x)}
// Layered candy rails with a shaded rim and curved couplings.
function rail(s){
 const offset=game.x-X,top=s<0,pts=[]
 for(let i=-30;i<W+60;i+=15)pts.push([i,edge(i+offset,s)])
 function line(p){for(const [x,y] of pts)p.lineTo(x,y+s*54)}
 const tint=top?['#9f285c','#e53d73','#ff7193','#ffb7ba']:['#106589','#009eb0','#23dcbd','#a2ffda']
 c.save();c.lineJoin='round'
 path(p=>{line(p);p.lineTo(W+60,top?-130:850);p.lineTo(-30,top?-130:850)},top?'#be3266':'#008da5')
 c.save();c.clip()
 for(let i=-(offset%100)-300;i<W+330;i+=100)path(p=>{p.moveTo(i,0);p.lineTo(i-300*s,720)},null,'#ffffff15',44)
 c.restore()
 for(const [a,width,col] of [[0,108,'#fffbe4'],[2,105,tint[0]],[0,96,tint[1]],[-5,79,tint[2]],[-15,48,tint[3]],[-24,16,'#ffffff66']]){
 c.save();c.translate(0,a*s);path(line,null,col,width);c.restore()}
 c.setLineDash([38,98]);c.lineCap='round';c.translate(0,-28*s);path(line,null,'#fff9',6);c.translate(0,28*s);c.setLineDash([])
 for(let i=-(offset%395);i<W+45;i+=395){
 let q=i+offset;c.save();c.translate(i,edge(q,s));c.rotate(Math.atan((edge(q+3,s)-edge(q-3,s))/6));c.scale(1,s)
 for(let [left,w,col] of [[-21,42,tint[0]],[-17,33,tint[2]],[-12,10,tint[3]]]){
 c.fillStyle=col;c.fillRect(left,0,w,114)}
 ellipse(0,6,21,6,tint[0]);ellipse(-2,6,16,4,tint[3]);ellipse(0,111,21,6,tint[0]);ellipse(0,59,10,10,tint[0]);ellipse(-1,57,8,8,'#ffcb47');ellipse(-3,54,3,2,'#fff');c.restore()
 }
 c.restore()
}
function bird(x,y){
 c.save();c.translate(x,y);c.rotate(.1*sin(clock*8))
 ellipse(0,0,33,27,'#6f357a');ellipse(0,-3,30,24,'#b568f4');ellipse(-7,7,20,14,'#ffe5ff')
 path(p=>{p.moveTo(-26,-5);p.lineTo(-45,3);p.lineTo(-25,10);p.closePath()},'#ffba18','#9c4c4c',2)
 ellipse(-15,-5,10,11,'white');ellipse(-19,-4,5,7,'#382352')
 c.translate(9,2);c.rotate(.8*sin(clock*16));ellipse(13,0,20,11,'#803ccb');ellipse(17,-3,13,5,'#d69dff');c.restore()
}
function label(x,y,msg,size=22,fill='#fff'){
 c.font='900 '+size+'px Puff, sans-serif';c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y)
}
function badge(x,y,w,h){
 c.lineCap='round';path(p=>{p.moveTo(x+h/2,y);p.lineTo(x+w-h/2,y)},null,'#352546aa',h)
}
function item(o){
 const x=o.x-game.x+X,y=o.y
 if(o.kind==='bird')return bird(x,y)
 if(o.kind==='star')return star(x,y,17+2*sin(clock*5+o.x),.22*sin(clock*3))
 ellipse(x,y,31,31,'#fff9');ellipse(x,y,27,27,o.kind==='bubble'?'#20bde5':'#f58428')
 if(o.kind==='bubble'){
 path(p=>{p.moveTo(x,y-18);p.lineTo(x+15,y-12);p.quadraticCurveTo(x+16,y+9,x,y+18);p.quadraticCurveTo(x-16,y+9,x-15,y-12);p.closePath()},'#96fff2','white',3)
 }else{ellipse(x,y,18,18,'#fff5dc');path(p=>{p.moveTo(x,y-12);p.lineTo(x,y);p.lineTo(x+10,y+3)},null,'#d94847',4)}
}
function drift(g){
 for(let i=0;i<32;i++){
 let x=((i*317-g.x*(.12+(i%4)*.04))%(W+50)+W+50)%(W+50)-25,y=200+((i*113)%330)+sin(clock+i)*12
 let r=2+(i%3)*1.5
 ellipse(x,y,r,r,'#ffffffa0')
 }
}
function render(){
 let g=game;drift(g);rail(-1);rail(1)
 for(let i=0;i<15;i++){let v=(clock*2+i/15)%1;ellipse(X-32-120*v,g.y-g.v*v*.15+sin(i*4)*12,9*(1-v),8*(1-v),i%2?'#fff9':'#ffdb64cc')}
 for(let o of g.items)item(o)
 for(let p of g.fx)ellipse(p.x-g.x+X,p.y,5*p.life,5*p.life,p.col)
 if(g.inv<=0||sin(clock*23)>-.4)doll(X,g.y+sin(clock*6)*2,74,g.v*.00092,g.shield)
 badge(16,42,185,54);label(108,42,Math.floor(g.x/10)+' m',29)
 badge(210,42,117,54);star(240,41,16);label(284,42,g.stars,24)
 badge(W/2-89,42,178,50);label(W/2,42,'第 '+(1+Math.floor(g.t/15))+' 段  ·  '+score(g)+' 分',19)
 if(g.msgTime>0){badge(W/2-145,116,290,43);label(W/2,116,g.msg,21,'#fff5aa')}
 badge(W/2-167,676,334,52);label(W/2-110,676,voice?'声量':'升力',21)
 for(let i=0;i<18;i++){c.fillStyle=i<level*18?(i<12?'#5afcd4':'#ffdc53'):'#ffffff44';c.fillRect(W/2-68+i*12,687-i*.55,8,-13-i*.65)}
 if(g.slow>0){badge(W-260,42,165,48);label(W-178,42,'慢时钟 '+Math.ceil(g.slow)+' s',21)}
 if(mode==='ready'){badge(W/2-192,265,384,68);label(W/2,265,voice?'轻哼一声起飞':'按住屏幕起飞',34)}
}


function score(g){return Math.floor(g.x/10)+g.bonus}
function populate(g){
 while(g.next<g.x+max(W,1500)){
 const x=g.next,n=++g.n
 let kind=n%13===6?(Math.random()<.55?'bubble':'time'):n>12&&n%(x>13000?5:8)===0?'bird':'star'
 const side=Math.random()<.5?-1:1
 g.items.push({x,y:center(x)+(kind==='bird'?side*gap(x)*.55:0),kind,side})
 g.next+=kind==='bird'?270:170
 }
}
function message(t){game.msg=t;game.msgTime=1.3}
function hit(reason){
 const g=game
 if(g.inv>0)return
 if(!g.shield)return finish(reason)
 g.shield=false;g.inv=1.45;g.y=center(g.x);g.v=0;message('护盾救了你一次！')
}
function step(dt){
 const g=game
 g.t+=dt;g.inv-=dt;g.msgTime-=dt;g.slow-=dt
 const speed=(219+185*difficulty(g.x))*(g.slow>0?.58:1)
 g.x+=dt*speed
 g.v+=(((170+105*difficulty(g.x))-level*(530+105*difficulty(g.x)))-g.v)*(1-exp(-dt*10))
 g.y+=g.v*dt
 if(Math.abs(g.y-center(g.x))>gap(g.x)-24){hit('碰到糖果管道');if(mode!=='play')return;g.y=clamp(g.y,edge(g.x,-1)+26,edge(g.x,1)-26)}
 populate(g)
 for(let o of g.items){
 if(o.kind==='bird')o.y=center(o.x)+o.side*(gap(o.x)*.55+15*sin(g.t*3+o.x))
 if(o.x<g.x-65&&!o.missed){o.missed=true;if(o.kind==='star')g.combo=0}
 if(o.missed||Math.abs(g.x-o.x)>64||Math.hypot(g.x-o.x,g.y-o.y)>(o.kind==='bird'?49:55))continue
 o.gone=true
 if(o.kind==='bird'){hit('撞上了紫羽鸟');if(mode!=='play')return;continue}
 for(let j=0;j<10;j++)g.fx.push({x:o.x,y:o.y,vx:cos(j*2.4)*130,vy:sin(j*2.4)*130,life:1,col:j%2?'#ffb725':'white'})
 if(o.kind==='bubble'){g.shield=true;message('泡泡护盾 · 抵挡一次碰撞')}
 if(o.kind==='time'){g.slow=5;message('慢时钟 · 减速 5 秒')}
 if(o.kind==='star'){g.stars++;g.combo++;g.top=max(g.top,g.combo);g.bonus+=10;if(g.combo%5===0){g.bonus+=50;message(g.combo+' 连星！额外 +50 分')}}
 }
 g.items=g.items.filter(o=>!o.gone&&o.x>g.x-X-64)
 g.fx=g.fx.filter(p=>{p.life-=dt*2.4;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0})
}
function modal(title,body,primary,act,other='',act2=null){
 $('home').hidden=$('pause').hidden=true;$('veil').hidden=false
 $('title').textContent=title;$('body').innerHTML=body;$('primary').textContent=primary;$('primary').onclick=act
 $('secondary').hidden=!other;$('secondary').textContent=other;$('secondary').onclick=act2
}
function table(current){
 return records.slice(0,5).map((r,i)=>'<div class="row '+(r===current?'current':'')+'">'+(i+1)+'<img src="'+$('grid').children[r.id].firstChild.src+'">'+names[r.id]+' · '+(r.voice?'声控':'触控')+'<b>'+r.score+' 分</b></div>').join('')||'还没有成绩，来飞第一趟吧！'
}
function finish(reason){
 mode='end';stop();let g=game,r={id:selected,voice,score:score(g)}
 records.push(r);records.sort((a,b)=>b.score-a.score);let pos=records.indexOf(r)+1;records=records.slice(0,100)
 try{localStorage.cloudFlight=JSON.stringify(records)}catch{}
 modal(pos===1?'刷新本机纪录！':'本次飞行结束',reason+' · '+g.t.toFixed(1)+' 秒<br><strong>'+r.score+' 分</strong>　'+Math.floor(g.x/10)+' 米　'+g.stars+' 颗星<br>最高 '+g.top+' 连星 · 本机排名 '+(pos>100?'100 名外':'第 '+pos+' 名')+'<hr style="border:1px dashed #edc799">本机前五'+table(r),'再飞一次',()=>voice?listen():ready(false),voice?'换触控玩':'换声控玩',()=>voice?ready(false):listen())
}
function stop(){
 session++;press=false;level=0
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null
 if(ac)ac.close().catch(()=>{});ac=an=null
}
const music=$('song')
let enabled=true
music.volume=.38
function quiet(){music.pause();music.currentTime=0}
function playMenu(){
 if(mode!=='home'||!enabled||document.hidden)return
 music.play().catch(()=>{})
}
music.onplaying=()=>{if(mode!=='home')quiet();else $('music').textContent='♫ 音乐开'}
music.onpause=()=>{$('music').textContent=enabled?'♫ 音乐':'♫ 音乐关'}
$('music').onclick=()=>{
 enabled=music.paused
 if(enabled)playMenu();else quiet()
}
$('home').addEventListener('click',e=>{if(e.isTrusted&&!e.target.closest('#music')&&music.paused)playMenu()})
function home(){
 stop();mode='home';playMenu();$('veil').hidden=$('pause').hidden=true;$('home').hidden=false
 $('best').textContent='★  最高 '+(records[0]?.score||0)+' 分'
}
function ready(m,resume=false){
 quiet();if(!m)stop()
 voice=m;mode='ready';press=false;level=0
 if(!resume)phase=Math.random()*2*pi
 if(!resume)game={x:0,y:360,v:0,t:0,n:0,next:360,stars:0,bonus:0,combo:0,top:0,inv:0,slow:0,msgTime:0,items:[],fx:[],shield:false}
 populate(game);$('home').hidden=$('veil').hidden=true;$('pause').hidden=false
}
function pause(){
 if(mode!=='play'&&mode!=='ready')return
 mode='pause';stop()
 modal('休息一下','飞行进度已保留<br>星星 +10 分，每连吃 5 颗再加 50 分<br>避开紫羽鸟，收集护盾与慢时钟','继续飞行',()=>voice?listen(true):ready(false,true),'重新开始',()=>voice?listen():ready(false))
}
function fallback(resume,why){
 stop();mode='error'
 modal('麦克风暂时不可用',why+'<br>可以长按屏幕上升，松开下降。','切换到触控',()=>ready(false,resume),'重试声控',()=>listen(resume))
}
async function listen(resume=false){
 quiet();stop();mode='wait';let ticket=session
 modal('开启麦克风','请允许浏览器使用麦克风<br>授权后先安静一秒，再轻声哼唱。','改用触控',()=>ready(false,resume))
 try{
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!navigator.mediaDevices?.getUserMedia||!Audio)return fallback(resume,'此浏览器未提供拾音功能。')
 ac=new Audio();let run=ac.resume().catch(()=>{})
 const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}})
 if(ticket!==session){s.getTracks().forEach(t=>t.stop());return}
 stream=s;await run;if(ticket!==session)return
 if(ac.state!=='running')return fallback(resume,'音频输入未启动。')
 s.getAudioTracks()[0].onended=()=>{if(ticket===session)fallback(mode==='play'||mode==='ready'||resume,'拾音已中断。')}
 an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(s).connect(an);data=new Float32Array(1024)
 mode='cal';cal={t:0,samples:[],resume};peak=0
 modal('先安静一秒','正在测量环境音<br><meter id="meter" max="1"></meter><div id="hint">请稍等…</div>','改用触控',()=>ready(false,resume))
 }catch(e){if(session===ticket)fallback(resume,e.name==='NotAllowedError'?'未获得麦克风权限。':'找不到可用的麦克风。')}
}
function input(dt){
 if(!an){level=press?1:0;return}
 an.getFloatTimeDomainData(data);let sum=0;for(let v of data)sum+=v*v
 let rms=Math.sqrt(sum/data.length)
 if(mode==='cal'){
 cal.t+=dt
 if(cal.t<1.25){if(cal.t>.15)cal.samples.push(rms);$('meter').value=cal.t/1.25;return}
 noise=cal.samples.sort((a,b)=>a-b)[Math.floor(cal.samples.length*.65)]||0;mode='test'
 $('title').textContent='试着哼一声';$('body').innerHTML='声音越大，能量条越长<br><meter id="meter" max="1"></meter><div id="hint">轻声「嗯——」试试</div>'
 $('secondary').hidden=false;$('secondary').textContent='重新校准';$('secondary').onclick=()=>listen(cal.resume)
 }
 let base=noise*1.55+.001
 if(mode==='test'){
 peak=max(peak*.996,rms)
 if(peak>base*1.25+.001&&$('primary').textContent!=='准备起飞'){
 $('hint').textContent='听到啦！起飞后安静就会下降'
 $('primary').textContent='准备起飞';$('primary').onclick=()=>ready(true,cal.resume)
 }
 }
 level=clamp(Math.sqrt(max(0,rms-base)/max(.003,(peak-base)*.82)))
 if(mode==='test')$('meter').value=level
}
function loop(now){
 let dt=min(.08,(now-last)/1000);last=now;clock+=dt
 c.clearRect(0,0,W,720)
 if(mode==='home')homeDraw()
 if(['cal','test','ready','play'].includes(mode))input(dt)
 if(mode==='ready'&&level>.36)mode='play'
 if(mode==='play'){for(let t=dt;t>0&&mode==='play';t-=1/120)step(min(t,1/120))}
 if(['ready','play','pause','end'].includes(mode))render()
 requestAnimationFrame(loop)
}
cv.onpointerdown=e=>{if(!voice){press=true;cv.setPointerCapture(e.pointerId)}}
onpointerup=onpointercancel=()=>press=false
onkeydown=e=>{if(e.code==='Space'&&['ready','play'].includes(mode)){e.preventDefault();press=true}if(e.code==='Escape')pause()}
onkeyup=()=>press=false
document.onvisibilitychange=()=>{if(document.hidden){quiet();if(['test','cal','wait'].includes(mode))home();else pause()}}
window.onpagehide=()=>{quiet();if(['ready','play'].includes(mode))pause();else {home();quiet()}}
$('pause').onclick=pause;$('back').onclick=home
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
if(!document.documentElement.requestFullscreen)$('full').hidden=true
$('mic').onclick=()=>listen()
$('touch').onclick=()=>ready(false)
$('rank').onclick=$('best').onclick=()=>{if(!toys.length)return;quiet();mode='rank';modal('本机飞行榜',table()+'<br>每米 1 分 · 每星 10 分 · 五连星加 50 分','选角色',home)}
function init(){
 $('grid').textContent='';toys=atlas('sheet');$('touch').disabled=false
 toys.forEach((tile,i)=>{
 const b=document.createElement('button'),img=new Image();img.src=tile.toDataURL();img.alt='';b.append(img);const name=document.createElement('span');name.textContent=names[i];b.append(name)
 b.onclick=()=>{selected=i;$('who').innerHTML='<span>★ '+names[i]+' ★</span>';try{localStorage.puff=i}catch{};Array.from($('grid').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))}
 $('grid').append(b)
 })
 $('grid').children[selected].click();$('mic').disabled=false;home();requestAnimationFrame(loop)
}
const sheetImage=$('sheet')
sheetImage.onload=init
sheetImage.onerror=()=>{$('grid').innerHTML='<button style="grid-column:1/-1;font-size:2.4em;height:4em">玩偶加载失败，点此重试</button>';$('grid').firstChild.onclick=()=>location.reload()}
if(sheetImage.complete){sheetImage.onload=null;if(sheetImage.naturalWidth)init();else sheetImage.onerror()}
