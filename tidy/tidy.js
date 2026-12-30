'use strict';
const $=id=>document.getElementById(id);
const names='小熊 耳机 闹钟 袜子 相机 书本 小鸭 兔兔 手套 毛帽 铃铛 礼盒 奶茶 甜甜圈 牛角包 草莓 柠檬 牛奶 小蛋糕 蝴蝶饼 热可可 雪人 姜饼人 拐杖糖'.split(' ');
const levels=[
 ['阳光阁楼',[0,1,2,3,4,5,6,7,8,9,10,11],8,[
 [20,149,79,5,35],[20,149,117,5,35],[21,149,154,5,35],
 [425,534,28,5,31],[432,539,60,5,31],
 [203,374,108,6,37],[211,370,128,6,33],
 [429,559,135,5,43],[422,560,159,5,42],[465,553,184,4,38],
 [24,117,208,4,42],[17,123,225,4,33],
 [165,418,200,8,40],[153,435,228,9,42],[148,560,263,11,47]
 ]],
 ['海风甜品铺',[12,13,15,17,16,18,14,19,20,22,23,11,6,2],10,[
 [156,193,46,2,26],[156,193,70,2,27],
 [243,406,27,7,30],[247,404,54,7,29],
 [472,548,27,4,29],[472,548,51,4,26],
 [128,183,106,3,29],[119,185,130,4,27],[467,550,105,4,29],[467,550,131,4,29],
 [32,89,144,3,34],[217,419,117,7,35],
 [118,462,147,12,38],[116,468,166,12,36],
 [66,518,190,15,40],[44,537,210,15,43],[26,553,231,13,45]
 ]],
 ['雪夜暖屋',[21,8,20,10,22,9,23,11,0,5,7,3,4,2,1,18,13,14],10,[
 [68,149,64,4,32],[160,193,50,2,25],[160,193,73,2,25],[160,193,95,2,25],[160,193,117,2,25],
 [426,463,49,2,26],[426,463,73,2,25],[426,463,96,2,25],[426,463,118,2,26],
 [265,362,121,5,30],[239,379,137,6,29],[517,563,105,3,33],
 [28,151,169,6,34],[41,198,186,7,33],
 [419,546,138,5,39],[416,530,156,5,35],[516,562,188,3,37],
 [246,349,150,5,34],[242,348,167,5,33],[232,360,186,6,34],
 [22,209,206,8,36],[16,195,228,8,36],[16,181,252,7,37],
 [387,471,190,4,34],[391,488,213,5,33],[237,331,228,5,32],
 [207,557,243,13,37],[191,557,269,14,39]
 ]]
];
// Each pair uses a later category to cover an earlier one. Clearing in
// goal order frees the blockers at every change, using at most 3 spaces.
function deal(i,types,n,rows){
 const layers=i+1,remaining=types.map(()=>n),piles=[];
 for(let j=0;j<types.length-3;j++)for(let k=0;k<layers;k++){
  piles.push([types[j],types[j+3]]);remaining[j]--;remaining[j+3]--
 }
 remaining.forEach((num,j)=>{for(let k=0;k<num;k++)piles.push([types[j]])});
 const spots=[];
 for(const [a,b,y,count,size] of rows)for(let k=0;k<count;k++){
  const x=a+(b-a)*k/(count-1);
  spots.push([x+Math.random()*4-2,y+Math.random()*6-3,size*(.94+Math.random()*.14)])
 }
 if(spots.length<piles.length)throw Error('Not enough positions');
 const scene=shuffle(spots).slice(0,piles.length).sort((a,b)=>a[1]-b[1]),out=[];
 shuffle(piles).forEach(([back,front],j)=>{
  let [x,y,w]=scene[j];
  w=Math.min(w,x*1.94,(580-x)*1.94,(290-y)*1.95);
  const dx=(x<35?1:x>545?-1:Math.random()>.5?1:-1)*w*.32;
  if(front!=null){
   out.push([x+dx,Math.max(w*.5,y-w*.39),w,back,out.length+1]);
   out.push([x,y,w,front])
  }else out.push([x,y,w,back])
 });
 return out
}
const pics=[], sheets=[];
function load(url){
 return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url})
}
async function sheet(n){
 if(sheets[n])return;
 const im=await load('items'+n+'.png'),c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});
 const xs=n?[0,150,292,446,580]:[0,150,292,432,580],ys=n?[0,146,280,435]:[0,150,286,435];
 for(let k=0;k<12;k++){
  const i=k%4,j=Math.floor(k/4),r=im.width/580,x=Math.round(xs[i]*r),y=Math.round(ys[j]*r);
  c.width=Math.round(xs[i+1]*r)-x;c.height=Math.round(ys[j+1]*r)-y;
  ctx.drawImage(im,-x,-y);
  const d=ctx.getImageData(0,0,c.width,c.height);
  // Drop isolated pixels from the adjacent cells.
  const a=d.data,w=c.width,h=c.height,seen=new Uint8Array(w*h),q=[Math.floor(h*(n===0&&k===1 ? 0.16 : 0.5))*w+Math.floor(w/2)];
  for(let t=0;t<q.length;t++){
   const p=q[t];if(seen[p]||a[p*4+3]<39)continue;
   seen[p]=1;if(p%w)q.push(p-1);if((p+1)%w)q.push(p+1);if(p>=w)q.push(p-w);if(p<w*(h-1))q.push(p+w)
  }
  for(let p=0;p<w*h;p++)if(!seen[p])a[p*4+3]=0;
  ctx.putImageData(d,0,0);pics[n*12+k]=c.toDataURL()
 }
 sheets[n]=true
}
let order=[],hints=5;
let stage=0, state, historyList=[], pieces=[],busy=true, timer,ctx,muted=false,cleared=0;
try{cleared=+localStorage.denseCleared||0;muted=localStorage.tidyMute==='1'}catch{}
const music=$('bgm');music.volume=.22;
function sound(freq=550,delay=0){
 if(muted)return;
 try{
  if(music.paused)music.play().catch(()=>{});
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
  o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*1.24,t+.11);
  g.gain.setValueAtTime(.085,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);
  o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.18)
 }catch{}
}
function volume(){
 $('mute').removeAttribute('hidden');$('mute').style.display=muted?'block':'none';
 if(muted)music.pause();$('sound').setAttribute('aria-pressed',String(!muted))
}
volume();
$('sound').onclick=()=>{muted=!muted;volume();sound();try{localStorage.tidyMute=+muted}catch{}toast(muted?'声音已关':'声音已开')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(ctx&&!muted)music.play().catch(()=>{})});
function toast(s){
 clearTimeout(timer);$('msg').hidden=!s;$('msg').firstChild.textContent=s;timer=setTimeout(()=>$('msg').hidden=true,2600)
}
function closeDialog(){$('modal').hidden=true}
function button(label,fn,cls='action'){
 const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=()=>{sound();fn()};return b
}
function dialog(title,info,...actions){
 toast('');$('title').textContent=title;$('info').innerHTML=info;$('actions').replaceChildren(...actions.map(([s,f],i)=>button(s,f,i?'action alt':'action')));$('modal').hidden=false
}
function choose(){
 dialog('选择房间','',['继续整理',closeDialog]);
 levels.forEach(([s,types,n],i)=>{
  const b=button('',()=>i===stage?closeDialog():start(i),'pick');
  b.innerHTML='<img src="room'+i+'.jpg" alt="">'+s+'<small>'+(cleared&(1<<i)?'已完成':types.length*n+' 件')+'</small>';
  $('info').append(b)
 })
}
$('brand').onclick=()=>{if(!busy){sound();choose()}};
$('menu').onclick=()=>{
 if(busy)return;sound();
 dialog('理想收纳师','叠在后面的物品要先移开前面那件。<br>收齐一类，下一类就会从暂存格自动归位。<br>七格放满可撤回，每局有五次提示。',['继续整理',closeDialog],['选择房间',choose],['重新摆放',()=>start(stage)])
};
function icon(type){return '<img draggable="false" alt="" src="'+pics[type]+'">'}
function render(){
 const [title,types,n]=levels[stage],s=state;
 $('place').textContent='第 '+(stage+1)+' 关 · '+title+' ▾';
 $('goals').innerHTML=s.active.map(t=>'<div class="bin">'+(t==null?'<span class="done">✓</span>':icon(t)+'<div><b>'+names[t]+'</b><i>'+s.count[t]+' / '+n+'</i></div>')+'</div>').join('');
 $('slots').innerHTML=Array.from({length:7},(_,i)=>'<div class="slot">'+(i<s.tray.length?icon(s.tray[i]):'')+'</div>').join('');
 const removed=new Set(s.gone);
 pieces.forEach((p,i)=>{
  p.hidden=removed.has(i);
  p.classList.toggle('covered',p.cover!=null&&!removed.has(p.cover))
 });
 $('next').textContent=order[s.next]==null?'最后一批':'下一类 · '+names[order[s.next]];
 const total=s.gone.length-s.tray.length;
 $('count').textContent='已收纳 '+total+' / '+pieces.length;$('bar').style.width=total/pieces.length*100+'%';
 $('undo').disabled=!historyList.length;$('tip').disabled=hints===0;$('tip').querySelector('b').textContent='提示 '+hints
}
function shuffle(arr){
 for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr
}
async function start(i){
 busy=true;closeDialog();toast('');stage=i;
 $('objects').replaceChildren();$('goals').replaceChildren();$('slots').replaceChildren();$('count').textContent='正在布置房间';$('bar').style.width='0';$('tip').disabled=$('undo').disabled=true;
 const [title,pool,n,rows]=levels[i];
 const types=order=shuffle(pool.slice());hints=5;$('next').textContent='';$('place').textContent=title;
 try{
 const url='room'+i+'.jpg';
 await Promise.all([load(url),...Array.from(new Set(types.map(t=>Math.floor(t/12))),sheet)]);
 $('room').src=url;
 state={active:types.slice(0,3),next:3,tray:[],gone:[],count:Array(24).fill(0)};historyList=[];
 const coords=deal(i,types,n,rows);
 pieces=coords.map(([x,y,w,t,cover],id)=>{
  const p=button('',()=>take(id,t),'thing');p.innerHTML=icon(t);p.setAttribute('aria-label',names[t]);p.dataset.type=t;p.cover=cover;
  // Let a newly uncovered item sit above adjacent clutter.
  if(cover!=null)p.classList.add('under');
  p.style.cssText='left:'+x/5.8+'%;top:'+y/2.9+'%;width:'+w/5.8+'%;height:'+w/2.9+'%;--rot:'+(Math.random()-.5)*38+'deg';
  $('objects').append(p);return p
 });
 render();busy=false;toast('叠放的物品，先拿前面那件')
 }catch(e){dialog('房间没加载好','请检查网络后重试。',['重新加载',()=>start(i)])}
}
function move(s,id,t,types,n){
 s.gone.push(id);
 const slot=s.active.indexOf(t);
 if(slot===-1){s.tray.push(t);return false}
 s.count[t]++;
 if(s.count[t]<n)return false;
 do{
  const next=types[s.next++];s.active[slot]=next;
  if(next==null)break;
  s.tray=s.tray.filter(v=>{if(v!==next)return true;s.count[next]++;return false})
 }while(s.count[s.active[slot]]===n);
 return true
}
function fly(p,d){
 if(!p.animate)return;
 const a=p.getBoundingClientRect(),b=d.getBoundingClientRect(),el=document.createElement('div');
 el.className='fly';el.append(p.firstElementChild.cloneNode());el.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.width+'px;height:'+a.height+'px';
 document.body.append(el);
 const x=b.x-a.x+(b.width-a.width)/2,y=b.y-a.y+(b.height-a.height)/2;
 el.animate([{transform:'scale(1)'},{transform:'translate('+x*.45+'px,'+(y*.45-28)+'px) scale(1.18)'},{transform:'translate('+x+'px,'+y+'px) scale(.48)',opacity:.2}],{duration:330,easing:'ease-in-out'}).onfinish=()=>el.remove()
}
function unhint(){pieces.forEach(p=>p.classList.remove('hint'))}
function take(id,t){
 if(busy||!$('modal').hidden||state.gone.includes(id))return;
 toast('');unhint();
 const front=pieces[id].cover;
 if(front!=null&&!pieces[front].hidden){
  const p=pieces[front];p.classList.add('hint');sound(235);
  toast('先移开前面的'+names[p.dataset.type]);return
 }
 const s=state,slot=s.active.indexOf(t),stored=s.tray.length;
 fly(pieces[id],slot<0?$('slots').children[stored]:$('goals').children[slot]);
 historyList.push(JSON.stringify(s));
 const done=move(s,id,t,order,levels[stage][2]);render();
 sound(slot<0?290:680);
 if(done){sound(880,.09);sound(1120,.2);toast(s.tray.length<stored?'暂存物品已自动归位！':names[t]+'收齐啦！')}
 if(slot<0)toast('暂存了'+names[t]+'，还剩 '+(7-s.tray.length)+' 格');
 if(s.tray.length===7)dialog('暂存格满啦','先收齐目标中的一类，给暂存区腾出空间。',['撤回上一步',undo],['重新开始',()=>start(stage)]);
 else if(s.gone.length===pieces.length){
  cleared|=1<<stage;try{localStorage.denseCleared=cleared}catch{}
  sound(1440,.33);
  const next=(stage+1)%levels.length;
  dialog(cleared===7?'三个房间都整洁啦！':'整理完成！',levels[stage][0]+'的 '+pieces.length+' 件物品全部归位。',[stage===2?'选择房间':'下一关 · '+levels[next][0],stage===2?chooseDone:()=>start(next)],['再玩一次',()=>start(stage)])
 }
}
function chooseDone(){
 choose();$('actions').replaceChildren(button('再玩一次',()=>start(stage)));
 $('info').children[stage].onclick=()=>start(stage)
}
function undo(){
 if(!historyList.length||busy)return;closeDialog();toast('');unhint();state=JSON.parse(historyList.pop());render();sound(380)
}
$('undo').onclick=undo;
$('tip').onclick=()=>{
 if(busy||!hints)return;unhint();
 const open=pieces.filter(p=>!p.hidden&&!p.classList.contains('covered'));
 let p=open.find(p=>state.active.includes(+p.dataset.type));
 if(!p){
  if(state.tray.length>=6){toast('只剩一格了，先撤回几步');return}
  const blocked=pieces.filter(item=>!item.hidden&&item.classList.contains('covered')&&state.active.includes(+item.dataset.type));
  const best=blocked.find(item=>+pieces[item.cover].dataset.type===order[state.next])||blocked[0];
  p=best&&pieces[best.cover];
  if(!p){toast('先撤回几步，给下一类留出空间');return}
 }
 hints--;$('tip').querySelector('b').textContent='提示 '+hints;$('tip').disabled=!hints;
 if(p){p.classList.add('hint');sound(910);toast((state.active.includes(+p.dataset.type)?'找到了，点一下':'先暂存')+names[p.dataset.type])}
};
start(0)
