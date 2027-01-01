const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KEY = 'aldi-shop-v1';
const KINDS = { good: 'Good tea', slow: 'Sunday slow cooker', treat: 'Treat tea' };
const newId = () => Math.random().toString(36).slice(2, 9);

const fresh = () => ({
  v: 1, tab: 'teas', n: 5, por: 4, slow: true, treat: true, teas: [], past: [], mine: [],
  staples: START.map(([n, q, a, on]) => ITEMS[n] ? { id: n, k: n, name: ITEMS[n].name, q, a: ITEMS[n].a, on: on !== 0 } : { id: newId(), name: n, q, a, on: on !== 0 }),
  extras: [], ticks: {}, got: {}, cup: {}, aisleOf: {}, order: Object.keys(AISLES)
});
const tidy = s => {
  const d = { ...fresh(), ...s };
  d.order = [...new Set([...d.order.filter(a => AISLES[a]), ...Object.keys(AISLES)])];
  return d;
};
let S;
try { S = tidy(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = fresh(); }
let editing = false, sheetFn = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('This phone is not letting the app save. Turn off private browsing.'); } };

// ---------- teas ----------
const meals = () => MEALS.concat(S.mine);
const meal = id => meals().find(m => m.id === id);
function slots() {
  const want = [];
  if (S.slow) want.push('slow');
  if (S.treat && want.length < S.n) want.push('treat');
  while (want.length < S.n) want.splice(want.includes('treat') ? want.length - 1 : want.length, 0, 'good');
  const old = S.teas.slice();
  S.teas = want.slice(0, S.n).map(kind => {
    const i = old.findIndex(t => t.kind === kind && t.id && meal(t.id));
    return i < 0 ? { kind, id: null } : old.splice(i, 1)[0];
  });
}
function suggest(kind, not) {
  const used = S.teas.map(t => t.id).concat(not || []);
  const mains = S.teas.map(t => t.id && meal(t.id)?.main);
  const all = meals().filter(m => m.kind === kind && !used.includes(m.id));
  const lately = S.past.flat();
  const pool = all.filter(m => !lately.includes(m.id));
  const from = pool.length ? pool : all;
  if (!from.length) return null;
  // Try not to have the same meat night after night.
  const score = m => mains.filter(x => x === m.main).length;
  const least = Math.min(...from.map(score));
  const best = from.filter(m => score(m) === least);
  return best[Math.floor(Math.random() * best.length)].id;
}

// ---------- amounts ----------
const plural = (w, n) => n === 1 ? w : w === 'loaf' ? 'loaves' : /(ch|x|s)$/.test(w) ? w + 'es' : w + 's';
const weight = (g, u) => g >= 1000 ? +(g / 1000).toFixed(2) + (u === 'g' ? 'kg' : ' litres') : Math.round(g) + u;
const frac = n => { const w = Math.floor(n + 0.01), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[Math.round((n - w) * 4) / 4] || ''; return (w || !f ? w || (f ? '' : 1) : '') + f; };
function buyText(it, need, spare) {
  if (it.pack) { const n = Math.max(1, Math.ceil(need / it.pack - spare)); return n + ' ' + plural(it.word, n); }
  if (it.unit) return 'about ' + weight(Math.ceil(need / 50) * 50, it.unit);
  return '' + Math.max(1, Math.ceil(need - 0.01));
}
function cookText(g) {
  const it = ITEMS[g.k], q = g.q * S.por / 4;
  if (it.unit === 'g' || it.unit === 'ml') return weight(Math.round(q / 5) * 5 || 5, it.unit);
  const u = it.cup ? g.u : it.unit;
  return frac(Math.max(0.25, Math.round(q * 4) / 4)) + (u ? ' ' + (/^t/.test(u) && it.cup ? u : plural(u, q <= 1 ? 1 : 2)) : '');
}

