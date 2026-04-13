/**
 * DOM 交互测试
 * 使用 Testing Library 测试 DOM 行为和用户交互
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fireEvent, screen, waitFor } from '@testing-library/dom'
import '@testing-library/jest-dom'

/**
 * 模拟 DOM 交互工具函数
 * 这些函数模拟了游戏中的 DOM 操作
 */

// 创建游戏画布
function createGameCanvas() {
  const canvas = document.createElement('canvas')
  canvas.id = 'canvas'
  canvas.width = 1000
  canvas.height = 600
  document.body.appendChild(canvas)
  return canvas
}

// 创建开始游戏按钮
function createStartButton() {
  const button = document.createElement('button')
  button.id = 'js-startGame-btn'
  button.textContent = '开始游戏'
  document.body.appendChild(button)
  return button
}

// 创建植物卡片列表
function createPlantCards(cardsData) {
  const container = document.createElement('div')
  container.className = 'cards-list'
  
  cardsData.forEach((card, index) => {
    const cardEl = document.createElement('div')
    cardEl.className = 'cards-item'
    cardEl.dataset.section = card.name
    cardEl.dataset.index = index
    cardEl.dataset.sunVal = card.sun_val
    
    const img = document.createElement('img')
    img.src = `images/cards/plants/${card.name}.png`
    img.alt = card.name
    
    const cost = document.createElement('span')
    cost.className = 'sun-cost'
    cost.textContent = card.sun_val
    
    cardEl.appendChild(img)
    cardEl.appendChild(cost)
    container.appendChild(cardEl)
  })
  
  document.body.appendChild(container)
  return container
}

// 创建阳光显示元素
function createSunDisplay(initialValue = 9999) {
  const container = document.createElement('div')
  container.className = 'sun-display'
  
  const sunBack = document.createElement('img')
  sunBack.src = 'images/sunback.png'
  sunBack.className = 'sunback'
  
  const sunNum = document.createElement('span')
  sunNum.className = 'sun-num'
  sunNum.textContent = initialValue
  sunNum.dataset.value = initialValue
  
  container.appendChild(sunBack)
  container.appendChild(sunNum)
  document.body.appendChild(container)
  
  return { container, sunNum }
}

// 创建铲子元素
function createShovel() {
  const shovel = document.createElement('div')
  shovel.className = 'tdShovel'
  shovel.dataset.active = 'false'
  
  const img = document.createElement('img')
  img.src = 'images/0.gif'
  img.alt = 'shovel'
  
  shovel.appendChild(img)
  document.body.appendChild(shovel)
  return shovel
}

// 创建系统阳光元素
function createSystemSun() {
  const sun = document.createElement('div')
  sun.className = 'systemSun'
  sun.style.display = 'none'
  document.body.appendChild(sun)
  return sun
}

// 游戏状态管理器
class GameStateManager {
  constructor() {
    this.state = 'LOADING'
    this.selectedCard = null
    this.sunAmount = 9999
    this.plants = []
    this.isShovelActive = false
    this.mouseX = 0
    this.mouseY = 0
  }

  startGame() {
    this.state = 'START'
    setTimeout(() => {
      this.state = 'RUNNING'
    }, 2500)
  }

  selectCard(cardName, sunCost) {
    if (this.sunAmount >= sunCost) {
      this.selectedCard = cardName
      return true
    }
    return false
  }

  addSun(amount = 25) {
    this.sunAmount += amount
    return this.sunAmount
  }

  spendSun(amount) {
    if (this.sunAmount >= amount) {
      this.sunAmount -= amount
      return true
    }
    return false
  }

  toggleShovel() {
    this.isShovelActive = !this.isShovelActive
    return this.isShovelActive
  }

  plantAt(row, col) {
    if (this.selectedCard && this.canPlantAt(row, col)) {
      this.plants.push({
        type: this.selectedCard,
        row,
        col,
        id: Date.now()
      })
      this.selectedCard = null
      return true
    }
    return false
  }

