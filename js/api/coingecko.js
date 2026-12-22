import { getCached, setCached } from './cache.js';

const BASE = 'https://api.coingecko.com/api/v3';
let lastRequest = 0;
let requestQueue = Promise.resolve();
const MIN_INTERVAL = 2000;
const MAX_ATTEMPTS = 2;

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function throttledFetch(url, timeout = 10000) {
  const request = requestQueue.then(async () => {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const delay = Math.max(0, MIN_INTERVAL - (Date.now() - lastRequest));
      if (delay) await wait(delay);
      lastRequest = Date.now();

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeout);
      try {
        const res = await fetch(url, { signal: controller.signal });
        if (res.status === 429 && attempt < MAX_ATTEMPTS) {
          await wait(5000);
          continue;
        }
        if (!res.ok) {
          if (res.status >= 500 && attempt < MAX_ATTEMPTS) {
            await wait(750);
            continue;
          }
          throw new Error(res.status === 429
            ? 'CoinGecko rate limit reached. Please try again shortly.'
            : `CoinGecko returned HTTP ${res.status}.`);
        }
        return await res.json();
      } catch (err) {
        const retryable = err instanceof TypeError || err.name === 'AbortError';
        if (retryable && attempt < MAX_ATTEMPTS) {
          await wait(750);
          continue;
        }
        if (err instanceof TypeError) {
          throw new Error('Could not reach CoinGecko. Check your connection and make sure CoinRadar is served over HTTP or HTTPS.');
        }
        if (err.name === 'AbortError') {
          throw new Error('CoinGecko request timed out. Please try again.');
        }
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }
    throw new Error('CoinGecko request failed after retrying.');
  });

  requestQueue = request.then(() => undefined, () => undefined);
  return request;
}

async function fetchWithFallback(url, cacheKey, ttl) {
  const cached = getCached(cacheKey, ttl);
  if (cached) return { data: cached, source: 'cache' };

  try {
    const data = await throttledFetch(url);
    setCached(cacheKey, data);
    return { data, source: 'live' };
  } catch (err) {
    const stale = getCached(cacheKey, Infinity);
    if (stale) return { data: stale, source: 'stale', warning: 'Live API unavailable — showing cached data' };
    throw err;
  }
}

export function getMarketOverview() {
  return fetchWithFallback(`${BASE}/global`, 'market_overview', 120_000);
}

export function getTrending() {
  return fetchWithFallback(`${BASE}/search/trending`, 'trending', 300_000);
}

export function getTopCoins(perPage = 50) {
  const url = `${BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=false&price_change_percentage=24h`;
  return fetchWithFallback(url, `top_coins_${perPage}`, 60_000);
}

export async function getCoinDetail(id) {
  const url = `${BASE}/coins/${encodeURIComponent(id)}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`;
  return { data: await throttledFetch(url), source: 'live' };
}

export async function getCoinChart(id, days = 7) {
  const url = `${BASE}/coins/${encodeURIComponent(id)}/market_chart?vs_currency=usd&days=${days}`;
  return { data: await throttledFetch(url), source: 'live' };
}

export function getSimplePrices(ids) {
  const url = `${BASE}/simple/price?ids=${encodeURIComponent(ids.join(','))}&vs_currencies=usd`;
  return fetchWithFallback(url, `prices_${ids.join('_')}`, 60_000);
}