// ---------- the list ----------
function build() {
  const rows = new Map(), cup = new Map();
  const add = (key, base, need, why) => {
    const r = rows.get(key) || { key, ...base, need: 0, why: [] };
    if (base.weekly) r.weekly = 1;
    r.need += need; if (why && !r.why.includes(why)) r.why.push(why);
    rows.set(key, r);
  };
  for (const t of S.teas) {
    const m = t.id && meal(t.id); if (!m) continue;
    for (const g of m.ing) {
      if (g.t) { const p = parseAdd(g.t); add('x:' + p.name.toLowerCase(), { name: p.name, a: guess(p.name) }, p.q, m.name); continue; }
      const it = ITEMS[g.k];
      if (it.cup) { const c = cup.get(g.k) || { ...it, why: [] }; c.why.push(m.name); cup.set(g.k, c); }
      else add(g.k, { name: it.name, a: it.a, it }, g.q * S.por / 4, m.name);
    }
  }
  for (const s of S.staples) if (s.on) {
    const it = s.k && ITEMS[s.k];
    add(it ? s.k : 'x:' + s.name.toLowerCase(), { name: s.name, a: s.a, it, weekly: 1 }, s.q * (it ? it.pack || 1 : 1), '');
  }
  for (const k of Object.keys(S.cup)) if (ITEMS[k]) add(k, { name: ITEMS[k].name, a: ITEMS[k].a }, 1, '');
  for (const e of S.extras) add('x:' + e.name.toLowerCase(), { name: e.name, a: e.a, extra: 1 }, e.q || 1, '');
  const all = [...rows.values()].map(r => ({ ...r, a: S.aisleOf[r.key] || r.a, qty: r.it ? buyText(r.it, r.need, r.weekly ? 0.35 : 0.05) : r.need > 1 ? '' + r.need : '' }));
  return { list: all.filter(r => !S.got[r.key]), got: all.filter(r => S.got[r.key]), cup: [...cup.values()].filter(c => !S.cup[c.k]) };
}
const guess = t => (GUESS.find(([, re]) => re.test(t.toLowerCase())) || ['fv'])[0];
function parseAdd(t) {
  const m = t.trim().match(/^(\d{1,2})\s*x?\s+(.+)$/i);
  const name = (m ? m[2] : t).trim();
  return { name: name.charAt(0).toUpperCase() + name.slice(1), q: m ? Math.max(1, +m[1]) : 1 };
}

// ---------- screens ----------
const stepper = (act, val, label) => `<div class="step"><span>${label}</span><div><button data-a="${act}" data-d="-1" aria-label="${label}, one less">−</button><b>${val}</b><button data-a="${act}" data-d="1" aria-label="${label}, one more">+</button></div></div>`;
const toggle = (act, on, label) => `<button class="tog" role="switch" aria-checked="${on}" data-a="${act}"><span>${label}</span><i></i></button>`;
const mins = m => m >= 300 ? 'All day, 20 minutes of work' : m + ' minutes';

function teasView() {
  slots();
  const empty = S.teas.filter(t => !t.id).length;
  const n = build().list.length;
  return `<h1>Teas this week</h1>
  <div class="panel">${stepper('n', S.n, 'How many teas')}${stepper('por', S.por, 'Portions')}
  ${toggle('slow', S.slow, 'Slow cooker tea on Sunday')}${toggle('treat', S.treat, 'One treat tea')}</div>
  ${empty ? `<button class="big" data-a="fill">${empty === S.teas.length ? 'Pick my teas' : 'Pick the other ' + (empty === 1 ? 'one' : empty)}</button>` : ''}
  <ul class="teas">${S.teas.map((t, i) => {
    const m = t.id && meal(t.id);
    const tag = t.kind === 'good' ? '' : `<em class="${t.kind}">${KINDS[t.kind]}</em>`;
    return m ? `<li class="${t.had ? 'had' : ''}"><button class="open" data-a="recipe" data-i="${i}"><span class="pic">${m.pic}</span><span>${tag}<strong>${esc(m.name)}</strong><small>${m.mins ? mins(m.mins) : 'Your own tea'}</small></span></button>
      <div class="acts"><button data-a="swap" data-i="${i}">Swap</button><button data-a="choose" data-i="${i}">Choose</button></div></li>`
      : `<li class="none"><button class="open" data-a="choose" data-i="${i}"><span class="pic">+</span><span>${tag}<strong>Choose a tea</strong></span></button></li>`;
  }).join('')}</ul>
  ${empty < S.teas.length ? `<button class="big go" data-a="tab" data-t="shop">Shopping list<span>${n} things</span></button><button class="plain" data-a="next">Start next week</button>` : ''}`;
}

