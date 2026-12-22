import { getMarketOverview, getTrending, getTopCoins } from '../api/coingecko.js';
import { formatLargeNumber, formatCurrency, formatPercent } from '../utils/format.js';
import { escapeHTML } from '../utils/dom.js';
import { isWatched, toggleWatch } from '../modules/watchlist.js';

export async function renderDashboard() {
  const container = document.getElementById('dashboard');
  if (!container) return;

  try {
    const results = await Promise.allSettled([
      getMarketOverview(),
      getTrending(),
      getTopCoins(50)
    ]);
    const labels = ['Market overview', 'Trending coins', 'Coin prices'];
    const failures = results
      .map((result, index) => result.status === 'rejected'
        ? `${labels[index]}: ${result.reason?.message || 'request failed'}`
        : null)
      .filter(Boolean);
    if (failures.length === results.length) {
      throw new Error(failures.join(' '));
    }

    const global = results[0].status === 'fulfilled'
      ? results[0].value
      : { data: { data: {} }, source: 'unavailable' };
    const trending = results[1].status === 'fulfilled'
      ? results[1].value
      : { data: { coins: [] }, source: 'unavailable' };
    const coins = results[2].status === 'fulfilled'
      ? results[2].value
      : { data: [], source: 'unavailable' };

    const g = global.data?.data || {};
    const marketCap = g.total_market_cap?.usd;
    const volume = g.total_volume?.usd;
    const btcDom = g.market_cap_percentage?.btc;
    const ethDom = g.market_cap_percentage?.eth;

    const sourceBadge = global.source !== 'live'
      ? `<span class="badge badge--cache">${global.source === 'stale' ? 'Stale cache' : global.source === 'cache' ? 'Cached' : 'Unavailable'}</span>`
      : '';

    const coinList = Array.isArray(coins.data) ? coins.data : [];
    const gainers = [...coinList].sort((a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0)).slice(0, 5);
    const losers = [...coinList].sort((a, b) => (a.price_change_percentage_24h ?? 0) - (b.price_change_percentage_24h ?? 0)).slice(0, 5);
    const excludedTrendingIds = new Set(['ondo-finance', 'venice-token', 'initia', 'near']);
    const excludedTrendingSymbols = new Set(['ONDO', 'VVV', 'INIT', 'NEAR']);
    const isExcludedTrendingCoin = coin => {
      const name = (coin.name || '').toLowerCase();
      const symbol = (coin.symbol || '').toUpperCase();
      return excludedTrendingIds.has(coin.id)
        || excludedTrendingSymbols.has(symbol)
        || ['ondo', 'venice', 'venice token', 'initia', 'near protocol'].includes(name);
    };
    const trendingCoins = (trending.data?.coins || [])
      .map(c => c.item)
      .filter(c => c?.id && !isExcludedTrendingCoin(c))
      .slice(0, 7);
    const selectedTrendingIds = new Set(trendingCoins.map(c => c.id));
    const popularCoinReplacements = coinList
      .filter(c => !selectedTrendingIds.has(c.id) && !isExcludedTrendingCoin(c))
      .slice(0, Math.max(0, 7 - trendingCoins.length))
      .map(c => ({
        id: c.id,
        name: c.name,
        symbol: c.symbol,
        market_cap_rank: c.market_cap_rank
      }));
    const displayedTrendingCoins = [...trendingCoins, ...popularCoinReplacements]
      .slice(0, 7);
    const partialFailureNotice = failures.length
      ? `<div class="error-state"><p>Some market data could not be refreshed: ${escapeHTML(failures.join(' · '))}. Available data is still shown; try again shortly.</p></div>`
      : '';

    container.innerHTML = `
      ${partialFailureNotice}
      <div class="market-stats">
        <div class="stat-card">
          <span class="stat-label">Total Market Cap ${sourceBadge}</span>
          <span class="stat-value">$${formatLargeNumber(marketCap)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">24h Volume</span>
          <span class="stat-value">$${formatLargeNumber(volume)}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">BTC Dominance</span>
          <span class="stat-value">${Number.isFinite(btcDom) ? `${btcDom.toFixed(2)}%` : '—'}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">ETH Dominance</span>
          <span class="stat-value">${Number.isFinite(ethDom) ? `${ethDom.toFixed(2)}%` : '—'}</span>
        </div>
      </div>

      <section class="card">
        <h2>Trending</h2>
        <div class="card-grid">
          ${displayedTrendingCoins.length ? displayedTrendingCoins.map(c => `
            <a class="card-link" href="${coinDetailHref(c.id)}" data-coin-id="${escapeHTML(c.id)}">
              <h3>${escapeHTML(c.name)} <span class="muted">${escapeHTML(c.symbol)}</span></h3>
              <p>Rank #${c.market_cap_rank ?? '—'}</p>
            </a>
          `).join('') : '<p class="muted">Trending data is temporarily unavailable.</p>'}
        </div>
      </section>

      <section class="card">
        <h2>Top Gainers (24h)</h2>
        <table class="data-table">
          <thead><tr><th>#</th><th>Name</th><th>Price</th><th>24h</th><th></th></tr></thead>
          <tbody>
            ${gainers.length ? gainers.map((c, i) => `
              <tr>
                <td>${i + 1}</td>
                <td><a href="${coinDetailHref(c.id)}" data-coin-id="${escapeHTML(c.id)}">${escapeHTML(c.name)}</a> <span class="muted">${escapeHTML(c.symbol.toUpperCase())}</span></td>
                <td>${formatCurrency(c.current_price)}</td>
                <td class="price-up">${formatPercent(c.price_change_percentage_24h)}</td>
                <td><button class="watchlist-btn ${isWatched(c.id) ? 'active' : ''}" data-watch="${escapeHTML(c.id)}">★</button></td>
              </tr>
            `).join('') : '<tr><td colspan="5">Market prices are temporarily unavailable.</td></tr>'}
          </tbody>
        </table>
      </section>

      <section class="card">
        <h2>Top Losers (24h)</h2>
        <table class="data-table">
          <thead><tr><th>#</th><th>Name</th><th>Price</th><th>24h</th><th></th></tr></thead>
          <tbody>
            ${losers.length ? losers.map((c, i) => `
              <tr>
                <td>${i + 1}</td>
                <td><a href="${coinDetailHref(c.id)}" data-coin-id="${escapeHTML(c.id)}">${escapeHTML(c.name)}</a> <span class="muted">${escapeHTML(c.symbol.toUpperCase())}</span></td>
                <td>${formatCurrency(c.current_price)}</td>
                <td class="price-down">${formatPercent(c.price_change_percentage_24h)}</td>
                <td><button class="watchlist-btn ${isWatched(c.id) ? 'active' : ''}" data-watch="${escapeHTML(c.id)}">★</button></td>
              </tr>
            `).join('') : '<tr><td colspan="5">Market prices are temporarily unavailable.</td></tr>'}
          </tbody>
        </table>
      </section>
    `;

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
      const id = btn.dataset.watch;
      const active = toggleWatch(id);
      btn.classList.toggle('active', active);
    });
  } catch (err) {
    const message = location.protocol === 'file:'
      ? 'CoinRadar must be opened from an HTTP or HTTPS server for live market requests. See README.md for setup instructions.'
      : err.message;
    container.innerHTML = `
      <div class="error-state">
        <p>Failed to load market data: ${escapeHTML(message)}</p>
        <button class="btn btn--primary" onclick="location.reload()">Retry</button>
      </div>
    `;
  }
}

function coinDetailHref(id) {
  const coinId = String(id);
  return `coin.html?${new URLSearchParams({ id: coinId })}#id=${encodeURIComponent(coinId)}`;
}