// The Xspresso Lab — page behaviour. No build step: edit and refresh.
// Prices here drive the drink builder. The menu list itself is in index.html,
// so change a price in both places.
const PHONE = '+12488291924';
const STORE_KEY = 'xspresso-usual';

const GROUPS = [['hot', 'Hot'], ['tea', 'Tea lattes'], ['cold', 'Cold'], ['bottle', 'Bottles']];

// sizes: [id, label, price]
const DRINKS = [
  { name: 'Latte', group: 'hot', sizes: [['latte-s', 'Small', 6.25], ['latte-l', 'Large', 7.25]] },
  { name: 'Cappuccino', group: 'hot', sizes: [['cappuccino', 'Short, foamy', 5.25]] },
  { name: 'Americano', group: 'hot', sizes: [['americano', 'Espresso, hot water', 4]] },
  { name: 'Cortado', group: 'hot', sizes: [['cortado', 'Equal espresso and milk', 4.25]] },
  { name: 'Drip coffee', group: 'hot', sizes: [['drip-s', 'Small', 3], ['drip-l', 'Large', 4]] },
  { name: 'Pour over', group: 'hot', sizes: [['pourover', 'Brewed to order', 6]] },
  { name: 'Espresso', group: 'hot', sizes: [['espresso', 'Straight', 3]] },
  { name: 'Macchiato shot', group: 'hot', sizes: [['macchiato', 'Espresso, a mark of milk', 4.25]] },
  { name: 'Espresso con panna', group: 'hot', sizes: [['conpanna', 'Espresso, whipped cream', 3.5]] },
  { name: 'Red eye', group: 'hot', sizes: [['redeye', 'Drip + one shot', 4]] },
  { name: 'Black eye', group: 'hot', sizes: [['blackeye', 'Drip + two shots', 5]] },
  { name: 'Steeped tea', group: 'hot', sizes: [['tea', 'Small', 3.5], ['tea-l', 'Large', 4]] },
  { name: 'Hot chocolate', group: 'hot', sizes: [['cocoa-s', 'Small', 3.25], ['cocoa-m', 'Medium', 4.25], ['cocoa-l', 'Large', 5.25]] },
  { name: 'Kids milk steamer', group: 'hot', sizes: [['steamer', 'Steamed milk', 3]] },
  { name: 'Matcha', group: 'tea', sizes: [['matcha', 'Tea latte', 7]] },
  { name: 'Hojicha matcha', group: 'tea', sizes: [['hojicha', 'Roasted tea latte', 8]] },
  { name: 'London fog', group: 'tea', sizes: [['london', 'Earl Grey, vanilla, milk', 8]] },
  { name: 'Chai', group: 'tea', sizes: [['chai', 'Tea latte', 5]] },
  { name: 'Cold brew', group: 'cold', sizes: [['coldbrew', 'Slow-steeped', 5]] },
  { name: 'Shaken espresso', group: 'cold', sizes: [['shaken', 'Over ice', 4.5]] },
  { name: 'Iced matcha latte', group: 'cold', sizes: [['icedmatcha', 'Over ice', 7]] },
  { name: 'Apple juice', group: 'bottle', sizes: [['juice', 'Bottle', 3.99]] },
  { name: 'Coke', group: 'bottle', sizes: [['coke', 'Bottle', 3]] },
  { name: 'Bloom energy', group: 'bottle', sizes: [['bloom', 'Bottle', 4]] },
  { name: 'Olipop', group: 'bottle', sizes: [['olipop', 'Bottle', 4]] },
];

const SYRUPS = ['Vanilla', 'Pistachio', 'Sugar-free vanilla', 'Mocha', 'Caramel', 'Brown sugar cinnamon', 'Date',
  'White chocolate', 'Toasted marshmallow', 'Maple', 'Pumpkin spice', 'Blackberry', 'Cherry', 'Strawberry', 'Hazelnut', 'Blueberry'];
const MILKS = [['whole', 'Whole', 0], ['half', 'Half & half', 0], ['oat', 'Oat', 1], ['almond', 'Almond', 1], ['cream', 'Heavy cream', 1], ['none', 'No milk', 0]];
const EXTRAS = [['shot', 'Extra shot', 1.5], ['foam', 'Cold foam', 1.25]];
const DRIZZLES = [['none', 'No drizzle', 0], ['caramel', 'Caramel', 0.5], ['pistachio', 'Pistachio', 0.5], ['chocolate', 'Chocolate', 0.5]];

