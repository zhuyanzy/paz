export class ZombieLogic {
  constructor() {
    this.zombieStates = {
      IDLE: 1,
      RUN: 2,
      ATTACK: 3,
      DIEBOOM: 4,
      DYING: 5,
      DIE: 6,
      DIGEST: 7
    }
  }

  createZombie(row, col, x, y) {
    return {
      id: Math.random().toFixed(6) * Math.pow(10, 6),
      type: 'zombie',
      section: 'zombie',
      x,
      y,
      row,
      col,
      life: 10,
      state: this.zombieStates.IDLE,
      isDel: false,
      isHurt: false,
      canMove: true,
      attackPlantID: 0,
      speed: 3
    }
  }

  damageZombie(zombie, damage = 1) {
    zombie.life = Math.max(0, zombie.life - damage)
    zombie.isHurt = true

    if (zombie.life === 2) {
      zombie.state = this.zombieStates.DYING
    } else if (zombie.life === 0) {
      zombie.state = this.zombieStates.DIE
      zombie.isDel = true
    }

    return zombie
  }

  killZombieByExplosion(zombie) {
    zombie.life = 0
    zombie.state = this.zombieStates.DIEBOOM
    zombie.isDel = true
    return zombie
  }

  canZombieAttackPlant(zombie, plant) {
    return plant.row === zombie.row && 
           !plant.isDel && 
           zombie.x - plant.x < -20 && 
           zombie.x - plant.x > -60
  }

  isZombieInAttackRange(zombie, plant) {
    return zombie.row === plant.row &&
           zombie.x - plant.x < -20 &&
           zombie.x - plant.x > -60
  }

  isZombieNearHouse(zombie) {
    return zombie.x < 150
  }

  moveZombie(zombie, gameState) {
    if (gameState === 2 && zombie.canMove) {
      zombie.x -= zombie.speed / 17
      zombie.col = Math.floor((zombie.x - 170) / 80 + 1)
    }
    return zombie
  }

  getZombieStateName(zombie) {
    const states = {
      [this.zombieStates.IDLE]: 'idle',
      [this.zombieStates.RUN]: 'run',
      [this.zombieStates.ATTACK]: 'attack',
      [this.zombieStates.DIEBOOM]: 'dieboom',
      [this.zombieStates.DYING]: 'dying',
      [this.zombieStates.DIE]: 'die',
      [this.zombieStates.DIGEST]: 'digest'
    }
    return states[zombie.state] || 'idle'
  }

  checkCarCollision(car, zombie) {
    return car.row === zombie.row &&
           car.state === 2 &&
           zombie.x > car.x
  }
}

export const zombieLogic = new ZombieLogic()
