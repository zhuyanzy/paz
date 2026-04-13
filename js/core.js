const GameConfig = {
  GRID_ROWS: 5,
  GRID_COLS: 9,
  CELL_WIDTH: 80,
  CELL_HEIGHT: 100,
  GRID_OFFSET_X: 175,
  GRID_OFFSET_Y: 75,
  BULLET_SPEED: 4,
  ZOMBIE_SPEED: 0.5,
  DEFAULT_SUN_VALUE: 25,
}

const PlantTypes = {
  sunflower: { name: '向日葵', sunCost: 50, cooldown: 5000, life: 3, canShoot: false },
  peashooter: { name: '豌豆射手', sunCost: 100, cooldown: 7000, life: 3, canShoot: true },
  repeater: { name: '双发射手', sunCost: 150, cooldown: 10000, life: 3, canShoot: true },
  gatlingpea: { name: '加特林射手', sunCost: 200, cooldown: 15000, life: 3, canShoot: true },
  wallnut: { name: '坚果墙', sunCost: 50, cooldown: 12000, life: 10, canShoot: false },
  chomper: { name: '食人花', sunCost: 200, cooldown: 15000, life: 3, canShoot: false },
  cherrybomb: { name: '樱桃炸弹', sunCost: 250, cooldown: 25000, life: 1, canShoot: false },
}

const ZombieTypes = {
  zombie: { name: '普通僵尸', life: 10, attack: 1, speed: 0.5 },
}

function calculateGridPosition(x, y) {
  const row = Math.floor((y - GameConfig.GRID_OFFSET_Y) / GameConfig.CELL_HEIGHT) + 1
  const col = Math.floor((x - GameConfig.GRID_OFFSET_X) / GameConfig.CELL_WIDTH) + 1
  return { row, col }
}

function isValidGridPosition(row, col) {
  return row >= 1 && row <= GameConfig.GRID_ROWS && col >= 1 && col <= GameConfig.GRID_COLS
}

function calculatePixelPosition(row, col, baseX, baseY) {
  return {
    x: baseX + GameConfig.CELL_WIDTH * (col - 1),
    y: baseY + GameConfig.CELL_HEIGHT * (row - 1),
  }
}

class SunManager {
  constructor(initialSun = 9999) {
    this.sunCount = initialSun
  }

  addSun(amount = GameConfig.DEFAULT_SUN_VALUE) {
    this.sunCount += amount
    return this.sunCount
  }

  subtractSun(amount) {
    if (this.canAfford(amount)) {
      this.sunCount -= amount
      return true
    }
    return false
  }

  canAfford(amount) {
    return this.sunCount >= amount
  }

  getSunCount() {
    return this.sunCount
  }

  reset(initialSun = 9999) {
    this.sunCount = initialSun
  }
}

class CardManager {
  constructor() {
    this.cards = []
    this.cooldowns = new Map()
  }

  addCard(name, sunCost, cooldown) {
    const card = {
      id: this.cards.length,
      name,
      sunCost,
      cooldown,
      canClick: true,
      cooldownRemaining: 0,
    }
    this.cards.push(card)
    return card
  }

  useCard(cardId) {
    const card = this.cards.find(c => c.id === cardId)
    if (!card || !card.canClick) return false

    card.canClick = false
    card.cooldownRemaining = card.cooldown
    
    this.startCooldown(cardId)
    return true
  }

  startCooldown(cardId) {
    const card = this.cards.find(c => c.id === cardId)
    if (!card) return

    const checkCooldown = () => {
      if (card.cooldownRemaining > 0) {
        card.cooldownRemaining -= 100
        setTimeout(checkCooldown, 100)
      } else {
        card.canClick = true
      }
    }
    
    setTimeout(checkCooldown, 100)
  }

  getCardById(cardId) {
    return this.cards.find(c => c.id === cardId)
  }

  getCards() {
    return this.cards
  }

  reset() {
    this.cooldowns.forEach(interval => clearInterval(interval))
    this.cooldowns.clear()
    this.cards = []
  }
}

class PlantEntity {
  constructor(type, row, col, x, y) {
    this.id = Math.random().toString(36).substring(2, 9)
    this.type = 'plant'
    this.section = type
    this.row = row
    this.col = col
    this.x = x
    this.y = y
    this.life = PlantTypes[type]?.life || 3
    this.maxLife = this.life
    this.canShoot = PlantTypes[type]?.canShoot || false
    this.isDel = false
    this.isHurt = false
    this.bullets = []
    this.state = 'idle'
  }

  takeDamage(damage) {
    this.life -= damage
    this.isHurt = true
    if (this.life <= 0) {
      this.life = 0
      this.isDel = true
    }
    return this.isDel
  }

  heal(amount) {
    this.life = Math.min(this.life + amount, this.maxLife)
  }

  shoot() {
    if (!this.canShoot) return null
    
    const bullet = {
      id: Math.random().toString(36).substring(2, 9),
      x: this.x + 30,
      y: this.y,
      damage: 1,
      isActive: true,
    }
    this.bullets.push(bullet)
    return bullet
  }

  updateBullets(canvasWidth) {
    this.bullets = this.bullets.filter(bullet => {
      bullet.x += GameConfig.BULLET_SPEED
      if (bullet.x >= canvasWidth - 440) {
        bullet.isActive = false
        return false
      }
      return true
    })
  }

