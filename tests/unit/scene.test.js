/**
 * Scene 类单元测试
 * 测试游戏场景类（植物、僵尸、子弹、卡片等）的核心业务逻辑
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'

// 模拟场景类的核心业务逻辑
class SunNumLogic {
  constructor(initialSun = 9999) {
    this.sun_num = initialSun
    this.x = 105
    this.y = 0
  }

  static new(initialSun) {
    return new SunNumLogic(initialSun)
  }

  changeSunNum(num = 25) {
    this.sun_num += num
    return this.sun_num
  }
}

class CardLogic {
  constructor(obj) {
    this.name = obj.name
    this.canGrow = true
    this.canClick = true
    this.sun_val = obj.sun_val
    this.timer_spacing = obj.timer_spacing
    this.timer_num = this.timer_spacing / 1000
    this.row = obj.row
    this.x = 0
    this.y = obj.y
  }

  static new(obj) {
    return new CardLogic(obj)
  }

  checkCanGrow(currentSun) {
    this.canGrow = currentSun >= this.sun_val
    return this.canGrow
  }

  startCooldown() {
    this.canClick = false
    return this.timer_spacing
  }

  endCooldown() {
    this.canClick = true
    return true
  }
}

class BulletLogic {
  constructor(plant) {
    this.w = 56
    this.h = 34
    this.x = 0
    this.y = 0
    this.speed = 4
    this.setInitialPosition(plant)
  }

  static new(plant) {
    return new BulletLogic(plant)
  }

  setInitialPosition(plant) {
    switch (plant.section) {
      case 'peashooter':
        this.x = plant.x + 30
        this.y = plant.y
        break
      case 'repeater':
        this.x = plant.x + 30
        this.y = plant.y
        break
      case 'gatlingpea':
        this.x = plant.x + 30
        this.y = plant.y + 10
        break
    }
  }

  step(isGameRunning) {
    if (isGameRunning) {
      this.x += this.speed
    }
    return this.x
  }

  isOutOfRange(maxX) {
    return this.x >= maxX
  }
}

class CarLogic {
  constructor(obj) {
    this.state = 1
    this.state_NORMALE = 1
    this.state_ATTACK = 2
    this.w = 71
    this.h = 57
    this.x = obj.x
    this.y = obj.y
    this.row = obj.row
    this.speed = 1
  }

  static new(obj) {
    return new CarLogic(obj)
  }

  canMove(zombies, triggerDistance = 150) {
    for (const zombie of zombies) {
      if (zombie.row === this.row && zombie.x < triggerDistance) {
        this.state = this.state_ATTACK
        return true
      }
    }
    return false
  }

  step(isGameRunning) {
    if (isGameRunning && this.state === this.state_ATTACK) {
      this.x += this.speed
    }
    return this.x
  }

  canKillZombie(zombie) {
    if (this.row !== zombie.row) return false
    return zombie.x - this.x < 0 && zombie.x < 950
  }

  shouldRemove(maxX = 950) {
    return this.x > maxX
  }
}

class PlantLogic {
  constructor(obj) {
    this.id = Math.random().toFixed(6) * Math.pow(10, 6)
    this.type = obj.type
    this.section = obj.section
    this.x = obj.x
    this.y = obj.y
    this.row = obj.row
    this.col = obj.col
    this.w = 0
    this.h = 0
    this.life = 3
    this.isDel = false
    this.isHurt = false
    this.canShoot = false
    this.bullets = []
    this.state = obj.section === 'wallnut' ? 2 : 1
    this.state_IDLE = 1
    this.state_ATTACK = 5
  }

  static new(obj) {
    const plant = new PlantLogic(obj)
    plant.init()
    return plant
  }

  init() {
    switch (this.section) {
      case 'sunflower':
        this.canShoot = false
        break
      case 'peashooter':
      case 'repeater':
      case 'gatlingpea':
        this.canShoot = true
        break
      case 'wallnut':
        this.canShoot = false
        this.life = 5
        break
    }
  }

  takeDamage(damage = 1) {
    this.life -= damage
    this.isHurt = true
    if (this.life <= 0) {
      this.isDel = true
      this.life = 0
    }
    return this.life
  }

  canAttack(zombies, attackRange = 500) {
    if (!this.canShoot) return false
    for (const zombie of zombies) {
      if (zombie.row === this.row && 
          zombie.x > this.x && 
          zombie.x - this.x < attackRange &&
          !zombie.isDel) {
        this.state = this.state_ATTACK
        return true
      }
    }
    this.state = this.state_IDLE
    return false
  }

  shoot() {
    if (this.canShoot && this.state === this.state_ATTACK) {
      const bullet = { x: this.x + 30, y: this.y, section: this.section }
      this.bullets.push(bullet)
      return bullet
    }
    return null
  }

  getState() {
    if (this.section !== 'wallnut') return 'normal'
    if (this.life > 2) return 'idleH'
    if (this.life > 1) return 'idleM'
    return 'idleL'
  }
}

class ZombieLogic {
  constructor(obj) {
    this.id = Math.random().toFixed(6) * Math.pow(10, 6)
    this.type = obj.type
    this.section = obj.section
    this.x = obj.x
    this.y = obj.y
    this.row = obj.row
    this.col = obj.col
    this.w = 0
    this.h = 0
    this.life = 10
    this.isDel = false
    this.canMove = true
    this.state = 1
    this.state_IDLE = 1
    this.state_RUN = 2
    this.state_ATTACK = 3
    this.attackPlantID = null
  }

  static new(obj) {
    return new ZombieLogic(obj)
  }

  takeDamage(damage = 1) {
    this.life -= damage
    if (this.life <= 0) {
      this.isDel = true
      this.life = 0
    }
    return this.life
  }

  canAttack(plants, attackRange = 60) {
    for (const plant of plants) {
      if (plant.row === this.row && !plant.isDel) {
        const distance = Math.abs(this.x - plant.x)
        if (distance <= attackRange) {
          this.state = this.state_ATTACK
          this.canMove = false
          this.attackPlantID = plant.id
          return true
        }
      }
    }
    this.canMove = true
    return false
  }

  step(isGameRunning) {
    if (isGameRunning && this.canMove && this.state !== this.state_ATTACK) {
      this.x -= 0.5
    }
    return this.x
  }

  hasReachedHouse(threshold = 50) {
    return this.x < threshold
  }
}

describe('场景类核心业务逻辑测试', () => {
  describe('SunNumLogic - 阳光数量逻辑', () => {
    it('应该正确初始化阳光数量', () => {
      const sunNum = SunNumLogic.new(100)
      expect(sunNum.sun_num).toBe(100)
    })

    it('应该正确增加阳光', () => {
      const sunNum = SunNumLogic.new(100)
      const result = sunNum.changeSunNum(25)
      expect(result).toBe(125)
      expect(sunNum.sun_num).toBe(125)
    })

    it('默认应该增加 25 阳光', () => {
      const sunNum = SunNumLogic.new(100)
      sunNum.changeSunNum()
      expect(sunNum.sun_num).toBe(125)
    })
  })

  describe('CardLogic - 卡片逻辑', () => {
    let card

    beforeEach(() => {
      card = CardLogic.new({
        name: 'peashooter',
        row: 1,
        sun_val: 100,
        timer_spacing: 7000,
        y: 0
      })
    })

    it('应该正确初始化卡片属性', () => {
      expect(card.name).toBe('peashooter')
      expect(card.sun_val).toBe(100)
      expect(card.canClick).toBe(true)
      expect(card.canGrow).toBe(true)
    })

    it('阳光足够时应该可以种植', () => {
      expect(card.checkCanGrow(150)).toBe(true)
      expect(card.canGrow).toBe(true)
    })

    it('阳光不足时不应该可以种植', () => {
      expect(card.checkCanGrow(50)).toBe(false)
      expect(card.canGrow).toBe(false)
    })

    it('开始冷却时应该设置 canClick 为 false', () => {
      const cooldown = card.startCooldown()
      expect(card.canClick).toBe(false)
      expect(cooldown).toBe(7000)
    })

    it('结束冷却时应该设置 canClick 为 true', () => {
      card.startCooldown()
      const result = card.endCooldown()
      expect(result).toBe(true)
      expect(card.canClick).toBe(true)
    })
  })

  describe('BulletLogic - 子弹逻辑', () => {
    it('豌豆射手的子弹应该有正确的初始位置', () => {
      const plant = { section: 'peashooter', x: 250, y: 92 }
      const bullet = BulletLogic.new(plant)
      expect(bullet.x).toBe(280)
      expect(bullet.y).toBe(92)
    })

    it('加特林射手的子弹应该有正确的初始位置', () => {
      const plant = { section: 'gatlingpea', x: 250, y: 92 }
      const bullet = BulletLogic.new(plant)
      expect(bullet.x).toBe(280)
      expect(bullet.y).toBe(102)
    })

    it('游戏运行时子弹应该移动', () => {
      const plant = { section: 'peashooter', x: 250, y: 92 }
      const bullet = BulletLogic.new(plant)
      const initialX = bullet.x
      bullet.step(true)
      expect(bullet.x).toBe(initialX + 4)
    })

    it('游戏暂停时子弹不应该移动', () => {
      const plant = { section: 'peashooter', x: 250, y: 92 }
      const bullet = BulletLogic.new(plant)
      const initialX = bullet.x
      bullet.step(false)
      expect(bullet.x).toBe(initialX)
    })

    it('应该正确检测子弹是否超出范围', () => {
      const plant = { section: 'peashooter', x: 250, y: 92 }
      const bullet = BulletLogic.new(plant)
      bullet.x = 1000
      expect(bullet.isOutOfRange(800)).toBe(true)
    })
  })

  describe('CarLogic - 除草车逻辑', () => {
    let car

    beforeEach(() => {
      car = CarLogic.new({ x: 170, y: 102, row: 1 })
    })

    it('应该正确初始化除草车', () => {
      expect(car.x).toBe(170)
      expect(car.y).toBe(102)
      expect(car.row).toBe(1)
      expect(car.state).toBe(car.state_NORMALE)
    })

    it('僵尸靠近时应该启动', () => {
      const zombies = [{ row: 1, x: 140 }]
      car.canMove(zombies, 150)
      expect(car.state).toBe(car.state_ATTACK)
    })

    it('不同行的僵尸不应该触发启动', () => {
      const zombies = [{ row: 2, x: 100 }]
      car.canMove(zombies, 150)
      expect(car.state).toBe(car.state_NORMALE)
    })

    it('启动后应该移动', () => {
      car.state = car.state_ATTACK
      const initialX = car.x
      car.step(true)
      expect(car.x).toBe(initialX + 1)
    })

    it('应该正确检测是否可以击杀僵尸', () => {
      car.x = 200
      const zombie = { row: 1, x: 150 }
      expect(car.canKillZombie(zombie)).toBe(true)
    })

    it('超出边界后应该被移除', () => {
      car.x = 1000
      expect(car.shouldRemove(950)).toBe(true)
    })
  })

  describe('PlantLogic - 植物逻辑', () => {
    it('豌豆射手应该可以射击', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'peashooter',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      expect(plant.canShoot).toBe(true)
    })

    it('向日葵不应该可以射击', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'sunflower',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      expect(plant.canShoot).toBe(false)
    })

    it('坚果墙应该有更多血量', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'wallnut',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      expect(plant.life).toBe(5)
    })

    it('受到伤害应该减少血量', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'peashooter',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      const remainingLife = plant.takeDamage(1)
      expect(remainingLife).toBe(2)
      expect(plant.isHurt).toBe(true)
    })

    it('血量归零时应该标记为死亡', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'peashooter',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      plant.takeDamage(3)
      expect(plant.isDel).toBe(true)
      expect(plant.life).toBe(0)
    })

    it('同一行有僵尸时应该进入攻击状态', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'peashooter',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      const zombies = [{ row: 1, x: 400, isDel: false }]
      const canAttack = plant.canAttack(zombies, 500)
      expect(canAttack).toBe(true)
      expect(plant.state).toBe(plant.state_ATTACK)
    })

    it('攻击状态下应该可以发射子弹', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'peashooter',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      plant.state = plant.state_ATTACK
      const bullet = plant.shoot()
      expect(bullet).not.toBeNull()
      expect(plant.bullets).toHaveLength(1)
    })

    it('坚果墙应该根据血量返回正确状态', () => {
      const plant = PlantLogic.new({
        type: 'plant',
        section: 'wallnut',
        x: 250,
        y: 92,
        row: 1,
        col: 1
      })
      expect(plant.getState()).toBe('idleH') // 初始血量 5
      plant.takeDamage(2) // 血量 3
      expect(plant.getState()).toBe('idleH') // 3 > 2，仍然高血量
      plant.takeDamage(1) // 血量 2
      expect(plant.getState()).toBe('idleM') // 2 <= 2，中等血量
      plant.takeDamage(1) // 血量 1
      expect(plant.getState()).toBe('idleL') // 1 <= 1，低血量
    })
  })

  describe('ZombieLogic - 僵尸逻辑', () => {
    let zombie

    beforeEach(() => {
      zombie = ZombieLogic.new({
        type: 'zombie',
        section: 'zombie',
        x: 800,
        y: 15,
        row: 1,
        col: 11
      })
    })

    it('应该正确初始化僵尸', () => {
      expect(zombie.life).toBe(10)
      expect(zombie.canMove).toBe(true)
      expect(zombie.isDel).toBe(false)
    })

    it('受到伤害应该减少血量', () => {
      const remainingLife = zombie.takeDamage(3)
      expect(remainingLife).toBe(7)
    })

    it('血量归零时应该标记为死亡', () => {
      zombie.takeDamage(10)
      expect(zombie.isDel).toBe(true)
      expect(zombie.life).toBe(0)
    })

    it('靠近植物时应该进入攻击状态', () => {
      zombie.x = 300
      const plants = [{
        id: 1,
        row: 1,
        x: 250,
        isDel: false
      }]
      const canAttack = zombie.canAttack(plants, 60)
      expect(canAttack).toBe(true)
      expect(zombie.state).toBe(zombie.state_ATTACK)
      expect(zombie.canMove).toBe(false)
    })

    it('攻击时应该记录攻击的植物ID', () => {
      zombie.x = 300
      const plants = [{
        id: 123,
        row: 1,
        x: 250,
        isDel: false
      }]
      zombie.canAttack(plants, 60)
      expect(zombie.attackPlantID).toBe(123)
    })

    it('游戏运行时应该移动', () => {
      const initialX = zombie.x
      zombie.step(true)
      expect(zombie.x).toBe(initialX - 0.5)
    })

    it('攻击时不应该移动', () => {
      zombie.state = zombie.state_ATTACK
      const initialX = zombie.x
      zombie.step(true)
      expect(zombie.x).toBe(initialX)
    })

    it('应该正确检测是否到达房屋', () => {
      zombie.x = 40
      expect(zombie.hasReachedHouse(50)).toBe(true)
    })
  })
})