function weekView() {
  const row = s => `<li><button class="nm" data-a="staple" data-id="${s.id}">${esc(s.name)}<small>${AISLES[S.aisleOf[s.k] || s.a]}</small></button>
    ${s.on ? `<div class="mini"><button data-a="sq" data-id="${s.id}" data-d="-1" aria-label="One less ${esc(s.name)}">−</button><b>${s.q}</b><button data-a="sq" data-id="${s.id}" data-d="1" aria-label="One more ${esc(s.name)}">+</button></div>` : `<button class="addb" data-a="son" data-id="${s.id}">Add</button>`}</li>`;
  const by = (x, y) => S.order.indexOf(x.a) - S.order.indexOf(y.a);
  const on = S.staples.filter(s => s.on).sort(by), off = S.staples.filter(s => !s.on).sort(by);
  return `<h1>Every week</h1><p class="lead">These go on the list every week until you take them off.</p>
  <form data-f="staple" class="add"><input name="t" placeholder="Add something for every week" autocomplete="off" aria-label="Add something for every week"><button>Add</button></form>
  <ul class="rows">${on.map(row).join('') || '<li class="nil">Nothing yet. Add your first thing above.</li>'}</ul>
  <h2>When you run out</h2><p class="lead">Not on the list. Press Add when you need one.</p><ul class="rows">${off.map(row).join('')}</ul>`;
}

function shopView() {
  const b = build(), done = b.list.filter(r => S.ticks[r.key]).length, all = b.list.length;
  const opts = a => S.order.map(k => `<option value="${k}" ${k === a ? 'selected' : ''}>${AISLES[k]}</option>`).join('');
  let stop = 0;
  const groups = S.order.map(a => {
    const rs = b.list.filter(r => r.a === a).sort((x, y) => (!!S.ticks[x.key] - !!S.ticks[y.key]) || x.name.localeCompare(y.name));
    if (!rs.length) return '';
    stop++;
    const left = rs.filter(r => !S.ticks[r.key]).length;
    return `<section class="stop ${left ? '' : 'clear'}"><h2><b>${stop}</b>${AISLES[a]}<span>${left ? left + ' left' : 'Done'}</span></h2><ul>${rs.map(r => `<li class="${S.ticks[r.key] ? 'on' : ''}">
      <button class="tick" role="checkbox" aria-checked="${!!S.ticks[r.key]}" data-a="tick" data-k="${esc(r.key)}"><i></i><span><strong>${esc(r.name)}</strong>${r.why.length ? `<small>${esc(r.why.join(', '))}</small>` : ''}</span>${r.qty ? `<b>${r.qty}</b>` : ''}</button>
      ${editing ? `<div class="ed"><select data-k="${esc(r.key)}" aria-label="Aisle for ${esc(r.name)}">${opts(r.a)}</select><button data-a="got" data-k="${esc(r.key)}">Not needed</button></div>` : ''}</li>`).join('')}</ul></section>`;
  }).join('');
  return `<div class="bar"><div><h1>Shopping list</h1><b>${done} of ${all}</b></div><progress max="${all || 1}" value="${done}" aria-label="Ticked off"></progress></div>
  <form data-f="extra" class="add"><input name="t" placeholder="Add something for this week" autocomplete="off" aria-label="Add something just for this week"><button>Add</button></form>
  <div class="tools"><button data-a="edit" aria-pressed="${editing}">${editing ? 'Done' : 'Edit'}</button><button data-a="aisles">Aisle order</button><button data-a="send">Send</button><button data-a="print">Print</button></div>
  ${b.cup.length ? `<details class="cup" ${done ? '' : 'open'}><summary>Check your cupboards first</summary><p>This week's teas use these. Tap any you've run out of.</p><div>${b.cup.map(c => `<button data-a="cup" data-k="${c.k}">${c.name}</button>`).join('')}</div></details>` : ''}
  <div class="route">${groups || '<p class="lead">Nothing on the list yet. Pick your teas first.</p>'}</div>
  ${b.got.length ? `<div class="cup"><strong>Not needed this week</strong><p>Tap to put one back.</p><div>${b.got.map(r => `<button data-a="ungot" data-k="${esc(r.key)}">${esc(r.name)}</button>`).join('')}</div></div>` : ''}
  ${all && done === all ? '<p class="end">That\'s everything. Off to the tills.</p>' : ''}
  ${done ? '<button class="plain" data-a="untick">Clear the ticks</button>' : ''}`;
}

