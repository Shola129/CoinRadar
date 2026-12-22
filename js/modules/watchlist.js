const KEY = 'cp_watchlist';

export function getWatchlist() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
}

export function isWatched(id) {
  return getWatchlist().includes(id);
}

export function toggleWatch(id) {
  const list = getWatchlist();
  const idx = list.indexOf(id);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(id);
  localStorage.setItem(KEY, JSON.stringify(list));
  return list.includes(id);
}

export function removeWatch(id) {
  const list = getWatchlist().filter(x => x !== id);
  localStorage.setItem(KEY, JSON.stringify(list));
}