export class GameLogic {
  constructor() {
    this.allSunVal = 9999
    this.zombies_iMax = 50
    this.sunTimer_difference = 20
    this.zombieTimer_difference = 12
    this.gameStates = {
      LOADING: 0,
      START: 1,
      RUNNING: 2,
      STOP: 3,
      PLANTWON: 4,
      ZOMBIEWON: 5
    }
  }

  changeSunNum(currentSun, num = 25) {
    return currentSun + num
  }

  canAffordPlant(currentSun, plantCost) {
    return currentSun >= plantCost
  }

  isInPlantableArea(row, col) {
    return row >= 1 && row <= 5 && col >= 1 && col <= 9
  }

  isPositionOccupied(plants, row, col) {
    return plants.some(plant => plant.row === row && plant.col === col)
  }

  canPlantAtPosition(plants, row, col) {
    return this.isInPlantableArea(row, col) && !this.isPositionOccupied(plants, row, col)
  }

  checkGameState(plants, zombies) {
    if (zombies.length === 0) {
      return this.gameStates.PLANTWON
    }
    
    const zombieReachedHouse = zombies.some(zombie => zombie.x < 50)
    if (zombieReachedHouse) {
      return this.gameStates.ZOMBIEWON
    }

    return this.gameStates.RUNNING
  }

  generateZombiePositions(count) {
    const positions = []
    for (let i = 0; i < count; i++) {
      const row = Math.floor(Math.random() * 5 + 1)
      positions.push({
        section: 'zombie',
        row: row,
        col: 11 + Number(Math.random().toFixed(1))
      })
    }
    return positions
  }

  calculateGridPosition(mouseX, mouseY) {
    const row = Math.floor((mouseY - 75) / 100) + 1
    const col = Math.floor((mouseX - 175) / 80) + 1
    return { row, col }
  }
}

export const gameLogic = new GameLogic()