const VIEWS = { teas: teasView, week: weekView, shop: shopView };
function render() {
  $('#view').innerHTML = VIEWS[S.tab]();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.t === S.tab ? 'page' : 'false'));
  save();
}

// ---------- pop-up sheets ----------
const sheet = fn => { sheetFn = fn; $('#sheet').innerHTML = `<button class="x" data-a="close">Close</button>` + fn(); if (!$('#sheet').open) $('#sheet').showModal(); $('#sheet').scrollTop = 0; };
const shut = () => $('#sheet').open && $('#sheet').close();
const recipeSheet = i => () => {
  const t = S.teas[i], m = meal(t.id);
  return `<div class="hero">${m.pic}</div><h1>${esc(m.name)}</h1><p class="lead">${m.mins ? mins(m.mins) + ', ' : ''}${S.por} portions</p>
  <h2>What goes in</h2><ul class="ing">${m.ing.map(g => g.t ? `<li>${esc(g.t)}</li>` : `<li><b>${cookText(g)}</b>${ITEMS[g.k].name}</li>`).join('')}</ul>
  ${m.steps.length ? `<h2>How to make it</h2><ol>${m.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
  <button class="big" data-a="had" data-i="${i}">${t.had ? 'Not had it yet' : 'We\'ve had this one'}</button>`;
};
const chooseSheet = i => () => {
  const t = S.teas[i];
  const ms = meals().filter(m => m.kind === t.kind).sort((a, b) => a.name.localeCompare(b.name));
  return `<h1>${{ good: 'Choose a tea', slow: 'Choose a slow cooker tea', treat: 'Choose a treat' }[t.kind]}</h1><ul class="pick">${ms.map(m => {
    const used = S.teas.some((x, j) => j !== i && x.id === m.id);
    return `<li><button data-a="set" data-i="${i}" data-id="${m.id}" ${used ? 'disabled' : ''}><span>${m.pic}</span><span><strong>${esc(m.name)}</strong><small>${used ? 'Already picked' : m.mins ? mins(m.mins) : 'Your own tea'}</small></span></button>${m.own ? `<button class="del" data-a="delmeal" data-i="${i}" data-id="${m.id}">Delete</button>` : ''}</li>`;
  }).join('')}</ul>
  <h2>Add your own</h2><form data-f="meal" data-i="${i}" class="own"><input name="name" placeholder="Name of the tea" required aria-label="Name of the tea"><textarea name="ing" rows="5" placeholder="What to buy, one thing on each line" required aria-label="What to buy, one thing on each line"></textarea><button class="big">Save and use it</button></form>`;
};
const stapleSheet = id => () => {
  const s = S.staples.find(x => x.id === id);
  return `<h1>${esc(s.name)}</h1><form data-f="edit" data-id="${id}" class="own"><label>Name<input name="name" value="${esc(s.name)}" required></label>
  <label>Aisle<select name="a">${S.order.map(k => `<option value="${k}" ${k === (S.aisleOf[s.k] || s.a) ? 'selected' : ''}>${AISLES[k]}</option>`).join('')}</select></label><button class="big">Save</button></form>
  ${s.on ? `<button class="plain" data-a="soff" data-id="${id}">Take off the every week list</button>` : ''}<button class="plain red" data-a="sdel" data-id="${id}">Delete it</button>`;
};
const aisleSheet = () => `<h1>Aisle order</h1><p class="lead">Put these in the order you walk past them. The list follows this every week.</p>
  <ol class="order">${S.order.map((a, i) => `<li><span>${AISLES[a]}</span><button data-a="mv" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Move ${AISLES[a]} up">↑</button><button data-a="mv" data-i="${i}" data-d="1" ${i < S.order.length - 1 ? '' : 'disabled'} aria-label="Move ${AISLES[a]} down">↓</button></li>`).join('')}</ol>`;
const sendSheet = () => `<h1>Send the list</h1><p class="lead">Sends a link with your teas, list and ticks. It's a copy, so changes on one phone don't show on the other.</p>
  <button class="big" data-a="share">Send it to another phone</button>
  <h2>Been sent one?</h2><p class="lead">Open the link, or paste it here if you use the app from your home screen.</p>
  <form data-f="paste" class="add"><input name="t" placeholder="Paste the link" aria-label="Paste the link"><button>Use it</button></form>`;

// ---------- sending a list to another phone. The list is in the link itself, after the #, so it is never stored anywhere. ----------
const pipe = async (bytes, s) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(s)).arrayBuffer());
async function pack() {
  const { tab, past, ...d } = S;
  const z = await pipe(new TextEncoder().encode(JSON.stringify(d)), new CompressionStream('deflate-raw'));
  return btoa(String.fromCharCode(...z)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function unpack(t) {
  const raw = Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const d = JSON.parse(new TextDecoder().decode(await pipe(raw, new DecompressionStream('deflate-raw'))));
  if (d.v !== 1 || !Array.isArray(d.staples) || !Array.isArray(d.teas)) throw 0;
  return clean(d);
}
// A link can come from anyone, so only keep what the app understands.
function clean(d) {
  const str = (x, n = 80) => String(x ?? '').slice(0, n), num = (x, lo, hi, or) => Number.isFinite(+x) ? Math.min(hi, Math.max(lo, Math.round(+x))) : or;
  const ai = a => Object.hasOwn(AISLES, a) ? a : 'fv', id = x => str(x, 20).replace(/[^\w-]/g, '') || newId();
  const list = x => Array.isArray(x) ? x.slice(0, 300) : [], flags = o => Object.fromEntries(Object.keys(o || {}).slice(0, 400).map(k => [str(k), 1]));
  const kind = k => Object.hasOwn(KINDS, k) ? k : 'good';
  const thing = s => ({ id: id(s.id), ...(Object.hasOwn(ITEMS, s.k) ? { k: s.k } : {}), name: str(s.name), q: num(s.q, 1, 99, 1), a: ai(s.a), on: !!s.on });
  return { v: 1, n: num(d.n, 1, 7, 5), por: num(d.por, 1, 12, 4), slow: !!d.slow, treat: !!d.treat,
    teas: list(d.teas).map(t => ({ kind: kind(t.kind), id: t.id ? id(t.id) : null, had: !!t.had })),
    mine: list(d.mine).map(m => ({ id: id(m.id), name: str(m.name), pic: '🍽️', kind: kind(m.kind), mins: 0, main: '', own: 1, steps: [], ing: list(m.ing).map(g => ({ t: str(g.t) })) })),
    staples: list(d.staples).map(thing), extras: list(d.extras).map(thing), ticks: flags(d.ticks), got: flags(d.got), cup: flags(d.cup),
    aisleOf: Object.fromEntries(Object.entries(d.aisleOf || {}).slice(0, 400).map(([k, v]) => [str(k), ai(v)])), order: list(d.order).filter(a => Object.hasOwn(AISLES, a)) };
}
async function receive(link) {
  const t = (link.split('#list=')[1] || '').trim();
  try {
    const d = await unpack(t);
    sheet(() => `<h1>Use the list you've been sent?</h1><p class="lead">It has ${d.teas.filter(x => x.id).length} teas on it. It replaces the list on this phone.</p><button class="big" data-a="use">Use it</button><button class="plain" data-a="close">Keep mine</button>`);
    receive.d = d;
  } catch { toast('That link isn\'t a full list. Ask for it to be sent again.'); }
}

