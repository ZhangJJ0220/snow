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
let phase=0,W,X,D,clock=0,last=0,mode='home',selected=0,toys=[],game,records=[]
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
 let gold=c.createLinearGradient(0,-r,0,r)
 gold.addColorStop(0,'#fffcc6');gold.addColorStop(.44,'#ffdf26');gold.addColorStop(1,'#ff8a12')
 c.translate(0,r*.12);path(draw,'#ff9427','#9c481d',r*.26);c.translate(0,-r*.14);path(draw,gold,'#fff5a6',r*.14);ellipse(-r*.19,-r*.3,r*.17,r*.11,'white');c.restore()
}
function doll(x,y,size,tilt,shield){
 const toy=toys[selected];if(!toy)return
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(size/100,size/100)
 if(shield)foam(0,0,67+2*sin(clock*6))
 for(let side of [-1,1]){
 c.save();c.scale(side,1);c.translate(36,9);c.rotate(-.32+.23*sin(clock*(size>110?4:14)))
 const feather=c.createLinearGradient(0,-17,6,13)
 feather.addColorStop(0,'#fff');feather.addColorStop(.55,'#fff7dc');feather.addColorStop(1,'#ffbd70')
 for(let i=2;i>=0;i--){c.save();c.rotate(i*.43);path(p=>{p.moveTo(0,-8);p.bezierCurveTo(19,-6,40,-26,42,-18);p.bezierCurveTo(45,2,17,19,0,10)},feather,'#dd935388',1.2);c.restore()}c.restore()
 }
 let scale=100/max(toy.width,toy.height);c.drawImage(toy,-toy.width*scale/2,-toy.height*scale/2,toy.width*scale,toy.height*scale);c.restore()
}
function homeDraw(){
 let u=min(1,W/1058.4),wide=W>=1512,x=W/2-(wide?min(W*.265,507.6)+36:266*u),y=(wide?446:365+86*u)+sin(clock*2)*12*u
 c.save();c.translate(x,y);c.scale(wide?1.1:u,wide?1.1:u)
 for(let i=0;i<8;i++){let a=i*pi/4+clock*.22;star(226*cos(a),155*sin(a),12+5*cos(i+clock*2),a)}
 doll(0,0,277,.06*sin(clock*2),false);c.restore()
}
const worlds=[
 {name:'奶糖云堡',pet:'草莓蝠',route:'舒缓长坡',speed:215,every:10,palette:['#c73976','#ff7fab','#ffdbd3']},
 {name:'蜜叶森林',pet:'小叶蜂',route:'双峰树梢',speed:244,every:9,palette:['#05745a','#56cf59','#edff88']},
 {name:'泡泡珊瑚海',pet:'嘟嘟鲀',route:'潮汐波浪',speed:273,every:8,palette:['#3347bc','#18cbdd','#96fff7']},
 {name:'琥珀火山',pet:'熔岩龙',route:'窄口峡谷',speed:302,every:7,palette:['#ac2850','#fc6d34','#ffec83']},
 {name:'星环漫游',pet:'星星兽',route:'连续变向',speed:331,every:6,palette:['#471c98','#9b59fc','#ffb1ef']}
]
let bank={stars:0,open:0,level:0},volatile=false
try{
 const b=JSON.parse(localStorage.flightBank)
 if(b&&[b.stars,b.open,b.level].every(Number.isSafeInteger)&&b.stars>=0&&b.level>=0&&b.level<=b.open&&b.open<5)bank=b
}catch{}
let level=bank.level
function saveBank(){
 try{localStorage.flightBank=JSON.stringify(bank);volatile=false}catch{volatile=true}
}
function applyWorld(){
 level=bank.level
 document.body.style.backgroundImage='url(world'+level+'.jpg)'
 $('world').textContent='0'+(level+1)+'  '+worlds[level].name
 $('wallet').textContent='★ '+bank.stars
}
function choose(i){
 if(!Number.isInteger(i)||i<0||i>=5||i>bank.open+1)return false
 if(i>bank.open){
 if(bank.stars<200)return false
 bank.stars-=200;bank.open=i;fx('buy')
 }
 bank.level=i;saveBank();home();return true
}
function shop(i=level){
 mode='shop';quiet();audio()
 const w=worlds[i],owned=i<=bank.open,next=i===bank.open+1
 const cost=owned?'飞往'+w.name:!next?'请先解锁'+worlds[i-1].name:bank.stars<200?'还差 '+(200-bank.stars)+' 颗星':'花 200 颗星解锁并选用'
 const cards=worlds.map((m,k)=>'<button aria-pressed="'+(i===k)+'"><span>0'+(k+1)+'</span><img src="world'+k+'.jpg" alt=""><b>'+m.name+'</b><small>'+(k===level?'当前地图':k<=bank.open?'已解锁':k===bank.open+1?'★ 200':'待解锁')+'</small></button>').join('')
 modal('飞行地图　★ '+bank.stars,'<div class="worlds">'+cards+'</div>'+w.route+'　·　'+w.pet+'　·　难度 '+(i+1)+'/5　·　起速 '+(w.speed/10).toFixed(1)+' 米/秒<br><span class="hint">'+(volatile?'浏览器无法保存，进度仅本次有效':'每张 200 颗星，依次解锁 · 进度保存在本机')+'</span>',cost,()=>{if(choose(i))ready()})
 $('veil').classList.add('maps');$('primary').disabled=!owned&&(!next||bank.stars<200)
 Array.from($('body').querySelectorAll('.worlds button')).forEach((el,k)=>el.onclick=()=>shop(k))
}
$('maps').onclick=()=>shop()
$('guide').onclick=()=>{
 mode='guide';modal('魔法道具','🫧　泡泡护盾　挡一次碰撞，破裂后短暂无敌<br>⏱　慢时钟　赛道减速 5 秒<br>🧲　星星磁铁　自动吸取附近星星 7 秒<br><br>魔法道具会上下摆动，小心别撞到边缘！<br>每攒够 200 颗星，就能解锁下一张地图。','知道了',home)
}
function difficulty(x){return clamp(x/21000)}
function center(x){
 const d=difficulty(x),u=x*(1+.06*d)
 let wave
 switch(level){
 case 0:wave=71*sin(u/458)+16*sin(u/235);break
 case 1:wave=76*sin(u/410)+30*sin(u/205+.4);break
 case 2:wave=94*sin(u/335+.6*sin(u/746))+18*cos(u/177);break
 case 3:wave=96*Math.tanh(1.4*sin(u/372))+22*cos(u/185);break
 default:wave=86*sin(u/285)+32*sin(u/149+.5)+15*cos(u/545)
 }
 return 360+clamp(x/825)*(wave+d*16*sin(x/240+phase))
}
function gap(x){
 return 211-13*level-46*difficulty(x)+(7+level)*cos(x/(330-level*27))-(level===3?10*(1+cos(x/157))*.5:0)
}
function edge(x,s){return center(x)+s*gap(x)}
function rail(s){
 const offset=game.x-X,pts=[],pal=worlds[level].palette
 for(let x=-25;x<W+50;x+=14)pts.push([x,edge(x+offset,s)])
 const line=p=>{for(const [x,y] of pts)p.lineTo(x,y+s*26)}
 c.save();c.lineJoin='round'
 const haze=c.createLinearGradient(0,s<0?0:720,0,360)
 haze.addColorStop(0,pal[0]+'bc');haze.addColorStop(1,pal[1]+'44')
 path(p=>{line(p);p.lineTo(W+60,s<0?-50:770);p.lineTo(-50,s<0?-50:770);p.closePath()},haze)
 c.save();c.clip()
 for(let x=-(offset%97);x<W+75;x+=97){
 const y=edge(x+offset,s)+s*57
 let gr=c.createRadialGradient(-13,-20*s,2,0,0,55)
 gr.addColorStop(0,pal[2]);gr.addColorStop(.65,pal[1]);gr.addColorStop(1,pal[0])
 c.save();c.translate(x,y);c.rotate(s*.33)
 if(level===4)star(0,0,40,x*.008)
 else if(level===3)path(p=>{p.moveTo(-33,-27);p.lineTo(12,-52);p.lineTo(37,15);p.lineTo(0,60);p.lineTo(-23,31);p.closePath()},gr,'#fff7',3)
 else {ellipse(0,0,level===1?27:52,level===1?62:49,gr);ellipse(-16,-25*s,8,4,'#ffffff80')}
 c.restore()
 }
 c.restore()
 for(const [shift,width,color] of [[0,52,'#fff6da'],[2,50,pal[0]],[0,41,pal[1]],[-5,24,pal[2]],[-9,8,'#ffffff88']]){
 c.save();c.translate(0,shift*s);path(line,null,color,width);c.restore()}
 c.setLineDash([29,87]);c.lineDashOffset=offset;c.lineCap='round';c.translate(0,-12*s);path(line,null,'#fff9',5)
 c.restore()
}
const creatures=new Image();creatures.src='friends.png'
function bird(x,y){
 c.save();c.translate(x,y);c.rotate(.14*sin(clock*5+x*.003))
 if(creatures.naturalWidth){
 const w=creatures.naturalWidth/3,h=creatures.naturalHeight/2
 c.drawImage(creatures,w*(level%3),h*Math.floor(level/3),w,h,-46,-46,92,92)
 }else{
 ellipse(0,0,31,28,worlds[level].palette[1]);for(let i of [-1,1]){ellipse(i*12,0,8,11,'white');ellipse(i*12-2,0,5,8,'#282248')}
 }
 c.restore()
}
function foam(x,y,r){
 let gr=c.createRadialGradient(x,y,0,x,y,r)
 gr.addColorStop(0,'#ffffff00');gr.addColorStop(.64,'#6affff18');gr.addColorStop(.86,'#72eaff77');gr.addColorStop(.95,'#fac6ffdc');gr.addColorStop(1,'#ffffff')
 ellipse(x,y,r,r,gr);ellipse(x-r*.42,y-r*.62,r*.18,r*.085,'white');ellipse(x-r*.64,y-r*.38,r*.07,r*.07,'#ffffffcc')
}

