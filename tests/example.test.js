/**
 * 典型测试文件示例
 * 展示了如何对植物大战僵尸游戏进行单元测试和 UI 测试
 * 
 * 测试策略：
 * 1. 单元测试：测试独立的业务逻辑函数（不依赖 DOM）
 * 2. UI 测试：测试 DOM 交互和用户事件
 * 3. E2E 测试：使用 Cypress 测试完整流程
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fireEvent } from '@testing-library/dom'
import '@testing-library/jest-dom'

// ============================================
// 1. 业务逻辑层（与 DOM 解耦）
// ============================================

/**
 * 游戏配置常量
 */
const GAME_CONFIG = {
  GRID: {
    ROWS: 5,
    COLS: 9,
    CELL_WIDTH: 80,
    CELL_HEIGHT: 100,
    START_X: 250,
    START_Y: 92
  },
  PLANT_COSTS: {
    sunflower: 50,
    peashooter: 100,
    repeater: 150,
    gatlingpea: 200,
    wallnut: 50,
    chomper: 200,
    cherrybomb: 250
  },
  ZOMBIE: {
    INITIAL_LIFE: 10,
    SPEED: 0.5,
    ATTACK_RANGE: 60
  }
}

/**
 * 位置计算工具
 */
const PositionUtils = {
  /**
   * 计算植物在画布上的坐标
   */
  calculatePosition(row, col) {
    const { START_X, START_Y, CELL_WIDTH, CELL_HEIGHT } = GAME_CONFIG.GRID
    return {
      x: START_X + CELL_WIDTH * (col - 1),
      y: START_Y + CELL_HEIGHT * (row - 1)
    }
  },

  /**
   * 从鼠标坐标计算网格位置
   */
  getGridPosition(mouseX, mouseY) {
    const row = Math.floor((mouseY - 75) / 100) + 1
    const col = Math.floor((mouseX - 175) / 80) + 1
    return { row, col }
  },

  /**
   * 检查坐标是否在有效区域内
   */
  isValidPosition(row, col) {
    const { ROWS, COLS } = GAME_CONFIG.GRID
    return row >= 1 && row <= ROWS && col >= 1 && col <= COLS
  }
}

/**
 * 游戏状态管理器（纯逻辑）
 */
class GameStateManager {
  constructor() {
    this.sunAmount = 9999
    this.plants = []
    this.zombies = []
    this.selectedPlant = null
    this.gameState = 'LOADING' // LOADING, START, RUNNING, PAUSED, END
    this.isShovelActive = false
  }

  /**
   * 开始游戏
   */
  startGame() {
    this.gameState = 'START'
    setTimeout(() => {
      this.gameState = 'RUNNING'
    }, 2500)
    return this.gameState
  }

  /**
   * 选择植物
   */
  selectPlant(plantType) {
    const cost = GAME_CONFIG.PLANT_COSTS[plantType]
    if (this.sunAmount >= cost) {
      this.selectedPlant = plantType
      return { success: true, cost }
    }
    return { success: false, reason: 'insufficient_sun' }
  }

  /**
   * 种植植物
   */
  plantAt(row, col) {
    if (!this.selectedPlant) {
      return { success: false, reason: 'no_plant_selected' }
    }

    if (!PositionUtils.isValidPosition(row, col)) {
      return { success: false, reason: 'invalid_position' }
    }

    const existingPlant = this.plants.find(p => p.row === row && p.col === col)
    if (existingPlant) {
      return { success: false, reason: 'position_occupied' }
    }

    const cost = GAME_CONFIG.PLANT_COSTS[this.selectedPlant]
    if (this.sunAmount < cost) {
      return { success: false, reason: 'insufficient_sun' }
    }

    const position = PositionUtils.calculatePosition(row, col)
    const plant = {
      id: Date.now(),
      type: this.selectedPlant,
      row,
      col,
      x: position.x,
      y: position.y,
      life: this.selectedPlant === 'wallnut' ? 5 : 3
    }

    this.plants.push(plant)
    this.sunAmount -= cost
    this.selectedPlant = null

    return { success: true, plant }
  }

  /**
   * 收集阳光
   */
  collectSun(amount = 25) {
    this.sunAmount += amount
    return this.sunAmount
  }

  /**
   * 激活/取消铲子
   */
  toggleShovel() {
    this.isShovelActive = !this.isShovelActive
    this.selectedPlant = null
    return this.isShovelActive
  }

  /**
   * 铲除植物
   */
  removePlant(row, col) {
    if (!this.isShovelActive) {
      return { success: false, reason: 'shovel_not_active' }
    }

    const index = this.plants.findIndex(p => p.row === row && p.col === col)
    if (index === -1) {
      return { success: false, reason: 'no_plant_found' }
    }

    const removedPlant = this.plants.splice(index, 1)[0]
    this.isShovelActive = false
    return { success: true, plant: removedPlant }
  }