  getLifePercentage() {
    return (this.life / this.maxLife) * 100
  }
}

class ZombieEntity {
  constructor(type, row, col, x, y) {
    this.id = Math.random().toString(36).substring(2, 9)
    this.type = 'zombie'
    this.section = type
    this.row = row
    this.col = col
    this.x = x
    this.y = y
    this.life = ZombieTypes[type]?.life || 10
    this.maxLife = this.life
    this.attack = ZombieTypes[type]?.attack || 1
    this.speed = ZombieTypes[type]?.speed || 0.5
    this.isDel = false
    this.state = 'idle'
    this.canMove = true
    this.attackPlantID = null
  }

  takeDamage(damage) {
    this.life -= damage
    if (this.life <= 0) {
      this.life = 0
      this.isDel = true
    }
    return this.isDel
  }

  move() {
    if (this.canMove && this.state !== 'attack') {
      this.x -= this.speed
    }
    return this.x
  }

  attackPlant(plant) {
    if (plant && plant.row === this.row) {
      this.state = 'attack'
      this.canMove = false
      this.attackPlantID = plant.id
      return plant.takeDamage(this.attack)
    }
    return false
  }

  hasReachedHouse(houseX = 50) {
    return this.x < houseX
  }
}

class GameBoard {
  constructor() {
    this.plants = []
    this.zombies = []
    this.sunManager = new SunManager()
  }

  addPlant(type, row, col, baseX = 250, baseY = 92) {
    if (!isValidGridPosition(row, col)) return null
    
    const existingPlant = this.getPlantAt(row, col)
    if (existingPlant) return null

    const plantType = PlantTypes[type]
    if (!plantType || !this.sunManager.canAfford(plantType.sunCost)) return null

    this.sunManager.subtractSun(plantType.sunCost)
    
    const pos = calculatePixelPosition(row, col, baseX, baseY)
    const plant = new PlantEntity(type, row, col, pos.x, pos.y)
    this.plants.push(plant)
    return plant
  }

  removePlant(row, col) {
    const index = this.plants.findIndex(p => p.row === row && p.col === col)
    if (index !== -1) {
      const plant = this.plants[index]
      plant.isDel = true
      this.plants.splice(index, 1)
      return plant
    }
    return null
  }

  getPlantAt(row, col) {
    return this.plants.find(p => p.row === row && p.col === col)
  }

  addZombie(type, row, col, baseX = 170, baseY = 15) {
    if (row < 1 || row > GameConfig.GRID_ROWS) return null
    
    const pos = calculatePixelPosition(row, col, baseX, baseY)
    const zombie = new ZombieEntity(type, row, col, pos.x, pos.y)
    this.zombies.push(zombie)
    return zombie
  }

  removeZombie(zombieId) {
    const index = this.zombies.findIndex(z => z.id === zombieId)
    if (index !== -1) {
      this.zombies.splice(index, 1)
      return true
    }
    return false
  }

  update(canvasWidth = 1400) {
    this.plants.forEach(plant => {
      plant.updateBullets(canvasWidth)
    })

    this.zombies.forEach(zombie => {
      zombie.move()
    })

    this.checkCollisions()
    this.checkGameState()
  }

  checkCollisions() {
    this.zombies.forEach(zombie => {
      this.plants.forEach(plant => {
        if (plant.row === zombie.row && !plant.isDel) {
          const distance = zombie.x - plant.x
          if (distance > 0 && distance < 50) {
            zombie.attackPlant(plant)
          }
        }
      })

      this.plants.forEach(plant => {
        plant.bullets.forEach(bullet => {
          if (bullet.isActive && 
              zombie.row === plant.row &&
              Math.abs(bullet.x - zombie.x) < 30) {
            bullet.isActive = false
            zombie.takeDamage(1)
          }
        })
      })
    })

    this.plants = this.plants.filter(p => !p.isDel)
    this.zombies = this.zombies.filter(z => !z.isDel)
  }

  checkGameState() {
    const zombieWon = this.zombies.some(z => z.hasReachedHouse())
    const plantWon = this.zombies.length === 0

    if (zombieWon) return { state: 'ZOMBIEWON', message: '僵尸胜利！' }
    if (plantWon) return { state: 'PLANTWON', message: '玩家胜利！' }
    return { state: 'RUNNING', message: '游戏进行中' }
  }

  reset() {
    this.plants = []
    this.zombies = []
    this.sunManager.reset()
  }
}

class CollisionDetector {
  static checkBulletZombieCollision(bullet, zombie) {
    return bullet.isActive &&
           Math.abs(bullet.x - zombie.x) < 30 &&
           bullet.y >= zombie.y - 50 &&
           bullet.y <= zombie.y + 100
  }

  static checkZombiePlantCollision(zombie, plant) {
    return zombie.row === plant.row &&
           zombie.x - plant.x < 50 &&
           zombie.x > plant.x
  }

  static checkExplosionRange(centerRow, centerCol, targetRow, targetCol, range = 1) {
    return Math.abs(centerRow - targetRow) <= range &&
           Math.abs(centerCol - targetCol) <= range
  }
}

export {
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
}
