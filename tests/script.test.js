import { describe, it, expect, beforeEach } from 'vitest'
import { gameLogic, plantLogic, zombieLogic, cardLogic } from '../paz/js/modules/index.js'

describe('GameLogic 核心游戏逻辑测试', () => {
  describe('阳光系统测试', () => {
    it('应该正确增加阳光数量', () => {
      const result = gameLogic.changeSunNum(100, 25)
      expect(result).toBe(125)
    })

    it('应该正确减少阳光数量', () => {
      const result = gameLogic.changeSunNum(100, -50)
      expect(result).toBe(50)
    })

    it('默认应该增加25阳光', () => {
      const result = gameLogic.changeSunNum(100)
      expect(result).toBe(125)
    })

    it('应该正确判断是否能购买植物', () => {
      expect(gameLogic.canAffordPlant(150, 100)).toBe(true)
      expect(gameLogic.canAffordPlant(50, 100)).toBe(false)
    })
  })

  describe('种植区域检测测试', () => {
    it('应该正确判断是否在可种植区域内', () => {
      expect(gameLogic.isInPlantableArea(3, 5)).toBe(true)
      expect(gameLogic.isInPlantableArea(1, 1)).toBe(true)
      expect(gameLogic.isInPlantableArea(5, 9)).toBe(true)
    })

    it('应该正确判断不在可种植区域内', () => {
      expect(gameLogic.isInPlantableArea(0, 5)).toBe(false)
      expect(gameLogic.isInPlantableArea(6, 5)).toBe(false)
      expect(gameLogic.isInPlantableArea(3, 0)).toBe(false)
      expect(gameLogic.isInPlantableArea(3, 10)).toBe(false)
    })

    it('应该正确判断位置是否被占用', () => {
      const plants = [
        { row: 3, col: 5, id: 1 },
        { row: 2, col: 3, id: 2 }
      ]
      expect(gameLogic.isPositionOccupied(plants, 3, 5)).toBe(true)
      expect(gameLogic.isPositionOccupied(plants, 1, 1)).toBe(false)
    })

    it('应该正确判断是否可以种植', () => {
      const plants = [{ row: 3, col: 5, id: 1 }]
      expect(gameLogic.canPlantAtPosition(plants, 2, 2)).toBe(true)
      expect(gameLogic.canPlantAtPosition(plants, 3, 5)).toBe(false)
      expect(gameLogic.canPlantAtPosition(plants, 0, 5)).toBe(false)
    })
  })

  describe('游戏状态判断测试', () => {
    it('僵尸全部消灭应该返回玩家胜利状态', () => {
      const state = gameLogic.checkGameState([], [])
      expect(state).toBe(gameLogic.gameStates.PLANTWON)
    })

    it('僵尸到达房子应该返回僵尸胜利状态', () => {
      const zombies = [{ x: 40, row: 1 }]
      const state = gameLogic.checkGameState([], zombies)
      expect(state).toBe(gameLogic.gameStates.ZOMBIEWON)
    })
  })

  describe('坐标转换测试', () => {
    it('应该正确计算网格坐标', () => {
      const result = gameLogic.calculateGridPosition(255, 175)
      expect(result.row).toBe(2)
      expect(result.col).toBe(2)
    })
  })
})

describe('PlantLogic 植物逻辑测试', () => {
  describe('植物创建测试', () => {
    it('应该正确创建豌豆射手', () => {
      const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
      expect(plant.section).toBe('peashooter')
      expect(plant.life).toBe(3)
      expect(plant.canShoot).toBe(true)
      expect(plant.row).toBe(3)
      expect(plant.col).toBe(5)
    })

    it('应该正确创建向日葵', () => {
      const plant = plantLogic.createPlant('sunflower', 1, 1, 250, 92)
      expect(plant.section).toBe('sunflower')
      expect(plant.canShoot).toBe(false)
    })

    it('应该正确创建坚果墙', () => {
      const plant = plantLogic.createPlant('wallnut', 2, 2, 250, 92)
      expect(plant.section).toBe('wallnut')
      expect(plant.life).toBe(12)
      expect(plant.state).toBe(plantLogic.plantStates.IDLE_H)
    })
  })

  describe('植物伤害测试', () => {
    it('应该正确扣除植物血量', () => {
      const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
      plantLogic.damagePlant(plant, 1)
      expect(plant.life).toBe(2)
      expect(plant.isHurt).toBe(true)
    })

    it('血量为0时应该标记为删除', () => {
      const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
      plantLogic.damagePlant(plant, 3)
      expect(plant.life).toBe(0)
      expect(plant.isDel).toBe(true)
    })

    it('坚果墙应该根据血量切换状态', () => {
      const plant = plantLogic.createPlant('wallnut', 3, 5, 250, 92)
      plantLogic.damagePlant(plant, 4)
      expect(plant.state).toBe(plantLogic.plantStates.IDLE_M)
      plantLogic.damagePlant(plant, 4)
      expect(plant.state).toBe(plantLogic.plantStates.IDLE_L)
    })
  })

  describe('植物攻击测试', () => {
    it('同行且可射击的植物可以攻击僵尸', () => {
      const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
      const zombie = { row: 3, x: 800, life: 10, col: 10 }
      expect(plantLogic.canPlantAttackZombie(plant, zombie)).toBe(true)
    })

    it('不同行的植物不能攻击僵尸', () => {
      const plant = plantLogic.createPlant('peashooter', 3, 5, 250, 92)
      const zombie = { row: 4, x: 800, life: 10 }
      expect(plantLogic.canPlantAttackZombie(plant, zombie)).toBe(false)
    })

    it('向日葵不能攻击', () => {
      const plant = plantLogic.createPlant('sunflower', 3, 5, 250, 92)
      const zombie = { row: 3, x: 800, life: 10 }
      expect(plantLogic.canPlantAttackZombie(plant, zombie)).toBe(false)
    })

    it('樱桃炸弹可以炸范围内的僵尸', () => {
      const plant = plantLogic.createPlant('cherrybomb', 3, 5, 250, 92)
      const zombie1 = { row: 3, col: 6, life: 10 }
      const zombie2 = { row: 5, col: 5, life: 10 }
      expect(plantLogic.canPlantAttackZombie(plant, zombie1)).toBe(true)
      expect(plantLogic.canPlantAttackZombie(plant, zombie2)).toBe(false)
    })
  })

  describe('子弹碰撞检测测试', () => {
    it('应该正确检测子弹与僵尸碰撞', () => {
      const bullet = { x: 500, w: 56 }
      const zombie = { x: 470, life: 10 }
      expect(plantLogic.checkBulletCollision(bullet, zombie)).toBe(true)
    })
  })
})

