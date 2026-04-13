import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  GameConfig,
  PlantTypes,
  ZombieTypes,
  calculateGridPosition,
  isValidGridPosition,
  calculatePixelPosition,
  SunManager,
  CardManager,
  PlantEntity,
  ZombieEntity,
  GameBoard,
  CollisionDetector,
} from '../js/core.js'

describe('GameConfig', () => {
  it('should have correct grid dimensions', () => {
    expect(GameConfig.GRID_ROWS).toBe(5)
    expect(GameConfig.GRID_COLS).toBe(9)
  })

  it('should have correct cell dimensions', () => {
    expect(GameConfig.CELL_WIDTH).toBe(80)
    expect(GameConfig.CELL_HEIGHT).toBe(100)
  })

  it('should have correct offset values', () => {
    expect(GameConfig.GRID_OFFSET_X).toBe(175)
    expect(GameConfig.GRID_OFFSET_Y).toBe(75)
  })
})

describe('PlantTypes', () => {
  it('should have sunflower configuration', () => {
    expect(PlantTypes.sunflower).toBeDefined()
    expect(PlantTypes.sunflower.sunCost).toBe(50)
    expect(PlantTypes.sunflower.canShoot).toBe(false)
  })

  it('should have peashooter configuration', () => {
    expect(PlantTypes.peashooter).toBeDefined()
    expect(PlantTypes.peashooter.sunCost).toBe(100)
    expect(PlantTypes.peashooter.canShoot).toBe(true)
  })

  it('should have wallnut with higher life', () => {
    expect(PlantTypes.wallnut.life).toBeGreaterThan(PlantTypes.peashooter.life)
  })
})

describe('ZombieTypes', () => {
  it('should have basic zombie configuration', () => {
    expect(ZombieTypes.zombie).toBeDefined()
    expect(ZombieTypes.zombie.life).toBe(10)
    expect(ZombieTypes.zombie.attack).toBe(1)
  })
})

describe('calculateGridPosition', () => {
  it('should calculate correct grid position for valid coordinates', () => {
    const result = calculateGridPosition(255, 125)
    expect(result.row).toBe(1)
    expect(result.col).toBe(2)
  })

  it('should calculate correct grid position for middle cell', () => {
    const result = calculateGridPosition(415, 225)
    expect(result.row).toBe(2)
    expect(result.col).toBe(4)
  })

  it('should handle edge positions', () => {
    const result = calculateGridPosition(815, 475)
    expect(result.row).toBe(5)
    expect(result.col).toBe(9)
  })
})

describe('isValidGridPosition', () => {
  it('should return true for valid positions', () => {
    expect(isValidGridPosition(1, 1)).toBe(true)
    expect(isValidGridPosition(5, 9)).toBe(true)
    expect(isValidGridPosition(3, 5)).toBe(true)
  })

  it('should return false for invalid positions', () => {
    expect(isValidGridPosition(0, 1)).toBe(false)
    expect(isValidGridPosition(6, 1)).toBe(false)
    expect(isValidGridPosition(1, 0)).toBe(false)
    expect(isValidGridPosition(1, 10)).toBe(false)
  })
})

describe('calculatePixelPosition', () => {
  it('should calculate correct pixel position', () => {
    const result = calculatePixelPosition(1, 1, 250, 92)
    expect(result.x).toBe(250)
    expect(result.y).toBe(92)
  })

  it('should calculate correct pixel position for second column', () => {
    const result = calculatePixelPosition(1, 2, 250, 92)
    expect(result.x).toBe(330)
    expect(result.y).toBe(92)
  })

  it('should calculate correct pixel position for second row', () => {
    const result = calculatePixelPosition(2, 1, 250, 92)
    expect(result.x).toBe(250)
    expect(result.y).toBe(192)
  })
})

