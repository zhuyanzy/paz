export class CardLogic {
  constructor() {
    this.cardConfigs = [
      { name: 'sunflower', row: 1, sun_val: 50, timer_spacing: 5000 },
      { name: 'wallnut', row: 2, sun_val: 50, timer_spacing: 12000 },
      { name: 'peashooter', row: 3, sun_val: 100, timer_spacing: 7000 },
      { name: 'repeater', row: 4, sun_val: 150, timer_spacing: 10000 },
      { name: 'gatlingpea', row: 5, sun_val: 200, timer_spacing: 15000 },
      { name: 'chomper', row: 6, sun_val: 200, timer_spacing: 15000 },
      { name: 'cherrybomb', row: 7, sun_val: 250, timer_spacing: 25000 }
    ]
  }

  createCard(cardConfig) {
    return {
      name: cardConfig.name,
      canGrow: true,
      canClick: true,
      timer_spacing: cardConfig.timer_spacing,
      timer_num: cardConfig.timer_spacing / 1000,
      sun_val: cardConfig.sun_val,
      row: cardConfig.row,
      x: 0,
      y: 60 * (cardConfig.row - 1)
    }
  }

  createAllCards() {
    return this.cardConfigs.map(config => this.createCard(config))
  }

  updateCardCooldown(card) {
    if (card.timer_num !== 0) {
      card.timer_num--
    } else {
      card.timer_num = card.timer_spacing / 1000
      card.canClick = true
    }
    return card
  }

  canUseCard(card, currentSun) {
    return card.canClick && currentSun >= card.sun_val
  }

  useCard(card) {
    card.canClick = false
    card.timer_num = card.timer_spacing / 1000
    return card
  }

  checkCardAffordability(cards, currentSun) {
    return cards.map(card => ({
      ...card,
      canGrow: currentSun >= card.sun_val
    }))
  }
}

export const cardLogic = new CardLogic()
