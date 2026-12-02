// Pure helpers for the yen converter. No DOM, so they run under node --test.
(function (root) {
  const MAX_DIGITS = 9;

  // Pull a yen amount out of free text such as "3,800", "¥3800" or "3800 yen".
  // Yen has no minor unit, so anything after a decimal point is dropped.
  function parseYen(text) {
    if (typeof text !== 'string') return '';
    const whole = text.split('.')[0];
    const digits = whole.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
    return digits.slice(0, MAX_DIGITS);
  }

  // Apply one keypad press to the digit string.
  function press(current, key) {
    const cur = typeof current === 'string' ? current : '';
    if (key === 'C') return '';
    if (key === 'back') return cur.slice(0, -1);
    if (!/^\d$/.test(String(key))) return cur;
    return parseYen(cur + key);
  }

  function toUsd(yen, rate) {
    const n = Number(yen);
    if (!Number.isFinite(n) || !Number.isFinite(rate) || rate <= 0) return null;
    return n * rate;
  }

  function formatYen(yen) {
    const n = Number(yen);
    if (!Number.isFinite(n)) return '¥0';
    return '¥' + n.toLocaleString('en-US');
  }

  function formatUsd(usd) {
    if (usd == null || !Number.isFinite(usd)) return '$--';
    return usd.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Accept a rate payload only if it holds a positive JPY->USD number.
  function readRate(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const r = payload.rates && payload.rates.USD;
    if (typeof r !== 'number' || !(r > 0)) return null;
    return r;
  }

  function ageInDays(isoDate, now) {
    const t = Date.parse(isoDate);
    if (!Number.isFinite(t)) return null;
    return Math.floor((now - t) / 86400000);
  }

  const api = { MAX_DIGITS, parseYen, press, toUsd, formatYen, formatUsd, readRate, ageInDays };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Convert = api;
})(typeof window !== 'undefined' ? window : this);
