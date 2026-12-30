'use strict';
const $=id=>document.getElementById(id);
const names='小熊 耳机 闹钟 袜子 相机 书本 小鸭 兔兔 手套 毛帽 铃铛 礼盒 奶茶 甜甜圈 牛角包 草莓 柠檬 牛奶 小蛋糕 蝴蝶饼 热可可 雪人 姜饼人 拐杖糖'.split(' ');
const levels=[
 ['阳光阁楼',[0,1,2,3,4,5,6,7],4,[
 [34,80,39],[95,78,36],[144,77,34],[25,123,36],[53,129,27],[95,115,33],[143,110,32],[33,165,40],[95,151,35],[144,143,32],
 [443,29,32],[489,28,34],[529,31,27],[459,62,29],[512,62,29],
 [211,119,40],[246,125,30],[310,117,44],[339,126,28],[365,120,36],
 [439,144,40],[489,145,43],[544,146,46],[520,165,36],
 [35,211,47],[74,219,32],[111,207,47],[167,208,37],[226,229,49],[279,251,48],[356,225,49],[408,264,41]]],
 ['海风甜品铺',[12,13,15,17,16,18,14,19],5,[
 [174,50,25],[159,72,24],[192,71,24],[253,28,29],[292,27,30],[327,29,26],[388,27,30],
 [270,55,24],[312,55,23],[374,55,24],[485,27,29],[534,27,30],[507,51,22],
 [130,108,25],[164,107,25],[146,131,25],[179,132,23],[474,106,26],[507,105,24],[542,105,25],[491,130,26],[531,131,25],
 [75,140,34],[123,152,43],[155,159,30],[203,153,40],[255,157,34],[291,151,46],[322,162,29],[370,152,43],[434,153,41],[463,162,28],
 [59,214,51],[104,209,55],[169,209,56],[219,218,47],[295,210,58],[370,213,56],[447,210,59],[510,212,55]]],
 ['雪夜暖屋',[21,8,20,10,22,9,23,11,0,5],5,[
 [91,62,37],[126,65,32],[149,69,25],[173,49,28],[190,74,22],[162,96,22],[187,118,23],[160,116,25],
 [438,48,29],[460,73,23],[429,73,23],[439,95,21],[461,117,23],[427,118,22],
 [269,124,30],[300,125,29],[327,121,36],[353,127,23],[553,102,43],
 [68,179,35],[99,181,27],[139,167,38],[185,168,36],[209,176,25],
 [421,151,36],[469,155,42],[506,161,34],[548,181,44],[522,192,24],
 [255,153,41],[290,154,37],[330,155,35],[236,175,36],[271,178,33],[310,174,42],[351,176,38],
 [30,209,51],[75,216,41],[49,236,36],[133,215,42],[172,233,44],[199,207,31],[222,254,45],[260,263,37],[296,216,32],[327,259,48],[385,253,42],[416,225,34],[465,260,45],[534,259,54]]]
];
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
let stage=0, state, historyList=[], pieces=[],busy=true, timer,ctx,muted=false,cleared=0;
try{cleared=+localStorage.tidyCleared||0;muted=localStorage.tidyMute==='1'}catch{}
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
 dialog('理想收纳师','点选与目标相同的物品，集齐一类就换新目标。<br>其他物品会先暂存，轮到它们时自动归位。<br>七格放满就会卡住，可以撤回上一步。',['继续整理',closeDialog],['选择房间',choose],['重新摆放',()=>start(stage)])
};
function icon(type){return '<img draggable="false" alt="" src="'+pics[type]+'">'}
function render(){
 const [title,types,n]=levels[stage],s=state;
 $('place').textContent='第 '+(stage+1)+' 关 · '+title+' ▾';
 $('goals').innerHTML=s.active.map(t=>'<div class="bin">'+(t==null?'<span class="done">✓</span>':icon(t)+'<div><b>'+names[t]+'</b><i>'+s.count[t]+' / '+n+'</i></div>')+'</div>').join('');
 $('slots').innerHTML=Array.from({length:7},(_,i)=>'<div class="slot">'+(i<s.tray.length?icon(s.tray[i]):'')+'</div>').join('');
 pieces.forEach((p,i)=>p.hidden=s.gone.includes(i));
 const total=s.gone.length-s.tray.length;
 $('count').textContent='已收纳 '+total+' / '+pieces.length;$('bar').style.width=total/pieces.length*100+'%';
 $('undo').disabled=!historyList.length;$('tip').disabled=false
}
function shuffle(arr){
 for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr
}
async function start(i){
 busy=true;closeDialog();toast('');stage=i;
 $('objects').replaceChildren();$('goals').replaceChildren();$('slots').replaceChildren();$('count').textContent='正在布置房间';$('bar').style.width='0';$('tip').disabled=$('undo').disabled=true;
 const [title,types,n,coords]=levels[i];$('place').textContent=title;
 try{
 const url='room'+i+'.jpg';
 await Promise.all([load(url),...Array.from(new Set(types.map(t=>Math.floor(t/12))),sheet)]);
 $('room').src=url;
 state={active:types.slice(0,3),next:3,tray:[],gone:[],count:Array(24).fill(0)};historyList=[];
 const deck=shuffle(Array(n).fill(types).flat());
 pieces=coords.map(([x,y,w],id)=>{
  const t=deck[id],p=button('',()=>take(id,t),'thing');p.innerHTML=icon(t);p.setAttribute('aria-label',names[t]);p.dataset.type=t;
  p.style.cssText='left:'+x/5.8+'%;top:'+y/2.9+'%;width:'+w/5.8+'%;height:'+w/2.9+'%;--rot:'+(Math.random()-.5)*19+'deg';
  $('objects').append(p);return p
 });
 render();busy=false;toast('找一找目标栏里的三种物品，点一下就能收好')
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
 el.className='fly';el.innerHTML=p.innerHTML;el.style.cssText='left:'+a.x+'px;top:'+a.y+'px;width:'+a.width+'px;height:'+a.height+'px';
 document.body.append(el);
 const x=b.x-a.x+(b.width-a.width)/2,y=b.y-a.y+(b.height-a.height)/2;
 el.animate([{transform:'scale(1)'},{transform:'translate('+x*.45+'px,'+(y*.45-28)+'px) scale(1.18)'},{transform:'translate('+x+'px,'+y+'px) scale(.48)',opacity:.2}],{duration:330,easing:'ease-in-out'}).onfinish=()=>el.remove()
}
function unhint(){pieces.forEach(p=>p.classList.remove('hint'))}
function take(id,t){
 if(busy||!$('modal').hidden||state.gone.includes(id))return;
 toast('');unhint();
 const s=state,slot=s.active.indexOf(t),stored=s.tray.length;
 fly(pieces[id],slot<0?$('slots').children[stored]:$('goals').children[slot]);
 historyList.push(JSON.stringify(s));
 const done=move(s,id,t,levels[stage][1],levels[stage][2]);render();
 sound(slot<0?290:680);
 if(done){sound(880,.09);sound(1120,.2);toast(s.tray.length<stored?'暂存物品已自动归位！':names[t]+'收齐啦！')}
 if(slot<0)toast('暂存了'+names[t]+'，还剩 '+(7-s.tray.length)+' 格');
 if(s.tray.length===7)dialog('暂存格满啦','先收齐目标中的一类，给暂存区腾出空间。',['撤回上一步',undo],['重新开始',()=>start(stage)]);
 else if(s.gone.length===pieces.length){
  cleared|=1<<stage;try{localStorage.tidyCleared=cleared}catch{}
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
 if(busy)return;unhint();const p=pieces.slice().reverse().find(p=>!p.hidden&&state.active.includes(+p.dataset.type));
 if(p){p.classList.add('hint');sound(910);toast('找到了，点一下'+names[p.dataset.type])}
};
start(0)
