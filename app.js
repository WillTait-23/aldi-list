const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const KEY = 'aldi-shop-v1';
const KINDS = { good: 'Good tea', new: 'New to try', slow: 'Sunday slow cooker', treat: 'Treat tea' };
const newId = () => Math.random().toString(36).slice(2, 9);

const fresh = () => ({
  v: 1, tab: 'teas', n: 5, por: 4, slow: true, treat: true, newt: true, quick: true, fav: {}, tried: {}, teas: [], past: [], mine: [],
  staples: START.map(([n, q, a, on]) => ITEMS[n] ? { id: n, k: n, name: ITEMS[n].name, q, a: ITEMS[n].a, on: on !== 0 } : { id: newId(), name: n, q, a, on: on !== 0 }),
  extras: [], ticks: {}, got: {}, cup: {}, aisleOf: {}, have: { ...START_HAVE }, order: Object.keys(AISLES)
});
const tidy = s => {
  const d = { ...fresh(), ...s };
  d.order = [...new Set([...d.order.filter(a => AISLES[a]), ...Object.keys(AISLES)])];
  return d;
};
// Lists saved before "one new tea" existed keep the teas already picked.
const upgrade = s => {
  if (s && s.newt === undefined && Array.isArray(s.teas)) { const t = s.teas.filter(t => t.kind === 'good').pop(); if (t) t.kind = 'new'; }
  return s || {};
};
let S;
try { S = tidy(upgrade(JSON.parse(localStorage.getItem(KEY)))); } catch { S = fresh(); }
let editing = false, sheetFn = null, cooking = false, filt = 'all', find = '', pickFind = '';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('This phone is not letting the app save. Turn off private browsing.'); } };

// ---------- teas ----------
const meals = () => MEALS.concat(S.mine);
const meal = id => meals().find(m => m.id === id);
function slots() {
  const want = [], end = [], room = () => want.length + end.length < S.n;
  if (S.slow) want.push('slow');
  if (S.treat && room()) end.push('treat');
  if (S.newt && room()) end.unshift('new');
  while (room()) want.push('good');
  want.push(...end);
  const old = S.teas.slice();
  S.teas = want.slice(0, S.n).map(kind => {
    const i = old.findIndex(t => t.kind === kind && t.id && meal(t.id));
    return i < 0 ? { kind, id: null } : old.splice(i, 1)[0];
  });
}
function suggest(kind, not) {
  const used = S.teas.map(t => t.id).concat(not || []);
  const mains = S.teas.map(t => t.id && meal(t.id)?.main);
  const day = kind === 'good' || kind === 'new', lately = S.past.flat();
  const keep = (l, f) => { const r = l.filter(f); return r.length ? r : l; };
  let from = meals().filter(m => m.kind === (day ? 'good' : kind) && !used.includes(m.id));
  if (!from.length) return null;
  if (day && S.quick) from = keep(from, quick);
  if (kind === 'new') from = keep(from, m => !S.tried[m.id] && !S.fav[m.id]);
  from = keep(from, m => !lately.includes(m.id));
  // Try not to have the same meat night after night. Favourites come up more often.
  const score = m => mains.filter(x => x === m.main).length;
  const least = Math.min(...from.map(score));
  const hat = from.filter(m => score(m) === least).flatMap(m => S.fav[m.id] && kind !== 'new' ? [m, m, m, m, m] : [m]);
  return hat[Math.floor(Math.random() * hat.length)].id;
}
const quick = m => m.mins <= 30 || (m.hands && m.hands <= 10);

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

// ---------- what we've got in ----------
const item = k => Object.hasOwn(ITEMS, k) ? ITEMS[k] : null;
const stock = k => Object.hasOwn(S.have, k) ? S.have[k] : 0;
// How much one of them is. 0 means it can't be counted (a weight of meat, say), so having it counts as enough.
const sizeOf = k => { const it = item(k); return !it ? 1 : it.pack || (it.unit ? 0 : 1); };
function stillNeed(k, need) {
  if (!stock(k)) return need;
  const size = sizeOf(k), n = size ? need - stock(k) * size : 0;
  return n > size * 0.05 ? n : 0;
}
const nameOf = k => item(k) ? item(k).name : k.slice(2, 3).toUpperCase() + k.slice(3);
const inHouse = m => m.ing.filter(g => g.k && !ITEMS[g.k].cup && stock(g.k));
// Turns "3 tins of chopped tomatoes" into the thing the teas use.
function findItem(t) {
  const one = w => w.replace(/(es|s)$/, ''), words = t.toLowerCase().split(/[^a-zé]+/).filter(Boolean).map(one);
  return Object.values(ITEMS).filter(i => { const n = i.name.toLowerCase().split(/[^a-zé]+/).map(one); return words.every(w => n.includes(w)); }).sort((a, b) => a.name.length - b.name.length)[0];
}

