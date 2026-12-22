import { getCoinDetail, getCoinChart } from '../api/coingecko.js';
import { formatCurrency, formatLargeNumber, formatPercent, formatDate } from '../utils/format.js';
import { escapeHTML } from '../utils/dom.js';
import { isWatched, toggleWatch } from '../modules/watchlist.js';

export async function renderCoinDetail() {
  const root = document.getElementById('coin-detail');
  if (!root) return;

  const queryParams = new URLSearchParams(location.search);
  const fragmentParams = new URLSearchParams(location.hash.slice(1));
  const id = (queryParams.get('id') || fragmentParams.get('id') || '').trim();
  if (!id) {
    root.innerHTML = '<div class="error-state"><p>No coin was selected. Open a coin from the market list to view its details.</p><a class="btn btn--primary" href="index.html">Back to market</a></div>';
    return;
  }

  document.title = `${id} — CoinRadar`;

  try {
    const [detailResult, chartResult] = await Promise.allSettled([
      getCoinDetail(id),
      getCoinChart(id, 7)
    ]);
    if (detailResult.status !== 'fulfilled') throw detailResult.reason;
    const detailRes = detailResult.value;
    const chartRes = chartResult.status === 'fulfilled' ? chartResult.value : null;
    const c = detailRes.data;
    if (!c?.id || c.id.toLowerCase() !== id.toLowerCase()) {
      throw new Error(`Market API returned ${c?.id || 'an unknown coin'} instead of ${id}.`);
    }
    const m = c.market_data || {};
    const price = m.current_price?.usd ?? 0;
    const change = m.price_change_percentage_24h ?? 0;
    const desc = (c.description?.en || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 600);
    const sourceBadge = detailRes.source !== 'live'
      ? `<span class="badge badge--cache">${detailRes.source === 'stale' ? 'Stale cache' : 'Cached'}</span>`
      : '<span class="badge">Live market data</span>';
    const priceText = formatPrice(price);
    const safeHomepage = getSafeLinks(c.links?.homepage);
    const safeExplorers = getSafeLinks(c.links?.blockchain_site);

    const chart = chartRes ? buildChart(chartRes.data?.prices || [], 800, 260) : '<p class="muted">Chart data is unavailable.</p>';

    if (c.name) {
      document.title = `${c.name} (${c.symbol?.toUpperCase()}) Price, Market Cap | CoinRadar`;
    }

    root.innerHTML = `
      <div class="card">
        <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
          ${c.image?.small ? `<img src="${escapeHTML(c.image.small)}" alt="${escapeHTML(c.name)}" width="48" height="48">` : ''}
          <div>
            <h1 style="margin:0;">${escapeHTML(c.name)} <span class="muted">${escapeHTML(c.symbol?.toUpperCase() || '')}</span></h1>
            <span class="badge">Rank #${c.market_cap_rank ?? '—'}</span>
            ${sourceBadge}
          </div>
          <button type="button" class="watchlist-btn ${isWatched(id) ? 'active' : ''}" id="watch-btn" data-watch="${escapeHTML(id)}" aria-pressed="${isWatched(id)}">★ Watchlist</button>
        </div>
        <p style="font-size:2rem; font-weight:700; margin:16px 0 4px;">${priceText}</p>
        <p class="${change >= 0 ? 'price-up' : 'price-down'}" style="font-weight:600;">${formatPercent(change)} (24h)</p>
      </div>

      <div class="market-stats">
        <div class="stat-card"><span class="stat-label">Market Cap</span><span class="stat-value">$${formatLargeNumber(m.market_cap?.usd)}</span></div>
        <div class="stat-card"><span class="stat-label">24h Volume</span><span class="stat-value">$${formatLargeNumber(m.total_volume?.usd)}</span></div>
        <div class="stat-card"><span class="stat-label">Circulating Supply</span><span class="stat-value">${formatLargeNumber(m.circulating_supply)}</span></div>
        <div class="stat-card"><span class="stat-label">Max Supply</span><span class="stat-value">${m.max_supply ? formatLargeNumber(m.max_supply) : '—'}</span></div>
        <div class="stat-card"><span class="stat-label">All-Time High</span><span class="stat-value">${formatCurrency(m.ath?.usd)}</span></div>
        <div class="stat-card"><span class="stat-label">ATH Date</span><span class="stat-value">${formatDate(m.ath_date?.usd)}</span></div>
      </div>

      <section class="card" id="price-chart">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
          <h2 style="margin:0;">Price Chart</h2>
          <div aria-label="Chart period">
            ${[1, 7, 30, 365].map(days => `<button type="button" class="btn ${days === 7 ? 'btn--primary' : ''}" data-chart-days="${days}">${days === 365 ? '1Y' : `${days}D`}</button>`).join('')}
          </div>
        </div>
        <div id="chart-content" style="margin-top:16px;">${chart}</div>
      </section>

      <section class="card">
        <h2>About ${escapeHTML(c.name)}</h2>
        <p>${escapeHTML(desc) || 'No description available.'}</p>
      </section>

      ${safeHomepage.length || safeExplorers.length ? `
      <section class="card">
        <h2>Links</h2>
        <ul class="link-list">
          ${safeHomepage.slice(0, 3).map(u => `<li><a href="${escapeHTML(u)}" target="_blank" rel="noopener noreferrer">${escapeHTML(u)}</a></li>`).join('')}
          ${safeExplorers.slice(0, 3).map(u => `<li><a href="${escapeHTML(u)}" target="_blank" rel="noopener noreferrer">Explorer</a></li>`).join('')}
        </ul>
      </section>` : ''}
    `;

    root.addEventListener('click', e => {
      if (!(e.target instanceof Element)) return;

      const btn = e.target.closest('#watch-btn');
      if (btn) {
        const active = toggleWatch(btn.dataset.watch);
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
        return;
      }

      const chartBtn = e.target.closest('[data-chart-days]');
      if (chartBtn) loadChart(chartBtn.dataset.chartDays);
    });

    async function loadChart(days) {
      const chartContent = document.getElementById('chart-content');
      if (!chartContent) return;

      root.querySelectorAll('[data-chart-days]').forEach(button => {
        button.classList.toggle('btn--primary', button.dataset.chartDays === String(days));
      });
      chartContent.innerHTML = '<div class="skeleton-loader">Loading chart…</div>';

      try {
        const res = await getCoinChart(id, Number(days));
        chartContent.innerHTML = buildChart(res.data?.prices || [], 800, 260);
      } catch (err) {
        chartContent.innerHTML = `<div class="error-state"><p>Failed to load chart: ${escapeHTML(err.message)}</p></div>`;
      }
    }
  } catch (err) {
    root.innerHTML = `<div class="error-state"><p>Failed to load coin: ${escapeHTML(err.message)}</p><button class="btn btn--primary" onclick="location.reload()">Retry</button></div>`;
  }
}

