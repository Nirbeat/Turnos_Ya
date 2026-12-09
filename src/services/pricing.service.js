import config from '../config/index.js';

function calculate(age) {
  const basePrice = config.turnPrice;
  const isRetired = Number(age) > config.retiredAge;
  const discountRate = isRetired ? config.retiredDiscount : 0;
  const discountPercent = Math.round(discountRate * 100);
  const discountAmount = Math.round(basePrice * discountRate);

  return {
    basePrice,
    discountPercent,
    discountAmount,
    total: isRetired ? basePrice - discountAmount : basePrice + 500,
    isRetired
  };
}

export { calculate };
