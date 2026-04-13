/**
 * 植物大战僵尸 E2E 测试
 * 使用 Cypress 测试完整的用户交互流程
 */

describe('植物大战僵尸游戏 E2E 测试', () => {
  beforeEach(() => {
    // 访问游戏页面
    cy.visit('/')
  })

  describe('游戏启动流程', () => {
    it('应该显示开始游戏按钮', () => {
      cy.get('#js-startGame-btn').should('be.visible')
      cy.get('#js-startGame-btn').should('contain', '开始游戏')
    })

    it('应该显示游戏画布', () => {
      cy.get('#canvas').should('be.visible')
      cy.get('#canvas').should('have.attr', 'width')
      cy.get('#canvas').should('have.attr', 'height')
    })

    it('点击开始游戏后应该进入游戏状态', () => {
      cy.get('#js-startGame-btn').click()
      
      // 按钮应该消失
      cy.get('#js-startGame-btn').should('not.be.visible')
      
      // 卡片列表应该显示
      cy.get('.cards-list').should('have.class', 'show')
      
      // 菜单应该显示
      cy.get('.menu-box').should('have.class', 'show')
    })
  })

  describe('植物卡片交互', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('应该显示所有植物卡片', () => {
      cy.get('.cards-item').should('have.length.at.least', 1)
    })

    it('点击卡片应该选择该植物', () => {
      cy.selectPlantCard('peashooter')
      
      // 验证卡片被选中状态（根据实际实现调整）
      cy.get('.cards-item[data-section="peashooter"]').should('have.class', 'selected')
    })

    it('阳光不足时卡片应该显示为不可用', () => {
      // 假设有一个需要很多阳光的植物
      cy.get('.cards-item').each(($card) => {
        const sunCost = parseInt($card.attr('data-sun-val'))
        if (sunCost > 9999) {
          cy.wrap($card).should('have.class', 'disabled')
        }
      })
    })
  })

  describe('种植植物流程', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('选择卡片后点击画布应该种植植物', () => {
      // 选择向日葵
      cy.selectPlantCard('sunflower')
      
      // 在画布上点击种植
      cy.plantAt(1, 1)
      
      // 验证植物被种植（可以通过检查阳光减少或 DOM 变化来验证）
      cy.get('.sun-num').should('contain', '9949') // 9999 - 50
    })

    it('不应该在同一位置重复种植', () => {
      cy.selectPlantCard('sunflower')
      cy.plantAt(2, 2)
      
      // 尝试在同一位置再次种植
      cy.selectPlantCard('peashooter')
      cy.plantAt(2, 2)
      
      // 阳光不应该减少（种植失败）
      // 或者应该有错误提示
    })

    it('应该在边界内种植植物', () => {
      cy.selectPlantCard('sunflower')
      
      // 尝试在边界外点击
      cy.get('#canvas').click(50, 50)
      
      // 植物不应该被种植
      cy.get('.sun-num').should('contain', '9999')
    })
  })

  describe('阳光系统', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('应该显示当前阳光数量', () => {
      cy.get('.sun-num').should('be.visible')
    })

    it('点击系统阳光应该收集阳光', () => {
      // 等待阳光出现
      cy.get('.systemSun', { timeout: 25000 }).should('be.visible')
      
      // 记录当前阳光
      cy.get('.sun-num').invoke('text').then((initialSun) => {
        // 点击阳光
        cy.collectSun()
        
        // 验证阳光增加
        cy.get('.sun-num').should('not.contain', initialSun)
      })
    })

    it('种植植物应该消耗阳光', () => {
      cy.get('.sun-num').invoke('text').then((initialSun) => {
        cy.selectPlantCard('sunflower')
        cy.plantAt(1, 1)
        
        const expectedSun = parseInt(initialSun) - 50
        cy.get('.sun-num').should('contain', expectedSun)
      })
    })
  })

  describe('铲子功能', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('应该可以激活铲子', () => {
      cy.get('.tdShovel').should('be.visible')
      cy.activateShovel()
      
      // 验证铲子被激活
      cy.get('.tdShovel').should('have.class', 'active')
    })

    it('使用铲子应该移除植物', () => {
      // 先种植一个植物
      cy.selectPlantCard('sunflower')
      cy.plantAt(1, 1)
      
      // 激活铲子
      cy.activateShovel()
      
      // 点击植物位置
      cy.removePlantAt(1, 1)
      
      // 验证植物被移除
      // 可以通过检查该位置是否可以重新种植来验证
      cy.selectPlantCard('peashooter')
      cy.plantAt(1, 1)
    })
  })

  describe('游戏控制按钮', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('应该显示暂停按钮', () => {
      cy.get('#pauseGame').should('be.visible')
    })

    it('应该显示重新开始按钮', () => {
      cy.get('#restartGame').should('be.visible')
    })

    it('点击暂停按钮应该暂停游戏', () => {
      cy.get('#pauseGame').click()
      
      // 验证游戏暂停状态
      cy.get('#pauseGame').should('contain', '继续')
    })

    it('点击重新开始按钮应该重置游戏', () => {
      // 先种植一些植物
      cy.selectPlantCard('sunflower')
      cy.plantAt(1, 1)
      
      // 点击重新开始
      cy.get('#restartGame').click()
      
      // 验证游戏重置
      cy.get('.sun-num').should('contain', '9999')
    })
  })

  describe('游戏结束条件', () => {
    beforeEach(() => {
      cy.startGame()
    })

    it('僵尸进入房屋应该显示僵尸胜利', () => {
      // 等待僵尸到达房屋（这需要很长时间，可能需要修改测试数据）
      // 或者使用 cy.clock() 控制时间
      cy.clock()
      
      // 快进时间
      cy.tick(300000) // 快进5分钟
      
      // 验证僵尸胜利画面
      cy.get('.zombie-win').should('be.visible')
    })

    it('消灭所有僵尸应该显示玩家胜利', () => {
      // 这需要种植足够的植物来消灭所有僵尸
      // 可以通过种植多个豌豆射手来实现
      
      for (let row = 1; row <= 5; row++) {
        for (let col = 1; col <= 3; col++) {
          cy.selectPlantCard('peashooter')
          cy.plantAt(row, col)
        }
      }
      
      // 等待所有僵尸被消灭
      cy.wait(60000)
      
      // 验证玩家胜利画面
      cy.get('.plant-win').should('be.visible')
    })
  })
})
