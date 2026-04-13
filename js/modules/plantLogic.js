export class PlantLogic {
  constructor() {
    this.plantStates = {
      IDLE: 1,
      IDLE_H: 2,
      IDLE_M: 3,
      IDLE_L: 4,
      ATTACK: 5,
      DIGEST: 6
    }

    this.plantConfigs = {
      sunflower: { sun_val: 50, life: 3, canShoot: false, timer_spacing: 5000 },
      wallnut: { sun_val: 50, life: 12, canShoot: false, timer_spacing: 12000 },
      peashooter: { sun_val: 100, life: 3, canShoot: true, timer_spacing: 7000 },
      repeater: { sun_val: 150, life: 3, canShoot: true, timer_spacing: 10000 },
      gatlingpea: { sun_val: 200, life: 3, canShoot: true, timer_spacing: 15000 },
      chomper: { sun_val: 200, life: 5, canShoot: false, timer_spacing: 15000 },
      cherrybomb: { sun_val: 250, life: 3, canShoot: false, timer_spacing: 25000 }
    }
  }

  createPlant(type, row, col, x, y) {
    const config = this.plantConfigs[type]
    return {
      id: Math.random().toFixed(6) * Math.pow(10, 6),
      type: 'plant',
      section: type,
      x,
      y,
      row,
      col,
      life: config.life,
      state: type === 'wallnut' ? this.plantStates.IDLE_H : this.plantStates.IDLE,
      isDel: false,
      isHurt: false,
      canShoot: config.canShoot,
      bullets: [],
      attackPlantID: 0
    }
  }

  damagePlant(plant, damage = 1) {
    plant.life = Math.max(0, plant.life - damage)
    plant.isHurt = true
    
    if (plant.section === 'wallnut') {
      if (plant.life <= 4) {
        plant.state = this.plantStates.IDLE_L
      } else if (plant.life <= 8) {
        plant.state = this.plantStates.IDLE_M
      }
    }

    if (plant.life <= 0) {
      plant.isDel = true
    }

    return plant
  }

  canPlantAttackZombie(plant, zombie) {
    if (plant.section === 'sunflower' || plant.section === 'wallnut') {
      return false
    }

    if (plant.section === 'cherrybomb') {
      return Math.abs(plant.row - zombie.row) <= 1 && Math.abs(plant.col - zombie.col) <= 1
    }

    if (plant.section === 'chomper') {
      return plant.row === zombie.row && (zombie.col - plant.col) <= 1 && plant.state === this.plantStates.IDLE
    }

    if (plant.canShoot) {
      return plant.row === zombie.row && zombie.x < 940
    }

    return false
  }

  updatePlantState(plant) {
    if (plant.section === 'wallnut') {
      if (plant.life <= 4) {
        return this.plantStates.IDLE_L
      } else if (plant.life <= 8) {
        return this.plantStates.IDLE_M
      }
      return this.plantStates.IDLE_H
    }

    return plant.state
  }

  getPlantStateName(plant) {
    const states = {
      [this.plantStates.IDLE]: 'idle',
      [this.plantStates.IDLE_H]: 'idleH',
      [this.plantStates.IDLE_M]: 'idleM',
      [this.plantStates.IDLE_L]: 'idleL',
      [this.plantStates.ATTACK]: 'attack',
      [this.plantStates.DIGEST]: 'digest'
    }
    return states[plant.state] || 'idle'
  }

  checkBulletCollision(bullet, zombie) {
    return Math.abs(bullet.x - zombie.x) < 60 && zombie.life > 0
  }
}

export const plantLogic = new PlantLogic()
