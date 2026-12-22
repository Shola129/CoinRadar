const PATTERNS = {
  ethereum: /^0x[a-fA-F0-9]{40}$/,
  bitcoin: /^(bc1|[13])[a-km-zA-HJ-NP-Z1-9]{25,62}$/,
  solana: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  tron: /^T[a-zA-Z0-9]{33}$/
};

export function validateAddress(address, chain) {
  const pattern = PATTERNS[chain];
  if (!pattern) return { valid: false, error: 'Unsupported chain' };
  const trimmed = address.trim();
  const valid = pattern.test(trimmed);
  return { valid, chain, error: valid ? null : `Invalid ${chain} address format` };
}

export function validateTxHash(hash) {
  const valid = /^0x?[a-fA-F0-9]{64}$/.test(hash.trim());
  return { valid, error: valid ? null : 'Transaction hash must be 64 hex characters' };
}

export const EXPLORERS = {
  etherscan: 'https://etherscan.io/tx/',
  bscscan: 'https://bscscan.com/tx/',
  tronscan: 'https://tronscan.org/#/transaction/'
};

export function explorerLink(hash, explorer) {
  const base = EXPLORERS[explorer];
  if (!base) return null;
  return base + hash.trim();
}