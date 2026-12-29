// 森林迷宫寻路 — 纯逻辑（无 DOM 依赖，可被 Node ESM import 测试）
export const SPEC = {
  cols: 25, rows: 17, levels: 6, keys: 2, doors: 2, traps: 4, chests: 3,
  timeLimitSec: 240, hintLimit: 2, lives: 3, chestScore: 100,
  breakpoints: [1024, 768, 480],
  fields: ['level','lives','score','steps','elapsedSec','keysHeld','hintsLeft','status'],
};
export function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// DFS 递归回溯生成迷宫：1=墙 0=路。奇数坐标为格点，保证全连通。
export function generateMaze(seed=1, cols=SPEC.cols, rows=SPEC.rows){
  const rnd=mulberry32(seed);
  const grid=Array.from({length:rows},()=>Array(cols).fill(1));
  const stack=[[1,1]]; grid[1][1]=0;
  const dirs=[[2,0],[-2,0],[0,2],[0,-2]];
  while(stack.length){
    const [x,y]=stack[stack.length-1];
    const opts=dirs.filter(([dx,dy])=>{const nx=x+dx,ny=y+dy;return nx>0&&ny>0&&nx<cols-1&&ny<rows-1&&grid[ny][nx]===1;});
    if(!opts.length){stack.pop();continue;}
    const [dx,dy]=opts[Math.floor(rnd()*opts.length)];
    grid[y+dy/2][x+dx/2]=0; grid[y+dy][x+dx]=0; stack.push([x+dx,y+dy]);
  }
  return grid;
}
export function openCells(grid){const out=[];for(let y=0;y<grid.length;y++)for(let x=0;x<grid[0].length;x++)if(grid[y][x]===0)out.push({x,y});return out;}
export function bfsPath(grid,start,goal,blocked=new Set()){
  const key=(x,y)=>x+','+y; const q=[start]; const prev=new Map([[key(start.x,start.y),null]]);
  while(q.length){const c=q.shift(); if(c.x===goal.x&&c.y===goal.y){const path=[];let k=key(c.x,c.y),cur=c;while(cur){path.unshift(cur);cur=prev.get(key(cur.x,cur.y));}return path;}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.x+dx,ny=c.y+dy;if(nx<0||ny<0||ny>=grid.length||nx>=grid[0].length)continue;if(grid[ny][nx]===1)continue;if(blocked.has(key(nx,ny)))continue;if(prev.has(key(nx,ny)))continue;prev.set(key(nx,ny),c);q.push({x:nx,y:ny});}}
  return null;
}
export function isConnected(grid,start,goal){return bfsPath(grid,start,goal)!==null;}
function pickSpread(cells,count,rnd,exclude){
  const pool=cells.filter(c=>!exclude.has(c.x+','+c.y));
  // 按与起点距离排序后均匀抽样，保证分布分散且确定性
  pool.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
  const picked=[]; const step=Math.max(1,Math.floor(pool.length/(count+1)));
  let idx=Math.floor(rnd()*step);
  while(picked.length<count&&idx<pool.length){picked.push(pool[idx]);idx+=step;}
  while(picked.length<count)picked.push(pool[picked.length]);
  return picked;
}
export function createGame(level=1,seed=level*10198){
  const grid=generateMaze(seed);
  const start={x:1,y:1}, exit={x:SPEC.cols-2,y:SPEC.rows-2};
  const rnd=mulberry32(seed+7);
  const cells=openCells(grid);
  const exclude=new Set([start.x+','+start.y,exit.x+','+exit.y]);
  const keys=pickSpread(cells,SPEC.keys,rnd,exclude).map((p,i)=>({id:i,x:p.x,y:p.y,taken:false}));
  keys.forEach(k=>exclude.add(k.x+','+k.y));
  // 门不放在起点→出口主路径上，避免钥匙被门锁死造成无解；门后为捷径/支路
  const mainPath=new Set((bfsPath(grid,start,exit)||[]).map(p=>p.x+','+p.y));
  const doorExclude=new Set([...exclude,...mainPath]);
  const doors=pickSpread(cells,SPEC.doors,rnd,doorExclude).map((p,i)=>({id:i,x:p.x,y:p.y,open:false}));
  doors.forEach(d=>exclude.add(d.x+','+d.y));
  const traps=pickSpread(cells,SPEC.traps,rnd,exclude).map(p=>({x:p.x,y:p.y,hit:false}));
  traps.forEach(t=>exclude.add(t.x+','+t.y));
  const chests=pickSpread(cells,SPEC.chests,rnd,exclude).map(p=>({x:p.x,y:p.y,opened:false}));
  return {level,grid,start,exit,player:{...start},keys,doors,traps,chests,
    lives:SPEC.lives,score:0,steps:0,elapsedSec:0,keysHeld:0,hintsLeft:SPEC.hintLimit,
    hintPath:null,status:'playing'}; // playing|won|lost
}
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function move(state,dir){
  if(state.status!=='playing')return {moved:false,reason:'ended'};
  const d=DIRS[dir]; if(!d)return {moved:false,reason:'bad-dir'};
  const nx=state.player.x+d[0], ny=state.player.y+d[1];
  if(ny<0||nx<0||ny>=state.grid.length||nx>=state.grid[0].length||state.grid[ny][nx]===1)
    return {moved:false,reason:'wall'};
  const door=state.doors.find(o=>o.x===nx&&o.y===ny&&!o.open);
  if(door){
    if(state.keysHeld<=0)return {moved:false,reason:'locked-door'};
    state.keysHeld--; door.open=true;
  }
  state.player={x:nx,y:ny}; state.steps++;
  const key=state.keys.find(k=>k.x===nx&&k.y===ny&&!k.taken);
  if(key){key.taken=true;state.keysHeld++;}
  const trap=state.traps.find(t=>t.x===nx&&t.y===ny&&!t.hit);
  if(trap){trap.hit=true;state.lives--;if(state.lives<=0)state.status='lost';}
  const chest=state.chests.find(c=>c.x===nx&&c.y===ny&&!c.opened);
  if(chest){chest.opened=true;state.score+=SPEC.chestScore;}
  if(nx===state.exit.x&&ny===state.exit.y&&state.status==='playing'){
    state.status='won'; state.score+=Math.max(0,SPEC.timeLimitSec-state.elapsedSec);
  }
  return {moved:true,reason:door?'door-opened':'ok'};
}
export function tick(state,seconds=1){
  if(state.status!=='playing')return state;
  state.elapsedSec+=seconds;
  if(state.elapsedSec>=SPEC.timeLimitSec){state.elapsedSec=SPEC.timeLimitSec;state.status='lost';}
  return state;
}
export function useHint(state){
  if(state.status!=='playing'||state.hintsLeft<=0)return null;
  const blocked=new Set(state.doors.filter(d=>!d.open).map(d=>d.x+','+d.y));
  let path=bfsPath(state.grid,state.player,state.exit,blocked);
  if(!path)path=bfsPath(state.grid,state.player,state.exit); // 门挡路时仍给全路径提示
  if(path){state.hintsLeft--;state.hintPath=path;}
  return path;
}
export function stats(state){return {level:state.level,lives:state.lives,score:state.score,steps:state.steps,elapsedSec:state.elapsedSec,keysHeld:state.keysHeld,hintsLeft:state.hintsLeft,status:state.status};}
