import { describe, it, expect } from 'vitest'
import {
  calculatePlantPosition,
  canPlantAtPosition,
  hasEnoughSun,
  calculateCooldownRemaining,
  isZombieInAttackRange,
  canZombieMove,
  calculateBulletDamage,
  calculateZombieAttackDamage,
  updateSunAmount,
  checkGameEnd,
  generateRandomZombiePositions,
  calculatePlantState,
  shouldCarActivate,
  canCarKillZombie
} from '../utils/gameLogic.js'

describe('游戏核心业务逻辑测试', () => {
  describe('calculatePlantPosition - 计算植物位置', () => {
    it('应该正确计算第一行第一列的位置', () => {
      const result = calculatePlantPosition(1, 1, { x: 250, y: 92, colWidth: 80, rowHeight: 100 })
      expect(result).toEqual({ x: 250, y: 92 })
    })

    it('应该正确计算第3行第2列的位置', () => {
      const result = calculatePlantPosition(2, 3, { x: 250, y: 92, colWidth: 80, rowHeight: 100 })
      expect(result).toEqual({ x: 330, y: 292 })
    })

    it('应该正确计算第9行第5列的位置', () => {
      const result = calculatePlantPosition(9, 5, { x: 250, y: 92, colWidth: 80, rowHeight: 100 })
      expect(result).toEqual({ x: 890, y: 492 })
    })
  })

  describe('canPlantAtPosition - 检查是否可以种植', () => {
    it('空位置应该可以种植', () => {
      const existingPlants = []
      expect(canPlantAtPosition(1, 1, existingPlants)).toBe(true)
    })

    it('已有植物的位置不能种植', () => {
      const existingPlants = [{ row: 1, col: 1, section: 'peashooter' }]
      expect(canPlantAtPosition(1, 1, existingPlants)).toBe(false)
    })

    it('不同位置可以种植', () => {
      const existingPlants = [{ row: 1, col: 1, section: 'peashooter' }]
      expect(canPlantAtPosition(2, 2, existingPlants)).toBe(true)
    })

    it('边界外不能种植 (row < 1)', () => {
      expect(canPlantAtPosition(0, 1, [])).toBe(false)
    })

    it('边界外不能种植 (row > 5)', () => {
      expect(canPlantAtPosition(6, 1, [])).toBe(false)
    })

    it('边界外不能种植 (col < 1)', () => {
      expect(canPlantAtPosition(1, 0, [])).toBe(false)
    })

    it('边界外不能种植 (col > 9)', () => {
      expect(canPlantAtPosition(1, 10, [])).toBe(false)
    })
  })

  describe('hasEnoughSun - 阳光数量检查', () => {
    it('阳光充足时返回 true', () => {
      expect(hasEnoughSun(100, 50)).toBe(true)
    })

    it('阳光刚好够时返回 true', () => {
      expect(hasEnoughSun(50, 50)).toBe(true)
    })

    it('阳光不足时返回 false', () => {
      expect(hasEnoughSun(30, 50)).toBe(false)
    })
  })

  describe('calculateCooldownRemaining - 计算冷却剩余时间', () => {
    it('应该正确计算剩余时间', () => {
      expect(calculateCooldownRemaining(10, 3)).toBe(7)
    })

    it('时间到时返回 0', () => {
      expect(calculateCooldownRemaining(5, 5)).toBe(0)
    })

    it('不会返回负数', () => {
      expect(calculateCooldownRemaining(5, 10)).toBe(0)
    })
  })

  describe('isZombieInAttackRange - 僵尸攻击范围检测', () => {
    it('同一行且在范围内应该返回 true', () => {
      const zombie = { row: 1, x: 300 }
      const plant = { row: 1, x: 250 }
      expect(isZombieInAttackRange(zombie, plant, 100)).toBe(true)
    })

    it('不同行应该返回 false', () => {
      const zombie = { row: 1, x: 300 }
      const plant = { row: 2, x: 250 }
      expect(isZombieInAttackRange(zombie, plant, 100)).toBe(false)
    })

    it('超出攻击范围应该返回 false', () => {
      const zombie = { row: 1, x: 500 }
      const plant = { row: 1, x: 250 }
      expect(isZombieInAttackRange(zombie, plant, 50)).toBe(false)
    })
  })

  describe('canZombieMove - 僵尸移动检测', () => {
    it('前方没有植物时可以移动', () => {
      const zombie = { row: 1, x: 300 }
      const plants = [{ row: 2, x: 250, isDel: false }]
      expect(canZombieMove(zombie, plants, 60)).toBe(true)
    })

    it('前方有植物且距离近时不能移动', () => {
      const zombie = { row: 1, x: 300 }
      const plants = [{ row: 1, x: 250, isDel: false }]
      expect(canZombieMove(zombie, plants, 60)).toBe(false)
    })

    it('植物已死亡时可以移动', () => {
      const zombie = { row: 1, x: 300 }
      const plants = [{ row: 1, x: 250, isDel: true }]
      expect(canZombieMove(zombie, plants, 60)).toBe(true)
    })
  })

  describe('calculateBulletDamage - 子弹伤害计算', () => {
    it('应该正确减少僵尸血量', () => {
      const bullet = { x: 300, y: 100 }
      const zombie = { life: 5, isDel: false }
      const result = calculateBulletDamage(bullet, zombie, 1)
      expect(result.life).toBe(4)
      expect(result.isDel).toBe(false)
    })

    it('血量归零时应该标记为死亡', () => {
      const bullet = { x: 300, y: 100 }
      const zombie = { life: 1, isDel: false }
      const result = calculateBulletDamage(bullet, zombie, 1)
      expect(result.life).toBe(0)
      expect(result.isDel).toBe(true)
    })

    it('僵尸已死亡时不应处理', () => {
      const bullet = { x: 300, y: 100 }
      const zombie = { life: 0, isDel: true }
      const result = calculateBulletDamage(bullet, zombie, 1)
      expect(result).toEqual(zombie)
    })
  })

  describe('calculateZombieAttackDamage - 僵尸攻击伤害计算', () => {
    it('应该正确减少植物血量', () => {
      const zombie = { x: 300, row: 1 }
      const plant = { life: 3, isDel: false }
      const result = calculateZombieAttackDamage(zombie, plant, 1)
      expect(result.life).toBe(2)
      expect(result.isDel).toBe(false)
    })

    it('血量归零时应该标记为死亡', () => {
      const zombie = { x: 300, row: 1 }
      const plant = { life: 1, isDel: false }
      const result = calculateZombieAttackDamage(zombie, plant, 1)
      expect(result.life).toBe(0)
      expect(result.isDel).toBe(true)
    })
  })

  describe('updateSunAmount - 更新阳光数量', () => {
    it('应该正确增加阳光', () => {
      expect(updateSunAmount(100, 25)).toBe(125)
    })

    it('应该正确消耗阳光', () => {
      expect(updateSunAmount(100, -50)).toBe(50)
    })

    it('阳光不会低于 0', () => {
      expect(updateSunAmount(30, -50)).toBe(0)
    })
  })

  describe('checkGameEnd - 游戏结束检测', () => {
    it('僵尸进入房屋时僵尸获胜', () => {
      const zombies = [{ x: 40, isDel: false }]
      const result = checkGameEnd(zombies, 50)
      expect(result.isGameOver).toBe(true)
      expect(result.winner).toBe('zombie')
    })

    it('所有僵尸被消灭时植物获胜', () => {
      const zombies = [
        { x: 300, isDel: true },
        { x: 400, isDel: true }
      ]
      const result = checkGameEnd(zombies, 50)
      expect(result.isGameOver).toBe(true)
      expect(result.winner).toBe('plant')
    })

    it('游戏进行中时返回未结束', () => {
      const zombies = [
        { x: 300, isDel: false },
        { x: 400, isDel: true }
      ]
      const result = checkGameEnd(zombies, 50)
      expect(result.isGameOver).toBe(false)
      expect(result.winner).toBeNull()
    })

    it('没有僵尸时不应判断为结束', () => {
      const zombies = []
      const result = checkGameEnd(zombies, 50)
      expect(result.isGameOver).toBe(false)
    })
  })

  describe('calculatePlantState - 植物状态计算', () => {
    it('坚果墙高血量时返回 idleH', () => {
      const plant = { section: 'wallnut', life: 3 }
      expect(calculatePlantState(plant)).toBe('idleH')
    })

    it('坚果墙中等血量时返回 idleM', () => {
      const plant = { section: 'wallnut', life: 2 }
      expect(calculatePlantState(plant)).toBe('idleM')
    })

    it('坚果墙低血量时返回 idleL', () => {
      const plant = { section: 'wallnut', life: 1 }
      expect(calculatePlantState(plant)).toBe('idleL')
    })

    it('非坚果墙植物返回 normal', () => {
      const plant = { section: 'peashooter', life: 3 }
      expect(calculatePlantState(plant)).toBe('normal')
    })
  })

  describe('shouldCarActivate - 除草车启动检测', () => {
    it('僵尸靠近时应该启动', () => {
      const car = { row: 1, x: 170 }
      const zombies = [{ row: 1, x: 140 }]
      expect(shouldCarActivate(car, zombies, 150)).toBe(true)
    })

    it('僵尸距离远时不应该启动', () => {
      const car = { row: 1, x: 170 }
      const zombies = [{ row: 1, x: 300 }]
      expect(shouldCarActivate(car, zombies, 150)).toBe(false)
    })

    it('不同行的僵尸不应该触发', () => {
      const car = { row: 1, x: 170 }
      const zombies = [{ row: 2, x: 100 }]
      expect(shouldCarActivate(car, zombies, 150)).toBe(false)
    })
  })

  describe('canCarKillZombie - 除草车杀僵尸检测', () => {
    it('同一行且位置正确时可以击杀', () => {
      const car = { row: 1, x: 200 }
      const zombie = { row: 1, x: 150 }
      expect(canCarKillZombie(car, zombie)).toBe(true)
    })

    it('不同行时不能击杀', () => {
      const car = { row: 1, x: 200 }
      const zombie = { row: 2, x: 150 }
      expect(canCarKillZombie(car, zombie)).toBe(false)
    })

    it('僵尸位置超出范围时不能击杀', () => {
      const car = { row: 1, x: 200 }
      const zombie = { row: 1, x: 1000 }
      expect(canCarKillZombie(car, zombie)).toBe(false)
    })
  })
})
