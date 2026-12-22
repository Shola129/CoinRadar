import { initTheme, toggleTheme } from './modules/theme.js';

const NAV_LINKS = [
  { href: 'index.html', label: 'Dashboard' },
  { href: 'coins.html', label: 'Explorer' },
  { href: 'portfolio.html', label: 'Portfolio' },
  { href: 'calculators.html', label: 'Calculators' },
  { href: 'blockchain-tools.html', label: 'Tools' },
  { href: 'learn.html', label: 'Learn' }
];

function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const current = location.pathname.split('/').pop() || 'index.html';

  header.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="index.html">
        <img src="assets/coinradar-logo.jpg" alt="" width="32" height="32">
        <span class="brand-name">Coin<span>Radar</span></span>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation">
        ${NAV_LINKS.map(l => `<a href="${l.href}" ${current === l.href ? 'aria-current="page"' : ''}>${l.label}</a>`).join('')}
      </nav>
      <div class="header-actions">
        <button class="icon-btn" id="theme-toggle" aria-label="Toggle theme" title="Toggle theme">🌓</button>
        <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button>
      </div>
    </div>
  `;

  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
  const menuBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  menuBtn.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
}

function initMobileNav() {
  const nav = document.getElementById('mobile-nav');
  if (!nav) return;
  const current = location.pathname.split('/').pop() || 'index.html';
  nav.innerHTML = NAV_LINKS.map(l =>
    `<a href="${l.href}" ${current === l.href ? 'aria-current="page"' : ''}>${l.label}</a>`
  ).join('');
}

function initFooter() {
  const footer = document.getElementById('site-footer');
  if (!footer) return;
  footer.innerHTML = `
    <div class="footer-inner">
      <p>© ${new Date().getFullYear()} CoinRadar. Market data via CoinGecko. Not financial advice.</p>
      <p><a href="blockchain-tools.html">Tools</a> · <a href="learn.html">Learn</a> · <a href="calculators.html">Calculators</a></p>
    </div>
  `;
}

initTheme();
initHeader();
initMobileNav();
initFooter();