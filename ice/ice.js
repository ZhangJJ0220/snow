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


'use strict'
const $=id=>document.getElementById(id),cv=$('field'),c=cv.getContext('2d'),music=$('bgm')
const {min,max,abs,round,sin,cos,PI,exp}=Math,clamp=(v,l=0,h=1)=>min(h,max(l,v))
const colors=['#11c9ff','#ff537c'],dark=['#064ca4','#b51756'],names='姜小暖 云奶冻 桃乐乐 鹿小铃 樱桃酱 松果果 橘子糖 芋圆圆 飞小酷 莓可可 栗子卷 蓝豆豆'.split(' ')
const duel=new URLSearchParams(location.search).get('duel')||''
const target=clamp(Math.floor(Number(new URLSearchParams(location.search).get('beat'))||0),0,99999999)
let W,pad,players=[0,9],faces=[],icons=[],rows=[],mode='home',duo=false,g,last=0,time=0,fx=[],ctx,sound=true
try{
 const saved=JSON.parse(localStorage.iceCup||'{}')
 if(Array.isArray(saved.players)&&saved.players.length===2&&saved.players.every(i=>Number.isInteger(i)&&names[i]))players=saved.players
 rows=(saved.rows||[]).filter(r=>names[r.id]&&Number.isSafeInteger(r.score)&&Number.isSafeInteger(r.best)).slice(0,20)
}catch{}
function save(){try{localStorage.iceCup=JSON.stringify({players,rows})}catch{}}
function resize(){
 W=720*innerWidth/innerHeight
 const d=min(devicePixelRatio*innerHeight/720,Math.sqrt(3200000/(W*720)))
 cv.width=round(W*d);cv.height=round(720*d);c.setTransform(d,0,0,d,0,0)
 pad=clamp(W*.225,205,570)
 let homeOffset=min(W*.16,490)
 $('left').style.setProperty('--pos',100*homeOffset/W+'%')
 $('right').style.setProperty('--pos',100-100*homeOffset/W+'%')
 if(innerWidth<innerHeight)pause()
}
onresize=resize;resize()
function showSound(){
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zM'+(sound?'16 8q4 4 0 8M19 5q7 7 0 14':'16 9l6 6m0-6l-6 6')+'"/></svg>'
 $('sound').setAttribute('aria-pressed',sound)
}
function wake(){
 if(!sound||document.hidden)return
 try{const A=window.AudioContext||window.webkitAudioContext;if(A&&!ctx)ctx=new A();if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 if(music.paused&&mode!=='pause')music.play().catch(()=>{})
}
music.volume=.32
function beep(a,b,len=.14,vol=.07,delay=0,type='sine'){
 if(!sound||!ctx||document.hidden)return
 const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len)
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+len+.01)
}
$('sound').onclick=()=>{sound=!sound;showSound();if(sound){wake();beep(520,890)}else music.pause()}
showSound()
$('full').hidden=!document.documentElement.requestFullscreen
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})
function home(){
 mode='home';g=null;fx=[];$('shade').hidden=$('pause').hidden=true;$('home').hidden=false
 $('record').textContent=target?'好友挑战  '+target+' 分':/^[0-5]-[0-5]$/.test(duel)?'好友战绩  '+duel+'  双人挑战':'★  最高纪录  '+(rows[0]?.score||0)+' 分'
 ;['left','right'].forEach((id,i)=>$(id).textContent=names[players[i]]+'  ⇄')
}
function panel(title,html,buttons=[],back='返回首页'){
 $('pause').hidden=$('home').hidden=true;$('shade').hidden=false
 $('title').textContent=title;$('content').innerHTML=html;$('actions').replaceChildren();$('tip').textContent=''
 $('back').textContent=back;$('back').onclick=home
 buttons.forEach(([name,func],i)=>{let b=document.createElement('button');b.className='cta'+(i?' pink':'');b.innerHTML='<b>'+name+'</b>';b.onclick=func;$('actions').append(b)})
}
function pick(side){
 if(!icons.length)return
 mode='select';wake();beep(440,690)
 panel((side?'右边':'左边')+'选手','<div id="faces"></div>',[],'取消')
 icons.forEach((src,i)=>{
 const b=document.createElement('button');b.setAttribute('aria-pressed',players[side]===i)
 b.innerHTML='<img alt="" src="'+src+'">'+names[i]
 b.onclick=()=>{if(players[1-side]===i)players[1-side]=players[side];players[side]=i;save();beep(640,980);home()}
 $('faces').append(b)
 })
}
$('left').onclick=()=>pick(0);$('right').onclick=()=>pick(1)
function table(current){
 return rows.slice(0,5).map((r,i)=>'<div class="row '+(r===current?'you':'')+'">'+(i+1)+'<img src="'+icons[r.id]+'">'+names[r.id]+'　'+r.best+' 连击<b>'+r.score+' 分</b></div>').join('')||'还没有战绩，来打第一局吧！'
}
$('rank').onclick=()=>{
 if(!icons.length)return
 mode='rank';wake();panel('本机单人榜',table()+'<br>回击得 10 分，完美得 25 分<br>每连击 5 次额外加 50 分',[['单人冲榜',()=>start(false)],['玩法说明',help]])
}
$('rule').onclick=()=>{wake();help()}
function help(){
 mode='help';panel('看准光圈，点一下','单人点任意位置，双人各点自己半屏。<br>雪球进入光圈就能回击，正中圆心为完美。<br>提前挥空有短暂冷却，连续回击会加速。<br><br>电脑用 A 和 L，单人也能按空格。',[['单人冲榜',()=>start(false)],['双人对拍',()=>start(true)]])
}
$('send').onclick=()=>share(true)
function share(fromHome=false){
 const link=location.origin+location.pathname
 const url=link+(fromHome?'':duo?'?duel='+g.pts.join('-'):'?beat='+g.score)
 const message=fromHome?'极光对拍，来一局！':duo?'双人对拍 '+g.pts.join(' : ')+'，来一局！':'我在极光对拍得了 '+g.score+' 分，你能超过我吗？'
 const back=fromHome?home:restore
 const old=[...$('content').childNodes],acts=[...$('actions').childNodes],title=$('title').textContent
 function restore(){
  $('content').replaceChildren(...old);$('actions').replaceChildren(...acts);$('title').textContent=title
  $('tip').textContent='';$('back').textContent='返回首页';$('back').onclick=home
 }
 const copy=async()=>{
  try{await navigator.clipboard.writeText(message+' '+url);$('tip').textContent='已复制，发给朋友来挑战吧！'}
  catch{$('tip').innerHTML='<input readonly id="copyText">';$('copyText').value=url;$('copyText').select()}
 }
 const buttons=[['复制链接',copy]]
 if(navigator.share)buttons.push(['分享给朋友',async()=>{try{await navigator.share({title:'极光对拍',text:message,url})}catch(e){if(e.name!=='AbortError')copy()}}])
 if(fromHome)mode='share'
 panel(fromHome?'扫码开玩':'扫码挑战',message,buttons,fromHome?'返回首页':'返回战绩')
 $('back').onclick=back
 if(window.makeQr){
 const q=makeQr(url),el=document.createElement('canvas');el.id='qr';$('content').after(el)
 el.width=el.height=(q.length+8)*8
 const p=el.getContext('2d');p.fillStyle='white';p.fillRect(0,0,el.width,el.height);p.fillStyle='#102454'
 q.forEach((r,y)=>r.forEach((b,x)=>{if(b)p.fillRect((x+4)*8,(y+4)*8,8,8)}))
 $('back').onclick=()=>{el.remove();back()}
 }
}
const ring=i=>i?W-pad:pad
function start(two){
 duo=two;mode='game';wake();beep(420,880,.25)
 $('home').hidden=$('shade').hidden=true;$('pause').hidden=false
 fx=[];g={score:0,lives:3,combo:0,best:0,perfect:0,pts:[0,0],sw:[0,0],cd:[0,0],msg:['',''],life:[0,0],t:0,turn:0,flash:0}
 serve(0)
}
function serve(to){
 Object.assign(g,{to,rally:0,wait:1.55,age:0,duration:1.12,arc:105,first:true,hot:false,cd:[0,0],life:[0,0],banner:'',hold:0})
}
function pause(){
 if(mode!=='game')return
 mode='pause';music.pause()
 panel('中场休息','球进光圈时轻点，正中圆心打出完美球<br>'+(duo?'左边按 A，右边按 L，先得 5 分获胜':'单人按空格或轻点任意位置，三颗心冲榜'),[['继续比赛',()=>{mode='game';wake();g.resume=1.2;$('shade').hidden=true;$('pause').hidden=false}],['重新开局',()=>start(duo)]])
}
$('pause').onclick=pause
function finish(){
 mode='end';$('pause').hidden=true
 beep(520,740,.18);beep(740,1050,.25,.07,.16);beep(1040,1320,.4,.07,.32)
 let title,html
 if(duo){
 let win=g.pts[0]>g.pts[1]?0:1
 title=names[players[win]]+' 获胜！'
 html='<img style="height:4em" src="'+icons[players[win]]+'"><br><strong>'+g.pts.join('　:　')+'</strong><br>最长对拍 '+g.best+' 次　·　完美回击 '+g.perfect+' 次'
 }else{
 let r={score:g.score,best:g.best,id:players[0]}
 rows.push(r);rows.sort((a,b)=>b.score-a.score||b.best-a.best);let place=rows.indexOf(r)+1;rows=rows.slice(0,20);save()
 title=target?(g.score>target?'挑战成功！':'再试一次！'):place===1&&g.score?'刷新纪录！':'本局战绩'
 html='<strong>'+g.score+' 分</strong>　'+(target?'目标 '+target+' 分':'本机排名 '+(place>20?'20 名外':'第 '+place+' 名'))+'<br>最长 '+g.best+' 连击　·　完美 '+g.perfect+' 次<hr style="border:1px dashed #e9b078">'+table(r)
 }
 panel(title,html,[['再来一局',()=>start(duo)],['分享挑战',()=>share()]])
}
function burst(x,y,col,n){
 for(let k=0;k<n;k++){
 let a=Math.random()*PI*2,v=80+Math.random()*400
 fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v-80,t:.35+Math.random()*.36,color:k%3?col:'white',s:3+Math.random()*7})
 }
}
function windowSize(){return max(.128,.228-.004*g.rally-.0007*(duo?0:min(36,g.t)))}
function respond(side){
 if(mode!=='game'||g.resume>0||g.wait>0||g.hold>0||g.cd[side]>0)return
 if(g.to!==side)return
 const delta=g.age-g.duration
 g.sw[side]=.26
 if(delta< -windowSize()){
 g.cd[side]=.32;g.msg[side]='早了！';g.life[side]=.3;beep(190,80,.12,.04);return
 }
 let perfect=abs(delta)<.068,ai=side===1&&!duo
 g.rally++;g.hot=perfect&&!ai
 if(!ai){
 if(!duo){g.combo++;g.score+=(perfect?25:10)+(g.combo%5===0?50:0)}
 if(perfect)g.perfect++
 g.best=max(g.best,duo?g.rally:g.combo)
 g.msg[side]=!duo&&g.combo%5===0?'连击 +50':perfect?'完美！':'好球！';g.life[side]=.58
 }
 beep(200,65,.12,.15,0,'triangle');beep(side?510:660,side?340:500,.1,.06)
 if(g.hot){beep(950,1600,.25,.07,.045);g.flash=.21}
 burst(ring(side),430,g.hot?'#ffcb24':colors[side],g.hot?32:14)
 g.to=1-side;g.first=false;g.age=0
 let speed=min(1,g.rally/26+(duo?0:g.t/150))
 g.duration=max(.46,1.08-.52*speed-(g.hot?.135:0))
 g.arc=g.hot?52:90+65*sin(g.rally*2.72)**2
}
function miss(){
 g.hold=1.22;g.combo=0;g.turn++
 if(duo){g.pts[1-g.to]++;g.banner=names[players[1-g.to]]+' 得分！'}
 else{g.lives--;g.banner=g.lives?'漏接了！  还剩 '+g.lives+' 颗心':'比赛结束'}
 burst(ring(g.to),465,'#fff',28);beep(330,76,.36,.1,0,'triangle')
}
function update(dt){
 for(let i=0;i<2;i++){g.sw[i]=max(0,g.sw[i]-dt);g.cd[i]-=dt;g.life[i]-=dt}
 g.flash=max(0,g.flash-dt)
 if(g.resume>0){g.resume-=dt;return}
 if(g.hold>0){
 g.hold-=dt
 if(g.hold<=0){if(g.lives===0||max(...g.pts)>=5)finish();else serve(duo?g.turn%2:0)}
 return
 }
 if(g.wait>0){g.wait-=dt;if(g.wait<=0)beep(440,880,.2);return}
 g.t+=dt;g.age+=dt
 if(!duo&&g.to===1&&g.age>=g.duration)respond(1)
 else if(g.age>g.duration+windowSize()*.72)miss()
}
function tap(x){if(mode!=='game')return;wake();respond(!duo||x<innerWidth/2?0:1)}
if(window.PointerEvent)cv.onpointerdown=e=>{if(e.button===0)tap(e.clientX)}
else{cv.ontouchstart=e=>{e.preventDefault();for(let t of e.changedTouches)tap(t.clientX)};cv.onmousedown=e=>tap(e.clientX)}
onkeydown=e=>{if(e.repeat||mode!=='game')return
 if(e.code==='Escape')return pause()
 if(['KeyA','KeyL'].includes(e.code)||!duo&&e.code==='Space'){e.preventDefault();respond(duo&&e.code==='KeyL'?1:0)}}
