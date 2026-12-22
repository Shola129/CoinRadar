import { getTopCoins } from '../api/coingecko.js';
import { formatCurrency, formatPercent, formatLargeNumber } from '../utils/format.js';
import { escapeHTML } from '../utils/dom.js';
import { isWatched, toggleWatch } from '../modules/watchlist.js';

let allCoins = [];

const CATEGORY_MAP = {
  'layer-1': ['bitcoin', 'ethereum', 'solana', 'cardano', 'polkadot', 'avalanche-2', 'tron'],
  'defi': ['uniswap', 'aave', 'chainlink', 'maker', 'compound-governance-token'],
  'stablecoin': ['tether', 'usd-coin', 'dai', 'binance-usd'],
  'meme': ['dogecoin', 'shiba-inu', 'pepe', 'dogwifcoin']
};

export async function renderCoinExplorer() {
  const container = document.getElementById('coin-table');
  const search = document.getElementById('coin-search');
  const category = document.getElementById('coin-category');
  const sort = document.getElementById('coin-sort');

  try {
    const res = await getTopCoins(100);
    allCoins = Array.isArray(res.data) ? res.data : [];
    render();
    [search, category, sort].forEach(el => el.addEventListener('input', render));
  } catch (err) {
    container.innerHTML = `<div class="error-state"><p>Failed to load coins: ${escapeHTML(err.message)}</p><button class="btn btn--primary" onclick="location.reload()">Retry</button></div>`;
  }

  function render() {
    const q = (search.value || '').trim().toLowerCase();
    const cat = category.value;
    const sortBy = sort.value;

    let list = allCoins.filter(c => {
      const matchesQuery = !q || c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q);
      const matchesCat = cat === 'all' || (CATEGORY_MAP[cat] || []).includes(c.id);
      return matchesQuery && matchesCat;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case 'market_cap_asc': return (a.market_cap ?? 0) - (b.market_cap ?? 0);
        case 'price_desc': return (b.current_price ?? 0) - (a.current_price ?? 0);
        case 'price_asc': return (a.current_price ?? 0) - (b.current_price ?? 0);
        case 'change_desc': return (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0);
        case 'change_asc': return (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0);
        default: return (b.market_cap ?? 0) - (a.market_cap ?? 0);
      }
    });

    if (!list.length) {
      container.innerHTML = `<div class="card"><p class="muted">No coins match your filters.</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="card" style="padding:0; overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr><th>#</th><th>Name</th><th>Price</th><th>24h</th><th>Market Cap</th><th></th></tr>
          </thead>
          <tbody>
            ${list.map((c, i) => {
              const change = c.price_change_percentage_24h ?? 0;
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td><a href="${coinDetailHref(c.id)}" data-coin-id="${escapeHTML(c.id)}">${escapeHTML(c.name)}</a> <span class="muted">${escapeHTML(c.symbol.toUpperCase())}</span></td>
                  <td>${formatCurrency(c.current_price)}</td>
                  <td class="${change >= 0 ? 'price-up' : 'price-down'}">${formatPercent(change)}</td>
                  <td>$${formatLargeNumber(c.market_cap)}</td>
                  <td><button class="watchlist-btn ${isWatched(c.id) ? 'active' : ''}" data-watch="${escapeHTML(c.id)}">★</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  container.addEventListener('click', e => {
    if (!(e.target instanceof Element)) return;

    const coinLink = e.target.closest('a[data-coin-id]');
    if (coinLink) {
      e.preventDefault();
      location.assign(coinDetailHref(coinLink.dataset.coinId));
      return;
    }

    const btn = e.target.closest('[data-watch]');
    if (!btn) return;
    btn.classList.toggle('active', toggleWatch(btn.dataset.watch));
  });
}

function coinDetailHref(id) {
  const coinId = String(id);
  return `coin.html?${new URLSearchParams({ id: coinId })}#id=${encodeURIComponent(coinId)}`;
}