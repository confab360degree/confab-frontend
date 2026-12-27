const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) =>
  String(s)
    .split(',')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const initials = (s) => String(s).split(',')[0].replace(/\b(prof|dr|assoc|mr|ms|mrs)\.\s*/gi, '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

const safeUrl = (u, { allowMailto = false } = {}) => {
  try {
    const parsed = new URL(String(u || ''), document.baseURI);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    if (allowMailto && parsed.protocol === 'mailto:') return parsed.href;
  } catch {}
  return '';
};

const renderImage = (src, alt, className = '') => {
  const safe = safeUrl(src);
  if (!safe) return '';
  return `<img src="${esc(safe)}" alt="${esc(alt)}"${className ? ` class="${esc(className)}"` : ''} loading="lazy" onerror="this.remove()">`;
};

const renderBioLines = (bio) =>
  String(bio || '')
    .split(/[;]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => esc(part))
    .join('<br>');

const fmtDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const endOf = (d) => new Date(d + 'T23:59:59+05:30');

function renderQr(slotId, url, alt) {
  const slot = $(slotId);
  if (!slot) return;
  const img = renderImage(url, alt);
  if (img) slot.innerHTML = img;
}

function renderLeaders(leaders) {
  const el = $('#leaders');
  if (!el || !Array.isArray(leaders)) return;
  el.innerHTML = leaders
    .map(([role, name, bio, imgSrc]) => `
      <article>
        <i>${initials(name)}${renderImage(imgSrc, name)}</i>
        <em>${esc(role)}</em>
        <h3>${esc(name)}</h3>
        <p>${renderBioLines(bio)}</p>
      </article>
    `)
    .join('');
}

function renderLogos(logos) {
  const el = $('#logos');
  if (!el || !Array.isArray(logos)) return;
  el.innerHTML = logos
    .map(([src, label]) => renderImage(src, label))
    .filter(Boolean)
    .join('');
}

function renderFees(fees, included) {
  const list = $('#feeList');
  if (list && Array.isArray(fees)) {
    list.innerHTML = fees
      .map(([tier, amount, desc]) => `
        <li>
          <b>${esc(tier)}</b>
          <em>£${esc(amount)}</em>
          <span>${esc(desc)}</span>
        </li>
      `)
      .join('');
  }
  const inc = $('#feeIncluded');
  if (inc && included) inc.textContent = `Includes: ${included}`;
}

function renderCountdown(startIso) {
  const el = $('#countdown');
  if (!el || !startIso) return;
  const target = new Date(startIso).getTime();
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5);
    const h = Math.floor((diff % 864e5) / 36e5);
    const m = Math.floor((diff % 36e5) / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    el.innerHTML = [
      ['Days', d],
      ['Hours', h],
      ['Minutes', m],
      ['Seconds', s],
    ].map(([label, val]) => `<span><b>${val}</b>${label}</span>`).join('');
  };
  tick();
  setInterval(tick, 1000);
}

fetch('data.json')
  .then((r) => r.json())
  .then((d) => {
    $('#title').textContent = d.title;
    $('#theme').textContent = d.theme;
    $('#venue').textContent = d.venue;
    $('#when').textContent = d.when;
    //$('#organisers').textContent = `Organised by ${d.organisers}`;
    $('#aboutText').textContent = d.about;

    renderLogos(d.logos);
    renderLeaders(d.leaders);
    renderCountdown(d.start);

    const allPeople = [...(d.academia || []), ...(d.industry || []), ...(d.committee || [])];
    const countries = new Set(allPeople.map((p) => String(p).split(',').pop().trim()).filter(Boolean));
    $('#stats').innerHTML = [
      [(d.academia || []).length + (d.industry || []).length, 'Keynote speakers'],
      [(d.committee || []).length, 'Scientific committee'],
      [(d.themes || []).length, 'Conference tracks'],
      [countries.size || 15, 'Countries represented'],
    ].map(([n, l]) => `<li><b>${n}</b>${l}</li>`).join('');

    $('#dateList').innerHTML = (d.dates || [])
      .map(([label, date]) => {
        const closed = Date.now() > endOf(date).getTime();
        return `<li><b>${esc(label)}</b><em>${fmtDate(date)}</em>${closed ? '<small>Closed</small>' : ''}</li>`;
      })
      .join('');

    $('#themeList').innerHTML = (d.themes || [])
      .map(([t, desc], i) => `
        <article style="--i:${i}">
          <h3>${esc(t)}</h3>
          <p>${esc(desc)}</p>
        </article>
      `)
      .join('');

    const groups = {
      academia: (d.academia || []).map((name) => ({ name, role: 'Academia' })),
      industry: (d.industry || []).map((name) => ({ name, role: 'Industry' })),
    };

    const drawSpeakers = (filter) => {
      const list = filter === 'all' ? [...groups.academia, ...groups.industry] : groups[filter] || [];
      $('#speakerList').innerHTML = list
        .map(({ name, role }) => `
          <article>
            <i>${initials(name)}${renderImage(`speakers/${slug(name)}.jpg`, name)}</i>
            <h3>${esc(name)}</h3>
            <em>${esc(role)}</em>
          </article>
        `)
        .join('');
    };

    drawSpeakers('all');

    $('#tabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-g]');
      if (!btn) return;
      const g = btn.dataset.g;
      document.querySelectorAll('#tabs button').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      drawSpeakers(g);
    });

    $('#sci').innerHTML = (d.committee || []).map((n) => `<li>${esc(n)}</li>`).join('');
    $('#org').innerHTML = (d.organising || []).map((n) => `<li>${esc(n)}</li>`).join('');

    renderFees(d.fees, d.included);

    const links = d.links || {};
    document.querySelectorAll('[data-link]').forEach((a) => {
      const key = a.dataset.link;
      const raw = links[key];
      if (!raw) return;
      const href = safeUrl(raw, { allowMailto: key === 'abstract' });
      if (href) a.setAttribute('href', href);
    });

    renderQr('#qrSlot', links.qr, 'Registration QR code');
    renderQr('#feeQrSlot', links.feeQr, 'Fee payment QR code');

    const c = d.contact || {};
    $('#contact').innerHTML = `
      <p>
        Contact: <a href="mailto:${esc(c.email || '')}">${esc(c.email || '')}</a>
        · Abstracts: <a href="mailto:${esc(c.abstracts || '')}">${esc(c.abstracts || '')}</a>
        ${c.phones ? `· ${esc(c.phones)}` : ''}
      </p>
    `;
  });