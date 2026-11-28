const $ = (s, r = document) => r.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const res = await fetch('data/projects.json').then(r => r.json());
const { profile: P, toolkit: T, categories: C } = res;
const ids = ['landing', ...C.map(c => c.id)];
const track = $('#track'), selected = $('#selected'), filter = $('#filter'), pill = $('#pill');
const state = { page: 0, idx: Object.fromEntries(C.map(c => [c.id, 0])) };

const footer = () => `<footer><div class="top"><div><p>${P.open}</p><p><a href="${P.resume}" target="_blank" rel="noopener">Resume/CV</a></p></div><a href="mailto:${P.email}">${P.email}</a></div>
<div class="links"><span class="h">Connect</span>${Object.entries(P.socials).map(([k, v]) => `<a href="${v}" target="_blank" rel="noopener">${k}</a>`).join('')}</div></footer>`;
const marquee = (a, c) => `<div class="marq ${c}"><div>${[...a, ...a].map(x => `<span>${x}</span>`).join('')}</div></div>`;

/* landing */
const land = el('section', 'panel'); land.id = 'landing';
land.innerHTML = `<div class="land">
 <div><div class="about">${P.about.map(p => `<p>${p}</p>`).join('<br>')}</div>
 <div class="contact"><span class="h">Contact:</span><div><p>${P.email}</p><a href="${P.resume}" target="_blank" rel="noopener" download="CynthiaMaeMirar_ResumeCV.pdf">Resume/CV</a></div></div></div>
 <div class="hero"><model-viewer src="${P.landingModel}" auto-rotate rotation-per-second="20deg" disable-zoom interaction-prompt="none" camera-controls="false" alt=""></model-viewer><div class="frost"></div><img class="word" src="public/brand/coma-wordmark-hero.svg" alt="coma"></div>
 <img class="character" src="public/brand/coma-character-large.svg" alt="Hand-drawn character: black bob hair, big eyes">
 <div class="tools"><div class="h">Current Toolkit:</div>${marquee(T.row1, '')}${marquee(T.row2, 'r')}</div></div>`;
track.append(land);

/* tabs */
C.forEach(cat => {
  const p = el('section', 'panel tab'); p.id = cat.id;
  const b = el('div', 'body');
  if (cat.id === 'games') p.append(Object.assign(el('div', 'gbg'), { innerHTML: gameBg(cat.items[0]) }));
  const stage = el('div', 'stage'); b.append(stage);
  cat.items.forEach((it, i) => stage.append(itemNode(it, cat)));
  if (cat.items.length > 1) b.append(el('div', 'arrows', '<button data-d="-1">Prev</button><button data-d="1">Next</button>'));
  const info = el('div', 'info'); b.append(info);
  b.append(el('div', '', footer()));
  p.append(b); track.append(p);
  b.style.position = 'relative'; b.style.zIndex = 1;
  b.addEventListener('click', e => { const d = e.target.dataset.d; if (d) shift(cat, +d); });
  render(cat);
});

function gameBg(it) { return it.video ? `<video autoplay muted loop playsinline poster="${it.poster}"><source src="${it.webm}" type="video/webm"><source src="${it.video}" type="video/mp4"></video>` : `<img src="${it.poster}" alt="">`; }
function itemNode(it) {
  const n = el('div', 'item');
  if (it.type === 'model') n.innerHTML = `<model-viewer src="${it.model}" poster="${it.poster}" camera-controls auto-rotate shadow-intensity="0" alt="${it.title} 3D model"></model-viewer>`;
  else if (it.type === 'image') n.innerHTML = `<img class="art" src="${it.image}" alt="${it.title}">`;
  return n;
}
function render(cat) {
  const p = $('#' + cat.id), i = state.idx[cat.id], items = cat.items;
  [...$('.stage', p).children].forEach((n, k) => { const d = k - i; n.className = 'item ' + (d === 0 ? 'active' : d === -1 ? 'prev' : d === 1 ? 'next' : 'far'); n.onclick = () => { if (d) { state.idx[cat.id] = k; render(cat); } }; });
  const it = items[i], info = $('.info', p); info.innerHTML = '';
  if (it.type === 'game') {
    const g = el('div', 'gallery'); it.gallery.forEach((s, k) => { const im = el('img'); im.src = s; im.alt = `${it.title} screenshot ${k + 1}`; im.onclick = () => openViewer(it.gallery, k); g.append(im); }); info.append(g);
    it.sections.forEach(s => { const r = el('div', 'acc', `<button aria-expanded="false">${s.label} <span>+</span></button><div class="c"><div>${s.html}</div></div>`);
      const bt = $('button', r), c = $('.c', r); bt.onclick = () => { const o = c.classList.toggle('open'); bt.setAttribute('aria-expanded', o); $('span', bt).textContent = o ? '–' : '+'; }; info.append(r); });
    info.append(el('div', 'meta', `<span class="m">Collaborators:</span><div>${it.collaborators.join('<br>')}</div><span class="m">${Object.keys(it.links).map(k => `<a href="${it.links[k]}" target="_blank" rel="noopener">${k}</a>`).join(' &nbsp; ')}</span>`));
  } else {
    info.append(el('p', 'desc', it.description));
    const label = it.type === 'model' ? 'View Render' : 'View Full Screen';
    const bt = el('button', 'open', `${label} [ ]`); bt.onclick = () => openViewer(it.renders, 0); info.append(bt);
  }
  if (ids[state.page] === cat.id) setBar();
}
const shift = (cat, d) => { state.idx[cat.id] = (state.idx[cat.id] + d + cat.items.length) % cat.items.length; render(cat); };

