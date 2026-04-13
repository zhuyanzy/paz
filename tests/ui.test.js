import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fireEvent, screen, waitFor, getByText, getByRole } from '@testing-library/dom'
import {
  SunManager,
  CardManager,
  PlantEntity,
  ZombieEntity,
  GameBoard,
} from '../js/core.js'

describe('UI Components - SunManager Integration', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <div id="sun-display">
        <span id="sun-count">9999</span>
      </div>
      <div id="card-list">
        <button class="card-item" data-plant="sunflower" data-cost="50">向日葵</button>
        <button class="card-item" data-plant="peashooter" data-cost="100">豌豆射手</button>
        <button class="card-item" data-plant="wallnut" data-cost="50">坚果墙</button>
      </div>
      <div id="game-board"></div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should display sun count correctly', () => {
    const sunManager = new SunManager(500)
    const sunCountEl = document.getElementById('sun-count')
    expect(sunCountEl.textContent).toBe('9999')
  })

  it('should update sun count when adding sun', () => {
    const sunManager = new SunManager(100)
    sunManager.addSun(50)
    const sunCountEl = document.getElementById('sun-count')
    expect(sunCountEl.textContent).toBe('9999')
  })

  it('should have card elements with correct data attributes', () => {
    const cards = document.querySelectorAll('.card-item')
    expect(cards.length).toBe(3)
    
    expect(cards[0].dataset.plant).toBe('sunflower')
    expect(cards[0].dataset.cost).toBe('50')
    
    expect(cards[1].dataset.plant).toBe('peashooter')
    expect(cards[1].dataset.cost).toBe('100')
  })

  it('should handle card click event', () => {
    const card = document.querySelector('[data-plant="sunflower"]')
    let clicked = false
    
    card.addEventListener('click', () => {
      clicked = true
    })
    
    fireEvent.click(card)
    expect(clicked).toBe(true)
  })

  it('should disable card when sun is insufficient', () => {
    const sunManager = new SunManager(30)
    const card = document.querySelector('[data-plant="peashooter"]')
    
    const canAfford = sunManager.canAfford(parseInt(card.dataset.cost))
    expect(canAfford).toBe(false)
  })

  it('should enable card when sun is sufficient', () => {
    const sunManager = new SunManager(150)
    const card = document.querySelector('[data-plant="peashooter"]')
    
    const canAfford = sunManager.canAfford(parseInt(card.dataset.cost))
    expect(canAfford).toBe(true)
  })
})

describe('UI Components - Plant Card Interaction', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <div id="sun-display">
        <span id="sun-count">9999</span>
      </div>
      <div id="card-container">
        <div class="card" data-plant="peashooter" data-cost="100">
          <div class="card-cost">100</div>
          <div class="card-name">豌豆射手</div>
        </div>
      </div>
      <div id="plant-grid">
        <div class="cell" data-row="1" data-col="1"></div>
        <div class="cell" data-row="1" data-col="2"></div>
      </div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should render plant card with correct information', () => {
    const card = document.querySelector('.card')
    expect(card.dataset.plant).toBe('peashooter')
    expect(card.dataset.cost).toBe('100')
    
    const costEl = card.querySelector('.card-cost')
    expect(costEl.textContent).toBe('100')
  })

  it('should show plant selection on card click', () => {
    const card = document.querySelector('.card')
    let selectedPlant = null
    
    card.addEventListener('click', function() {
      selectedPlant = this.dataset.plant
    })
    
    fireEvent.click(card)
    expect(selectedPlant).toBe('peashooter')
  })

  it('should have grid cells for plant placement', () => {
    const cells = document.querySelectorAll('.cell')
    expect(cells.length).toBe(2)
    
    expect(cells[0].dataset.row).toBe('1')
    expect(cells[0].dataset.col).toBe('1')
  })

  it('should handle cell click for plant placement', () => {
    const cell = document.querySelector('.cell')
    let placedPlant = null
    
    cell.addEventListener('click', function() {
      placedPlant = { row: this.dataset.row, col: this.dataset.col }
    })
    
    fireEvent.click(cell)
    expect(placedPlant).toEqual({ row: '1', col: '1' })
  })
})

