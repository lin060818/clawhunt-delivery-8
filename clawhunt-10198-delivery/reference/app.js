import {SPEC,createGame,move,tick,useHint,stats} from './game.js';
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const $=id=>document.getElementById(id);
let level=1,state=createGame(level),timer=null;
const BEST='forest-maze-best';
function best(){try{return JSON.parse(localStorage.getItem(BEST)||'null');}catch{return null;}}
function saveBest(){const b=best();const s=stats(state);if(!b||s.score>b.score)localStorage.setItem(BEST,JSON.stringify(s));}
function draw(){
  const W=cv.width,H=cv.height,cw=W/SPEC.cols,ch=H/SPEC.rows;
  ctx.fillStyle='#e8f3e4';ctx.fillRect(0,0,W,H);
  for(let y=0;y<SPEC.rows;y++)for(let x=0;x<SPEC.cols;x++)if(state.grid[y][x]===1){ctx.fillStyle='#2e5d33';ctx.fillRect(x*cw,y*ch,cw,ch);}
  if(state.hintPath){ctx.fillStyle='rgba(255,193,7,.55)';for(const p of state.hintPath)ctx.fillRect(p.x*cw+2,p.y*ch+2,cw-4,ch-4);}
  const cell=(x,y,color,label)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x*cw+cw/2,y*ch+ch/2,Math.min(cw,ch)/2.6,0,7);ctx.fill();if(label){ctx.fillStyle='#fff';ctx.font=`${Math.min(cw,ch)*.55}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x*cw+cw/2,y*ch+ch/2);}};
  cell(state.exit.x,state.exit.y,'#1565c0','出');
  state.keys.filter(k=>!k.taken).forEach(k=>cell(k.x,k.y,'#f9a825','钥'));
  state.doors.forEach(d=>cell(d.x,d.y,d.open?'#a5d6a7':'#6d4c41','门'));
  state.traps.filter(t=>!t.hit).forEach(t=>cell(t.x,t.y,'#c62828','陷'));
  state.chests.filter(c=>!c.opened).forEach(c=>cell(c.x,c.y,'#8e24aa','箱'));
  cell(state.player.x,state.player.y,'#ef6c00','我');
  const s=stats(state),b=best();
  $('hud').textContent=`第${s.level}/${SPEC.levels}关 生命${s.lives} 分数${s.score} 步数${s.steps} 用时${s.elapsedSec}/${SPEC.timeLimitSec}秒 钥匙${s.keysHeld} 提示${s.hintsLeft} 状态${s.status}`+(b?` 最佳${b.score}分/${b.steps}步`:'');
  if(s.status==='won')$('msg').textContent=level<SPEC.levels?'通关！点下一关':'全部通关！';
  else if(s.status==='lost')$('msg').textContent='判负：生命耗尽或超时，点重开';
}
function start(lv){level=lv;state=createGame(level);$('msg').textContent='方向键或触摸滑动移动，拿钥匙开门，到出口通关';clearInterval(timer);timer=setInterval(()=>{tick(state,1);if(state.status!=='playing'){clearInterval(timer);saveBest();}draw();},1000);draw();}
function go(dir){move(state,dir);if(state.status!=='playing'){clearInterval(timer);saveBest();}draw();}
addEventListener('keydown',e=>{const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};if(m[e.key]){e.preventDefault();go(m[e.key]);}});
let tx=0,ty=0;
cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
cv.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;go(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));});
$('hint').onclick=()=>{useHint(state);draw();};
$('restart').onclick=()=>start(level);
$('next').onclick=()=>start(Math.min(SPEC.levels,level+1));
start(1);
