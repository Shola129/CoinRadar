import { getSimplePrices } from '../api/coingecko.js';
import { getHoldings, addHolding, deleteHolding, calculatePortfolio } from '../modules/portfolio.js';
import { formatCurrency, formatPercent, formatDate } from '../utils/format.js';
import { escapeHTML } from '../utils/dom.js';

export async function renderPortfolio() {
  const form = document.getElementById('holding-form');
  const summaryEl = document.getElementById('portfolio-summary');
  const holdingsEl = document.getElementById('portfolio-holdings');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const coinId = document.getElementById('h-coin-id').value.trim();
    const symbol = document.getElementById('h-symbol').value.trim();
    const quantity = parseFloat(document.getElementById('h-quantity').value);
    const buyPrice = parseFloat(document.getElementById('h-buy-price').value);
    const buyDate = document.getElementById('h-buy-date').value;

    if (!coinId || !symbol || !(quantity > 0) || !(buyPrice > 0)) {
      alert('Please fill all fields with valid values.');
      return;
    }
    addHolding({ coinId, symbol, quantity, buyPrice, buyDate });
    form.reset();
    refresh();
  });

  holdingsEl.addEventListener('click', e => {
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    if (confirm('Delete this holding?')) {
      deleteHolding(btn.dataset.delete);
      refresh();
    }
  });

  async function refresh() {
    const holdings = getHoldings();
    if (!holdings.length) {
      summaryEl.innerHTML = '';
      holdingsEl.innerHTML = `<div class="card"><p class="muted">No holdings yet. Add your first one above.</p></div>`;
      return;
    }

    summaryEl.innerHTML = `<div class="skeleton-loader">Loading live prices…</div>`;
    holdingsEl.innerHTML = '';

    try {
      const ids = [...new Set(holdings.map(h => h.coinId))];
      const priceRes = await getSimplePrices(ids);
      const prices = priceRes.data || {};
      const p = calculatePortfolio(prices);

      summaryEl.innerHTML = `
        <div class="market-stats">
          <div class="stat-card"><span class="stat-label">Total Value</span><span class="stat-value">${formatCurrency(p.totalValue)}</span></div>
          <div class="stat-card"><span class="stat-label">Total Cost</span><span class="stat-value">${formatCurrency(p.totalCost)}</span></div>
          <div class="stat-card"><span class="stat-label">Total P&L</span><span class="stat-value ${p.totalPnl >= 0 ? 'price-up' : 'price-down'}">${formatCurrency(p.totalPnl)}</span></div>
          <div class="stat-card"><span class="stat-label">P&L %</span><span class="stat-value ${p.totalPnlPercent >= 0 ? 'price-up' : 'price-down'}">${formatPercent(p.totalPnlPercent)}</span></div>
        </div>
      `;

      const total = p.totalValue || 1;
      const allocationBar = p.allocation.map(a => {
        const pct = (a.value / total) * 100;
        return `<div class="allocation-segment" style="width:${pct}%; background: hsl(${(a.symbol.length * 47) % 360}, 70%, 55%);" title="${escapeHTML(a.symbol)} ${pct.toFixed(1)}%"></div>`;
      }).join('');

      holdingsEl.innerHTML = `
        <section class="card">
          <h2>Asset Allocation</h2>
          <div class="allocation-bar">${allocationBar}</div>
        </section>
        <section class="card" style="padding:0; overflow-x:auto;">
          <table class="data-table">
            <thead><tr><th>Coin</th><th>Quantity</th><th>Buy Price</th><th>Current</th><th>Value</th><th>P&L</th><th>Buy Date</th><th></th></tr></thead>
            <tbody>
              ${p.allocation.map(a => `
                <tr>
                  <td><a href="coin.html?${new URLSearchParams({ id: a.coinId })}#id=${encodeURIComponent(a.coinId)}" data-coin-id="${escapeHTML(a.coinId)}">${escapeHTML(a.symbol)}</a></td>
                  <td>${a.quantity}</td>
                  <td>${formatCurrency(a.buyPrice)}</td>
                  <td>${formatCurrency(a.currentPrice)}</td>
                  <td>${formatCurrency(a.value)}</td>
                  <td class="${a.pnl >= 0 ? 'price-up' : 'price-down'}">${formatCurrency(a.pnl)}</td>
                  <td>${formatDate(a.buyDate)}</td>
                  <td><button class="btn btn--danger btn--sm" data-delete="${escapeHTML(a.id)}">Delete</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </section>
      `;
    } catch (err) {
      summaryEl.innerHTML = '';
      holdingsEl.innerHTML = `<div class="error-state"><p>Could not fetch live prices: ${escapeHTML(err.message)}. Your holdings are still saved locally.</p></div>`;
    }
  }

  refresh();
}