const PRESETS = {
  latte: { baseId: 'latte-l', syrups: ['White chocolate', 'Maple'], milk: 'whole', shot: false, foam: false, drizzle: 'none' },
  shaken: { baseId: 'shaken', syrups: ['Toasted marshmallow'], milk: 'whole', shot: false, foam: true, drizzle: 'caramel' },
  hojicha: { baseId: 'hojicha', syrups: [], milk: 'oat', shot: false, foam: false, drizzle: 'none' },
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const money = (n) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
const byId = (list, id) => list.find((item) => item[0] === id);
const drinkFor = (baseId) => DRINKS.find((d) => byId(d.sizes, baseId));

/* ---------- Drink builder ---------- */

let order = { ...PRESETS.latte };
let group = 'hot';

function loadUsual() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!saved || !drinkFor(saved.baseId)) return false;
    order = {
      baseId: saved.baseId,
      syrups: Array.isArray(saved.syrups) ? saved.syrups.filter((s) => SYRUPS.includes(s)).slice(0, 2) : [],
      milk: byId(MILKS, saved.milk) ? saved.milk : 'whole',
      shot: saved.shot === true,
      foam: saved.foam === true,
      drizzle: byId(DRIZZLES, saved.drizzle) ? saved.drizzle : 'none',
    };
    return true;
  } catch {
    return false;
  }
}

function summary() {
  const drink = drinkFor(order.baseId);
  const [, detail, base] = byId(drink.sizes, order.baseId);
  const lines = [`${drink.name} · ${detail}`];
  let total = base;
  if (drink.group !== 'bottle') {
    const milk = byId(MILKS, order.milk);
    if (order.syrups.length) lines.push(order.syrups.join(' + '));
    lines.push(milk[0] === 'none' ? 'No milk' : `${milk[1]} milk`);
    const extras = EXTRAS.filter(([key]) => order[key]);
    const drizzle = byId(DRIZZLES, order.drizzle);
    const names = extras.map(([, label]) => label);
    if (drizzle[0] !== 'none') names.push(`${drizzle[1]} drizzle`);
    if (names.length) lines.push(names.join(' · '));
    total += milk[2] + drizzle[2] + extras.reduce((sum, extra) => sum + extra[2], 0);
  }
  total = Math.round(total * 100) / 100;
  const text = `Hi Xspresso Lab — I'd like:\n${lines.join('\n')}\nTotal: ${money(total)}`;
  return { drink, lines, total, text };
}

function choice(label, small, pressed, onClick, className = 'choice') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-pressed', pressed);
  button.append(label);
  if (small) {
    const note = document.createElement('small');
    note.textContent = small;
    button.append(note);
  }
  button.addEventListener('click', onClick);
  return button;
}

// Redraws a set of choices without losing keyboard focus.
function fill(selector, buttons) {
  const box = $(selector);
  const focused = [...box.children].indexOf(document.activeElement);
  box.replaceChildren(...buttons);
  if (focused >= 0) box.children[focused]?.focus({ preventScroll: true });
}

function update(change) {
  order = { ...order, ...change };
  $('#note').textContent = '';
  render();
}

function render() {
  const { drink, lines, total, text } = summary();
  const extraPrice = (price) => (price ? `+${money(price)}` : 'Included');

  fill('#groups', GROUPS.map(([id, label]) => choice(label, '', group === id, () => { group = id; render(); }, 'tab')));

  fill('#drinks', DRINKS.filter((d) => d.group === group).map((d) => {
    const [first] = d.sizes;
    const small = d.sizes.length > 1 ? `From ${money(first[2])}` : `${first[1]} · ${money(first[2])}`;
    return choice(d.name, small, d === drink, () => { if (d !== drink) update({ baseId: first[0] }); });
  }));

  $('#size-field').hidden = drink.sizes.length < 2;
  fill('#sizes', drink.sizes.map(([id, label, price]) => choice(label, money(price), order.baseId === id, () => update({ baseId: id }))));

  $('#custom-fields').hidden = drink.group === 'bottle';
  fill('#syrups', SYRUPS.map((s) => choice(s, '', order.syrups.includes(s), () => update({
    // Picking a third syrup replaces the oldest one.
    syrups: order.syrups.includes(s) ? order.syrups.filter((x) => x !== s) : [...order.syrups, s].slice(-2),
  }))));
  fill('#milks', MILKS.map(([id, label, price]) => choice(label, id === 'none' ? 'Black' : extraPrice(price), order.milk === id, () => update({ milk: id }))));
  fill('#extras', EXTRAS.map(([key, label, price]) => choice(label, extraPrice(price), order[key], () => update({ [key]: !order[key] }))));
  fill('#drizzles', DRIZZLES.map(([id, label, price]) => choice(label, price ? extraPrice(price) : '—', order.drizzle === id, () => update({ drizzle: id }))));

  $('#order-lines').replaceChildren(...lines.map((line) => Object.assign(document.createElement('li'), { textContent: line })));
  $('#order-total').textContent = $('#bar-total').textContent = money(total);
  $('#bar-name').textContent = lines[0];
  $$('[data-sms]').forEach((link) => { link.href = `sms:${PHONE}?&body=${encodeURIComponent(text)}`; });
}

