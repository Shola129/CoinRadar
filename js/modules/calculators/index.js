export const pnl = ({ buyPrice, sellPrice, quantity, feePercent = 0 }) => {
  const buyTotal = buyPrice * quantity;
  const sellTotal = sellPrice * quantity;
  const buyFee = buyTotal * (feePercent / 100);
  const sellFee = sellTotal * (feePercent / 100);
  const netCost = buyTotal + buyFee;
  const netProceeds = sellTotal - sellFee;
  const pnlVal = netProceeds - netCost;
  return {
    pnl: pnlVal.toFixed(2),
    pnlPercent: netCost > 0 ? ((pnlVal / netCost) * 100).toFixed(2) : '0.00',
    netCost: netCost.toFixed(2),
    netProceeds: netProceeds.toFixed(2),
    isProfit: pnlVal >= 0
  };
};

export const btcInvestment = ({ investment, btcPrice, feePercent = 0 }) => {
  const effective = investment * (1 - feePercent / 100);
  const btc = btcPrice > 0 ? effective / btcPrice : 0;
  return { btcAmount: btc.toFixed(8), effectiveInvestment: effective.toFixed(2) };
};

export const percentChange = ({ oldPrice, newPrice }) => {
  const change = oldPrice > 0 ? ((newPrice - oldPrice) / oldPrice) * 100 : 0;
  return {
    changePercent: change.toFixed(2),
    isGain: change >= 0,
    absoluteChange: (newPrice - oldPrice).toFixed(2)
  };
};

export const convert = ({ amount, rate }) => {
  return { converted: (amount * rate).toFixed(2) };
};

export const dca = ({ periods }) => {
  const totalInvested = periods.reduce((s, p) => s + p.amount, 0);
  const totalUnits = periods.reduce((s, p) => s + (p.price > 0 ? p.amount / p.price : 0), 0);
  const avgPrice = totalUnits > 0 ? totalInvested / totalUnits : 0;
  return {
    totalInvested: totalInvested.toFixed(2),
    totalUnits: totalUnits.toFixed(8),
    averagePrice: avgPrice.toFixed(2)
  };
};

export const tradingFee = ({ amount, feePercent, maker = false }) => {
  const fee = amount * (feePercent / 100);
  return { fee: fee.toFixed(2), netAmount: (amount - fee).toFixed(2) };
};

export const marketCap = ({ circulatingSupply, price }) => {
  return { marketCap: (circulatingSupply * price).toFixed(2) };
};

export const breakEven = ({ totalCost, quantity }) => {
  return { breakEvenPrice: quantity > 0 ? (totalCost / quantity).toFixed(4) : '0.0000' };
};

export const positionSize = ({ accountSize, riskPercent, entry, stopLoss }) => {
  const riskAmount = accountSize * (riskPercent / 100);
  const perUnitRisk = Math.abs(entry - stopLoss);
  const size = perUnitRisk > 0 ? riskAmount / perUnitRisk : 0;
  return {
    riskAmount: riskAmount.toFixed(2),
    positionSize: size.toFixed(6),
    positionValue: (size * entry).toFixed(2)
  };
};

export const mining = ({ hashrate, networkHashrate, blockReward, coinPrice, powerWatts, electricityPerKwh, poolFeePercent = 1, hoursPerDay = 24 }) => {
  const share = hashrate / networkHashrate;
  const blocksPerDay = 144; // Bitcoin assumption
  const gross = share * blocksPerDay * blockReward * coinPrice * (1 - poolFeePercent / 100);
  const kwhPerDay = (powerWatts / 1000) * hoursPerDay;
  const cost = kwhPerDay * electricityPerKwh;
  const net = gross - cost;
  return {
    grossDaily: gross.toFixed(2),
    electricityDaily: cost.toFixed(2),
    netDaily: net.toFixed(2),
    netMonthly: (net * 30).toFixed(2),
    assumptions: `Assumes ${blocksPerDay} blocks/day, ${poolFeePercent}% pool fee, ${hoursPerDay}h operation. Difficulty adjusts over time.`
  };
};