// ---------- the list ----------
function build() {
  const rows = new Map(), cup = new Map();
  const add = (key, base, need, why) => {
    const r = rows.get(key) || { key, ...base, need: 0, why: [] };
    if (base.weekly) r.weekly = 1; if (base.extra) r.extra = 1;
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
  const all = [...rows.values()].map(r => {
    const buy = r.extra || S.cup[r.key] ? r.need : stillNeed(r.key, r.need);
    return { ...r, buy, a: S.aisleOf[r.key] || r.a, qty: r.it ? buyText(r.it, buy, r.weekly ? 0.35 : 0.05) : buy > 1 ? '' + buy : '' };
  });
  const shop = all.filter(r => r.buy);
  return { all, list: shop.filter(r => !S.got[r.key]), got: shop.filter(r => S.got[r.key]), home: all.filter(r => !r.buy), cup: [...cup.values()].filter(c => !S.cup[c.k] && !stock(c.k)) };
}
const guess = t => (GUESS.find(([, re]) => re.test(t.toLowerCase())) || ['fv'])[0];
function parseAdd(t) {
  const m = t.trim().match(/^(\d{1,2})\s*x?\s+(.+)$/i);
  const name = (m ? m[2] : t).trim();
  return { name: name.charAt(0).toUpperCase() + name.slice(1), q: m ? Math.max(1, +m[1]) : 1 };
}

// ---------- screens ----------
const stepper = (act, val, label) => `<div class="step"><span>${label}</span><div><button data-a="${act}" data-d="-1" aria-label="${label}, one less">−</button><b>${val}</b><button data-a="${act}" data-d="1" aria-label="${label}, one more">+</button></div></div>`;
const option = (act, on, label) => `<button class="opt" role="switch" aria-checked="${on}" data-a="${act}"><i></i><span>${label}</span></button>`;
const time = m => !m.mins ? 'Your own tea' : m.mins >= 300 ? 'All day, 20 minutes of work' : m.mins + ' minutes' + (m.hands ? `, ${m.hands} of work` : '');
const shot = (p, w) => `https://thumb.wikimedia.org/wikipedia/commons/thumb/${p.file}/${w}px-${p.file.split('/').pop()}`;
// The emoji sits underneath, so there is still a picture if the photo can't load.
const pic = m => `<span class="ph">${m.pic}${PHOTOS[m.id] ? `<img src="${shot(PHOTOS[m.id], 250)}" alt="" loading="lazy" crossorigin="anonymous" onerror="this.remove()">` : ''}</span>`;
const more = m => `<a href="https://www.google.com/search?udm=2&q=${encodeURIComponent(m.name + ' recipe')}" target="_blank" rel="noopener">See more photos</a>`;
const licence = l => { const x = l.match(/^CC (BY(?:-SA)?) ([\d.]+)/); return x ? `<a href="https://creativecommons.org/licenses/${x[1].toLowerCase()}/${x[2]}/" target="_blank" rel="noopener">${l}</a>` : l; };
const bigPic = m => {
  const p = PHOTOS[m.id]; if (!p) return `<div class="hero">${m.pic}</div><p class="credit">${more(m)}</p>`;
  return `<div class="photo"><span>${m.pic}</span><img src="${shot(p, 960)}" alt="${esc(m.name)}" crossorigin="anonymous" onerror="this.remove()"></div>
  <p class="credit">A similar dish. Photo: <a href="https://commons.wikimedia.org/wiki/File:${p.file.split('/').pop()}" target="_blank" rel="noopener">${esc(p.by)}</a>, ${licence(p.licence)}. ${more(m)}</p>`;
};
const heart = m => `<button class="heart" data-a="fav" data-id="${m.id}" aria-pressed="${!!S.fav[m.id]}" aria-label="Favourite: ${esc(m.name)}">${S.fav[m.id] ? '♥\uFE0E' : '♡\uFE0E'}</button>`;
const FILTERS = {
  all: ['All', () => true], fav: ['Favourites', m => S.fav[m.id]], house: ['Use what we\'ve got', m => inHouse(m).length], new: ['Not tried yet', m => !S.tried[m.id]], fast: ['20 minutes', m => m.mins && m.mins <= 20],
  chicken: ['Chicken', m => m.main === 'chicken' || m.main === 'turkey'], beef: ['Beef', m => m.main === 'beef'], pork: ['Pork', m => m.main === 'pork'], fish: ['Fish', m => m.main === 'fish'],
  veggie: ['Veggie', m => m.main === 'veggie'], slow: ['Slow cooker', m => m.kind === 'slow'], treat: ['Treats', m => m.kind === 'treat']
};
// Looks in the name and the main ingredients, so "peppers chicken" finds teas with both.
const matches = (m, q) => { const t = (m.name + ' ' + m.main + ' ' + m.ing.map(g => g.t || (ITEMS[g.k].cup ? '' : ITEMS[g.k].name)).join(' ')).toLowerCase(); return q.toLowerCase().split(/\s+/).every(w => t.includes(w.length > 3 ? w.replace(/(es|s)$/, '') : w)); };
const favFirst = (a, b) => (!!S.fav[b.id] - !!S.fav[a.id]) || a.name.localeCompare(b.name);
const ownForm = i => `<h2>Add your own</h2><form data-f="meal" data-i="${i}" class="own"><input name="name" placeholder="Name of the tea" required aria-label="Name of the tea"><textarea name="ing" rows="5" placeholder="What to buy, one thing on each line" required aria-label="What to buy, one thing on each line"></textarea><textarea name="steps" rows="4" placeholder="How to make it, one step on each line (if you want)" aria-label="How to make it, one step on each line"></textarea><button class="big">${i === '' ? 'Save it' : 'Save and use it'}</button></form>`;

function teasView() {
  slots();
  const empty = S.teas.filter(t => !t.id).length;
  const n = build().list.length;
  return `<h1>Teas this week</h1>
  <div class="panel">${stepper('n', S.n, 'How many teas')}${stepper('por', S.por, 'Portions')}
  <div class="opts">${option('slow', S.slow, 'Sunday slow cooker')}${option('treat', S.treat, 'One treat tea')}${option('newt', S.newt, 'One new tea to try')}${option('quick', S.quick, 'Quick teas only')}</div></div>
  ${empty ? `<button class="big" data-a="fill">${empty === S.teas.length ? 'Pick my teas' : 'Pick the other ' + (empty === 1 ? 'one' : empty)}</button>` : ''}
  <ul class="teas">${S.teas.map((t, i) => {
    const m = t.id && meal(t.id);
    const tag = t.kind === 'good' ? '' : `<em class="${t.kind}">${KINDS[t.kind]}</em>`;
    return m ? `<li class="${t.had ? 'had' : ''}"><button class="open" data-a="recipe" data-id="${m.id}">${pic(m)}<span>${tag}<strong>${esc(m.name)}${S.fav[m.id] ? ' <span class="love">♥︎</span>' : ''}</strong><small>${time(m)}</small><small class="see">See recipe</small></span></button>
      <div class="acts"><button data-a="swap" data-i="${i}">Swap</button><button data-a="choose" data-i="${i}">Choose</button></div></li>`
      : `<li class="none"><button class="open" data-a="choose" data-i="${i}"><span class="pic">+</span><span>${tag}<strong>Choose a tea</strong></span></button></li>`;
  }).join('')}</ul>
  ${empty < S.teas.length ? `<button class="big go" data-a="tab" data-t="shop">Shopping list<span>${n} things</span></button><button class="plain" data-a="next">Start next week</button>` : ''}`;
}

function catalogue() {
  const ms = meals().filter(m => FILTERS[filt][1](m) && matches(m, find.trim())).sort(filt === 'house' ? (a, b) => inHouse(b).length - inHouse(a).length || favFirst(a, b) : favFirst);
  const uses = m => filt === 'house' ? `<small class="see">Uses your ${inHouse(m).map(g => ITEMS[g.k].name.toLowerCase()).join(', ')}</small>` : '';
  return `<h2>${ms.length} ${ms.length === 1 ? 'tea' : 'teas'}</h2>` + (ms.length ? `<ul class="pick cat">${ms.map(m => `<li><button data-a="recipe" data-id="${m.id}">${pic(m)}<span><strong>${esc(m.name)}</strong><small>${time(m)}</small>${uses(m)}</span></button>${heart(m)}</li>`).join('')}</ul>`
    : `<p class="lead">${filt === 'fav' && !find ? 'No favourites yet. Press the heart on any tea you like.' : 'Nothing matches. Try another word or press All.'}</p>`);
}
function recipesView() {
  const week = S.teas.map(t => t.id && meal(t.id)).filter(Boolean);
  return `<h1>Recipes</h1>
  ${week.length ? `<h2>Cooking this week</h2><ul class="pick cat">${week.map(m => `<li><button data-a="recipe" data-id="${m.id}">${pic(m)}<span><strong>${esc(m.name)}</strong><small>${time(m)}</small></span></button>${heart(m)}</li>`).join('')}</ul>` : ''}
  <h2>Find a tea</h2><input class="find" data-find="all" type="search" value="${esc(find)}" placeholder="Name or what you've got in" autocomplete="off" aria-label="Search by name or ingredient">
  <div class="chips">${Object.entries(FILTERS).map(([k, [l]]) => `<button data-a="filt" data-k="${k}" aria-pressed="${k === filt}">${l}</button>`).join('')}</div>
  <div id="cat">${catalogue()}</div>${ownForm('')}`;
}

function haveView() {
  const keys = Object.keys(S.have).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const counted = k => item(k) && !item(k).cup && sizeOf(k);
  const row = k => `<li><span class="nm">${esc(nameOf(k))}</span>${counted(k)
    ? `<div class="mini"><button data-a="hq" data-k="${esc(k)}" data-d="-1" aria-label="One less ${esc(nameOf(k))}">−</button><b class="wide">${frac(stock(k))}${item(k).word ? ' ' + plural(item(k).word, stock(k) <= 1 ? 1 : 2) : ''}</b><button data-a="hq" data-k="${esc(k)}" data-d="1" aria-label="One more ${esc(nameOf(k))}">+</button></div>`
    : `<button class="addb" data-a="out" data-k="${esc(k)}">Run out</button>`}</li>`;
  const rest = Object.values(ITEMS).filter(i => i.cup && !stock(i.k));
  return `<h1>What we've got in</h1><p class="lead">These stay off the shopping list. When you start next week, the app takes off what your teas used.</p>
  <form data-f="have" class="add"><input name="t" list="things" placeholder="Add something you've got" autocomplete="off" aria-label="Add something you've got"><button>Add</button></form>
  <datalist id="things">${Object.values(ITEMS).map(i => `<option value="${i.name}">`).join('')}</datalist>
  <ul class="rows">${keys.map(row).join('') || '<li class="nil">Nothing yet. Add what you\'ve got above.</li>'}</ul>
  ${rest.length ? `<h2>Got any of these?</h2><p class="lead">Tap the ones in your cupboard.</p><div class="chips">${rest.map(i => `<button data-a="gotit" data-k="${i.k}">${i.name}</button>`).join('')}</div>` : ''}`;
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
  ${b.cup.length ? `<details class="cup" ${done ? '' : 'open'}><summary>Have you got these?</summary><p>This week's teas use them. Press Got it once and the app remembers.</p><ul class="asks">${b.cup.map(c => `<li><span>${c.name}</span><button data-a="gotit" data-k="${c.k}">Got it</button><button data-a="cup" data-k="${c.k}">Buy it</button></li>`).join('')}</ul></details>` : ''}
  <div class="route">${groups || '<p class="lead">Nothing on the list yet. Pick your teas first.</p>'}</div>
  ${b.got.length ? `<div class="cup"><strong>Not needed this week</strong><p>Tap to put one back.</p><div>${b.got.map(r => `<button data-a="ungot" data-k="${esc(r.key)}">${esc(r.name)}</button>`).join('')}</div></div>` : ''}
  ${b.home.length ? `<div class="cup"><strong>Already got in</strong><p>Left off the list. Tap one if you've run out.</p><div>${b.home.map(r => `<button data-a="out" data-k="${esc(r.key)}">${esc(r.name)}</button>`).join('')}</div></div>` : ''}
  ${all && done === all ? '<p class="end">That\'s everything. Off to the tills.</p><button class="big" data-a="tab" data-t="recipes">This week\'s recipes</button>' : ''}
  ${done ? '<button class="plain" data-a="untick">Clear the ticks</button>' : ''}`;
}

const VIEWS = { teas: teasView, recipes: recipesView, have: haveView, week: weekView, shop: shopView };
function render() {
  $('#view').innerHTML = VIEWS[S.tab]();
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.t === S.tab ? 'page' : 'false'));
  save();
}

// ---------- pop-up sheets ----------
const sheet = fn => { sheetFn = fn; $('#sheet').innerHTML = `<button class="x" data-a="close">Close</button>` + fn(); if (!$('#sheet').open) $('#sheet').showModal(); $('#sheet').scrollTop = 0; };
const shut = () => $('#sheet').open && $('#sheet').close();
const again = () => { const y = $('#sheet').scrollTop; sheet(sheetFn); $('#sheet').scrollTop = y; };
const recipeSheet = id => () => {
  const m = meal(id), t = S.teas.find(t => t.id === id);
  return `${bigPic(m)}<h1>${esc(m.name)}</h1><p class="lead">${time(m)}. Makes ${S.por} ${S.por === 1 ? 'portion' : 'portions'}.</p>
  <div class="sheetacts"><button data-a="fav" data-id="${id}" aria-pressed="${!!S.fav[id]}">${S.fav[id] ? '♥\uFE0E Favourite' : '♡\uFE0E Favourite'}</button>${t ? `<button data-a="had" data-id="${id}">${t.had ? 'Not had it yet' : 'We\'ve had it'}</button>` : `<button data-a="addtea" data-id="${id}">Add to this week</button>`}</div>
  <h2>What you need</h2><ul class="ing">${m.ing.map(g => g.t ? `<li>${esc(g.t)}</li>` : `<li><b>${cookText(g)}</b><span>${ITEMS[g.k].name}</span>${stock(g.k) ? '<em class="gotin">Got in</em>' : ''}</li>`).join('')}</ul>
  ${m.steps.length ? `<h2>What to do</h2><p class="lead">Tap each step when it's done. The screen stays on.</p><ol class="steps">${m.steps.map(s => `<li><button data-a="step">${esc(s)}</button></li>`).join('')}</ol>` : ''}`;
};
const kindOf = k => k === 'new' ? 'good' : k;
const pickRows = i => {
  const ms = meals().filter(m => m.kind === kindOf(S.teas[i].kind) && matches(m, pickFind.trim())).sort(favFirst);
  return ms.map(m => {
    const used = S.teas.some((x, j) => j !== i && x.id === m.id);
    return `<li><button data-a="set" data-i="${i}" data-id="${m.id}" ${used ? 'disabled' : ''}>${pic(m)}<span><strong>${esc(m.name)}${S.fav[m.id] ? ' <span class="love">♥\uFE0E</span>' : ''}</strong><small>${used ? 'Already picked' : time(m)}</small></span></button>${m.own ? `<button class="del" data-a="delmeal" data-i="${i}" data-id="${m.id}">Delete</button>` : ''}</li>`;
  }).join('') || '<li class="nil">Nothing matches. Try another word.</li>';
};
const chooseSheet = i => () => `<h1>${{ good: 'Choose a tea', slow: 'Choose a slow cooker tea', treat: 'Choose a treat' }[kindOf(S.teas[i].kind)]}</h1>
  <input class="find" data-find="${i}" type="search" placeholder="Name or what you've got in" autocomplete="off" aria-label="Search by name or ingredient"><ul class="pick" id="plist">${pickRows(i)}</ul>${ownForm(i)}`;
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
  upgrade(d);
  const str = (x, n = 80) => String(x ?? '').slice(0, n), num = (x, lo, hi, or) => Number.isFinite(+x) ? Math.min(hi, Math.max(lo, Math.round(+x))) : or;
  const ai = a => Object.hasOwn(AISLES, a) ? a : 'fv', id = x => str(x, 20).replace(/[^\w-]/g, '') || newId();
  const list = x => Array.isArray(x) ? x.slice(0, 300) : [], flags = o => Object.fromEntries(Object.keys(o || {}).slice(0, 400).map(k => [str(k), 1]));
  const kind = k => Object.hasOwn(KINDS, k) ? k : 'good';
  const thing = s => ({ id: id(s.id), ...(Object.hasOwn(ITEMS, s.k) ? { k: s.k } : {}), name: str(s.name), q: num(s.q, 1, 99, 1), a: ai(s.a), on: !!s.on });
  return { v: 1, n: num(d.n, 1, 7, 5), por: num(d.por, 1, 12, 4), slow: !!d.slow, treat: !!d.treat, newt: d.newt !== false, quick: d.quick !== false, fav: flags(d.fav), tried: flags(d.tried),
    teas: list(d.teas).map(t => ({ kind: kind(t.kind), id: t.id ? id(t.id) : null, had: !!t.had })),
    mine: list(d.mine).map(m => ({ id: id(m.id), name: str(m.name), pic: '🍽️', kind: kindOf(kind(m.kind)), mins: 0, main: '', own: 1, steps: list(m.steps).map(x => str(x, 400)), ing: list(m.ing).map(g => ({ t: str(g.t) })) })),
    staples: list(d.staples).map(thing), extras: list(d.extras).map(thing), ticks: flags(d.ticks), got: flags(d.got), cup: flags(d.cup),
    ...(d.have ? { have: Object.fromEntries(Object.entries(d.have).slice(0, 300).map(([k, v]) => [str(k), Math.min(99, Math.max(0.25, +v || 1))]).filter(([k]) => item(k) || k.startsWith('x:'))) } : {}),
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
    if ((S.tab === 'shop' || cooking) && document.visibilityState === 'visible') lock = lock && !lock.released ? lock : await navigator.wakeLock.request('screen');
    else if (lock) { lock.release(); lock = null; }
  } catch { /* not every phone can */ }
}
document.addEventListener('visibilitychange', awake);
$('#sheet').addEventListener('close', () => { cooking = false; awake(); });

// ---------- taps ----------
const A = {
  tab(d) { S.tab = d.t; editing = false; render(); scrollTo(0, 0); awake(); },
  n(d) { S.n = Math.min(7, Math.max(1, S.n + +d.d)); render(); },
  por(d) { S.por = Math.min(12, Math.max(1, S.por + +d.d)); render(); },
  slow() { S.slow = !S.slow; render(); },
  treat() { S.treat = !S.treat; render(); },
  quick() { S.quick = !S.quick; render(); },
  newt() {
    S.newt = !S.newt;
    if (S.newt) { const t = S.teas.filter(t => t.kind === 'good').pop(); if (t) t.kind = 'new'; } else S.teas.forEach(t => { if (t.kind === 'new') t.kind = 'good'; });
    render();
  },
  filt(d) { filt = d.k; render(); },
  fav(d) { S.fav[d.id] ? delete S.fav[d.id] : S.fav[d.id] = 1; render(); if ($('#sheet').open) again(); },
  step(d, el) { el.classList.toggle('done'); },
  addtea(d) {
    const b = JSON.stringify(S), m = meal(d.id), fits = t => kindOf(t.kind) === m.kind;
    slots();
    if (m.kind !== 'good' && !S[m.kind]) { S[m.kind] = true; if (S.n < 7) S.n++; }
    else if (m.kind === 'good' && !S.teas.some(t => fits(t) && !t.id) && S.n < 7) S.n++;
    slots();
    if (!S.teas.some(fits)) { S.n++; slots(); }
    const mine = S.teas.filter(fits), t = mine.find(t => !t.id) || mine.pop(), out = t.id && meal(t.id).name;
    t.id = m.id; t.had = false; shut(); render();
    toast(m.name + (out ? ' swapped in for ' + out + '.' : ' added to this week.'), b);
  },
  fill() { slots(); S.teas.forEach(t => { if (!t.id) t.id = suggest(t.kind); }); render(); },
  swap(d) { const t = S.teas[d.i], n = suggest(t.kind, [t.id]); if (n) { t.id = n; t.had = false; render(); } else toast('No others left to swap to.'); },
  recipe(d) { sheet(recipeSheet(d.id)); cooking = true; awake(); },
  choose(d) { pickFind = ''; sheet(chooseSheet(+d.i)); },
  set(d) { S.teas[d.i] = { kind: S.teas[d.i].kind, id: d.id }; shut(); render(); },
  had(d) { const t = S.teas.find(t => t.id === d.id); t.had = !t.had; if (t.had) S.tried[d.id] = 1; else delete S.tried[d.id]; render(); again(); },
  delmeal(d) { const b = JSON.stringify(S); S.mine = S.mine.filter(m => m.id !== d.id); S.teas.forEach(t => { if (t.id === d.id) t.id = null; }); render(); sheet(chooseSheet(+d.i)); shut(); toast('Deleted.', b); },
  next() {
    const b = JSON.stringify(S);
    S.past = [S.teas.map(t => t.id).filter(Boolean), ...S.past].slice(0, 2);
    for (const r of build().all) if (stock(r.key) && !item(r.key)?.cup) {
      const size = sizeOf(r.key), n = size ? Math.round((stock(r.key) - r.need / size) * 4) / 4 : 0;
      if (n > 0) S.have[r.key] = n; else delete S.have[r.key];
    }
    S.teas.forEach(t => { if (t.id) S.tried[t.id] = 1; });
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
  gotit(d) { const b = JSON.stringify(S); S.have[d.k] = 1; delete S.cup[d.k]; render(); toast(nameOf(d.k) + ' is in. The app will remember.', b); },
  out(d) { const b = JSON.stringify(S); delete S.have[d.k]; render(); toast(nameOf(d.k) + (item(d.k) ? ' has run out. It goes on the list when it\'s needed.' : ' taken off.'), b); },
  hq(d) { const n = +d.d > 0 ? Math.floor(stock(d.k)) + 1 : Math.ceil(stock(d.k)) - 1; if (n > 0) { S.have[d.k] = Math.min(99, n); render(); } else A.out(d); },
  aisles() { sheet(aisleSheet); },
  mv(d) { const i = +d.i, j = i + +d.d, o = S.order;[o[i], o[j]] = [o[j], o[i]]; render(); const y = $('#sheet').scrollTop; sheet(aisleSheet); $('#sheet').scrollTop = y; },
  send() { sheet(sendSheet); },
  async share() {
    const url = location.href.split('#')[0] + '#list=' + await pack();
    try { if (navigator.share) await navigator.share({ title: 'Aldi list', text: 'Our Aldi list', url }); else { await navigator.clipboard.writeText(url); toast('Link copied. Paste it in a message.'); } shut(); }
    catch (e) { if (e.name !== 'AbortError') toast('Couldn\'t send it from here. Try again.'); }
  },
  use() { const b = JSON.stringify(S); S = tidy({ ...receive.d, fav: { ...S.fav, ...receive.d.fav }, tried: { ...S.tried, ...receive.d.tried }, past: S.past, have: receive.d.have || S.have, tab: 'shop' }); shut(); render(); toast('List loaded.', b); },
  print() { editing = false; render(); window.print(); },
  undo() { S = tidy(JSON.parse(toast.back)); $('#toast').hidden = true; render(); },
  close: shut
};
document.addEventListener('click', e => {
  if (e.target === $('#sheet')) return shut();
  const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset, b);
});
document.addEventListener('input', e => {
  const k = e.target.dataset.find; if (!k) return;
  if (k === 'all') { find = e.target.value; $('#cat').innerHTML = catalogue(); } else { pickFind = e.target.value; $('#plist').innerHTML = pickRows(+k); }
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
    const lines = t => t.split('\n').map(x => x.trim()).filter(Boolean), slot = f.dataset.i === '' ? null : S.teas[f.dataset.i];
    const m = { id: 'own' + newId(), name: v.name.trim(), pic: '🍽️', kind: slot ? kindOf(slot.kind) : 'good', mins: 0, main: '', own: 1, steps: lines(v.steps), ing: lines(v.ing).map(t => ({ t })) };
    S.mine.push(m); if (slot) { slot.id = m.id; slot.had = false; }
    shut(); render(); if (!slot) toast(m.name + ' saved in Recipes.'); return;
  }
  if (!v.t.trim()) return;
  if (kind === 'have') {
    const p = parseAdd(v.t.trim().replace(/^(\d+)\s*x?\s*(?:tins?|jars?|packs?|bags?|boxe?s?)\s+(?:of\s+)?/i, '$1 ')), i = findItem(p.name), k = i ? i.k : 'x:' + p.name.toLowerCase();
    S.have[k] = i && !i.cup && sizeOf(k) ? p.q : 1; render(); toast(nameOf(k) + ' is in.'); return $('form[data-f=have] input').focus();
  }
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
