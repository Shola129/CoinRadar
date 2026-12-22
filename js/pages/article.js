import { escapeHTML } from '../utils/dom.js';
import { formatDate, readingTime } from '../utils/format.js';

export async function renderArticle() {
  const root = document.getElementById('article-root');
  const params = new URLSearchParams(location.search);
  const slug = params.get('slug') || '';

  try {
    const res = await fetch('data/articles.json');
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const articles = await res.json();
    const article = articles.find(a => a.slug === slug);

    if (!article) {
      root.innerHTML = `<div class="error-state"><p>Article not found.</p><a class="btn btn--primary" href="index.html">Back to home</a></div>`;
      return;
    }

    document.title = `${article.title} | CoinRadar`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', article.excerpt);

    const related = articles.filter(a => a.slug !== article.slug && a.category === article.category).slice(0, 3);

    root.innerHTML = `
      <article class="card">
        <p><span class="badge">${escapeHTML(article.category)}</span> <span class="badge">${escapeHTML(article.type)}</span></p>
        <h1>${escapeHTML(article.title)}</h1>
        <p class="muted">By ${escapeHTML(article.author)} • ${formatDate(article.publishedAt)} • ${readingTime(article.content)} min read</p>
        <div style="white-space:pre-wrap; line-height:1.7;">${escapeHTML(article.content)}</div>
      </article>
      ${related.length ? `
      <section class="card">
        <h2>Related Articles</h2>
        <div class="card-grid">
          ${related.map(r => `
            <a class="card-link" href="article.html?slug=${encodeURIComponent(r.slug)}">
              <h3>${escapeHTML(r.title)}</h3>
              <p>${escapeHTML(r.excerpt)}</p>
            </a>
          `).join('')}
        </div>
      </section>` : ''}
    `;
  } catch (err) {
    root.innerHTML = `<div class="error-state"><p>Failed to load article: ${escapeHTML(err.message)}</p></div>`;
  }
}