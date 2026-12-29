// 起始工程：规格常量已给，核心逻辑待补（TODO）。补齐后应与 reference 行为一致。
export const SPEC = {
  cols: 25, rows: 17, levels: 6, keys: 2, doors: 2, traps: 4, chests: 3,
  timeLimitSec: 240, hintLimit: 2, lives: 3, chestScore: 100,
  breakpoints: [1024, 768, 480],
  fields: ['level','lives','score','steps','elapsedSec','keysHeld','hintsLeft','status'],
};
// TODO: 用 DFS 递归回溯生成 25x17 迷宫（1=墙 0=路），保证起点(1,1)到出口(23,15)连通
export function generateMaze(seed=1, cols=SPEC.cols, rows=SPEC.rows){ throw new Error('TODO generateMaze'); }
// TODO: BFS 求最短路径，blocked 为不可通行格集合（未开的门）
export function bfsPath(grid,start,goal,blocked=new Set()){ throw new Error('TODO bfsPath'); }
export function isConnected(grid,start,goal){ throw new Error('TODO isConnected'); }
// TODO: 建局：放 2 钥匙/2 门/4 陷阱/3 宝箱，生命3，提示2次，状态 playing
export function createGame(level=1,seed=level*10198){ throw new Error('TODO createGame'); }
// TODO: 移动：墙碰撞、门需钥匙、陷阱扣生命、宝箱加分、到出口通关、步数统计
export function move(state,dir){ throw new Error('TODO move'); }
// TODO: 计时：累计用时，达 240 秒判负
export function tick(state,seconds=1){ throw new Error('TODO tick'); }
// TODO: 提示：BFS 高亮路径，最多 2 次
export function useHint(state){ throw new Error('TODO useHint'); }
export function stats(state){ throw new Error('TODO stats'); }