describe('SunManager', () => {
  let sunManager

  beforeEach(() => {
    sunManager = new SunManager(100)
  })

  it('should initialize with correct sun count', () => {
    expect(sunManager.getSunCount()).toBe(100)
  })

  it('should add sun correctly', () => {
    sunManager.addSun(50)
    expect(sunManager.getSunCount()).toBe(150)
  })

  it('should add default sun value when no amount specified', () => {
    sunManager.addSun()
    expect(sunManager.getSunCount()).toBe(125)
  })

  it('should subtract sun correctly', () => {
    const result = sunManager.subtractSun(30)
    expect(result).toBe(true)
    expect(sunManager.getSunCount()).toBe(70)
  })

  it('should not subtract when insufficient sun', () => {
    const result = sunManager.subtractSun(150)
    expect(result).toBe(false)
    expect(sunManager.getSunCount()).toBe(100)
  })

  it('should check affordability correctly', () => {
    expect(sunManager.canAfford(50)).toBe(true)
    expect(sunManager.canAfford(150)).toBe(false)
  })

  it('should reset sun count', () => {
    sunManager.addSun(50)
    sunManager.reset(200)
    expect(sunManager.getSunCount()).toBe(200)
  })
})

describe('CardManager', () => {
  let cardManager

  beforeEach(() => {
    cardManager = new CardManager()
  })

  it('should add card correctly', () => {
    const card = cardManager.addCard('sunflower', 50, 5000)
    expect(card.name).toBe('sunflower')
    expect(card.sunCost).toBe(50)
    expect(card.canClick).toBe(true)
  })

  it('should use card and start cooldown', () => {
    vi.useFakeTimers()
    const card = cardManager.addCard('peashooter', 100, 3000)
    
    const result = cardManager.useCard(card.id)
    expect(result).toBe(true)
    expect(card.canClick).toBe(false)
    
    vi.advanceTimersByTime(1500)
    expect(card.cooldownRemaining).toBe(1500)
    
    vi.advanceTimersByTime(1500)
    expect(card.canClick).toBe(true)
    
    vi.useRealTimers()
  })

  it('should not use card when already on cooldown', () => {
    const card = cardManager.addCard('peashooter', 100, 5000)
    cardManager.useCard(card.id)
    
    const result = cardManager.useCard(card.id)
    expect(result).toBe(false)
  })

  it('should get card by id', () => {
    cardManager.addCard('sunflower', 50, 5000)
    const card = cardManager.getCardById(0)
    expect(card).toBeDefined()
    expect(card.name).toBe('sunflower')
  })

  it('should return undefined for non-existent card', () => {
    const card = cardManager.getCardById(999)
    expect(card).toBeUndefined()
  })
})

describe('PlantEntity', () => {
  let plant

  beforeEach(() => {
    plant = new PlantEntity('peashooter', 1, 1, 250, 92)
  })

  it('should initialize with correct properties', () => {
    expect(plant.type).toBe('plant')
    expect(plant.section).toBe('peashooter')
    expect(plant.row).toBe(1)
    expect(plant.col).toBe(1)
    expect(plant.life).toBe(3)
    expect(plant.canShoot).toBe(true)
    expect(plant.isDel).toBe(false)
  })

  it('should take damage correctly', () => {
    plant.takeDamage(1)
    expect(plant.life).toBe(2)
    expect(plant.isHurt).toBe(true)
    expect(plant.isDel).toBe(false)
  })

  it('should be marked as deleted when life reaches zero', () => {
    plant.takeDamage(3)
    expect(plant.life).toBe(0)
    expect(plant.isDel).toBe(true)
  })

  it('should heal correctly', () => {
    plant.takeDamage(2)
    plant.heal(1)
    expect(plant.life).toBe(2)
  })

  it('should not heal beyond max life', () => {
    plant.heal(10)
    expect(plant.life).toBe(plant.maxLife)
  })

  it('should shoot bullet when canShoot is true', () => {
    const bullet = plant.shoot()
    expect(bullet).not.toBeNull()
    expect(bullet.damage).toBe(1)
    expect(plant.bullets.length).toBe(1)
  })

  it('should not shoot when canShoot is false', () => {
    const sunflower = new PlantEntity('sunflower', 1, 1, 250, 92)
    const bullet = sunflower.shoot()
    expect(bullet).toBeNull()
  })

  it('should update bullets and remove out-of-bounds ones', () => {
    plant.shoot()
    plant.bullets[0].x = 1000
    plant.updateBullets(1400)
    expect(plant.bullets.length).toBe(0)
  })

  it('should calculate life percentage correctly', () => {
    expect(plant.getLifePercentage()).toBe(100)
    plant.takeDamage(1)
    expect(plant.getLifePercentage()).toBeCloseTo(66.67, 1)
  })
})

