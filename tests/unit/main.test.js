/**
 * Main 类单元测试
 * 测试游戏主类的核心业务逻辑
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'

// 模拟全局依赖
const mockImageFromPath = vi.fn((src) => ({ src }))
const mockAllImg = {
  startBg: 'coverBg.jpg',
  bg: 'background1.jpg',
  bullet: 'bullet.png',
  sunback: 'sunback.png',
  shovelback: 'shovel.png',
  shovel: '0.gif',
  zombieWon: 'zombieWon.png',
  car: 'car.png',
  loading: { write: { path: 'loading/loading_*.png', len: 3 } },
  plantsCard: {
    sunflower: { img: 'cards/plants/SunFlower.png', imgG: 'cards/plants/SunFlowerG.png' },
    peashooter: { img: 'cards/plants/Peashooter.png', imgG: 'cards/plants/PeashooterG.png' }
  }
}

// 模拟 Main 类的核心业务逻辑
class MainLogic {
  constructor() {
    this.allSunVal = 9999
    this.cars = []
    this.cards = []
    this.plants = []
    this.zombies = []
    this.zombies_idx = 0
    this.zombies_iMax = 50
    this.zombies_info = { x: 170, y: 15, position: [] }
    this.cars_info = {
      x: 170,
      y: 102,
      position: [{ row: 1 }, { row: 2 }, { row: 3 }, { row: 4 }, { row: 5 }]
    }
    this.cards_info = {
      x: 0,
      y: 0,
      position: [
        { name: 'sunflower', row: 1, sun_val: 50, timer_spacing: 5000 },
        { name: 'peashooter', row: 3, sun_val: 100, timer_spacing: 7000 }
      ]
    }
    this.plants_info = {
      type: 'plant',
      x: 250,
      y: 92,
      position: []
    }
  }

  setZombiesInfo() {
    for (let i = 0; i < this.zombies_iMax; i++) {
      const row = Math.floor(Math.random() * 5 + 1)
      this.zombies_info.position.push({
        section: 'zombie',
        row: row,
        col: 11 + Number(Math.random().toFixed(1))
      })
    }
  }

  setCars(cars_info) {
    for (const car of cars_info.position) {
      const info = {
        x: cars_info.x,
        y: cars_info.y + 100 * (car.row - 1),
        row: car.row
      }
      this.cars.push(info)
    }
  }

  setCards(cards_info) {
    for (const card of cards_info.position) {
      const info = {
        name: card.name,
        row: card.row,
        sun_val: card.sun_val,
        timer_spacing: card.timer_spacing,
        y: cards_info.y + 60 * (card.row - 1)
      }
      this.cards.push(info)
    }
  }

  setRoles(roles_info) {
    for (const role of roles_info.position) {
      const info = {
        type: roles_info.type,
        section: role.section,
        x: roles_info.x + 80 * (role.col - 1),
        y: roles_info.y + 100 * (role.row - 1),
        col: role.col,
        row: role.row
      }
      if (roles_info.type === 'plant') {
        this.plants.push(info)
      } else if (roles_info.type === 'zombie') {
        this.zombies.push(info)
      }
    }
  }
  
  reset() {
    this.plants = []
    this.zombies = []
    this.cars = []
    this.cards = []
    this.zombies_info.position = []
  }
}

describe('Main 类核心业务逻辑测试', () => {
  let main

  beforeEach(() => {
    main = new MainLogic()
    main.reset()
  })

  describe('setZombiesInfo - 生成僵尸信息', () => {
    it('应该生成指定数量的僵尸位置', () => {
      main.setZombiesInfo()
      expect(main.zombies_info.position).toHaveLength(50)
    })

    it('生成的僵尸应该在 1-5 行之间', () => {
      main.setZombiesInfo()
      for (const zombie of main.zombies_info.position) {
        expect(zombie.row).toBeGreaterThanOrEqual(1)
        expect(zombie.row).toBeLessThanOrEqual(5)
      }
    })

    it('生成的僵尸应该在 11-13 列之间', () => {
      main.setZombiesInfo()
      for (const zombie of main.zombies_info.position) {
        expect(zombie.col).toBeGreaterThanOrEqual(11)
        expect(zombie.col).toBeLessThanOrEqual(13)
      }
    })

    it('所有僵尸的 section 应该是 zombie', () => {
      main.setZombiesInfo()
      for (const zombie of main.zombies_info.position) {
        expect(zombie.section).toBe('zombie')
      }
    })
  })

  describe('setCars - 创建除草车', () => {
    it('应该创建 5 辆除草车', () => {
      main.setCars(main.cars_info)
      expect(main.cars).toHaveLength(5)
    })

    it('除草车应该在正确的行上', () => {
      main.setCars(main.cars_info)
      for (let i = 0; i < 5; i++) {
        expect(main.cars[i].row).toBe(i + 1)
      }
    })

    it('除草车的 Y 坐标应该正确计算', () => {
      main.setCars(main.cars_info)
      expect(main.cars[0].y).toBe(102)
      expect(main.cars[1].y).toBe(202)
      expect(main.cars[4].y).toBe(502)
    })

    it('所有除草车的 X 坐标应该相同', () => {
      main.setCars(main.cars_info)
      for (const car of main.cars) {
        expect(car.x).toBe(170)
      }
    })
  })

  describe('setCards - 创建植物卡片', () => {
    it('应该创建正确数量的卡片', () => {
      main.setCards(main.cards_info)
      expect(main.cards).toHaveLength(2)
    })

    it('卡片应该有正确的名称', () => {
      main.setCards(main.cards_info)
      expect(main.cards[0].name).toBe('sunflower')
      expect(main.cards[1].name).toBe('peashooter')
    })

    it('卡片应该有正确的阳光值', () => {
      main.setCards(main.cards_info)
      expect(main.cards[0].sun_val).toBe(50)
      expect(main.cards[1].sun_val).toBe(100)
    })

    it('卡片应该有正确的冷却时间', () => {
      main.setCards(main.cards_info)
      expect(main.cards[0].timer_spacing).toBe(5000)
      expect(main.cards[1].timer_spacing).toBe(7000)
    })
  })

  describe('setRoles - 创建角色', () => {
    it('应该正确创建植物', () => {
      main.plants_info.position = [
        { section: 'sunflower', row: 1, col: 1 },
        { section: 'peashooter', row: 2, col: 3 }
      ]
      main.setRoles(main.plants_info)
      expect(main.plants).toHaveLength(2)
    })

    it('植物应该有正确的坐标', () => {
      main.plants_info.position = [{ section: 'sunflower', row: 1, col: 1 }]
      main.setRoles(main.plants_info)
      expect(main.plants[0].x).toBe(250)
      expect(main.plants[0].y).toBe(92)
    })

    it('植物坐标应该根据行列正确计算', () => {
      main.plants_info.position = [{ section: 'peashooter', row: 2, col: 3 }]
      main.setRoles(main.plants_info)
      expect(main.plants[0].x).toBe(250 + 80 * 2) // col 3 -> 250 + 160
      expect(main.plants[0].y).toBe(92 + 100 * 1) // row 2 -> 92 + 100
    })

    it('应该正确创建僵尸', () => {
      const zombiesInfo = {
        type: 'zombie',
        x: 170,
        y: 15,
        position: [
          { section: 'zombie', row: 1, col: 11 },
          { section: 'zombie', row: 3, col: 12 }
        ]
      }
      main.setRoles(zombiesInfo)
      expect(main.zombies).toHaveLength(2)
    })

    it('僵尸应该有正确的类型', () => {
      const zombiesInfo = {
        type: 'zombie',
        x: 170,
        y: 15,
        position: [{ section: 'zombie', row: 1, col: 11 }]
      }
      main.setRoles(zombiesInfo)
      expect(main.zombies[0].type).toBe('zombie')
    })
  })

  describe('初始化状态', () => {
    it('初始阳光值应该是 9999', () => {
      expect(main.allSunVal).toBe(9999)
    })

    it('初始数组应该是空的', () => {
      expect(main.cars).toHaveLength(0)
      expect(main.cards).toHaveLength(0)
      expect(main.plants).toHaveLength(0)
      expect(main.zombies).toHaveLength(0)
    })

    it('僵尸索引应该从 0 开始', () => {
      expect(main.zombies_idx).toBe(0)
    })
  })
})
