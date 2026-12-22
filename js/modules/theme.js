const KEY = 'cp_theme';

export function getTheme() {
  return localStorage.getItem(KEY) || 'dark';
}

export function setTheme(theme) {
  localStorage.setItem(KEY, theme);
  document.documentElement.setAttribute('data-theme', theme);
  window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
}

export function toggleTheme() {
  setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function initTheme() {
  document.documentElement.setAttribute('data-theme', getTheme());
}