document.onvisibilitychange=()=>{if(document.hidden){pause();music.pause()}}
window.onpagehide=()=>{pause();music.pause()}
$('solo').onclick=()=>start(false);$('duo').onclick=()=>start(true)


function ellipse(x,y,a,b,fill,stroke,width=2){
 c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI)
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function line(x,y,u,v,w,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function rect(x,y,w,h,fill,stroke){
 c.beginPath();c.moveTo(x+h/2,y);c.arcTo(x+w,y,x+w,y+h,h/2);c.arcTo(x+w,y+h,x,y+h,h/2);c.arcTo(x,y+h,x,y,h/2);c.arcTo(x,y,x+w,y,h/2);c.closePath();c.fillStyle=fill;c.fill()
 if(stroke){c.lineWidth=2.5;c.strokeStyle=stroke;c.stroke()}
}
function text(msg,x,y,size,fill='#fff',stroke){
 c.textBaseline='middle';c.textAlign='center';c.font=size+'px Puff, sans-serif'
 if(stroke){c.lineWidth=size*.19;c.strokeStyle=stroke;c.strokeText(msg,x,y)}
 c.fillStyle=fill;c.fillText(msg,x,y)
}
function badge(msg,x,y,w,size=25,col='#fff'){
 rect(x-w/2,y-26,w,52,'#102659e6','#ccf8ffbf');text(msg,x,y+1,size,col)
}
function sparkle(x,y,r,color,turn=0){
 c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=color;c.beginPath()
 for(let i=0;i<4;i++){c.rotate(PI/2);c.lineTo(0,-r);c.quadraticCurveTo(0,0,r,0)}c.fill();c.restore()
}
function gradient(x,y,r,arr){
 const gr=c.createRadialGradient(x-r*.26,y-r*.33,r*.04,x,y,r)
 arr.forEach((v,i)=>gr.addColorStop(i/(arr.length-1),v));return gr
}
function racket(side,swing){
 c.save();c.translate(43,13);c.rotate(.42+swing*.86)
 c.lineCap='round'
 line(0,10,0,-34,11,'#583255');line(-1,10,-1,-34,7,'#ed9548')
 for(let j=0;j<4;j++)line(-4,6-6*j,3,8-6*j,1.7,'#ffdf8d')
 ellipse(2,-43,24,30,dark[side],'#fff',2)
 ellipse(0,-45,23,29,gradient(0,-45,29,[side?'#ffb6d6':'#9effff',colors[side],dark[side]]),'#ffefaa',3)
 c.save();c.beginPath();c.ellipse(0,-45,20,25,0,0,7);c.clip()
 for(let j=-30;j<=30;j+=6){line(j,-74,j,-17,.7,'#ffffff88');line(-24,j-45,24,j-45,.7,'#ffffff88')}
 c.restore();sparkle(0,-45,13,'white');ellipse(-9,-62,5,2,'#fff');c.restore()
}
function player(i,home){
 const dir=i?-1:1,col=colors[i],x=home?i?W-min(W*.16,490):min(W*.16,490):ring(i)-dir*min(133,W*.118)
 const size=home?min(W*.174,248):min(W*.141,160),bottom=home?529:535
 let swing=home?0:sin(g.sw[i]/.26*PI),bob=sin(time*3+i)*4
 ellipse(x,bottom+6,size*.57,size*.084,'#17418652')
 ellipse(x,bottom,size*.56,size*.087,col+'aa','#ffffffea',4)
 ellipse(x,bottom-2,size*.48,size*.064,'#ffffff9e')
 c.save();c.translate(x+dir*swing*18,bottom-size*.51-5+bob-22*swing);c.scale(size/100,size/100)
 c.rotate(dir*(.05*sin(time*2+i)+swing*.19))
 const f=faces[players[i]],m=100/max(f.width,f.height)
 if(i)c.scale(-1,1)
 c.save();c.shadowColor='#113d7c77';c.shadowBlur=12;c.shadowOffsetY=5;c.drawImage(f,-f.width*m/2,-f.height*m/2,f.width*m,f.height*m);c.restore()
 racket(i,swing);ellipse(42,18,6,5,'#ffb341','#fffccd',1.5)
 c.restore()
 if(home)for(let j=0;j<4;j++){let a=j*2.6+time*.35;sparkle(x+size*.59*cos(a),bottom-size*.67+size*.44*sin(a),8+5*sin(time*4+j),'#fffccb')}
}
function ball(x,y,r,hot){
 c.save();c.shadowColor=hot?'#ff9800':'#1b79bf';c.shadowBlur=15
 ellipse(x,y,r,r,gradient(x,y,r,hot?['#fff','#fff378','#ff9e20','#ff481d']:['#fff','#fffbdf','#ffd03f','#fa791e']),'#fff',3)
 c.shadowBlur=0
 ellipse(x-r*.2,y,r*.065,r*.115,'#6e3929');ellipse(x+r*.23,y,r*.065,r*.115,'#6e3929')
 ellipse(x-r*.44,y+r*.13,r*.115,r*.07,'#ff9185');ellipse(x+r*.46,y+r*.13,r*.115,r*.07,'#ff9185')
 c.beginPath();c.arc(x,y+r*.09,r*.12,.15,PI-.15);c.strokeStyle='#773624';c.lineWidth=2;c.stroke()
 ellipse(x-r*.33,y-r*.54,r*.18,r*.085,'white');c.restore()
}
function zone(i){
 const x=ring(i),a=g.to===i&&g.hold<=0,open=a&&g.age>=g.duration-windowSize(),col=open?'#ffce32':colors[i]
 c.save();c.globalAlpha=a?1:.52
 ellipse(x,534,80,11,col+'5f','white',2)
 line(x,517,x,483,4,'#ffffffa0')
 c.shadowColor=col;c.shadowBlur=18
 ellipse(x,430,64,64,col+'44','#fff',12)
 c.shadowBlur=0;ellipse(x,430,64,64,null,col,7)
 if(a){
 if(!open){let r=69+48*clamp((g.duration-g.age)/g.duration);ellipse(x,430,r,r,null,'#fff9',3)}
 for(let j=0;j<4;j++){let q=j*PI/2+time*1.5;sparkle(x+64*cos(q),430+64*sin(q),10,'white')}
 }
 c.restore()
 const human=duo||!i
 const base=i?W-pad:pad
 let label=human?(g.cd[i]>0?'挥空':open?'击球！':duo?(i?'右侧点击':'左侧点击'):'轻点回击'):'陪练'
 const width=min(pad*1.68,435)
 c.save();c.globalAlpha=human?1:.64
 rect(base-width/2,592,width,84,dark[i],'white')
 rect(base-width/2,586,width,81,open&&human?'#ff973c':i?'#ef4879':'#058deb','white')
 text(label,base,626,34,'white',open?'#e37526':dark[i]);c.restore()
 if(g.life[i]>0)text(g.msg[i],x,305-(.58-g.life[i])*43,39,'#ffef74',dark[i])
}
function flight(){
 const remain=g.duration-g.age,w=windowSize(),i=g.to,dir=i?1:-1
 const from=g.first?W/2:ring(1-i),to=ring(i)
 const p=g.age/g.duration
 let x,y
 if(remain>w){
 const f=g.age/(g.duration-w)
 let h=f+f*f*(1-f)*.83
 x=from+(to-dir*64-from)*h
 y=430-g.arc*16*h*h*(1-h)*(1-h)-(g.first?102*(1-h):0)
 }else{x=to-dir*64*remain/w;y=430+6*sin(PI*remain/w)}
 if(g.wait>0){x=W/2;y=328+6*sin(time*5)}
 ellipse(x,535,29,6,'#163e8340')
 const col=g.hot?'#ff9911':colors[1-i]
 if(g.wait<=0)for(let k=9;k>0;k--){
 c.globalAlpha=(10-k)*.074;ellipse(x-k*dir*12,y+sin(p*PI*2)*k*2,32-k*2,32-k*2,col)
 }
 c.globalAlpha=1;ball(x,y,32,g.hot)
}
function match(){
 if(duo){
 c.save();c.setLineDash([9,14]);line(W/2,140,W/2,702,3,'#ffffff88');c.restore()
 }
 player(0,false);player(1,false);zone(0);zone(1)
 if(g.hold<=0)flight()
 if(g.flash>0){c.fillStyle='rgba(255,236,128,'+g.flash*.48+')';c.fillRect(0,0,W,720)}
 if(duo){
 badge(names[players[0]],W/2-205,62,175,28,'#78edff')
 badge(names[players[1]],W/2+205,62,175,28,'#ffadcb')
 text(g.pts.join(' : '),W/2,62,65,'white','#192e71')
 badge('先得五分  ·  '+g.rally+' 次对拍',W/2,135,255,23)
 }else{
 badge('♥ '.repeat(g.lives).trim()||'结束',113,54,162,33,'#ff83a5')
 text(g.score+' 分',W/2,61,59,'#fff0a0','#223877')
 badge(g.combo+' 连击  ·  '+(target?'目标 '+target:'最高 '+(rows[0]?.score||0)),W/2,129,280,24)
 }
 if(g.resume>0)badge('继续  '+Math.ceil(g.resume),W/2,225,200,32)
 else if(g.wait>0||g.hold>0){
 let msg=g.hold>0?g.banner:(g.to?'右边准备  →':duo?'←  左边准备':'←  球进圈再点')
 badge(msg,W/2,221,365,32,'#ffeb86')
 }else if(g.rally>=5)text(g.hot?'完美加速！':'高速对拍',W/2,193,27,'#fff1a1','#b6512d')
}
const flakes=Array.from({length:105},()=>[Math.random(),Math.random(),Math.random()*2+1])
function frame(now){
 let dt=min(.06,(now-last)/1000);last=now;time+=dt
 c.clearRect(0,0,W,720);c.lineCap='round';c.lineJoin='round'
 for(let [x,y,r] of flakes){ellipse(x*W+18*sin(time*r+x),((y*720+time*r*12)%720),r,r,'#ffffff9c')}
 if(mode==='game')update(dt)
 if(g)match();else{player(0,true);player(1,true)}
 fx=fx.filter(p=>{p.t-=dt;p.vy+=780*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=clamp(p.t*3);sparkle(p.x,p.y,p.s,p.color,p.t*6);return p.t>0})
 c.globalAlpha=1;requestAnimationFrame(frame)
}
function boot(){
 faces=atlas('sheet');icons=faces.map(f=>f.toDataURL())
 $('solo').disabled=$('duo').disabled=false;home();requestAnimationFrame(frame)
}
const sheet=$('sheet')
sheet.onerror=()=>{$('record').textContent='选手未加载，点此重试';$('record').style.pointerEvents='auto';$('record').onclick=()=>location.reload()}
if(sheet.complete){if(sheet.naturalWidth)boot();else sheet.onerror()}else sheet.onload=boot

