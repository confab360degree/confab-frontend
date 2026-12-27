const $ = s => document.querySelector(s);
const fill = (id, list = [], fn) => {
  const el = $(id);
  if (!el) return;
  el.innerHTML = (Array.isArray(list) ? list : []).map(fn).join('');
};
const DAY = 864e5;
const endOf = d => Date.parse(`${d}T23:59:59+05:30`);
let data, group = 'all', countdownTimer = null;

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const safeUrl = (u, { allowMailto = false } = {}) => {
  try {
    const parsed = new URL(String(u || ''), document.baseURI);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    if (allowMailto && parsed.protocol === 'mailto:') return parsed.href;
  } catch {}
  return '';
};

function slugify(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[^a-z ]/gi, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');
}

function splitSpeaker(entry) {
  const parts = String(entry || '').split(',').map(p => p.trim()).filter(Boolean);
  return {
    name: parts[0] || 'Speaker',
    country: parts.slice(1).join(', ')
  };
}

function getInitials(name) {
  const cleaned = String(name || '')
    .replace(/^(?:(?:Assoc|Prof|Dr|Mr|Ms)\.\s+)+/i, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
}

function renderAvatar(name, src, alt) {
  const initials = esc(getInitials(name));
  const safeSrc = safeUrl(src);
  if (!safeSrc) return `<i>${initials}</i>`;
  return `<i>${initials}<img src="${esc(safeSrc)}" alt="${esc(alt || name || 'Portrait')}" loading="lazy" onerror="this.remove()"></i>`;
}

function speakers() {
  if (!data) return;
  const searchEl = $('#search');
  const listEl = $('#speakerList');
  if (!listEl) return;

  const q = (searchEl?.value || '').trim().toLowerCase();
  const groups = ['academia', 'industry'].filter(g => group === 'all' || g === group);
  const list = groups
    .flatMap(g => (Array.isArray(data[g]) ? data[g] : []).map(s => [s, g]))
    .filter(([s]) => String(s).toLowerCase().includes(q));

  fill('#speakerList', list, ([s, g]) => {
    const { name, country } = splitSpeaker(s);
    const slug = slugify(name);
    const meta = [country, g].filter(Boolean).join(', ');
    const src = slug ? `speakers/${slug}.jpg` : '';
    return `<article>${renderAvatar(name, src, name)}<h3>${esc(name)}</h3><p>${esc(meta)}</p></article>`;
  });

  if (!list.length) listEl.textContent = 'No speakers match. Try another name or country.';
}

function tick() {
  const el = $('#countdown');
  if (!el || !data?.start) return;
  const startMs = Date.parse(data.start);
  if (Number.isNaN(startMs)) return;

  const ms = Math.max(0, startMs - Date.now());
  fill('#countdown', [
    ['days', ms / DAY],
    ['hours', (ms / 36e5) % 24],
    ['minutes', (ms / 6e4) % 60],
    ['seconds', (ms / 1e3) % 60]
  ], ([label, v]) => `<span><b>${Math.floor(v)}</b>${esc(label)}</span>`);
}

function status(d) {
  const target = endOf(d);
  if (Number.isNaN(target)) return '';
  const n = Math.floor((target - Date.now()) / DAY);
  return n < 0 ? 'Passed' : n === 0 ? 'Today' : n === 1 ? '1 day left' : `${n} days left`;
}

function formatDateUtc(x) {
  const parsed = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(x) ? `${x}T00:00:00Z` : x);
  if (Number.isNaN(parsed)) return String(x);
  return new Date(parsed).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

fetch('data.json')
  .then(async r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  })
  .then(d => {
    data = d;
    for (const k of ['when', 'title', 'theme', 'venue', 'organisers']) {
      const el = $('#' + k);
      if (el && d[k] != null) el.textContent = d[k];
    }
    if ($('#aboutText')) $('#aboutText').textContent = d.about || '';
    if ($('#included')) $('#included').textContent = 'Every category includes a ' + (d.included || '');

const renderQr = (el, rawSrc, alt = 'Registration QR code') => {
  if (!el || !rawSrc) return;
  const src = safeUrl(rawSrc);
  if (!src) return;
  el.innerHTML = `<img src="${esc(src)}" alt="${esc(alt)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'QR Code'}))">`;
};

renderQr($('#qrSlot'), d.links?.qr, 'Registration QR code');
renderQr($('#feeQrSlot'), d.links?.feeQr || d.links?.qr, 'Payment QR code');



    fill('#logos', d.logos, ([src, alt]) => {
      const safeSrc = safeUrl(src);
      return safeSrc
        ? `<img src="${esc(safeSrc)}" alt="${esc(alt || 'Partner logo')}" loading="lazy" onerror="this.remove()">`
        : '';
    });
    fill('#dateList', d.dates, ([label, x]) =>
      `<li>${esc(label)}<b>${esc(formatDateUtc(x))}</b><em>${esc(status(x))}</em></li>`
    );

    fill('#leaders', d.leaders, item => {
  const [role, name, post, img] = Array.isArray(item)
    ? item
    : [item?.role, item?.name, item?.post, item?.img];
  const slug = slugify(name);
  const src = img || (slug ? `leaders/${slug}.jpg` : '');
  const formattedPost = esc(post || '').replace(/([,;])\s*/g, '$1<br>');
  return `<article>${renderAvatar(name, src, name || role || 'Leader')}<em>${esc(role || '')}</em><h3>${esc(name || '')}</h3><p>${formattedPost}</p></article>`;
});

    fill('#themeList', d.themes, ([t, points], i) =>
      `<article style="--i:${Number(i) || 0}"><h3>${esc(t)}</h3><ul>${String(points || '').split('; ').filter(Boolean).map(p => `<li>${esc(p)}</li>`).join('')}</ul></article>`
    );
    fill('#sci', d.committee, x => `<li>${esc(x)}</li>`);
    fill('#org', d.organising, x => `<li>${esc(x)}</li>`);
    fill('#feeList', d.fees, ([name, price, what]) =>
      `<article>${esc(name)}<h3>£${esc(price)}</h3><p>${esc(what)}</p></article>`
    );

    document.querySelectorAll('[data-link]').forEach(a => {
      const key = a.dataset.link;
      const rawUrl = d.links?.[key] || (key === 'abstract' && d.contact?.abstracts ? `mailto:${d.contact.abstracts}` : '');
      const url = safeUrl(rawUrl, { allowMailto: true });
      if (url) {
        Object.assign(a, {
          href: url,
          target: url.startsWith('mailto:') ? '_self' : '_blank',
          rel: 'noopener'
        });
      }
    });

    const qrSlot = $('#qrSlot');
    if (qrSlot && d.links?.qr) {
      const qrSrc = safeUrl(d.links.qr);
      if (qrSrc) {
        qrSlot.innerHTML = `<img src="${esc(qrSrc)}" alt="Registration QR code" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'QR Code'}))">`;
      }
    }

    const c = d.contact || {};
    const contactEl = $('#contact');
    if (contactEl) {
      const emailLink = c.email
        ? `<a href="${esc(safeUrl(`mailto:${c.email}`, { allowMailto: true }))}">${esc(c.email)}</a>`
        : '';
      const absLink = c.abstracts
        ? `<a href="${esc(safeUrl(`mailto:${c.abstracts}`, { allowMailto: true }))}">${esc(c.abstracts)}</a>`
        : '';
      contactEl.innerHTML =
        `Questions: ${emailLink}${c.phones ? `, ${esc(c.phones)}` : ''}<br>` +
        `Abstracts by email: ${absLink}`;
    }

    const people = [...(d.academia || []), ...(d.industry || [])];
    const countries = new Set(people.map(p => splitSpeaker(p).country).filter(Boolean));
    const committeeCount = (d.committee || []).length + (d.organising || []).length;
    fill('#stats', [
      [people.length, 'keynote speakers'],
      [countries.size, 'speaker countries'],
      [(d.themes || []).length, 'conference themes'],
      [committeeCount, 'committee members']
    ], ([n, label]) => `<li data-count="${esc(n)}"><b>${esc(n)}</b>${esc(label)}</li>`);

    speakers();
    tick();
    clearInterval(countdownTimer);
    countdownTimer = setInterval(tick, 1000);
  })
  .catch(err => {
    console.error('Failed to load conference data:', err);
    const whenEl = $('#when');
    if (whenEl) {
      whenEl.textContent = `Conference details could not load (${err.message || 'invalid data.json'}).`;
    }
  });

$('#tabs')?.addEventListener('click', e => {
  const btn = e.target.closest('button[data-g]');
  if (!btn) return;
  group = btn.dataset.g;
  document.querySelectorAll('#tabs button').forEach(b => {
    const active = b === btn;
    b.classList.toggle('on', active);
    b.setAttribute('aria-pressed', String(active));
  });
  speakers();
});

$('#search')?.addEventListener('input', speakers);

