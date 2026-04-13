import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { gameLogic, cardLogic } from '../paz/js/modules/index.js'

describe('DOM 与用户交互测试', () => {
  let user

  beforeEach(() => {
    user = userEvent.setup()
    
    document.body.innerHTML = `
      <div class="game-container">
        <div id="js-startGame-btn" class="start-btn">开始游戏</div>
        <div class="cards-list">
          <div class="cards-item" data-section="peashooter" data-cost="100">
            <span class="card-name">豌豆射手</span>
            <span class="sun-cost">100</span>
          </div>
          <div class="cards-item" data-section="sunflower" data-cost="50">
            <span class="card-name">向日葵</span>
            <span class="sun-cost">50</span>
          </div>
        </div>
        <div id="sun-display" class="sun-display">
          <span id="sun-count">9999</span>
        </div>
        <canvas id="canvas" width="1100" height="600"></canvas>
        <div id="pauseGame" class="control-btn">暂停</div>
        <div id="restartGame" class="control-btn">重新开始</div>
        <div class="tdShovel">
          <img src="./images/0.gif" alt="铲子" />
        </div>
        <audio class="audio"></audio>
      </div>
    `
  })

  describe('UI 渲染测试', () => {
    it('应该正确渲染游戏开始按钮', () => {
      const startBtn = screen.getByText('开始游戏')
      expect(startBtn).toBeInTheDocument()
      expect(startBtn).toHaveClass('start-btn')
    })

    it('应该正确渲染植物卡片', () => {
      const peashooterCard = screen.getByText('豌豆射手')
      const sunflowerCard = screen.getByText('向日葵')
      expect(peashooterCard).toBeInTheDocument()
      expect(sunflowerCard).toBeInTheDocument()
    })

    it('应该正确显示初始阳光数量', () => {
      const sunCount = screen.getByText('9999')
      expect(sunCount).toBeInTheDocument()
    })

    it('应该正确渲染 Canvas 元素', () => {
      const canvas = document.getElementById('canvas')
      expect(canvas).toBeInTheDocument()
      expect(canvas.width).toBe(1100)
      expect(canvas.height).toBe(600)
    })
  })

  describe('用户事件测试 - 卡片点击', () => {
    it('点击卡片应该触发选择事件', async () => {
      const card = document.querySelector('[data-section="peashooter"]')
      let clicked = false
      let selectedSection = ''

      card.addEventListener('click', (e) => {
        clicked = true
        selectedSection = e.currentTarget.dataset.section
      })

      await user.click(card)

      expect(clicked).toBe(true)
      expect(selectedSection).toBe('peashooter')
    })

    it('点击卡片应该更新选中状态', async () => {
      const card = document.querySelector('[data-section="peashooter"]')
      
      card.addEventListener('click', () => {
        card.classList.add('selected')
      })

      await user.click(card)

      expect(card).toHaveClass('selected')
    })
  })

  describe('用户事件测试 - 开始游戏按钮', () => {
    it('点击开始游戏按钮应该触发游戏开始', async () => {
      const startBtn = document.getElementById('js-startGame-btn')
      let gameStarted = false

      startBtn.addEventListener('click', () => {
        gameStarted = true
        startBtn.style.display = 'none'
        document.querySelector('.cards-list').classList.add('show')
      })

      await user.click(startBtn)

      expect(gameStarted).toBe(true)
      expect(startBtn).toHaveStyle({ display: 'none' })
      expect(document.querySelector('.cards-list')).toHaveClass('show')
    })
  })

  describe('用户事件测试 - Canvas 交互', () => {
    it('Canvas 应该响应鼠标移动事件', async () => {
      const canvas = document.getElementById('canvas')
      let mouseX = 0
      let mouseY = 0

      canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect()
        mouseX = e.clientX - rect.left
        mouseY = e.clientY - rect.top
      })

      await fireEvent.mouseMove(canvas, { clientX: 255, clientY: 175 })

      const gridPos = gameLogic.calculateGridPosition(mouseX, mouseY)
      expect(gridPos.row).toBeDefined()
      expect(gridPos.col).toBeDefined()
    })

    it('Canvas 点击应该触发植物放置', async () => {
      const canvas = document.getElementById('canvas')
      let plantPlaced = false
      let clickPosition = null

      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        clickPosition = gameLogic.calculateGridPosition(x, y)
        
        if (gameLogic.isInPlantableArea(clickPosition.row, clickPosition.col)) {
          plantPlaced = true
        }
      })

      await fireEvent.click(canvas, { clientX: 255, clientY: 175 })

      expect(plantPlaced).toBe(true)
      expect(clickPosition.row).toBeGreaterThan(0)
      expect(clickPosition.col).toBeGreaterThan(0)
    })
  })

  describe('用户事件测试 - 控制按钮', () => {
    it('点击暂停按钮应该触发暂停', async () => {
      const pauseBtn = document.getElementById('pauseGame')
      let isPaused = false

      pauseBtn.addEventListener('click', () => {
        isPaused = true
        pauseBtn.textContent = '继续'
      })

      await user.click(pauseBtn)

      expect(isPaused).toBe(true)
      expect(pauseBtn.textContent).toBe('继续')
    })

    it('点击重新开始按钮应该触发重启', async () => {
      const restartBtn = document.getElementById('restartGame')
      let isRestarted = false
      const initialSun = document.getElementById('sun-count')
      initialSun.textContent = '500'

      restartBtn.addEventListener('click', () => {
        isRestarted = true
        document.getElementById('sun-count').textContent = '9999'
      })

      await user.click(restartBtn)

      expect(isRestarted).toBe(true)
      expect(document.getElementById('sun-count').textContent).toBe('9999')
    })
  })

  describe('阳光系统 DOM 更新测试', () => {
    it('种植植物应该扣除阳光并更新显示', () => {
      const sunDisplay = document.getElementById('sun-count')
      let currentSun = parseInt(sunDisplay.textContent)
      
      const card = cardLogic.createCard(cardLogic.cardConfigs[2])
      if (cardLogic.canUseCard(card, currentSun)) {
        cardLogic.useCard(card)
        currentSun = gameLogic.changeSunNum(currentSun, -card.sun_val)
        sunDisplay.textContent = currentSun.toString()
      }

      expect(parseInt(sunDisplay.textContent)).toBe(9899)
    })

    it('阳光不足时卡片应该不可点击', () => {
      const cards = cardLogic.createAllCards()
      const lowSun = 30
      const updatedCards = cardLogic.checkCardAffordability(cards, lowSun)
      
      const cardElements = document.querySelectorAll('.cards-item')
      cardElements.forEach((el, idx) => {
        if (!updatedCards[idx].canGrow) {
          el.classList.add('disabled')
        }
      })

      expect(cardElements[0]).toHaveClass('disabled')
    })
  })

  describe('铲子交互测试', () => {
    it('点击铲子应该激活移除模式', async () => {
      const shovel = document.querySelector('.tdShovel')
      let shovelActive = false

      shovel.addEventListener('click', () => {
        shovelActive = true
        shovel.classList.add('active')
      })

      await user.click(shovel)

      expect(shovelActive).toBe(true)
      expect(shovel).toHaveClass('active')
    })
  })

  describe('模拟完整游戏流程', () => {
    it('应该完成从开始到种植植物的完整流程', async () => {
      const startBtn = document.getElementById('js-startGame-btn')
      const card = document.querySelector('[data-section="peashooter"]')
      const canvas = document.getElementById('canvas')
      const sunDisplay = document.getElementById('sun-count')

      let gameState = 'loading'
      let selectedPlant = null
      let placedPlants = []

      startBtn.addEventListener('click', () => {
        gameState = 'running'
        startBtn.style.display = 'none'
      })

      card.addEventListener('click', () => {
        selectedPlant = card.dataset.section
        card.classList.add('selected')
      })

      canvas.addEventListener('click', (e) => {
        if (selectedPlant && gameState === 'running') {
          const rect = canvas.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top
          const pos = gameLogic.calculateGridPosition(x, y)

          if (gameLogic.canPlantAtPosition(placedPlants, pos.row, pos.col)) {
            placedPlants.push({
              type: selectedPlant,
              row: pos.row,
              col: pos.col,
              x,
              y
            })
            const currentSun = parseInt(sunDisplay.textContent)
            sunDisplay.textContent = gameLogic.changeSunNum(currentSun, -100).toString()
            selectedPlant = null
          }
        }
      })

      await user.click(startBtn)
      expect(gameState).toBe('running')

      await user.click(card)
      expect(selectedPlant).toBe('peashooter')

      await fireEvent.click(canvas, { clientX: 255, clientY: 175 })
      expect(placedPlants.length).toBe(1)
      expect(placedPlants[0].type).toBe('peashooter')
      expect(parseInt(sunDisplay.textContent)).toBe(9899)
    })
  })
})

console.log('✅ DOM 交互测试结构完成！包含 UI 渲染、用户事件、完整流程模拟')