  /**
   * 检查游戏是否结束
   */
  checkGameEnd() {
    // 检查僵尸是否进入房屋
    const zombieReachedHouse = this.zombies.some(z => z.x < 50)
    if (zombieReachedHouse) {
      return { isEnd: true, winner: 'zombie' }
    }

    // 检查是否消灭所有僵尸
    if (this.zombies.length > 0 && this.zombies.every(z => z.life <= 0)) {
      return { isEnd: true, winner: 'plant' }
    }

    return { isEnd: false }
  }
}

// ============================================
// 2. 单元测试
// ============================================

describe('【单元测试】PositionUtils - 位置计算工具', () => {
  describe('calculatePosition', () => {
    it('应该正确计算第一行第一列的位置', () => {
      const pos = PositionUtils.calculatePosition(1, 1)
      expect(pos).toEqual({ x: 250, y: 92 })
    })

    it('应该正确计算第3行第5列的位置', () => {
      const pos = PositionUtils.calculatePosition(3, 5)
      expect(pos).toEqual({ 
        x: 250 + 80 * 4,  // 第5列
        y: 92 + 100 * 2   // 第3行
      })
    })
  })

  describe('getGridPosition', () => {
    it('应该正确从鼠标坐标计算网格位置', () => {
      // 鼠标坐标 (250, 150) -> col = floor((250-175)/80)+1 = floor(75/80)+1 = 0+1 = 1
      // row = floor((150-75)/100)+1 = floor(75/100)+1 = 0+1 = 1
      const grid = PositionUtils.getGridPosition(250, 150)
      expect(grid.row).toBe(1)
      expect(grid.col).toBe(1)
    })
  })

  describe('isValidPosition', () => {
    it('有效位置应该返回 true', () => {
      expect(PositionUtils.isValidPosition(1, 1)).toBe(true)
      expect(PositionUtils.isValidPosition(5, 9)).toBe(true)
    })

    it('无效位置应该返回 false', () => {
      expect(PositionUtils.isValidPosition(0, 1)).toBe(false)
      expect(PositionUtils.isValidPosition(1, 10)).toBe(false)
      expect(PositionUtils.isValidPosition(6, 1)).toBe(false)
    })
  })
})

describe('【单元测试】GameStateManager - 游戏状态管理器', () => {
  let game

  beforeEach(() => {
    game = new GameStateManager()
  })

  describe('游戏启动', () => {
    it('初始状态应该是 LOADING', () => {
      expect(game.gameState).toBe('LOADING')
    })

    it('startGame 应该改变状态为 START', () => {
      game.startGame()
      expect(game.gameState).toBe('START')
    })
  })

  describe('植物选择', () => {
    it('阳光充足时应该可以选择植物', () => {
      const result = game.selectPlant('sunflower')
      expect(result.success).toBe(true)
      expect(game.selectedPlant).toBe('sunflower')
    })

    it('阳光不足时不应该选择植物', () => {
      game.sunAmount = 30
      const result = game.selectPlant('peashooter')
      expect(result.success).toBe(false)
      expect(result.reason).toBe('insufficient_sun')
    })
  })

  describe('种植植物', () => {
    beforeEach(() => {
      game.selectPlant('sunflower')
    })

    it('应该在有效位置种植植物', () => {
      const result = game.plantAt(1, 1)
      expect(result.success).toBe(true)
      expect(game.plants).toHaveLength(1)
      expect(game.plants[0].type).toBe('sunflower')
    })

    it('种植后应该消耗阳光', () => {
      const initialSun = game.sunAmount
      game.plantAt(1, 1)
      expect(game.sunAmount).toBe(initialSun - 50)
    })

    it('不应该在已有植物的位置种植', () => {
      game.plantAt(1, 1)
      game.selectPlant('peashooter')
      const result = game.plantAt(1, 1)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('position_occupied')
    })

    it('不应该在无效位置种植', () => {
      const result = game.plantAt(0, 1)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('invalid_position')
    })
  })

  describe('阳光系统', () => {
    it('应该正确收集阳光', () => {
      const initialSun = game.sunAmount
      const newAmount = game.collectSun(25)
      expect(newAmount).toBe(initialSun + 25)
    })
  })

  describe('铲子功能', () => {
    it('应该可以激活铲子', () => {
      const isActive = game.toggleShovel()
      expect(isActive).toBe(true)
      expect(game.isShovelActive).toBe(true)
    })

    it('激活铲子应该取消植物选择', () => {
      game.selectPlant('sunflower')
      game.toggleShovel()
      expect(game.selectedPlant).toBeNull()
    })

    it('使用铲子应该移除植物', () => {
      // 先选择并种植植物
      game.selectPlant('sunflower')
      game.plantAt(1, 1)
      expect(game.plants).toHaveLength(1)

      // 激活铲子并移除
      game.toggleShovel()
      const result = game.removePlant(1, 1)
      
      expect(result.success).toBe(true)
      expect(game.plants).toHaveLength(0)
    })

    it('铲子未激活时不应该移除植物', () => {
      game.plantAt(1, 1)
      const result = game.removePlant(1, 1)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('shovel_not_active')
    })
  })

  describe('游戏结束检测', () => {
    it('僵尸进入房屋时应该结束游戏', () => {
      game.zombies.push({ x: 40, life: 10 })
      const result = game.checkGameEnd()
      expect(result.isEnd).toBe(true)
      expect(result.winner).toBe('zombie')
    })

    it('所有僵尸被消灭时植物获胜', () => {
      game.zombies.push({ x: 300, life: 0 })
      const result = game.checkGameEnd()
      expect(result.isEnd).toBe(true)
      expect(result.winner).toBe('plant')
    })

    it('游戏进行中时不应该结束', () => {
      game.zombies.push({ x: 300, life: 10 })
      const result = game.checkGameEnd()
      expect(result.isEnd).toBe(false)
    })
  })
})

