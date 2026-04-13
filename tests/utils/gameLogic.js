/**
 * 游戏核心业务逻辑 - 与 DOM 解耦
 * 这些函数可以在不依赖浏览器环境的情况下进行测试
 */

/**
 * 计算植物种植位置
 * @param {number} col - 列坐标 (1-9)
 * @param {number} row - 行坐标 (1-5)
 * @param {Object} basePosition - 基础位置配置
 * @param {number} basePosition.x - 初始 x 坐标
 * @param {number} basePosition.y - 初始 y 坐标
 * @param {number} basePosition.colWidth - 列宽度
 * @param {number} basePosition.rowHeight - 行高度
 * @returns {Object} - 计算后的坐标 {x, y}
 */
export function calculatePlantPosition(col, row, basePosition) {
  const { x: baseX, y: baseY, colWidth = 80, rowHeight = 100 } = basePosition
  return {
    x: baseX + colWidth * (col - 1),
    y: baseY + rowHeight * (row - 1)
  }
}

/**
 * 检查位置是否可以种植植物
 * @param {number} row - 行坐标
 * @param {number} col - 列坐标
 * @param {Array} existingPlants - 已存在的植物数组
 * @returns {boolean}
 */
export function canPlantAtPosition(row, col, existingPlants) {
  // 检查边界
  if (row < 1 || row > 5 || col < 1 || col > 9) {
    return false
  }
  // 检查是否已有植物
  for (const plant of existingPlants) {
    if (plant.row === row && plant.col === col) {
      return false
    }
  }
  return true
}

/**
 * 检查是否有足够的阳光种植植物
 * @param {number} currentSun - 当前阳光数量
 * @param {number} requiredSun - 需要的阳光数量
 * @returns {boolean}
 */
export function hasEnoughSun(currentSun, requiredSun) {
  return currentSun >= requiredSun
}

/**
 * 计算卡片冷却后的剩余时间
 * @param {number} totalCooldown - 总冷却时间(秒)
 * @param {number} elapsedTime - 已过去的时间(秒)
 * @returns {number} - 剩余时间(秒)
 */
export function calculateCooldownRemaining(totalCooldown, elapsedTime) {
  const remaining = totalCooldown - elapsedTime
  return Math.max(0, remaining)
}

/**
 * 判断僵尸是否进入攻击范围
 * @param {Object} zombie - 僵尸对象
 * @param {Object} plant - 植物对象
 * @param {number} attackRange - 攻击范围
 * @returns {boolean}
 */
export function isZombieInAttackRange(zombie, plant, attackRange = 50) {
  // 同一行且距离在攻击范围内
  if (zombie.row !== plant.row) {
    return false
  }
  const distance = Math.abs(zombie.x - plant.x)
  return distance <= attackRange
}

/**
 * 判断僵尸是否可以移动
 * @param {Object} zombie - 僵尸对象
 * @param {Array} plants - 植物数组
 * @param {number} stopRange - 停止移动的范围
 * @returns {boolean}
 */
export function canZombieMove(zombie, plants, stopRange = 60) {
  for (const plant of plants) {
    if (zombie.row === plant.row) {
      const distance = Math.abs(zombie.x - plant.x)
      if (distance <= stopRange && !plant.isDel) {
        return false
      }
    }
  }
  return true
}

/**
 * 计算子弹伤害
 * @param {Object} bullet - 子弹对象
 * @param {Object} zombie - 僵尸对象
 * @param {number} damage - 伤害值
 * @returns {Object} - 更新后的僵尸状态
 */
export function calculateBulletDamage(bullet, zombie, damage = 1) {
  if (!zombie || zombie.isDel) {
    return zombie
  }
  
  const newLife = zombie.life - damage
  return {
    ...zombie,
    life: newLife,
    isDel: newLife <= 0
  }
}

/**
 * 计算僵尸对植物的伤害
 * @param {Object} zombie - 僵尸对象
 * @param {Object} plant - 植物对象
 * @param {number} damage - 伤害值
 * @returns {Object} - 更新后的植物状态
 */
export function calculateZombieAttackDamage(zombie, plant, damage = 1) {
  if (!plant || plant.isDel) {
    return plant
  }
  
  const newLife = plant.life - damage
  return {
    ...plant,
    life: newLife,
    isDel: newLife <= 0
  }
}

/**
 * 更新阳光数量
 * @param {number} currentSun - 当前阳光数量
 * @param {number} amount - 变化量(正数为增加，负数为消耗)
 * @returns {number} - 更新后的阳光数量
 */
export function updateSunAmount(currentSun, amount) {
  const newAmount = currentSun + amount
  return Math.max(0, newAmount)
}

/**
 * 检查游戏是否结束
 * @param {Array} zombies - 僵尸数组
 * @param {number} zombieThreshold - 僵尸进入房屋的阈值
 * @returns {Object} - { isGameOver, winner }
 */
export function checkGameEnd(zombies, zombieThreshold = 50) {
  // 检查僵尸是否进入房屋
  for (const zombie of zombies) {
    if (zombie.x < zombieThreshold) {
      return { isGameOver: true, winner: 'zombie' }
    }
  }
  
  // 检查是否所有僵尸都被消灭
  const aliveZombies = zombies.filter(z => !z.isDel)
  if (zombies.length > 0 && aliveZombies.length === 0) {
    return { isGameOver: true, winner: 'plant' }
  }
  
  return { isGameOver: false, winner: null }
}

/**
 * 生成随机僵尸位置
 * @param {number} count - 生成数量
 * @param {Object} config - 配置
 * @param {number} config.minCol - 最小列
 * @param {number} config.maxCol - 最大列
 * @returns {Array} - 僵尸位置数组
 */
export function generateRandomZombiePositions(count, config = {}) {
  const { minCol = 11, maxCol = 13 } = config
  const positions = []
  
  for (let i = 0; i < count; i++) {
    const row = Math.floor(Math.random() * 5) + 1
    const col = minCol + Number(Math.random().toFixed(1)) * (maxCol - minCol)
    positions.push({
      section: 'zombie',
      row,
      col
    })
  }
  
  return positions
}

/**
 * 计算植物状态（用于坚果墙等有多状态的植物）
 * @param {Object} plant - 植物对象
 * @param {Object} thresholds - 血量阈值
 * @returns {string} - 状态名称
 */
export function calculatePlantState(plant, thresholds = { high: 2, medium: 1 }) {
  if (plant.section !== 'wallnut') {
    return 'normal'
  }
  
  if (plant.life > thresholds.high) {
    return 'idleH' // 高血量
  } else if (plant.life > thresholds.medium) {
    return 'idleM' // 中等血量
  } else {
    return 'idleL' // 低血量
  }
}

/**
 * 计算除草车是否应该启动
 * @param {Object} car - 除草车对象
 * @param {Array} zombies - 僵尸数组
 * @param {number} triggerDistance - 触发距离
 * @returns {boolean}
 */
export function shouldCarActivate(car, zombies, triggerDistance = 150) {
  for (const zombie of zombies) {
    if (zombie.row === car.row && zombie.x < triggerDistance) {
      return true
    }
  }
  return false
}

/**
 * 计算除草车是否消灭僵尸
 * @param {Object} car - 除草车对象
 * @param {Object} zombie - 僵尸对象
 * @returns {boolean}
 */
export function canCarKillZombie(car, zombie) {
  if (car.row !== zombie.row) {
    return false
  }
  return zombie.x - car.x < 0 && zombie.x < 950
}
