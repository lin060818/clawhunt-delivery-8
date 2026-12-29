# 森林迷宫寻路（ClawHunt p/10198 交付包）

Canvas 网页游戏：25×17 DFS 迷宫、6 关、钥匙开门、陷阱扣生命、宝箱加分、限时 240 秒、BFS 提示路径 2 次。

## 结构
- `docs/` 原始需求、规格表、需求-验收对照表、选题说明
- `starter/` 起始工程（规格常量与 UI 骨架已给，核心逻辑 TODO）
- `reference/` 参考成品（完整可玩 Canvas，纯逻辑在 game.js）
- `acceptance/` run.mjs 自动验收、rubric.md 评分表、自检记录.md
- `来源及授权说明.md`

## 运行
参考成品需静态服务器（ESM import）：在 reference/ 目录起任意静态服务后打开 index.html；或用浏览器打开时注意模块跨域限制。
操作：方向键 / 触摸滑动移动；提示、重开、下一关按钮；最佳成绩存 localStorage。

## 验收
`node acceptance/run.mjs` 应输出 A–E 全 PASS 与 ALL_PASS，退出码 0。