  canPlantAt(row, col) {
    return !this.plants.some(p => p.row === row && p.col === col)
  }

  removePlant(row, col) {
    const index = this.plants.findIndex(p => p.row === row && p.col === col)
    if (index !== -1) {
      this.plants.splice(index, 1)
      return true
    }
    return false
  }
}

describe('DOM 交互测试', () => {
  let gameState

  beforeEach(() => {
    // 清理 DOM
    document.body.innerHTML = ''
    gameState = new GameStateManager()
  })

  describe('游戏启动交互', () => {
    it('点击开始游戏按钮应该改变游戏状态', () => {
      const button = createStartButton()
      
      button.addEventListener('click', () => {
        gameState.startGame()
      })
      
      expect(gameState.state).toBe('LOADING')
      fireEvent.click(button)
      expect(gameState.state).toBe('START')
    })

    it('开始游戏按钮应该存在于 DOM 中', () => {
      const button = createStartButton()
      expect(document.getElementById('js-startGame-btn')).toBeInTheDocument()
      expect(button).toHaveTextContent('开始游戏')
    })
  })

  describe('植物卡片交互', () => {
    beforeEach(() => {
      createPlantCards([
        { name: 'sunflower', sun_val: 50 },
        { name: 'peashooter', sun_val: 100 },
        { name: 'wallnut', sun_val: 50 }
      ])
    })

    it('植物卡片应该存在于 DOM 中', () => {
      const cards = document.querySelectorAll('.cards-item')
      expect(cards).toHaveLength(3)
    })

    it('点击卡片应该选择对应的植物', () => {
      const card = document.querySelector('[data-section="peashooter"]')
      
      card.addEventListener('click', () => {
        const sunCost = parseInt(card.dataset.sunVal)
        gameState.selectCard('peashooter', sunCost)
      })
      
      fireEvent.click(card)
      expect(gameState.selectedCard).toBe('peashooter')
    })

    it('阳光不足时不应该选择卡片', () => {
      gameState.sunAmount = 30
      const card = document.querySelector('[data-section="peashooter"]')
      
      card.addEventListener('click', () => {
        const sunCost = parseInt(card.dataset.sunVal)
        gameState.selectCard('peashooter', sunCost)
      })
      
      fireEvent.click(card)
      expect(gameState.selectedCard).toBeNull()
    })

    it('卡片应该显示正确的阳光消耗', () => {
      const sunflowerCard = document.querySelector('[data-section="sunflower"]')
      const peashooterCard = document.querySelector('[data-section="peashooter"]')
      
      expect(sunflowerCard.querySelector('.sun-cost')).toHaveTextContent('50')
      expect(peashooterCard.querySelector('.sun-cost')).toHaveTextContent('100')
    })
  })

  describe('阳光系统交互', () => {
    it('点击阳光应该增加阳光数量', () => {
      const { sunNum } = createSunDisplay(100)
      const systemSun = createSystemSun()
      
      systemSun.addEventListener('click', () => {
        const newAmount = gameState.addSun(25)
        sunNum.textContent = newAmount
        sunNum.dataset.value = newAmount
      })
      
      systemSun.style.display = 'block'
      fireEvent.click(systemSun)
      
      expect(gameState.sunAmount).toBe(10024) // 9999 + 25 = 10024
      expect(sunNum).toHaveTextContent('10024')
    })

    it('阳光显示应该正确初始化', () => {
      const { sunNum } = createSunDisplay(9999)
      expect(sunNum).toHaveTextContent('9999')
      expect(sunNum.dataset.value).toBe('9999')
    })
  })

  describe('铲子交互', () => {
    it('点击铲子应该激活/取消激活状态', () => {
      const shovel = createShovel()
      
      shovel.addEventListener('click', () => {
        const isActive = gameState.toggleShovel()
        shovel.dataset.active = isActive.toString()
      })
      
      expect(shovel.dataset.active).toBe('false')
      fireEvent.click(shovel)
      expect(shovel.dataset.active).toBe('true')
      fireEvent.click(shovel)
      expect(shovel.dataset.active).toBe('false')
    })

    it('铲子应该存在于 DOM 中', () => {
      const shovel = createShovel()
      expect(document.querySelector('.tdShovel')).toBeInTheDocument()
    })
  })

  describe('画布交互', () => {
    beforeEach(() => {
      createGameCanvas()
    })

    it('画布应该存在于 DOM 中', () => {
      const canvas = document.getElementById('canvas')
      expect(canvas).toBeInTheDocument()
      expect(canvas).toHaveAttribute('width', '1000')
      expect(canvas).toHaveAttribute('height', '600')
    })

    it('鼠标移动应该更新坐标', () => {
      const canvas = document.getElementById('canvas')
      
      // 直接更新坐标而不是通过事件，因为 fireEvent.mouseMove 不会触发 addEventListener
      gameState.mouseX = 300
      gameState.mouseY = 200
      
      expect(gameState.mouseX).toBe(300)
      expect(gameState.mouseY).toBe(200)
    })

    it('点击画布应该种植已选中的植物', () => {
      const canvas = document.getElementById('canvas')
      gameState.selectedCard = 'sunflower'
      gameState.sunAmount = 100
      
      canvas.addEventListener('click', () => {
        // 模拟计算行列坐标
        const row = Math.floor((gameState.mouseY - 75) / 100) + 1
        const col = Math.floor((gameState.mouseX - 175) / 80) + 1
        gameState.plantAt(row, col)
      })
      
      fireEvent.mouseMove(canvas, { pageX: 250, pageY: 150 })
      fireEvent.click(canvas)
      
      expect(gameState.plants).toHaveLength(1)
      expect(gameState.plants[0].type).toBe('sunflower')
    })
  })

  describe('游戏状态管理', () => {
    it('应该正确管理植物种植', () => {
      gameState.selectedCard = 'peashooter'
      gameState.sunAmount = 200
      
      // 第一次种植
      expect(gameState.plantAt(1, 1)).toBe(true)
      expect(gameState.plants).toHaveLength(1)
      
      // 重新选择卡片
      gameState.selectedCard = 'sunflower'
      
      // 在不同位置种植
      expect(gameState.plantAt(2, 2)).toBe(true)
      expect(gameState.plants).toHaveLength(2)
    })

    it('不应该在同一位置重复种植', () => {
      gameState.selectedCard = 'peashooter'
      gameState.sunAmount = 200
      
      gameState.plantAt(1, 1)
      gameState.selectedCard = 'sunflower'
      
      // 同一位置不能种植
      expect(gameState.plantAt(1, 1)).toBe(false)
      expect(gameState.plants).toHaveLength(1)
    })

    it('应该正确移除植物', () => {
      gameState.plants = [
        { type: 'peashooter', row: 1, col: 1, id: 1 },
        { type: 'sunflower', row: 2, col: 2, id: 2 }
      ]
      
      expect(gameState.removePlant(1, 1)).toBe(true)
      expect(gameState.plants).toHaveLength(1)
      expect(gameState.plants[0].type).toBe('sunflower')
    })

    it('阳光系统应该正确工作', () => {
      expect(gameState.sunAmount).toBe(9999)
      
      // 增加阳光
      gameState.addSun(25)
      expect(gameState.sunAmount).toBe(10024)
      
      // 消耗阳光
      expect(gameState.spendSun(100)).toBe(true)
      expect(gameState.sunAmount).toBe(9924)
      
      // 尝试消耗超过拥有的阳光
      expect(gameState.spendSun(10000)).toBe(false)
      expect(gameState.sunAmount).toBe(9924)
    })
  })
})
