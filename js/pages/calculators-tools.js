const CALCULATORS = [
  { type: 'pnl', title: 'Profit & Loss', desc: 'Calculate profit or loss including trading fees.' },
  { type: 'btc-investment', title: 'Bitcoin Investment', desc: 'See how much BTC you can buy with a given amount.' },
  { type: 'percent-change', title: 'Percentage Gain/Loss', desc: 'Calculate percentage change between two prices.' },
  { type: 'convert', title: 'Crypto-to-Fiat Converter', desc: 'Convert crypto amounts using a rate.' },
  { type: 'dca', title: 'Dollar-Cost Averaging', desc: 'Compute average cost across multiple purchases.' },
  { type: 'trading-fee', title: 'Trading Fee', desc: 'Calculate fees on a trade.' },
  { type: 'market-cap', title: 'Market Cap', desc: 'Compute market cap from supply and price.' },
  { type: 'break-even', title: 'Break-Even', desc: 'Find the price at which you break even.' },
  { type: 'position-size', title: 'Position Sizing', desc: 'Size a position based on risk tolerance.' },
  { type: 'mining', title: 'Mining Profitability', desc: 'Estimate daily mining profit with assumptions.' }
];

export function renderCalculatorHub() {
  const root = document.getElementById('calculator-hub');
  if (!root) return;

  root.innerHTML = CALCULATORS.map(c => `
    <a class="card-link" href="calculator.html?type=${encodeURIComponent(c.type)}">
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
    </a>
  `).join('');
}