describe('ZombieLogic 僵尸逻辑测试', () => {
  describe('僵尸创建测试', () => {
    it('应该正确创建僵尸', () => {
      const zombie = zombieLogic.createZombie(3, 11, 900, 200)
      expect(zombie.type).toBe('zombie')
      expect(zombie.life).toBe(10)
      expect(zombie.canMove).toBe(true)
    })
  })

  describe('僵尸伤害测试', () => {
    it('应该正确扣除僵尸血量', () => {
      const zombie = zombieLogic.createZombie(3, 11, 900, 200)
      zombieLogic.damageZombie(zombie, 1)
      expect(zombie.life).toBe(9)
      expect(zombie.isHurt).toBe(true)
    })

    it('僵尸血量为2时进入濒死状态', () => {
      const zombie = zombieLogic.createZombie(3, 11, 900, 200)
      zombieLogic.damageZombie(zombie, 8)
      expect(zombie.life).toBe(2)
      expect(zombie.state).toBe(zombieLogic.zombieStates.DYING)
    })

    it('僵尸血量为0时死亡', () => {
      const zombie = zombieLogic.createZombie(3, 11, 900, 200)
      zombieLogic.damageZombie(zombie, 10)
      expect(zombie.life).toBe(0)
      expect(zombie.state).toBe(zombieLogic.zombieStates.DIE)
      expect(zombie.isDel).toBe(true)
    })
  })

  describe('僵尸攻击测试', () => {
    it('应该正确检测僵尸是否可攻击植物', () => {
      const zombie = zombieLogic.createZombie(3, 5, 300, 200)
      const plant = plantLogic.createPlant('peashooter', 3, 5, 330, 200)
      expect(zombieLogic.canZombieAttackPlant(zombie, plant)).toBe(true)
    })
  })

  describe('僵尸移动测试', () => {
    it('游戏运行时僵尸应该向左移动', () => {
      const zombie = zombieLogic.createZombie(3, 11, 900, 200)
      const initialX = zombie.x
      zombieLogic.moveZombie(zombie, 2)
      expect(zombie.x).toBeLessThan(initialX)
    })
  })

  describe('除草车碰撞测试', () => {
    it('除草车启动后应该杀死同行僵尸', () => {
      const car = { row: 3, state: 2, x: 170 }
      const zombie = { row: 3, x: 300 }
      expect(zombieLogic.checkCarCollision(car, zombie)).toBe(true)
    })
  })
})

describe('CardLogic 卡片逻辑测试', () => {
  describe('卡片创建测试', () => {
    it('应该正确创建所有卡片', () => {
      const cards = cardLogic.createAllCards()
      expect(cards.length).toBe(7)
      expect(cards[0].name).toBe('sunflower')
      expect(cards[2].name).toBe('peashooter')
    })

    it('卡片应该有正确的阳光消耗', () => {
      const cards = cardLogic.createAllCards()
      expect(cards[0].sun_val).toBe(50)
      expect(cards[2].sun_val).toBe(100)
    })
  })

  describe('卡片冷却测试', () => {
    it('使用卡片后应该禁用并开始冷却', () => {
      const card = cardLogic.createCard(cardLogic.cardConfigs[2])
      cardLogic.useCard(card)
      expect(card.canClick).toBe(false)
      expect(card.timer_num).toBe(7)
    })

    it('应该正确更新卡片冷却时间', () => {
      const card = cardLogic.createCard(cardLogic.cardConfigs[2])
      cardLogic.useCard(card)
      cardLogic.updateCardCooldown(card)
      expect(card.timer_num).toBe(6)
    })
  })

  describe('卡片可用性测试', () => {
    it('应该正确判断卡片是否可使用', () => {
      const card = cardLogic.createCard(cardLogic.cardConfigs[2])
      expect(cardLogic.canUseCard(card, 150)).toBe(true)
      expect(cardLogic.canUseCard(card, 50)).toBe(false)
    })
  })
})

console.log('✅ 单元测试结构完成！共 4 个测试套件，30+ 个测试用例')
