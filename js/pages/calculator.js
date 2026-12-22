import * as calculations from '../modules/calculators/index.js';
import { escapeHTML } from '../utils/dom.js';

const CALCULATORS = {
  pnl: {
    title: 'Profit & Loss',
    description: 'Estimate trade profit or loss after buy and sell fees.',
    fields: [
      ['buyPrice', 'Buy price (USD)', 100],
      ['sellPrice', 'Sell price (USD)', 120],
      ['quantity', 'Quantity', 1],
      ['feePercent', 'Trading fee (%)', 0.1]
    ],
    calculate: values => calculations.pnl(values)
  },
  'btc-investment': {
    title: 'Bitcoin Investment',
    description: 'Estimate the Bitcoin amount after fees using the BTC price you enter.',
    fields: [
      ['investment', 'Investment amount (USD)', 1000],
      ['btcPrice', 'Bitcoin price (USD)', 90000],
      ['feePercent', 'Trading fee (%)', 0.1]
    ],
    calculate: values => calculations.btcInvestment(values)
  },
  'percent-change': {
    title: 'Percentage Gain/Loss',
    description: 'Compare an old price with a new price.',
    fields: [
      ['oldPrice', 'Old price (USD)', 100],
      ['newPrice', 'New price (USD)', 120]
    ],
    calculate: values => calculations.percentChange(values)
  },
  convert: {
    title: 'Crypto-to-Fiat Converter',
    description: 'Convert an amount using the USD exchange rate you provide.',
    fields: [
      ['amount', 'Crypto amount', 1],
      ['rate', 'Price per coin (USD)', 100]
    ],
    calculate: values => calculations.convert(values)
  },
  dca: {
    title: 'Dollar-Cost Averaging',
    description: 'Add each purchase amount and its price to calculate your average cost.',
    calculate: values => calculations.dca(values)
  },
  'trading-fee': {
    title: 'Trading Fee',
    description: 'Calculate the fee and net amount for a trade.',
    fields: [
      ['amount', 'Trade amount (USD)', 1000],
      ['feePercent', 'Trading fee (%)', 0.1]
    ],
    calculate: values => calculations.tradingFee(values)
  },
  'market-cap': {
    title: 'Market Cap',
    description: 'Multiply circulating supply by the coin price.',
    fields: [
      ['circulatingSupply', 'Circulating supply', 1000000],
      ['price', 'Price per coin (USD)', 1]
    ],
    calculate: values => calculations.marketCap(values)
  },
  'break-even': {
    title: 'Break-Even',
    description: 'Find the per-coin price needed to recover your total cost.',
    fields: [
      ['totalCost', 'Total cost (USD)', 1000],
      ['quantity', 'Quantity held', 10]
    ],
    calculate: values => calculations.breakEven(values)
  },
  'position-size': {
    title: 'Position Sizing',
    description: 'Estimate position size based on account risk and stop-loss distance.',
    fields: [
      ['accountSize', 'Account size (USD)', 10000],
      ['riskPercent', 'Risk (%)', 1],
      ['entry', 'Entry price (USD)', 100],
      ['stopLoss', 'Stop-loss price (USD)', 95]
    ],
    calculate: values => calculations.positionSize(values)
  },
  mining: {
    title: 'Mining Profitability',
    description: 'Estimate mining profitability. Hashrate values must use the same unit.',
    fields: [
      ['hashrate', 'Your hashrate', 100],
      ['networkHashrate', 'Network hashrate', 1000000],
      ['blockReward', 'Block reward (coins)', 3.125],
      ['coinPrice', 'Coin price (USD)', 90000],
      ['powerWatts', 'Power use (watts)', 3000],
      ['electricityPerKwh', 'Electricity cost (USD/kWh)', 0.1],
      ['poolFeePercent', 'Pool fee (%)', 1],
      ['hoursPerDay', 'Hours running per day', 24]
    ],
    calculate: values => calculations.mining(values)
  }
};