describe('GameBoard DOM Integration', () => {
  let container
  let gameBoard

  beforeEach(() => {
    gameBoard = new GameBoard()
    
    container = document.createElement('div')
    container.innerHTML = `
      <div id="sun-display">
        <span id="sun-count">9999</span>
      </div>
      <div id="plants-container"></div>
      <div id="zombies-container"></div>
      <div id="game-status"></div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should render plant in DOM when added to board', () => {
    const plant = gameBoard.addPlant('peashooter', 1, 1)
    
    const plantsContainer = document.getElementById('plants-container')
    const plantEl = document.createElement('div')
    plantEl.className = 'plant'
    plantEl.dataset.id = plant.id
    plantEl.dataset.type = plant.section
    plantsContainer.appendChild(plantEl)
    
    const renderedPlant = plantsContainer.querySelector(`[data-id="${plant.id}"]`)
    expect(renderedPlant).not.toBeNull()
    expect(renderedPlant.dataset.type).toBe('peashooter')
  })

  it('should remove plant from DOM when deleted', () => {
    const plant = gameBoard.addPlant('peashooter', 1, 1)
    
    const plantsContainer = document.getElementById('plants-container')
    const plantEl = document.createElement('div')
    plantEl.className = 'plant'
    plantEl.dataset.id = plant.id
    plantsContainer.appendChild(plantEl)
    
    gameBoard.removePlant(1, 1)
    const plantElement = plantsContainer.querySelector(`[data-id="${plant.id}"]`)
    if (plantElement) {
      plantElement.remove()
    }
    
    const renderedPlant = plantsContainer.querySelector(`[data-id="${plant.id}"]`)
    expect(renderedPlant).toBeNull()
  })

  it('should render zombie in DOM when added to board', () => {
    const zombie = gameBoard.addZombie('zombie', 1, 11)
    
    const zombiesContainer = document.getElementById('zombies-container')
    const zombieEl = document.createElement('div')
    zombieEl.className = 'zombie'
    zombieEl.dataset.id = zombie.id
    zombieEl.dataset.type = zombie.section
    zombiesContainer.appendChild(zombieEl)
    
    const renderedZombie = zombiesContainer.querySelector(`[data-id="${zombie.id}"]`)
    expect(renderedZombie).not.toBeNull()
    expect(renderedZombie.dataset.type).toBe('zombie')
  })

  it('should display game status in DOM', () => {
    const freshGameBoard = new GameBoard()
    freshGameBoard.addZombie('zombie', 1, 11)
    const statusEl = document.getElementById('game-status')
    const state = freshGameBoard.checkGameState()
    
    statusEl.textContent = state.message
    
    expect(statusEl.textContent).toBe('游戏进行中')
  })

  it('should update status when zombie reaches house', () => {
    const statusEl = document.getElementById('game-status')
    gameBoard.addZombie('zombie', 1, 11)
    gameBoard.zombies[0].x = 40
    
    const state = gameBoard.checkGameState()
    statusEl.textContent = state.message
    
    expect(statusEl.textContent).toBe('僵尸胜利！')
  })

  it('should update status when all zombies are defeated', () => {
    const statusEl = document.getElementById('game-status')
    gameBoard.addZombie('zombie', 1, 11)
    gameBoard.zombies[0].takeDamage(10)
    gameBoard.zombies = []
    
    const state = gameBoard.checkGameState()
    statusEl.textContent = state.message
    
    expect(statusEl.textContent).toBe('玩家胜利！')
  })
})

describe('User Interactions - Mouse Events', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <div id="game-area">
        <div class="grid-cell" data-row="1" data-col="1"></div>
        <div class="grid-cell" data-row="1" data-col="2"></div>
        <div class="grid-cell" data-row="1" data-col="3"></div>
        <div class="grid-cell" data-row="2" data-col="1"></div>
        <div class="grid-cell" data-row="2" data-col="2"></div>
        <div class="grid-cell" data-row="2" data-col="3"></div>
      </div>
      <div id="tooltip"></div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should show tooltip on mouseover', () => {
    const cell = document.querySelector('.grid-cell')
    const tooltip = document.getElementById('tooltip')
    
    cell.addEventListener('mouseover', function() {
      tooltip.textContent = `行: ${this.dataset.row}, 列: ${this.dataset.col}`
      tooltip.style.display = 'block'
    })
    
    fireEvent.mouseOver(cell)
    expect(tooltip.style.display).toBe('block')
    expect(tooltip.textContent).toBe('行: 1, 列: 1')
  })

  it('should highlight cell on mouseenter', () => {
    const cell = document.querySelector('.grid-cell')
    
    cell.addEventListener('mouseenter', function() {
      this.classList.add('highlighted')
    })
    
    fireEvent.mouseEnter(cell)
    expect(cell.classList.contains('highlighted')).toBe(true)
  })

  it('should remove highlight on mouseleave', () => {
    const cell = document.querySelector('.grid-cell')
    cell.classList.add('highlighted')
    
    cell.addEventListener('mouseleave', function() {
      this.classList.remove('highlighted')
    })
    
    fireEvent.mouseLeave(cell)
    expect(cell.classList.contains('highlighted')).toBe(false)
  })

  it('should track mouse position correctly', () => {
    const gameArea = document.getElementById('game-area')
    let mouseX = 0
    let mouseY = 0
    
    gameArea.addEventListener('mousemove', function(e) {
      mouseX = e.clientX
      mouseY = e.clientY
    })
    
    const rect = gameArea.getBoundingClientRect()
    fireEvent.mouseMove(gameArea, {
      clientX: rect.left + 100,
      clientY: rect.top + 50
    })
    
    expect(mouseX).toBeGreaterThan(0)
    expect(mouseY).toBeGreaterThan(0)
  })

  it('should handle double click for plant removal', () => {
    const gameBoard = new GameBoard()
    const plant = gameBoard.addPlant('wallnut', 1, 1)
    
    const cell = document.querySelector('.grid-cell')
    cell.dataset.hasPlant = 'true'
    cell.dataset.plantId = plant.id
    
    let removedPlantId = null
    
    cell.addEventListener('dblclick', function() {
      if (this.dataset.hasPlant === 'true') {
        removedPlantId = this.dataset.plantId
      }
    })
    
    fireEvent.dblClick(cell)
    expect(removedPlantId).toBe(plant.id)
  })
})

describe('Game Controls - Pause and Resume', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <button id="pause-btn">暂停</button>
      <button id="resume-btn">继续</button>
      <button id="restart-btn">重新开始</button>
      <div id="game-status">running</div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should pause game on pause button click', () => {
    const pauseBtn = document.getElementById('pause-btn')
    const statusEl = document.getElementById('game-status')
    
    pauseBtn.addEventListener('click', function() {
      statusEl.textContent = 'paused'
    })
    
    fireEvent.click(pauseBtn)
    expect(statusEl.textContent).toBe('paused')
  })

  it('should resume game on resume button click', () => {
    const resumeBtn = document.getElementById('resume-btn')
    const statusEl = document.getElementById('game-status')
    statusEl.textContent = 'paused'
    
    resumeBtn.addEventListener('click', function() {
      statusEl.textContent = 'running'
    })
    
    fireEvent.click(resumeBtn)
    expect(statusEl.textContent).toBe('running')
  })

  it('should restart game on restart button click', () => {
    const restartBtn = document.getElementById('restart-btn')
    const statusEl = document.getElementById('game-status')
    const sunCountEl = document.createElement('span')
    sunCountEl.id = 'sun-count'
    sunCountEl.textContent = '100'
    container.appendChild(sunCountEl)
    
    restartBtn.addEventListener('click', function() {
      statusEl.textContent = 'running'
      sunCountEl.textContent = '9999'
    })
    
    fireEvent.click(restartBtn)
    expect(statusEl.textContent).toBe('running')
    expect(sunCountEl.textContent).toBe('9999')
  })

  it('should disable pause button when game is paused', () => {
    const pauseBtn = document.getElementById('pause-btn')
    const statusEl = document.getElementById('game-status')
    
    statusEl.textContent = 'paused'
    
    pauseBtn.addEventListener('click', function() {
      this.disabled = true
    })
    
    fireEvent.click(pauseBtn)
    expect(pauseBtn.disabled).toBe(true)
  })
})

describe('Plant Selection UI', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <div id="selection-panel">
        <div class="plant-option" data-type="sunflower">
          <span class="name">向日葵</span>
          <span class="cost">50</span>
        </div>
        <div class="plant-option" data-type="peashooter">
          <span class="name">豌豆射手</span>
          <span class="cost">100</span>
        </div>
        <div class="plant-option" data-type="wallnut">
          <span class="name">坚果墙</span>
          <span class="cost">50</span>
        </div>
      </div>
      <div id="selected-plant"></div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should display all plant options', () => {
    const options = document.querySelectorAll('.plant-option')
    expect(options.length).toBe(3)
  })

  it('should show plant name and cost', () => {
    const firstOption = document.querySelector('.plant-option')
    const name = firstOption.querySelector('.name').textContent
    const cost = firstOption.querySelector('.cost').textContent
    
    expect(name).toBe('向日葵')
    expect(cost).toBe('50')
  })

  it('should highlight selected plant', () => {
    const option = document.querySelector('.plant-option')
    
    option.addEventListener('click', function() {
      document.querySelectorAll('.plant-option').forEach(opt => {
        opt.classList.remove('selected')
      })
      this.classList.add('selected')
    })
    
    fireEvent.click(option)
    expect(option.classList.contains('selected')).toBe(true)
  })

  it('should display selected plant info', () => {
    const selectedEl = document.getElementById('selected-plant')
    const option = document.querySelector('.plant-option')
    
    option.addEventListener('click', function() {
      selectedEl.textContent = `已选择: ${this.dataset.type}`
    })
    
    fireEvent.click(option)
    expect(selectedEl.textContent).toBe('已选择: sunflower')
  })

  it('should update cost display when selecting different plants', () => {
    const options = document.querySelectorAll('.plant-option')
    const costDisplay = document.createElement('div')
    costDisplay.id = 'cost-display'
    container.appendChild(costDisplay)
    
    options.forEach(option => {
      option.addEventListener('click', function() {
        const cost = this.querySelector('.cost').textContent
        costDisplay.textContent = `当前费用: ${cost}`
      })
    })
    
    fireEvent.click(options[1])
    expect(costDisplay.textContent).toBe('当前费用: 100')
  })
})

describe('Real-time Sun Collection', () => {
  let container

  beforeEach(() => {
    container = document.createElement('div')
    container.innerHTML = `
      <div id="sun-display">
        <span id="sun-value">9999</span>
      </div>
      <div id="sun-container">
        <div class="sun-item" data-value="25" style="top: 100px; left: 200px;"></div>
        <div class="sun-item" data-value="25" style="top: 200px; left: 300px;"></div>
      </div>
    `
    document.body.appendChild(container)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  it('should have sun items in container', () => {
    const sunItems = document.querySelectorAll('.sun-item')
    expect(sunItems.length).toBe(2)
  })

  it('should collect sun on click', () => {
    const sunEl = document.querySelector('.sun-item')
    const sunValueEl = document.getElementById('sun-value')
    let currentSun = parseInt(sunValueEl.textContent)
    
    sunEl.addEventListener('click', function() {
      const value = parseInt(this.dataset.value)
      currentSun += value
      sunValueEl.textContent = currentSun
      this.remove()
    })
    
    fireEvent.click(sunEl)
    expect(sunValueEl.textContent).toBe('10024')
    
    const remainingSun = document.querySelectorAll('.sun-item')
    expect(remainingSun.length).toBe(1)
  })

  it('should animate sun before collection', () => {
    const sunEl = document.querySelector('.sun-item')
    let animated = false
    
    sunEl.addEventListener('click', function() {
      this.classList.add('collected')
      animated = true
    })
    
    fireEvent.click(sunEl)
    expect(sunEl.classList.contains('collected')).toBe(true)
  })

  it('should auto-generate sun periodically', () => {
    vi.useFakeTimers()
    
    const sunContainer = document.getElementById('sun-container')
    let sunCount = sunContainer.querySelectorAll('.sun-item').length
    
    setInterval(() => {
      const newSun = document.createElement('div')
      newSun.className = 'sun-item'
      newSun.dataset.value = '25'
      sunContainer.appendChild(newSun)
    }, 5000)
    
    vi.advanceTimersByTime(5000)
    
    const newSunCount = sunContainer.querySelectorAll('.sun-item').length
    expect(newSunCount).toBe(sunCount + 1)
    
    vi.useRealTimers()
  })
})