function label(x,y,msg,size=22,fill='#fff'){
 c.font='900 '+size+'px Puff, sans-serif';c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y)
}
function badge(x,y,w,h){
 c.lineCap='round';path(p=>{p.moveTo(x+h/2,y);p.lineTo(x+w-h/2,y)},null,'#352546aa',h)
}
function item(o){
 const x=o.x-game.x+X,y=o.y
 if(x< -55||x>W+55)return; if(o.kind==='bird')return bird(x,y)
 if(o.kind==='star')return star(x,y,17+2*sin(clock*5+o.x),.22*sin(clock*3))
 let hue={bubble:'#168de0',time:'#f57422',magnet:'#9634ef'}[o.kind]
 ellipse(x,y,35+3*sin(clock*6),35+3*sin(clock*6),hue+'55')
 ellipse(x,y+3,30,30,'#452359');ellipse(x,y,30,30,'white')
 let bg=c.createRadialGradient(x-9,y-12,0,x,y,28);bg.addColorStop(0,'#ffffff');bg.addColorStop(.46,hue);bg.addColorStop(1,'#45246b')
 ellipse(x,y,27,27,bg)
 if(o.kind==='magnet'){
 c.save();c.translate(x,y);c.rotate(.4);c.lineCap='butt'
 for(const [color,width] of [['white',13],['#ff385e',8]])path(p=>{p.moveTo(-11,-14);p.lineTo(-11,3);p.arc(0,3,11,pi,0,true);p.lineTo(11,-14)},null,color,width)
 c.fillStyle='#8affff';for(let i of [-1,1])c.fillRect(i*11-4,-14,8,8)
 c.restore();return
 }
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
 for(let p of g.fx){
 const x=X+p.x-g.x
 if(p.foam){c.save();c.globalAlpha=min(1,p.life*2);foam(x,p.y,p.r*(.5+p.life*.5));c.restore()}
 else ellipse(x,p.y,5*p.life,5*p.life,p.col)
 }
 if(g.pop>0){c.save();c.globalAlpha=g.pop/.32;path(p=>p.arc(X+g.popX-g.x,g.popY,50+(.32-g.pop)*215,0,2*pi),null,'#fff',6*g.pop/.32);c.restore()}
 if(g.magnet>0)for(let i=0;i<3;i++){let t=(g.t*1.7+i/3)%1;path(p=>p.arc(X,g.y,46+55*t,-1.24,1.24),null,'rgba(255,238,100,'+(1-t)+')',4)}
 if(g.inv<=0||sin(clock*23)>-.4)doll(X,g.y+sin(clock*6)*2,74,g.v*.00092,g.shield)
 badge(16,42,185,54);label(108,42,Math.floor(g.x/10)+' m',29)
 badge(210,42,117,54);star(240,41,16);label(284,42,g.stars,24)
 badge(W/2-111,W<900?99:42,222,50);label(W/2,W<900?99:42,worlds[level].name+' · '+score(g)+' 分',19)
 if(g.msgTime>0){badge(W/2-145,W<900?160:116,290,43);label(W/2,W<900?160:116,g.msg,21,'#fff5aa')}
 badge(W/2-114,676,228,48);label(W/2,676,'★  '+g.combo+' 连星',24,'#ffeb95')
 if(g.slow>0){badge(W-260,42,165,48);label(W-178,42,'慢时钟 '+Math.ceil(g.slow)+' s',21)}
 if(g.magnet>0){badge(W-260,100,165,46);label(W-178,100,'磁铁 '+Math.ceil(g.magnet)+' s',21,'#ffe786')}
 if(mode==='ready'){badge(W/2-192,146,384,68);label(W/2,146,'轻点屏幕起飞',34)}
}