describe('ZombieEntity', () => {
  let zombie

  beforeEach(() => {
    zombie = new ZombieEntity('zombie', 1, 11, 800, 92)
  })

  it('should initialize with correct properties', () => {
    expect(zombie.type).toBe('zombie')
    expect(zombie.section).toBe('zombie')
    expect(zombie.row).toBe(1)
    expect(zombie.life).toBe(10)
    expect(zombie.attack).toBe(1)
    expect(zombie.canMove).toBe(true)
  })

  it('should take damage correctly', () => {
    zombie.takeDamage(5)
    expect(zombie.life).toBe(5)
    expect(zombie.isDel).toBe(false)
  })

  it('should be marked as deleted when life reaches zero', () => {
    zombie.takeDamage(10)
    expect(zombie.life).toBe(0)
    expect(zombie.isDel).toBe(true)
  })

  it('should move correctly', () => {
    const initialX = zombie.x
    zombie.move()
    expect(zombie.x).toBeLessThan(initialX)
  })

  it('should not move when canMove is false', () => {
    zombie.canMove = false
    const initialX = zombie.x
    zombie.move()
    expect(zombie.x).toBe(initialX)
  })

  it('should attack plant correctly', () => {
    const plant = new PlantEntity('peashooter', 1, 1, 250, 92)
    const result = zombie.attackPlant(plant)
    expect(zombie.state).toBe('attack')
    expect(zombie.canMove).toBe(false)
    expect(plant.life).toBe(2)
  })

  it('should not attack plant in different row', () => {
    const plant = new PlantEntity('peashooter', 2, 1, 250, 92)
    zombie.attackPlant(plant)
    expect(zombie.state).toBe('idle')
  })

  it('should detect reaching house', () => {
    zombie.x = 40
    expect(zombie.hasReachedHouse()).toBe(true)
  })

  it('should not detect reaching house when far', () => {
    zombie.x = 100
    expect(zombie.hasReachedHouse()).toBe(false)
  })
})