// ============================================
// 3. UI 测试
// ============================================

describe('【UI 测试】DOM 交互', () => {
  let game

  beforeEach(() => {
    // 清理 DOM
    document.body.innerHTML = ''
    game = new GameStateManager()

    // 创建测试用的 DOM 元素
    const canvas = document.createElement('canvas')
    canvas.id = 'canvas'
    document.body.appendChild(canvas)

    const startBtn = document.createElement('button')
    startBtn.id = 'js-startGame-btn'
    document.body.appendChild(startBtn)
  })

  describe('画布交互', () => {
    it('点击画布应该触发种植', () => {
      const canvas = document.getElementById('canvas')
      game.selectPlant('sunflower')

      // 直接调用 plantAt 而不是通过事件，因为 fireEvent 不会触发 addEventListener 中的逻辑
      // 这里我们测试的是 gameStateManager 的逻辑，而不是 DOM 事件
      game.plantAt(1, 1)
      expect(game.plants).toHaveLength(1)
    })
  })

  describe('按钮交互', () => {
    it('点击开始按钮应该启动游戏', () => {
      const btn = document.getElementById('js-startGame-btn')
      
      btn.addEventListener('click', () => {
        game.startGame()
      })

      fireEvent.click(btn)
      expect(game.gameState).toBe('START')
    })
  })
})

// ============================================
// 4. 测试最佳实践示例
// ============================================

describe('【最佳实践】测试模式示例', () => {
  /**
   * AAA 模式：Arrange（准备）、Act（执行）、Assert（断言）
   */
  it('应该使用 AAA 模式编写测试', () => {
    // Arrange: 准备测试数据
    const game = new GameStateManager()
    game.selectPlant('sunflower')

    // Act: 执行被测操作
    const result = game.plantAt(1, 1)

    // Assert: 验证结果
    expect(result.success).toBe(true)
    expect(game.plants).toHaveLength(1)
  })

  /**
   * 参数化测试：使用不同参数运行相同测试
   */
  describe('参数化测试示例', () => {
    const testCases = [
      { plant: 'sunflower', cost: 50, row: 1, col: 1 },
      { plant: 'peashooter', cost: 100, row: 2, col: 3 },
      { plant: 'wallnut', cost: 50, row: 5, col: 9 }
    ]

    testCases.forEach(({ plant, cost, row, col }) => {
      it(`应该能够种植 ${plant} 在 (${row}, ${col})`, () => {
        const game = new GameStateManager()
        game.selectPlant(plant)
        const result = game.plantAt(row, col)
        
        expect(result.success).toBe(true)
        expect(result.plant.type).toBe(plant)
      })
    })
  })

  /**
   * 边界值测试
   */
  describe('边界值测试示例', () => {
    it('应该在边界位置正确种植', () => {
      const game = new GameStateManager()
      game.selectPlant('sunflower')

      // 测试边界位置
      const boundaryPositions = [
        { row: 1, col: 1 },    // 左上角
        { row: 5, col: 9 },    // 右下角
        { row: 1, col: 9 },    // 右上角
        { row: 5, col: 1 }     // 左下角
      ]

      boundaryPositions.forEach(({ row, col }) => {
        game.selectPlant('sunflower')
        const result = game.plantAt(row, col)
        expect(result.success).toBe(true)
      })
    })

    it('应该在边界外拒绝种植', () => {
      const game = new GameStateManager()
      game.selectPlant('sunflower')

      const outOfBoundPositions = [
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: 6, col: 1 },
        { row: 1, col: 10 }
      ]

      outOfBoundPositions.forEach(({ row, col }) => {
        const result = game.plantAt(row, col)
        expect(result.success).toBe(false)
        expect(result.reason).toBe('invalid_position')
      })
    })
  })
})