function score(g){return Math.floor(g.x/10)+g.bonus}
function populate(g){
 while(g.next<g.x+max(W,1500)){
 const x=g.next,n=++g.n
 const magic=n===g.nextPower
 let kind=magic?['bubble','time','magnet'][g.power++%3]:n>=10-level&&n%worlds[level].every===0?'bird':'star'
 if(magic)g.nextPower+=24+Math.floor(Math.random()*7)
 const side=Math.random()<.5?-1:1
 const obj={x,y:center(x),origin:x,kind,side,magic}
 moveObject(obj,g);g.items.push(obj)
 g.next+=kind==='bird'?236:166
 }
}
function moveObject(o,g){
 let x=o.origin
 if(o.kind==='bird')o.y=center(x)+o.side*(gap(x)*(.68-.025*level)+sin(g.t*(2+level*.36)+x)*(10+level*2))
 if(o.magic)o.y=center(x)+o.side*gap(x)*(.43+.27*sin(g.t*(2.45+level*.2)+x))
 if(o.kind==='star'&&!o.pull)o.y=center(x)+sin(x/310)*level*4
}
function message(t){game.msg=t;game.msgTime=1.3}
function hit(reason){
 const g=game
 if(g.inv>0)return
 if(!g.shield)return finish(reason)
 g.pop=.32;g.popX=g.x;g.popY=g.y
 for(let i=0;i<26;i++){
 const a=i*2.4,v=65+Math.random()*200
 g.fx.push({foam:true,r:4+Math.random()*11,x:g.x+cos(a)*43,y:g.y+sin(a)*43,vx:cos(a)*v+88,vy:sin(a)*v-32,life:1})
 }
 fx('pop');g.shield=false;g.inv=1.45;g.y=center(g.x);g.v=0;message('护盾救了你一次！')
}
function step(dt){
 const g=game
 g.t+=dt;g.inv-=dt;g.msgTime-=dt;g.slow-=dt;g.magnet-=dt;g.pop-=dt
 if(g.slow<=0&&g.slow>-dt||g.magnet<=0&&g.magnet>-dt)fx('fade')
 const speed=(worlds[level].speed+130*difficulty(g.x))*(g.slow>0?.58:1)
 g.x+=dt*speed
 g.v=min(375,g.v+(950+250*difficulty(g.x))*dt)
 g.y+=g.v*dt
 if(Math.abs(g.y-center(g.x))>gap(g.x)-24){hit('碰到赛道边缘');if(mode!=='play')return;g.y=clamp(g.y,edge(g.x,-1)+26,edge(g.x,1)-26)}
 populate(g)
 for(let o of g.items){
 moveObject(o,g)
 if(o.kind==='star'&&!o.missed&&(o.pull||g.magnet>0&&Math.hypot(o.x-g.x,o.y-g.y)<285)){
 o.pull=true;o.x+=(g.x-o.x)*dt*9;o.y+=(g.y-o.y)*dt*13
 }
 if(o.x<g.x-65&&!o.missed){o.missed=true;if(o.kind==='star')g.combo=0}
 if(o.missed||Math.abs(g.x-o.x)>64||Math.hypot(g.x-o.x,g.y-o.y)>(o.kind==='bird'?49:55))continue
 o.gone=true
 if(o.kind==='bird'){hit('撞上了'+worlds[level].pet);if(mode!=='play')return;continue}
 fx(o.kind);for(let j=0;j<10;j++)g.fx.push({x:o.x,y:o.y,vx:cos(j*2.4)*130,vy:sin(j*2.4)*130,life:1,col:j%2?'#ffb725':'white'})
 if(o.kind==='magnet'){g.magnet=7;message('星星磁铁 · 自动吸星 7 秒')}
 if(o.kind==='bubble'){g.shield=true;message('泡泡护盾 · 抵挡一次碰撞')}
 if(o.kind==='time'){g.slow=5;message('慢时钟 · 减速 5 秒')}
 if(o.kind==='star'){g.stars++;bank.stars++;saveBank();g.combo++;g.top=max(g.top,g.combo);g.bonus+=10;if(g.combo%5===0){g.bonus+=50;fx("combo");message(g.combo+' 连星！额外 +50 分')}}
 }
 g.items=g.items.filter(o=>!o.gone&&o.x>g.x-X-64)
 g.fx=g.fx.filter(p=>{p.life-=dt*(p.foam?1.72:2.4);p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0})
}
function modal(title,body,primary,act,other='',act2=null){
 $('home').hidden=$('pause').hidden=true;$('veil').hidden=false
 $('veil').classList.remove('maps');$('primary').disabled=false;$('title').textContent=title;$('body').innerHTML=body;$('primary').textContent=primary;$('primary').onclick=act
 $('secondary').hidden=!other;$('secondary').textContent=other;$('secondary').onclick=act2
}
function table(current){
 return records.slice(0,5).map((r,i)=>'<div class="row '+(r===current?'current':'')+'">'+(i+1)+'<img src="'+$('grid').children[r.id].firstChild.src+'">'+names[r.id]+'<b>'+r.score+' 分</b></div>').join('')||'还没有成绩，来飞第一趟吧！'
}
function finish(reason){
 mode='end';quiet();fx('end');let g=game,r={id:selected,score:score(g)}
 records.push(r);records.sort((a,b)=>b.score-a.score);let pos=records.indexOf(r)+1;records=records.slice(0,100)
 try{localStorage.cloudFlight=JSON.stringify(records)}catch{}
 modal(pos===1?'刷新本机纪录！':'本次飞行结束',reason+' · '+g.t.toFixed(1)+' 秒<br><strong>'+r.score+' 分</strong>　'+Math.floor(g.x/10)+' 米　'+g.stars+' 颗星<br>最高 '+g.top+' 连星 · 本机排名 '+(pos>100?'100 名外':'第 '+pos+' 名')+'<hr style="border:1px dashed #edc799">本机前五'+table(r),'再飞一次',()=>ready(),'地图商店 · ★ '+bank.stars,()=>shop())
}
const music=$('song'),flight=$('flight')
let enabled=true,ac
music.volume=.38;flight.volume=.36
function quiet(){music.pause();flight.pause()}
function unlockSound(){
 if(!enabled||document.hidden)return
 try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!ac&&Audio)ac=new Audio()
  if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})
 }catch{}
}
function audio(){
 if(!enabled||document.hidden)return
 unlockSound()
 const track=['home','shop'].includes(mode)?music:flight
 if(track.paused)track.play().catch(()=>{})
}
function fx(key){
 if(!enabled||!ac||document.hidden)return
 const sounds={
  flap:[[330,745,.105,.042]],star:[[930,1440,.135,.085]],
  combo:[[1175,1450,.17,.07,.09],[1568,2093,.24,.055,.19]],
  bubble:[[275,1000,.26,.075],[640,1380,.19,.06,.13]],
  time:[[1050,420,.32,.06],[850,340,.36,.045,.12]],
  tap:[[525,870,.074,.046]],magnet:[[380,1450,.22,.075],[640,1800,.24,.055,.14]],
  fade:[[890,390,.18,.04],[580,255,.18,.04,.1]],buy:[[480,930,.18,.08],[780,1660,.27,.07,.12]],
  pop:[[1260,92,.106,.19],[980,215,.09,.1,.053],[1490,480,.08,.085,.096],[1380,330,.091,.055,.154],[1800,645,.09,.04,.203]],end:[[435,155,.23,.105],[260,75,.38,.1,.18]]
 }
 for(const [f,to,d,amp,delay=0] of sounds[key]){
  const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+delay
  o.type=key==='end'?'triangle':'sine'
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(amp,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d+.01)
 }
}
document.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest('button')){unlockSound();fx('tap')}
},true)
$('music').onclick=()=>{
 enabled=!enabled||music.paused
 if(enabled){audio();fx('tap')}else quiet()
 $('music').textContent=enabled?'♫ 声音开':'♫ 声音关'
}
music.onplaying=()=>{$('music').textContent='♫ 声音开'}
$('home').addEventListener('click',e=>{if(mode==='home'&&e.isTrusted&&!e.target.closest('#music'))audio()})
function home(){
 applyWorld();quiet();mode='home';if(last)audio();$('veil').hidden=$('pause').hidden=true;$('home').hidden=false
 $('best').textContent='★  最高 '+(records[0]?.score||0)+' 分'
}
function ready(resume=false){
 quiet();mode='ready';if(!resume)flight.currentTime=0;audio()
 if(!resume)phase=Math.random()*2*pi
 if(!resume)game={x:0,y:360,v:0,t:0,n:0,next:360,stars:0,bonus:0,combo:0,top:0,inv:0,slow:-1,magnet:-1,pop:0,nextPower:16+Math.floor(Math.random()*7),power:Math.floor(Math.random()*3),msgTime:0,items:[],fx:[],shield:false}
 populate(game);$('home').hidden=$('veil').hidden=true;$('pause').hidden=false
}
function pause(){
 if(mode!=='play'&&mode!=='ready')return
 mode='pause';quiet()
 modal('休息一下','飞行进度已保留<br>星星 +10 分，每连吃 5 颗再加 50 分<br>避开小怪物，收集摆动的魔法道具','继续飞行',()=>ready(true),'重新开始',()=>ready())
}
function flap(){
 if(mode!=='play'&&mode!=='ready')return
 mode='play';game.v=-285-35*difficulty(game.x)
 audio();fx('flap')
}
function loop(now){
 let dt=min(.08,(now-last)/1000);last=now;clock+=dt
 c.clearRect(0,0,W,720)
 if(mode==='home')homeDraw()
 if(mode==='play'){for(let t=dt;t>0&&mode==='play';t-=1/120)step(min(t,1/120))}
 if(['ready','play','pause','end'].includes(mode))render()
 requestAnimationFrame(loop)
}
if(window.PointerEvent)cv.onpointerdown=e=>{if(e.isPrimary&&e.button===0)flap()}
else{cv.ontouchstart=e=>{e.preventDefault();flap()};cv.onmousedown=flap}
onkeydown=e=>{if(e.code==='Space'&&['ready','play'].includes(mode)){e.preventDefault();if(!e.repeat)flap()}if(e.code==='Escape')pause()}
document.onvisibilitychange=()=>{if(document.hidden){quiet();pause()}else if(mode==='home')audio()}
window.onpagehide=()=>{quiet();pause()}
$('pause').onclick=pause;$('back').onclick=home
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
if(!document.documentElement.requestFullscreen)$('full').hidden=true
$('touch').onclick=()=>ready(false)
$('rank').onclick=$('best').onclick=()=>{if(!toys.length)return;quiet();mode='rank';modal('本机飞行榜',table()+'<br>每米 1 分 · 每星 10 分 · 五连星加 50 分','选角色',home)}
function init(){
 $('grid').textContent='';toys=atlas('sheet');$('maps').disabled=$('touch').disabled=false
 toys.forEach((tile,i)=>{
 const b=document.createElement('button'),img=new Image();img.src=tile.toDataURL();img.alt='';b.append(img);const name=document.createElement('span');name.textContent=names[i];b.append(name)
 b.onclick=()=>{selected=i;$('who').innerHTML='<span>★ '+names[i]+' ★</span>';try{localStorage.puff=i}catch{};Array.from($('grid').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))}
 $('grid').append(b)
 })
 $('grid').children[selected].click();home();requestAnimationFrame(loop)
}
const sheetImage=$('sheet')
sheetImage.onload=init
sheetImage.onerror=()=>{$('grid').innerHTML='<button style="grid-column:1/-1;font-size:2.4em;height:4em">玩偶加载失败，点此重试</button>';$('grid').firstChild.onclick=()=>location.reload()}
if(sheetImage.complete){sheetImage.onload=null;if(sheetImage.naturalWidth)init();else sheetImage.onerror()}