/* top bar + navigation */
filter.innerHTML = C.map(c => `<a href="#${c.id}" data-id="${c.id}">${c.label}</a>`).join('');
function setBar() {
  const id = ids[state.page]; const cat = C.find(c => c.id === id);
  if (!cat) selected.innerHTML = C.flatMap(c => c.items).map(i => `<span>${i.title}</span>`).join('');
  else { const it = cat.items[state.idx[id]]; selected.innerHTML = `<b>${it.title}</b><small>${it.software}</small>`; }
  filter.querySelectorAll('a').forEach(a => a.dataset.id === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  pill.hidden = state.page >= ids.length - 1;
}
function go(n, push = true) {
  state.page = Math.max(0, Math.min(ids.length - 1, n));
  track.style.transform = `translateX(${-state.page * 100}vw)`;
  if (push) history.replaceState(null, '', '#' + ids[state.page]);
  setBar();
}
addEventListener('hashchange', () => { const n = ids.indexOf(location.hash.slice(1)); if (n > -1) go(n, false); });
pill.onclick = () => go(state.page + 1);
addEventListener('keydown', e => { if (!$('#viewer').hidden) return; if (e.key === 'ArrowRight') go(state.page + 1); if (e.key === 'ArrowLeft') go(state.page - 1); });

/* swipe / drag (horizontal only, ignores 3D model drags) */
let sx, sy, dx = 0, active = false;
track.addEventListener('pointerdown', e => { if (e.target.closest('model-viewer,.gallery,button,a')) return; active = true; sx = e.clientX; sy = e.clientY; dx = 0; });
addEventListener('pointermove', e => { if (!active) return; dx = e.clientX - sx; if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) { track.classList.add('drag'); track.style.transform = `translateX(calc(${-state.page * 100}vw + ${dx}px))`; } });
addEventListener('pointerup', () => { if (!active) return; active = false; track.classList.remove('drag'); go(Math.abs(dx) > innerWidth * .15 ? state.page + (dx < 0 ? 1 : -1) : state.page); });

/* fullscreen viewer: autoplay 2.5s, reset on input, arrow cursors */
const V = $('#viewer'), vimg = $('#vimg'); let list = [], vi = 0, timer;
function show(i) { vi = (i + list.length) % list.length; vimg.src = list[vi]; $('#vcount').textContent = `${vi + 1}/${list.length}`; clearInterval(timer); if (list.length > 1) timer = setInterval(() => show(vi + 1), 2500); }
function openViewer(l, i) { list = l; V.hidden = false; show(i); }
const close = () => { V.hidden = true; clearInterval(timer); };
$('#vback').onclick = e => { e.stopPropagation(); close(); };
V.addEventListener('mousemove', e => V.classList.toggle('left', e.clientX < innerWidth / 2));
V.addEventListener('click', e => show(vi + (e.clientX < innerWidth / 2 ? -1 : 1)));
addEventListener('keydown', e => { if (V.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(vi + 1); if (e.key === 'ArrowLeft') show(vi - 1); });

const start = ids.indexOf(location.hash.slice(1));
go(start > -1 ? start : 0, false);