export function renderCalculator() {
  const root = document.getElementById('calculator-root');
  if (!root) return;

  const type = new URLSearchParams(location.search).get('type') || 'pnl';
  const calculator = CALCULATORS[type];
  if (!calculator) {
    root.innerHTML = `
      <div class="error-state">
        <p>Unknown calculator.</p>
        <a class="btn btn--primary" href="calculators.html">Browse calculators</a>
      </div>
    `;
    return;
  }

  document.title = `${calculator.title} Calculator | CoinRadar`;
  root.innerHTML = `
    <p><a href="calculators.html">← All calculators</a></p>
    <h1 class="page-title">${escapeHTML(calculator.title)}</h1>
    <p class="page-subtitle">${escapeHTML(calculator.description)}</p>
    <section class="card">
      <form id="calculator-form" novalidate>
        ${type === 'dca' ? renderDcaFields() : `
          <div class="form-grid">
            ${calculator.fields.map(([name, label, value]) => `
              <label class="field">
                <span>${escapeHTML(label)}</span>
                <input class="input" type="number" name="${escapeHTML(name)}" min="0" step="any" value="${value}" required>
              </label>
            `).join('')}
          </div>
        `}
        <p id="calculator-error" class="result-error" role="alert"></p>
        <button class="btn btn--primary" type="submit">Calculate</button>
      </form>
    </section>
    <section id="calculator-result" class="card result-box" aria-live="polite"></section>
  `;

  const form = root.querySelector('#calculator-form');
  const error = root.querySelector('#calculator-error');
  const result = root.querySelector('#calculator-result');

  form.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-add-purchase]')) {
      const rows = form.querySelector('#dca-purchases');
      rows.insertAdjacentHTML('beforeend', renderDcaRow(rows.children.length + 1));
    }
    if (event.target.closest('[data-remove-purchase]')) {
      const rows = form.querySelector('#dca-purchases');
      if (rows.children.length > 1) event.target.closest('.dca-row').remove();
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    error.textContent = '';
    result.innerHTML = '';

    try {
      let values;
      if (type === 'dca') {
        const rows = [...form.querySelectorAll('.dca-row')];
        values = {
          periods: rows.map((row, index) => {
            const amount = Number(row.querySelector('[data-dca-amount]').value);
            const price = Number(row.querySelector('[data-dca-price]').value);
            if (!(amount > 0) || !(price > 0)) {
              throw new Error(`Purchase ${index + 1} needs an amount and price greater than zero.`);
            }
            return { amount, price };
          })
        };
      } else {
        if ([...form.querySelectorAll('[required]')].some(input => !input.value.trim())) {
          throw new Error('Fill in every required field.');
        }
        const formData = new FormData(form);
        values = Object.fromEntries([...formData.entries()].map(([key, value]) => [key, Number(value)]));
        if (Object.values(values).some(value => !Number.isFinite(value) || value < 0)) {
          throw new Error('Enter valid non-negative numbers in every field.');
        }
        validateValues(type, values);
      }

      const output = calculator.calculate(values);
      result.innerHTML = `
        <h2>Result</h2>
        <dl class="market-stats">
          ${Object.entries(output).map(([key, value]) => `
            <div class="stat-card">
              <dt class="stat-label">${escapeHTML(formatLabel(key))}</dt>
              <dd class="stat-value" style="margin-left:0;">${escapeHTML(String(value))}</dd>
            </div>
          `).join('')}
        </dl>
      `;
    } catch (err) {
      error.textContent = err.message;
    }
  });
}

function renderDcaFields() {
  return `
    <div id="dca-purchases" class="form-grid">${renderDcaRow(1)}${renderDcaRow(2)}</div>
    <button class="btn" type="button" data-add-purchase>Add purchase</button>
  `;
}

function renderDcaRow(number) {
  return `
    <div class="dca-row" style="display:contents;">
      <label class="field">
        <span>Purchase ${number} amount (USD)</span>
        <input class="input" type="number" data-dca-amount min="0" step="any" value="100" required>
      </label>
      <label class="field">
        <span>Purchase ${number} coin price (USD)</span>
        <input class="input" type="number" data-dca-price min="0" step="any" value="10" required>
      </label>
      <button class="btn btn--sm" type="button" data-remove-purchase aria-label="Remove purchase ${number}">Remove</button>
    </div>
  `;
}

function validateValues(type, values) {
  const positiveFields = {
    pnl: ['buyPrice', 'quantity'],
    'btc-investment': ['investment', 'btcPrice'],
    'percent-change': ['oldPrice'],
    convert: ['rate'],
    'trading-fee': ['amount'],
    'market-cap': ['circulatingSupply', 'price'],
    'break-even': ['totalCost', 'quantity'],
    'position-size': ['accountSize', 'entry'],
    mining: ['networkHashrate']
  }[type] || [];

  if (positiveFields.some(field => values[field] <= 0)) {
    throw new Error('Values required for division or pricing must be greater than zero.');
  }
  if (['pnl', 'btc-investment', 'trading-fee'].includes(type) && values.feePercent > 100) {
    throw new Error('Trading fee cannot exceed 100%.');
  }
  if (type === 'position-size' && values.riskPercent > 100) {
    throw new Error('Risk percentage cannot exceed 100%.');
  }
  if (type === 'position-size' && values.entry === values.stopLoss) {
    throw new Error('Entry and stop-loss prices must be different.');
  }
  if (type === 'mining' && values.poolFeePercent > 100) {
    throw new Error('Pool fee cannot exceed 100%.');
  }
}

function formatLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, char => char.toUpperCase())
    .replace(/Pnl/, 'Profit / Loss')
    .replace(/Btc/, 'BTC')
    .replace(/Usd/, 'USD');
}