(function () {
  const C = window.Convert;
  const RATE_KEY = 'yen.rate.v1';
  const STALE_DAYS = 3;
  const SOURCES = [
    {
      url: 'https://api.frankfurter.dev/v1/latest?base=JPY&symbols=USD',
      date: (p) => p.date,
    },
    {
      url: 'https://open.er-api.com/v6/latest/JPY',
      date: (p) => (p.time_last_update_utc ? new Date(p.time_last_update_utc).toISOString().slice(0, 10) : null),
    },
  ];

  const yenInput = document.getElementById('yen');
  const usdEl = document.getElementById('usd');
  const rateEl = document.getElementById('rate');
  const keypad = document.getElementById('keypad');

  let digits = '';
  let rate = null; // USD per 1 JPY
  let rateDate = null; // YYYY-MM-DD the rate was published
  let rateNote = 'Loading rate...';

  function loadCache() {
    try {
      const saved = JSON.parse(localStorage.getItem(RATE_KEY));
      if (saved && typeof saved.rate === 'number' && saved.rate > 0) return saved;
    } catch (e) { /* unavailable or corrupt: treat as no cache */ }
    return null;
  }

  function saveCache(r, date) {
    try { localStorage.setItem(RATE_KEY, JSON.stringify({ rate: r, date })); } catch (e) { /* ignore */ }
  }

  function render() {
    yenInput.value = digits ? C.formatYen(digits) : '';
    usdEl.textContent = rate && digits ? C.formatUsd(C.toUsd(digits, rate)) : rate ? '$0.00' : '$--';
    rateEl.textContent = rateNote;
  }

  function describeRate(prefix) {
    const per100 = (rate * 100).toFixed(3);
    const age = rateDate ? C.ageInDays(rateDate, Date.now()) : null;
    const stale = age != null && age > STALE_DAYS ? ' (old)' : '';
    return prefix + ' ¥100 = $' + per100 + (rateDate ? ' · ' + rateDate : '') + stale;
  }

  async function fetchRate() {
    for (const src of SOURCES) {
      try {
        const res = await fetch(src.url, { cache: 'no-store' });
        if (!res.ok) continue;
        const payload = await res.json();
        const r = C.readRate(payload);
        if (r) return { rate: r, date: src.date(payload) };
      } catch (e) { /* try the next source */ }
    }
    return null;
  }

  async function init() {
    const cached = loadCache();
    if (cached) {
      rate = cached.rate;
      rateDate = cached.date || null;
      rateNote = describeRate('Saved:');
    }
    render();
    const fresh = await fetchRate();
    if (fresh) {
      rate = fresh.rate;
      rateDate = fresh.date;
      saveCache(rate, rateDate);
      rateNote = describeRate('Live:');
    } else if (!cached) {
      rateNote = 'No rate. Connect to the internet.';
    } else {
      rateNote = describeRate('Offline, saved:');
    }
    render();
  }

  // 3 x 4 keypad, navigated with the arrow keys and Enter.
  const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'back'];
  KEYS.forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'key';
    b.dataset.key = k;
    b.textContent = k === 'back' ? '⌫' : k;
    b.setAttribute('aria-label', k === 'back' ? 'Delete' : k === 'C' ? 'Clear' : k);
    keypad.appendChild(b);
  });
  keypad.addEventListener('click', (e) => {
    const b = e.target.closest('.key');
    if (!b) return;
    digits = C.press(digits, b.dataset.key);
    render();
  });

  // Dictated or typed text arrives through the system composer.
  yenInput.addEventListener('change', () => {
    digits = C.parseYen(yenInput.value);
    render();
  });

  init();
})();
