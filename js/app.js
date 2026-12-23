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
      <div class="footer-grid">
        <section class="footer-brand" aria-label="About CoinRadar">
          <a class="brand footer-brand-link" href="index.html">
            <img src="assets/coinradar-logo.jpg" alt="" width="32" height="32">
            <span class="brand-name">Coin<span>Radar</span></span>
          </a>
          <p>Crypto market intelligence, calculators and blockchain tools in one focused platform.</p>
        </section>
        <nav class="footer-column" aria-label="Product">
          <h2>Product</h2>
          <a href="coins.html">Explorer</a>
          <a href="portfolio.html">Portfolio</a>
          <a href="calculators.html">Calculators</a>
          <a href="blockchain-tools.html">Blockchain tools</a>
        </nav>
        <nav class="footer-column" aria-label="Information">
          <h2>Information</h2>
          <a href="learn.html">Learn</a>
          <a href="about.html">About</a>
          <a href="contact.html">Contact</a>
        </nav>
        <nav class="footer-column" aria-label="Legal">
          <h2>Legal</h2>
          <a href="privacy.html">Privacy Policy</a>
          <a href="terms.html">Terms of Service</a>
          <a href="disclaimer.html">Disclaimer</a>
        </nav>
      </div>
      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} CoinRadar. Market data via CoinGecko. Not financial advice.</p>
        <p><a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>
      </div>
    </div>
  `;
}

initTheme();
initHeader();
initMobileNav();
initFooter();