// ---------- messages, with undo ----------
let tt;
function toast(msg, undo) {
  $('#toast').innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-a="undo">Undo</button>' : ''}`;
  toast.back = undo; $('#toast').hidden = false;
  clearTimeout(tt); tt = setTimeout(() => $('#toast').hidden = true, undo ? 7000 : 3500);
}

// ---------- keep the screen on while shopping ----------
let lock;
async function awake() {
  try {
    if (S.tab === 'shop' && document.visibilityState === 'visible') lock = lock && !lock.released ? lock : await navigator.wakeLock.request('screen');
    else if (lock) { lock.release(); lock = null; }
  } catch { /* not every phone can */ }
}
document.addEventListener('visibilitychange', awake);

// ---------- taps ----------
const A = {
  tab(d) { S.tab = d.t; editing = false; render(); scrollTo(0, 0); awake(); },
  n(d) { S.n = Math.min(7, Math.max(1, S.n + +d.d)); render(); },
  por(d) { S.por = Math.min(12, Math.max(1, S.por + +d.d)); render(); },
  slow() { S.slow = !S.slow; render(); },
  treat() { S.treat = !S.treat; render(); },
  fill() { slots(); S.teas.forEach(t => { if (!t.id) t.id = suggest(t.kind); }); render(); },
  swap(d) { const t = S.teas[d.i], n = suggest(t.kind, [t.id]); if (n) { t.id = n; t.had = false; render(); } else toast('No others left to swap to.'); },
  recipe(d) { sheet(recipeSheet(+d.i)); },
  choose(d) { sheet(chooseSheet(+d.i)); },
  set(d) { S.teas[d.i] = { kind: S.teas[d.i].kind, id: d.id }; shut(); render(); },
  had(d) { S.teas[d.i].had = !S.teas[d.i].had; shut(); render(); },
  delmeal(d) { const b = JSON.stringify(S); S.mine = S.mine.filter(m => m.id !== d.id); S.teas.forEach(t => { if (t.id === d.id) t.id = null; }); render(); sheet(chooseSheet(+d.i)); shut(); toast('Deleted.', b); },
  next() {
    const b = JSON.stringify(S);
    S.past = [S.teas.map(t => t.id).filter(Boolean), ...S.past].slice(0, 2);
    Object.assign(S, { teas: [], extras: [], ticks: {}, got: {}, cup: {} });
    render(); scrollTo(0, 0); toast('New week started.', b);
  },
  sq(d) { const s = S.staples.find(x => x.id === d.id); s.q += +d.d; if (s.q < 1) { s.q = 1; s.on = false; } s.q = Math.min(99, s.q); render(); },
  son(d) { S.staples.find(x => x.id === d.id).on = true; render(); },
  soff(d) { S.staples.find(x => x.id === d.id).on = false; shut(); render(); },
  staple(d) { sheet(stapleSheet(d.id)); },
  sdel(d) { const b = JSON.stringify(S); S.staples = S.staples.filter(x => x.id !== d.id); shut(); render(); toast('Deleted.', b); },
  tick(d) { S.ticks[d.k] ? delete S.ticks[d.k] : S.ticks[d.k] = 1; render(); awake(); },
  untick() { const b = JSON.stringify(S); S.ticks = {}; render(); scrollTo(0, 0); toast('Ticks cleared.', b); },
  edit() { editing = !editing; render(); },
  got(d) { S.got[d.k] = 1; render(); },
  ungot(d) { delete S.got[d.k]; render(); },
  cup(d) { S.cup[d.k] = 1; render(); toast(ITEMS[d.k].name + ' added to the list.'); },
  aisles() { sheet(aisleSheet); },
  mv(d) { const i = +d.i, j = i + +d.d, o = S.order;[o[i], o[j]] = [o[j], o[i]]; render(); const y = $('#sheet').scrollTop; sheet(aisleSheet); $('#sheet').scrollTop = y; },
  send() { sheet(sendSheet); },
  async share() {
    const url = location.href.split('#')[0] + '#list=' + await pack();
    try { if (navigator.share) await navigator.share({ title: 'Aldi list', text: 'Our Aldi list', url }); else { await navigator.clipboard.writeText(url); toast('Link copied. Paste it in a message.'); } shut(); }
    catch (e) { if (e.name !== 'AbortError') toast('Couldn\'t send it from here. Try again.'); }
  },
  use() { const b = JSON.stringify(S); S = tidy({ ...receive.d, past: S.past, tab: 'shop' }); shut(); render(); toast('List loaded.', b); },
  print() { editing = false; render(); window.print(); },
  undo() { S = tidy(JSON.parse(toast.back)); $('#toast').hidden = true; render(); },
  close: shut
};
document.addEventListener('click', e => {
  if (e.target === $('#sheet')) return shut();
  const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset);
});
document.addEventListener('change', e => { if (e.target.matches('.ed select')) { S.aisleOf[e.target.dataset.k] = e.target.value; render(); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f)), kind = f.dataset.f;
  if (kind === 'paste') return receive(v.t);
  if (kind === 'edit') {
    const s = S.staples.find(x => x.id === f.dataset.id);
    if (v.name.trim() !== s.name) delete s.k;
    s.name = v.name.trim() || s.name; s.a = v.a; if (s.k) S.aisleOf[s.k] = v.a; else delete S.aisleOf['x:' + s.name.toLowerCase()];
    shut(); return render();
  }
  if (kind === 'meal') {
    const i = +f.dataset.i, m = { id: 'own' + newId(), name: v.name.trim(), pic: '🍽️', kind: S.teas[i].kind, mins: 0, main: '', own: 1, steps: [], ing: v.ing.split('\n').map(x => x.trim()).filter(Boolean).map(t => ({ t })) };
    S.mine.push(m); S.teas[i] = { kind: m.kind, id: m.id }; shut(); return render();
  }
  if (!v.t.trim()) return;
  const p = parseAdd(v.t), a = guess(p.name);
  if (kind === 'staple') {
    const was = S.staples.find(s => s.name.toLowerCase() === p.name.toLowerCase());
    if (was) { was.on = true; was.q = p.q; } else S.staples.push({ id: newId(), ...p, a, on: true });
  } else { S.extras.push({ id: newId(), ...p, a }); delete S.ticks['x:' + p.name.toLowerCase()]; delete S.got['x:' + p.name.toLowerCase()]; }
  render(); toast(`${p.name} added to ${AISLES[S.aisleOf['x:' + p.name.toLowerCase()] || (S.staples.find(s => s.name.toLowerCase() === p.name.toLowerCase()) || { a }).a]}.`);
  $(`form[data-f=${kind}] input`).focus();
});

render();
if (location.hash.startsWith('#list=')) { const h = location.hash; history.replaceState(null, '', location.pathname); receive(h); }
addEventListener('hashchange', () => { if (location.hash.startsWith('#list=')) { const h = location.hash; history.replaceState(null, '', location.pathname); receive(h); } });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
navigator.storage?.persist?.();
