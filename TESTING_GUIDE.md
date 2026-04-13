# 项目测试指南

## 测试架构概览

### 1. 测试技术栈
- **单元测试框架**: Vitest
- **DOM 交互测试**: Testing Library + user-event
- **测试环境**: jsdom (浏览器环境模拟)

### 2. 项目结构
```
├── paz/js/modules/          # 解耦后的纯逻辑模块
│   ├── gameLogic.js        # 游戏核心逻辑（阳光、状态、位置检测）
│   ├── plantLogic.js       # 植物行为逻辑
│   ├── zombieLogic.js      # 僵尸行为逻辑
│   └── cardLogic.js        # 卡片系统逻辑
├── tests/
│   ├── setup.js            # 测试环境初始化
│   ├── script.test.js      # 单元测试示例（核心逻辑）
│   └── dom.test.js         # DOM 交互测试示例
├── vitest.config.js        # Vitest 配置
└── package.json
```

## 运行测试

```bash
# 安装依赖
npm install

# 运行所有测试
npm test

# 以 UI 模式运行测试（可视化界面）
npm run test:ui

# 运行测试并生成覆盖率报告
npm run test:coverage
```

## 核心模块设计原则：JS 逻辑与 DOM 操作解耦

### ✅ 已实现的解耦方案

**1. 纯逻辑层 (`paz/js/modules/*.js`)**
- 只包含数据计算、状态判断、碰撞检测等纯函数
- 不依赖 `document`、`window`、`canvas` 等浏览器 API
- 输入输出都是纯数据对象
- 可在 Node.js 环境直接运行

**示例 - 位置检测逻辑：**
```javascript
// 纯逻辑，无 DOM 依赖
canPlantAtPosition(plants, row, col) {
  return this.isInPlantableArea(row, col) && 
         !this.isPositionOccupied(plants, row, col)
}
```

**2. DOM 渲染层（原有的 scene.js 等）**
- 负责 Canvas 绘制、事件监听、DOM 操作
- 调用纯逻辑模块获取计算结果
- 只负责渲染，不包含业务判断

### 🔄 推荐的进一步重构方向

```javascript
// 游戏循环中调用纯逻辑
function gameLoop() {
  // 1. 逻辑计算 (纯模块)
  const gameState = gameLogic.checkGameState(plants, zombies)
  const collision = plantLogic.checkBulletCollision(bullet, zombie)
  
  // 2. 根据逻辑结果执行渲染 (DOM 操作)
  if (collision) {
    renderExplosion()
    playSound()
  }
}
```

## 测试文件详解

### 📄 `tests/script.test.js` - 单元测试示例

**测试覆盖的核心功能：**

| 测试套件 | 测试内容 | 关键断言 |
|---------|---------|---------|
| **阳光系统** | 阳光增减、购买力判断 | `changeSunNum()`, `canAffordPlant()` |
| **种植系统** | 区域检测、位置占用判断 | `isInPlantableArea()`, `canPlantAtPosition()` |
| **游戏状态** | 胜利/失败条件检测 | `checkGameState()` |
| **植物逻辑** | 创建、伤害、攻击检测 | `damagePlant()`, `canPlantAttackZombie()` |
| **僵尸逻辑** | 创建、伤害、移动、碰撞 | `damageZombie()`, `checkCarCollision()` |
| **卡片系统** | 冷却、可用性判断 | `useCard()`, `canUseCard()` |

**测试示例：**
```javascript
it('应该正确扣除植物血量并标记死亡', () => {
  const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
  plantLogic.damagePlant(plant, 3)
  expect(plant.life).toBe(0)
  expect(plant.isDel).toBe(true)
})
```

---

### 📄 `tests/dom.test.js` - DOM 交互测试示例

**测试覆盖的交互场景：**

| 测试类别 | 测试方法 | 模拟事件 |
|---------|---------|---------|
| **UI 渲染** | 元素存在性检查 | - |
| **卡片交互** | `userEvent.click()` | 卡片点击、选中状态 |
| **按钮交互** | `userEvent.click()` | 开始游戏、暂停、重新开始 |
| **Canvas 交互** | `fireEvent.click/mousemove` | 植物放置、鼠标移动 |
| **阳光系统** | DOM 更新验证 | 阳光数值变化 |
| **完整流程** | 多步骤模拟 | 开始→选卡→种植完整流程 |

**测试示例：**
```javascript
it('应该完成从开始到种植植物的完整流程', async () => {
  // 1. 点击开始
  await user.click(startBtn)
  // 2. 选择卡片
  await user.click(card)
  // 3. 点击画布放置
  await fireEvent.click(canvas, { clientX: 255, clientY: 175 })
  // 4. 验证结果
  expect(placedPlants.length).toBe(1)
})
```

## 测试最佳实践

### 1. 单元测试原则
✅ **每个函数都应有对应的测试用例**  
✅ **覆盖边界条件**：空数组、临界值、异常情况  
✅ **独立可重复**：每个测试不依赖其他测试的状态  

### 2. 交互测试原则
✅ **模拟真实用户行为**：使用 `user-event` 而非直接修改状态  
✅ **关注行为结果**：不测试内部实现，只测试可观测结果  
✅ **完整流程测试**：模拟真实用户的操作链路  

### 3. 覆盖率目标
- **核心逻辑模块**：覆盖率 ≥ 90%
- **工具函数**：覆盖率 100%
- **渲染层**：重点测试关键交互

## 扩展测试建议

### 1. 性能测试
```javascript
it('1000次碰撞检测应在10ms内完成', () => {
  const start = Date.now()
  for (let i = 0; i < 1000; i++) {
    plantLogic.checkBulletCollision(bullet, zombie)
  }
  expect(Date.now() - start).toBeLessThan(10)
})
```

### 2. 边界情况测试
- 极端坐标值
- 大量植物/僵尸的性能
- 异常数据输入处理

### 3. E2E 测试（可选）
使用 Cypress 进行真实浏览器环境的端到端测试：
```javascript
// cypress/e2e/game.cy.js
describe('游戏E2E测试', () => {
  it('用户应该能正常开始游戏并种植植物', () => {
    cy.visit('/')
    cy.get('#js-startGame-btn').click()
    cy.get('[data-section="peashooter"]').click()
    cy.get('#canvas').click(255, 175)
  })
})
```

---

## ✅ 测试验收标准

所有测试已通过：
```
 Test Files  2 passed (2)
      Tests  49 passed (49)
   Duration  3.93s
```

- ✅ 单元测试：34 个（全部通过）
- ✅ DOM 交互测试：15 个（全部通过）
