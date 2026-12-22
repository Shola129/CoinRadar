import { validateAddress, validateTxHash, explorerLink } from '../modules/blockchain/validator.js';
import { escapeHTML } from '../utils/dom.js';

export async function renderBlockchainTools() {
  // Address validator
  const addrForm = document.getElementById('addr-form');
  const addrResult = document.getElementById('addr-result');
  addrForm.addEventListener('submit', e => {
    e.preventDefault();
    const chain = document.getElementById('addr-chain').value;
    const address = document.getElementById('addr-input').value;
    const r = validateAddress(address, chain);
    addrResult.innerHTML = r.valid
      ? `<p class="result-success">✓ Valid ${chain} address format</p>`
      : `<p class="result-error">✗ ${escapeHTML(r.error)}</p>`;
  });

  // Tx hash validator
  const txForm = document.getElementById('tx-form');
  const txResult = document.getElementById('tx-result');
  txForm.addEventListener('submit', e => {
    e.preventDefault();
    const hash = document.getElementById('tx-input').value;
    const explorer = document.getElementById('tx-explorer').value;
    const r = validateTxHash(hash);
    if (!r.valid) {
      txResult.innerHTML = `<p class="result-error">✗ ${escapeHTML(r.error)}</p>`;
      return;
    }
    const link = explorerLink(hash, explorer);
    txResult.innerHTML = `<p class="result-success">✓ Valid hash format</p><p><a href="${escapeHTML(link)}" target="_blank" rel="noopener">View on ${explorer}</a></p>`;
  });

  // Glossary
  try {
    const res = await fetch('data/glossary.json');
    if (!res.ok) throw new Error('HTTP_' + res.status);
    const glossary = await res.json();
    const glossaryEl = document.getElementById('glossary');
    glossaryEl.innerHTML = glossary.map(item => `
      <details style="border-bottom:1px solid var(--border); padding:12px 0;">
        <summary style="cursor:pointer; font-weight:600;">${escapeHTML(item.term)}</summary>
        <p class="muted" style="margin-top:8px;">${escapeHTML(item.definition)}</p>
      </details>
    `).join('');
  } catch {
    document.getElementById('glossary').innerHTML = '<p class="muted">Glossary unavailable.</p>';
  }
}