function formatPrice(value) {
  if (value == null || !Number.isFinite(value)) return '—';
  const digits = value >= 1 ? 2 : value >= 0.01 ? 4 : 8;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: digits
  }).format(value);
}

function getSafeLinks(links) {
  if (!Array.isArray(links)) return [];
  return links.filter(link => {
    try {
      const url = new URL(link);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  });
}

function buildChart(prices, width, height) {
  if (!Array.isArray(prices) || prices.length < 2) {
    return '<p class="muted">Chart data is unavailable.</p>';
  }

  const values = prices
    .map(point => Array.isArray(point) ? Number(point[1]) : NaN)
    .filter(Number.isFinite);
  if (values.length < 2) {
    return '<p class="muted">Chart data is unavailable.</p>';
  }

  const padding = { top: 12, right: 12, bottom: 28, left: 12 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const points = values.map((value, index) => {
    const x = padding.left + (index / (values.length - 1)) * plotWidth;
    const y = padding.top + ((max - value) / range) * plotHeight;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ');
  const last = values[values.length - 1];
  const first = values[0];
  const lineColor = last >= first ? 'var(--success)' : 'var(--danger)';
  const areaPoints = `${padding.left},${height - padding.bottom} ${points} ${width - padding.right},${height - padding.bottom}`;

  return `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="USD price chart" style="display:block;">
      <defs>
        <linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${lineColor}" stop-opacity=".28"></stop>
          <stop offset="100%" stop-color="${lineColor}" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <polygon points="${areaPoints}" fill="url(#chart-area)"></polygon>
      <polyline points="${points}" fill="none" stroke="${lineColor}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>
      <text x="${padding.left}" y="${height - 6}" fill="var(--text-muted)" font-size="12">${formatPrice(first)}</text>
      <text x="${width - padding.right}" y="${height - 6}" fill="var(--text-muted)" font-size="12" text-anchor="end">${formatPrice(last)}</text>
    </svg>
  `;
}