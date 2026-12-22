const KEY = 'cp_portfolio';

export function getHoldings() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}

function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function addHolding({ coinId, symbol, quantity, buyPrice, buyDate }) {
  const list = getHoldings();
  list.push({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
    coinId: coinId.trim().toLowerCase(),
    symbol: symbol.trim().toUpperCase(),
    quantity: Number(quantity),
    buyPrice: Number(buyPrice),
    buyDate: buyDate || new Date().toISOString().split('T')[0]
  });
  save(list);
}

export function updateHolding(id, patch) {
  const list = getHoldings();
  const idx = list.findIndex(h => h.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch };
    save(list);
  }
}

export function deleteHolding(id) {
  save(getHoldings().filter(h => h.id !== id));
}

export function calculatePortfolio(prices) {
  const holdings = getHoldings();
  let totalValue = 0, totalCost = 0;
  const allocation = holdings.map(h => {
    const currentPrice = prices[h.coinId]?.usd ?? 0;
    const value = h.quantity * currentPrice;
    const cost = h.quantity * h.buyPrice;
    totalValue += value;
    totalCost += cost;
    return { ...h, currentPrice, value, cost, pnl: value - cost };
  });
  return {
    totalValue, totalCost,
    totalPnl: totalValue - totalCost,
    totalPnlPercent: totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0,
    allocation
  };
}