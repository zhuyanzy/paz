// 测试环境初始化
import '@testing-library/jest-dom'
import { JSDOM } from 'jsdom'

// 创建 JSDOM 实例
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost',
  pretendToBeVisual: true,
  resources: 'usable'
})

// 设置全局对象
global.window = dom.window
global.document = dom.window.document
global.navigator = dom.window.navigator

// 模拟 Canvas API
global.HTMLCanvasElement.prototype.getContext = () => ({
  fillRect: () => {},
  clearRect: () => {},
  getImageData: () => ({ data: [] }),
  putImageData: () => {},
  createImageData: () => ({ data: [] }),
  setTransform: () => {},
  drawImage: () => {},
  save: () => {},
  fillText: () => {},
  restore: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  closePath: () => {},
  stroke: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  arc: () => {},
  fill: () => {},
  measureText: () => ({ width: 0 }),
  transform: () => {},
  rect: () => {},
  clip: () => {},
})

// 模拟 Image 类
global.Image = class {
  constructor() {
    setTimeout(() => {
      if (this.onload) this.onload()
    }, 0)
  }
}

// 模拟 requestAnimationFrame
global.requestAnimationFrame = (callback) => setTimeout(callback, 16)
global.cancelAnimationFrame = (id) => clearTimeout(id)

// 模拟 window._main
global.window._main = {
  allSunVal: 9999,
  plants: [],
  zombies: [],
  cards: [],
  cars: [],
  sunnum: null,
  shovel: null,
  plants_info: {
    x: 250,
    y: 92,
    position: []
  },
  zombies_info: {
    x: 170,
    y: 15,
    position: []
  }
}
