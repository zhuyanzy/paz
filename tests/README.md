# 植物大战僵尸游戏测试文档

## 测试架构概览

本项目采用分层测试策略，将业务逻辑与 DOM 操作解耦，确保测试的可维护性和可靠性。

```
tests/
├── setup.js                    # 测试环境初始化
├── utils/
│   └── gameLogic.js            # 核心业务逻辑（与 DOM 解耦）
├── unit/
│   ├── gameLogic.test.js       # 游戏逻辑单元测试
│   ├── main.test.js            # Main 类单元测试
│   └── scene.test.js           # 场景类单元测试
├── ui/
│   └── domInteractions.test.js # DOM 交互测试
├── example.test.js             # 典型测试示例（参考模板）
└── README.md                   # 本文档
```

## 测试类型

### 1. 单元测试（Unit Tests）

**工具**: Vitest

**目标**: 独立的 JavaScript 模块，不依赖浏览器环境

**文件**:
- `tests/unit/gameLogic.test.js` - 游戏核心逻辑测试
- `tests/unit/main.test.js` - 游戏主类测试
- `tests/unit/scene.test.js` - 场景类（植物、僵尸、子弹等）测试

**测试内容**:
- 位置计算
- 阳光系统
- 伤害计算
- 游戏状态管理
- 卡片冷却

**运行方式**:
```bash
npm test
# 或
npx vitest run
```

### 2. UI 测试（UI Tests）

**工具**: Testing Library + Vitest

**目标**: DOM 行为和用户事件

**文件**:
- `tests/ui/domInteractions.test.js`

**测试内容**:
- 按钮点击
- 卡片选择
- 画布交互
- 阳光收集
- 铲子功能

### 3. E2E 测试（End-to-End Tests）

**工具**: Cypress

**目标**: 完整的用户交互流程

**文件**:
- `cypress/e2e/game.cy.js`

**测试内容**:
- 游戏启动流程
- 完整的种植流程
- 游戏结束条件

**运行方式**:
```bash
npx cypress open    # 打开 Cypress GUI
npx cypress run     # 命令行运行
```

## 核心业务逻辑（与 DOM 解耦）

### 位置计算 (`tests/utils/gameLogic.js`)

```javascript
// 计算植物位置
const position = calculatePlantPosition(3, 5, {
  x: 250, y: 92, colWidth: 80, rowHeight: 100
})
// 结果: { x: 570, y: 292 }
```

### 游戏状态管理

```javascript
const game = new GameStateManager()

// 选择植物
game.selectPlant('sunflower')  // 需要 50 阳光

// 种植植物
game.plantAt(1, 1)  // 在第 1 行第 1 列种植

// 收集阳光
game.collectSun(25)
```

## 测试最佳实践

### AAA 模式

```javascript
it('应该正确种植植物', () => {
  // Arrange: 准备测试数据
  const game = new GameStateManager()
  game.selectPlant('sunflower')

  // Act: 执行被测操作
  const result = game.plantAt(1, 1)

  // Assert: 验证结果
  expect(result.success).toBe(true)
  expect(game.plants).toHaveLength(1)
})
```

### 参数化测试

```javascript
const testCases = [
  { plant: 'sunflower', cost: 50 },
  { plant: 'peashooter', cost: 100 },
  { plant: 'wallnut', cost: 50 }
]

testCases.forEach(({ plant, cost }) => {
  it(`应该能够种植 ${plant}`, () => {
    // 测试代码
  })
})
```

### 边界值测试

```javascript
it('应该在边界位置正确种植', () => {
  const boundaryPositions = [
    { row: 1, col: 1 },    // 左上角
    { row: 5, col: 9 },    // 右下角
  ]
  
  boundaryPositions.forEach(({ row, col }) => {
    expect(canPlantAtPosition(row, col, [])).toBe(true)
  })
})
```

## 运行测试

### 运行所有测试
```bash
npm test
```

### 运行特定测试文件
```bash
npx vitest run tests/unit/gameLogic.test.js
```

### 监视模式（开发时使用）
```bash
npx vitest
```

### 生成覆盖率报告
```bash
npm run test:coverage
```

## 测试覆盖率

当前测试覆盖以下核心功能:

- ✅ 位置计算逻辑
- ✅ 阳光系统（收集/消耗）
- ✅ 植物种植逻辑
- ✅ 僵尸生成逻辑
- ✅ 伤害计算
- ✅ 游戏结束检测
- ✅ 卡片冷却系统
- ✅ 除草车逻辑
- ✅ DOM 交互事件

## 添加新测试

### 1. 添加单元测试

在 `tests/unit/` 目录下创建新的测试文件:

```javascript
import { describe, it, expect } from 'vitest'
import { yourFunction } from '../utils/yourModule'

describe('你的功能测试', () => {
  it('应该正确执行某功能', () => {
    const result = yourFunction(input)
    expect(result).toBe(expectedOutput)
  })
})
```

### 2. 添加 UI 测试

在 `tests/ui/` 目录下创建新的测试文件:

```javascript
import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent } from '@testing-library/dom'

describe('DOM 交互测试', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    // 设置 DOM
  })

  it('应该响应点击事件', () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    
    fireEvent.click(button)
    
    // 验证结果
  })
})
```

## 注意事项

1. **业务逻辑与 DOM 解耦**: 核心业务逻辑应该放在 `tests/utils/` 中，不依赖浏览器 API
2. **模拟全局对象**: 在 `setup.js` 中配置测试环境的全局对象
3. **清理 DOM**: 每个 UI 测试前清理 `document.body.innerHTML`
4. **异步处理**: 使用 `async/await` 或 `waitFor` 处理异步操作

## 故障排除

### 测试失败: "Cannot set properties of undefined"

确保在 `setup.js` 中正确初始化 DOM:
```javascript
import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>')
global.document = dom.window.document
```

### 测试失败: "Canvas getContext is not a function"

在 `setup.js` 中模拟 Canvas API:
```javascript
global.HTMLCanvasElement.prototype.getContext = () => ({
  drawImage: () => {},
  // ... 其他方法
})
```
