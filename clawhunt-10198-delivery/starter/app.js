// 起始工程 UI 骨架：Canvas 与按钮已就位，渲染/输入/计时待补（TODO）
import {SPEC,createGame} from './game.js';
const cv=document.getElementById('cv');
// TODO: draw() 按 grid 画墙/钥匙/门/陷阱/宝箱/玩家/出口，提示路径高亮
// TODO: 方向键 keydown 与触摸滑动 touchstart/touchend 调用 move()
// TODO: setInterval 每秒 tick()，HUD 显示步数/用时/生命/分数/钥匙/提示
// TODO: 最佳成绩 localStorage 读写（键 forest-maze-best）
// TODO: 提示/重开/下一关按钮接线，6 关推进
document.getElementById('msg').textContent='起始工程：请补齐 game.js 与 app.js 的 TODO（规格见 docs/规格表.md）';
console.log('SPEC',SPEC,'canvas',cv.width,cv.height,typeof createGame);