if (loadUsual()) $('#note').textContent = 'Your usual is loaded.';
group = drinkFor(order.baseId).group;
render();
$('#builder').hidden = false;

$$('[data-preset]').forEach((link) => link.addEventListener('click', () => {
  const preset = PRESETS[link.dataset.preset];
  group = drinkFor(preset.baseId).group;
  update(preset);
}));

$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(summary().text);
    $('#note').textContent = 'Order copied.';
  } catch {
    $('#note').textContent = 'Copy didn’t go through. Try “Text your order” instead.';
  }
});

$('#save').addEventListener('click', () => {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(order));
    $('#note').textContent = 'Saved on this device.';
  } catch {
    $('#note').textContent = 'This browser wouldn’t save it.';
  }
});

// On phones, the bottom bar shows the running total while the builder is on screen.
new IntersectionObserver(([entry]) => {
  $('.callbar').classList.toggle('ordering', entry.isIntersecting);
}, { rootMargin: '-45% 0px -45% 0px' }).observe($('#build'));

/* ---------- Menu tabs ---------- */

const tabs = $$('[role=tab]');
function showTab(tab) {
  tabs.forEach((t) => {
    t.setAttribute('aria-selected', t === tab);
    t.tabIndex = t === tab ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = t !== tab;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showTab(tab));
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    showTab(next);
    next.focus();
  });
});

/* ---------- Mobile navigation ---------- */

const toggle = $('.nav-toggle');
const drawer = $('#drawer');
function setDrawer(open) {
  drawer.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  toggle.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
}
toggle.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
drawer.addEventListener('click', (event) => { if (event.target.closest('a')) setDrawer(false); });
addEventListener('keydown', (event) => { if (event.key === 'Escape') setDrawer(false); });

/* ---------- Photo viewer ---------- */

const zoom = $('#zoom');
$$('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
  const source = button.querySelector('img');
  const image = zoom.querySelector('img');
  image.src = source.getAttribute('src');
  image.alt = source.alt;
  image.width = source.getAttribute('width');
  image.height = source.getAttribute('height');
  zoom.showModal();
}));
zoom.addEventListener('click', (event) => { if (event.target.tagName !== 'IMG') zoom.close(); });

/* ---------- Opening hours (always shown in the shop's time zone) ---------- */

function updateHours() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Detroit', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const rows = $$('.hour');
  const today = rows.findIndex((row) => row.querySelector('span').textContent.startsWith(parts.weekday));
  const now = Number(parts.hour) * 60 + Number(parts.minute);
  const times = (row) => row.querySelector('em').textContent.split('–').map((t) => t.trim());
  const row = rows[today];
  const next = rows[(today + 1) % rows.length];
  const isOpen = now >= Number(row.dataset.open) && now < Number(row.dataset.close);

  rows.forEach((r, i) => {
    const name = r.querySelector('span');
    name.textContent = name.textContent.replace(' · today', '') + (i === today ? ' · today' : '');
    r.classList.toggle('is-today', i === today);
  });
  $('#status-dot').className = `dot ${isOpen ? 'on' : 'off'}`;
  if (isOpen) $('#status').textContent = `Open now · until ${times(row)[1]}`;
  else if (now < Number(row.dataset.open)) $('#status').textContent = `Closed · opens ${times(row)[0]}`;
  else $('#status').textContent = `Closed · opens ${next.querySelector('span').textContent} ${times(next)[0]}`;
}
updateHours();
setInterval(updateHours, 30000);

/* ---------- Video: loads and plays only when it is on screen ---------- */

const video = $('.film video');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let pausedByScroll = true;
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && pausedByScroll) {
      video.muted = true;
      video.play().catch(() => {});
      pausedByScroll = false;
    } else if (!entry.isIntersecting && !video.paused) {
      video.pause();
      pausedByScroll = true;
    }
  }, { threshold: 0.25 }).observe(video);
}
