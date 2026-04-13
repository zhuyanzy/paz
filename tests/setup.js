import '@testing-library/jest-dom'

global.window._main = {
  allSunVal: 9999,
  plants: [],
  zombies: [],
  cards: [],
  cars: [],
  fps: 60
}

global.Image = class {
  constructor() {
    this.src = ''
    this.onload = null
  }
}

global.HTMLCanvasElement.prototype.getContext = () => ({
  drawImage: () => {},
  clearRect: () => {},
  fillStyle: '',
  font: '',
  fontWeight: '',
  fillText: () => {},
  globalAlpha: 1,
  beginPath: () => {},
  closePath: () => {},
  save: () => {}
})