describe('GameBoard', () => {
  let gameBoard

  beforeEach(() => {
    gameBoard = new GameBoard()
  })

  it('should initialize with empty arrays', () => {
    expect(gameBoard.plants).toEqual([])
    expect(gameBoard.zombies).toEqual([])
  })

  it('should add plant correctly', () => {
    const plant = gameBoard.addPlant('peashooter', 1, 1)
    expect(plant).not.toBeNull()
    expect(gameBoard.plants.length).toBe(1)
  })

  it('should not add plant at invalid position', () => {
    const plant = gameBoard.addPlant('peashooter', 0, 1)
    expect(plant).toBeNull()
  })

  it('should not add plant at occupied position', () => {
    gameBoard.addPlant('peashooter', 1, 1)
    const plant = gameBoard.addPlant('sunflower', 1, 1)
    expect(plant).toBeNull()
  })

  it('should not add plant when insufficient sun', () => {
    gameBoard.sunManager.reset(10)
    const plant = gameBoard.addPlant('peashooter', 1, 1)
    expect(plant).toBeNull()
  })

  it('should deduct sun when adding plant', () => {
    gameBoard.sunManager.reset(200)
    gameBoard.addPlant('peashooter', 1, 1)
    expect(gameBoard.sunManager.getSunCount()).toBe(100)
  })

  it('should remove plant correctly', () => {
    gameBoard.addPlant('peashooter', 1, 1)
    const removed = gameBoard.removePlant(1, 1)
    expect(removed).not.toBeNull()
    expect(gameBoard.plants.length).toBe(0)
  })

  it('should get plant at position', () => {
    gameBoard.addPlant('peashooter', 2, 3)
    const plant = gameBoard.getPlantAt(2, 3)
    expect(plant).toBeDefined()
    expect(plant.section).toBe('peashooter')
  })

  it('should add zombie correctly', () => {
    const zombie = gameBoard.addZombie('zombie', 1, 11)
    expect(zombie).not.toBeNull()
    expect(gameBoard.zombies.length).toBe(1)
  })

  it('should remove zombie correctly', () => {
    const zombie = gameBoard.addZombie('zombie', 1, 11)
    const result = gameBoard.removeZombie(zombie.id)
    expect(result).toBe(true)
    expect(gameBoard.zombies.length).toBe(0)
  })

  it('should detect zombie victory when zombie reaches house', () => {
    gameBoard.addZombie('zombie', 1, 11)
    gameBoard.zombies[0].x = 40
    const state = gameBoard.checkGameState()
    expect(state.state).toBe('ZOMBIEWON')
  })

  it('should detect plant victory when all zombies are dead', () => {
    gameBoard.addZombie('zombie', 1, 11)
    gameBoard.zombies[0].isDel = true
    gameBoard.zombies = []
    const state = gameBoard.checkGameState()
    expect(state.state).toBe('PLANTWON')
  })

  it('should return running state during normal gameplay', () => {
    gameBoard.addZombie('zombie', 1, 11)
    const state = gameBoard.checkGameState()
    expect(state.state).toBe('RUNNING')
  })

  it('should reset game board', () => {
    gameBoard.addPlant('peashooter', 1, 1)
    gameBoard.addZombie('zombie', 1, 11)
    gameBoard.sunManager.addSun(100)
    
    gameBoard.reset()
    
    expect(gameBoard.plants.length).toBe(0)
    expect(gameBoard.zombies.length).toBe(0)
    expect(gameBoard.sunManager.getSunCount()).toBe(9999)
  })
})

describe('CollisionDetector', () => {
  it('should detect bullet-zombie collision', () => {
    const bullet = { x: 500, y: 100, isActive: true }
    const zombie = { x: 480, y: 92 }
    
    const result = CollisionDetector.checkBulletZombieCollision(bullet, zombie)
    expect(result).toBe(true)
  })

  it('should not detect collision when bullet is inactive', () => {
    const bullet = { x: 500, y: 100, isActive: false }
    const zombie = { x: 480, y: 92 }
    
    const result = CollisionDetector.checkBulletZombieCollision(bullet, zombie)
    expect(result).toBe(false)
  })

  it('should not detect collision when too far apart', () => {
    const bullet = { x: 500, y: 100, isActive: true }
    const zombie = { x: 600, y: 92 }
    
    const result = CollisionDetector.checkBulletZombieCollision(bullet, zombie)
    expect(result).toBe(false)
  })

  it('should detect zombie-plant collision', () => {
    const zombie = { row: 1, x: 280 }
    const plant = { row: 1, x: 250 }
    
    const result = CollisionDetector.checkZombiePlantCollision(zombie, plant)
    expect(result).toBe(true)
  })

  it('should not detect collision when in different rows', () => {
    const zombie = { row: 1, x: 280 }
    const plant = { row: 2, x: 250 }
    
    const result = CollisionDetector.checkZombiePlantCollision(zombie, plant)
    expect(result).toBe(false)
  })

  it('should detect explosion range correctly', () => {
    const result = CollisionDetector.checkExplosionRange(3, 3, 2, 2, 1)
    expect(result).toBe(true)
  })

  it('should not detect explosion when out of range', () => {
    const result = CollisionDetector.checkExplosionRange(3, 3, 1, 1, 1)
    expect(result).toBe(false)
  })
})
