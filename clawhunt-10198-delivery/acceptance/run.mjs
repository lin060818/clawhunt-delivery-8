// 验收：纯函数 Node 测试 reference/game.js。运行：node acceptance/run.mjs
import {SPEC,generateMaze,createGame,move,tick,useHint,stats,bfsPath,isConnected} from '../reference/game.js';
import {readFileSync} from 'node:fs';
let fail=0;
const check=(name,cond,detail='')=>{console.log(`${cond?'PASS':'FAIL'} ${name} ${detail}`);if(!cond)fail++;};
// A 生成连通：25x17、6关种子均连通、物件数量
{
  let ok=true,info=[];
  for(let lv=1;lv<=SPEC.levels;lv++){
    const g=createGame(lv);
    const dims=g.grid.length===17&&g.grid.every(r=>r.length===25);
    const conn=isConnected(g.grid,g.start,g.exit);
    const counts=g.keys.length===2&&g.doors.length===2&&g.traps.length===4&&g.chests.length===3;
    info.push(`L${lv}:dims=${dims},conn=${conn},counts=${counts}`);
    ok=ok&&dims&&conn&&counts;
  }
  const m=generateMaze(42); ok=ok&&isConnected(m,{x:1,y:1},{x:23,y:15});
  check('A 生成连通',ok,info.join(' '));
}
// B 移动碰撞钥匙门
{
  const g=createGame(1);
  // 墙碰撞：起点(1,1)向上/向左都是边界墙
  const w1=move(g,'up'),w2=move(g,'left');
  let ok=!w1.moved&&w1.reason==='wall'&&!w2.moved&&g.steps===0;
  // 沿 BFS 路径走到第一把钥匙
  const walkTo=(state,target)=>{const p=bfsPath(state.grid,state.player,target);if(!p)return false;
    for(let i=1;i<p.length;i++){const dx=p[i].x-state.player.x,dy=p[i].y-state.player.y;
      const dir=dx===1?'right':dx===-1?'left':dy===1?'down':'up';move(state,dir);}return state.player.x===target.x&&state.player.y===target.y;};
  ok=ok&&walkTo(g,g.keys[0])&&g.keysHeld===1;
  // 无钥匙开门被拒 / 有钥匙开门消耗
  const g2=createGame(1);const door=g2.doors[0];
  // 把玩家放到门相邻可达格
  const adj=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:door.x+dx,y:door.y+dy})).find(p=>g2.grid[p.y]&&g2.grid[p.y][p.x]===0);
  g2.player={...adj};g2.keysHeld=0;
  const dirToDoor=door.x>adj.x?'right':door.x<adj.x?'left':door.y>adj.y?'down':'up';
  const locked=move(g2,dirToDoor);
  ok=ok&&!locked.moved&&locked.reason==='locked-door'&&!door.open;
  g2.keysHeld=1;const opened=move(g2,dirToDoor);
  ok=ok&&opened.moved&&door.open&&g2.keysHeld===0;
  check('B 移动碰撞钥匙门',ok,`wall=${w1.reason} keysHeldAfterPickup=1 locked=${locked.reason} doorOpen=${door.open}`);
}
// C 陷阱宝箱
{
  const g=createGame(2);const lives0=g.lives,score0=g.score;
  g.player={x:g.traps[0].x-0,y:g.traps[0].y}; // 直接站上陷阱格需经 move 触发：退一格再走回
  const adj=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:g.traps[0].x+dx,y:g.traps[0].y+dy})).find(p=>g.grid[p.y]&&g.grid[p.y][p.x]===0&&!g.doors.some(d=>d.x===p.x&&d.y===p.y&&!d.open));
  g.player={...adj};
  move(g,g.traps[0].x>adj.x?'right':g.traps[0].x<adj.x?'left':g.traps[0].y>adj.y?'down':'up');
  let ok=g.lives===lives0-1&&g.traps[0].hit;
  const cadj=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:g.chests[0].x+dx,y:g.chests[0].y+dy})).find(p=>g.grid[p.y]&&g.grid[p.y][p.x]===0&&!g.doors.some(d=>d.x===p.x&&d.y===p.y&&!d.open));
  g.player={...cadj};
  move(g,g.chests[0].x>cadj.x?'right':g.chests[0].x<cadj.x?'left':g.chests[0].y>cadj.y?'down':'up');
  ok=ok&&g.score===score0+SPEC.chestScore&&g.chests[0].opened;
  // 生命耗尽判负
  const g3=createGame(3);g3.lives=1;
  const tadj=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:g3.traps[0].x+dx,y:g3.traps[0].y+dy})).find(p=>g3.grid[p.y]&&g3.grid[p.y][p.x]===0&&!g3.doors.some(d=>d.x===p.x&&d.y===p.y&&!d.open));
  g3.player={...tadj};
  move(g3,g3.traps[0].x>tadj.x?'right':g3.traps[0].x<tadj.x?'left':g3.traps[0].y>tadj.y?'down':'up');
  ok=ok&&g3.lives===0&&g3.status==='lost';
  check('C 陷阱宝箱',ok,`lives ${lives0}->${g.lives} score +${SPEC.chestScore} lostWhenLives0=${g3.status}`);
}
// D 计时步数通关 + 提示2次
{
  const g=createGame(1);
  const p1=useHint(g),p2=useHint(g),p3=useHint(g);
  let ok=Array.isArray(p1)&&p1.length>1&&Array.isArray(p2)&&p3===null&&g.hintsLeft===0;
  const path=bfsPath(g.grid,g.player,g.exit);
  for(let i=1;i<path.length;i++){const dx=path[i].x-g.player.x,dy=path[i].y-g.player.y;
    move(g,dx===1?'right':dx===-1?'left':dy===1?'down':'up');}
  ok=ok&&g.status==='won'&&g.steps===path.length-1;
  const g2=createGame(1);tick(g2,239);ok=ok&&g2.status==='playing'&&g2.elapsedSec===239;
  tick(g2,1);ok=ok&&g2.status==='lost'&&g2.elapsedSec===240;
  check('D 计时步数通关',ok,`hintPathLen=${p1?p1.length:0} hintsLeft=${g.hintsLeft} steps=${g.steps} won=${g.status} timeout=${g2.status}@${g2.elapsedSec}s`);
}
// E 字段断点
{
  const s=stats(createGame(1));
  let ok=SPEC.fields.every(f=>f in s)&&s.level===1&&s.lives===3&&s.status==='playing';
  ok=ok&&SPEC.cols===25&&SPEC.rows===17&&SPEC.levels===6&&SPEC.timeLimitSec===240&&SPEC.hintLimit===2;
  ok=ok&&JSON.stringify(SPEC.breakpoints)==='[1024,768,480]';
  const css=readFileSync(new URL('../reference/styles.css',import.meta.url),'utf8');
  ok=ok&&[1024,768,480].every(b=>css.includes(`max-width:${b}px`));
  const html=readFileSync(new URL('../reference/index.html',import.meta.url),'utf8');
  ok=ok&&html.includes('<canvas')&&html.includes('app.js');
  const app=readFileSync(new URL('../reference/app.js',import.meta.url),'utf8');
  ok=ok&&app.includes('localStorage')&&app.includes('touchstart')&&app.includes('ArrowUp');
  check('E 字段断点',ok,`fields=${Object.keys(s).join(',')} breakpoints=${SPEC.breakpoints.join('/')}`);
}
console.log(fail===0?'ALL_PASS':`FAILURES=${fail}`);
process.exit(fail===0?0:1);
