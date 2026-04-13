// Cypress E2E 测试支持文件
// 这里可以添加全局的 beforeEach、自定义命令等

// 自定义命令：等待游戏加载
Cypress.Commands.add('waitForGameLoad', () => {
  cy.get('#canvas', { timeout: 10000 }).should('be.visible')
})

// 自定义命令：开始游戏
Cypress.Commands.add('startGame', () => {
  cy.get('#js-startGame-btn').click()
  cy.wait(3000) // 等待游戏启动动画
})

// 自定义命令：选择植物卡片
Cypress.Commands.add('selectPlantCard', (plantName) => {
  cy.get(`.cards-item[data-section="${plantName}"]`).click()
})

// 自定义命令：在指定位置种植植物
Cypress.Commands.add('plantAt', (row, col) => {
  // 计算画布上的坐标
  const x = 175 + 80 * (col - 1) + 40
  const y = 75 + 100 * (row - 1) + 50
  cy.get('#canvas').click(x, y)
})

// 自定义命令：收集阳光
Cypress.Commands.add('collectSun', () => {
  cy.get('.systemSun').click({ multiple: true, force: true })
})

// 自定义命令：激活铲子
Cypress.Commands.add('activateShovel', () => {
  cy.get('.tdShovel').click()
})

// 自定义命令：铲除植物
Cypress.Commands.add('removePlantAt', (row, col) => {
  const x = 175 + 80 * (col - 1) + 40
  const y = 75 + 100 * (row - 1) + 50
  cy.get('#canvas').click(x, y)
})
