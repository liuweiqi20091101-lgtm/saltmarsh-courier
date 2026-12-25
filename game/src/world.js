// Saltmarsh Courier — world data and simulation (DOM-free, Node-testable).
// One island, freely roamed on foot or by tide-cart: six landmarks, a
// five-leg delivery chain, wandering neighbours, collectible shells,
// a day clock and weather that rolls in off the sea.

export const WORLD = { w: 3400, h: 2400 };

export const LANDMARKS = [
  { id: 'harbor',    name: 'Gull Harbor',     x: 520,  y: 1780, kind: 'harbor',    color: '#e2725b' },
  { id: 'market',    name: 'Lantern Market',  x: 1500, y: 1420, kind: 'market',    color: '#e9b44c' },
  { id: 'lighthouse',name: 'Widow Lighthouse',x: 2980, y: 520,  kind: 'lighthouse',color: '#d64545' },
  { id: 'windmill',  name: 'Barley Windmill', x: 880,  y: 620,  kind: 'windmill',  color: '#f2e3c6' },
  { id: 'observatory',name:'Comet Observatory',x:2150, y: 780,  kind: 'observatory',color:'#7d8fd4' },
  { id: 'shrine',    name: 'Tide Shrine',     x: 2520, y: 1820, kind: 'shrine',    color: '#4fae9b' },
];

// Roads link every landmark; the route line on the minimap follows them.
export const ROADS = [
  ['harbor', 'market'], ['market', 'windmill'], ['market', 'observatory'],
  ['observatory', 'lighthouse'], ['market', 'shrine'], ['shrine', 'lighthouse'],
  ['windmill', 'observatory'], ['harbor', 'windmill'],
];

export const QUESTS = [
  { from: 'harbor', to: 'market', item: 'a crate of smoked eels',
    giver: 'Mara the ferryman', line: 'Market before the lanterns light, courier!' },
  { from: 'market', to: 'windmill', item: 'a sack of lantern oil',
    giver: 'Old Fen', line: 'The miller grinds by lamplight tonight.' },
  { from: 'windmill', to: 'observatory', item: 'a freshly milled star chart',
    giver: 'Bess the miller', line: 'Careful — the ink is still wet.' },
  { from: 'observatory', to: 'lighthouse', item: 'a comet lens, wrapped twice',
    giver: 'Dr. Ivo', line: 'The widow keeper must see the comet.' },
  { from: 'lighthouse', to: 'shrine', item: 'the lighthouse keeper’s offering',
    giver: 'Keeper Wren', line: 'Leave it where the tide can read it.' },
];

const NAMES = ['Pip', 'Sella', 'Tommas', 'Rue', 'Hollis', 'Nia', 'Bram', 'Odette', 'Cas', 'Miren'];
const CHATTER = [
  'Tide turns at dusk, mind the causeway.',
  'Shells wash up by the shrine steps.',
  'The cart is faster on the road, slower in mud.',
  'Lantern Market smells of cinnamon today.',
  'Comet over the lighthouse tonight, they say.',
  'You run like the gulls owe you money.',
];

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function landmark(id) { return LANDMARKS.find((l) => l.id === id); }

// Island mask: an ellipse with two lobes; outside it is sea.
export function onLand(x, y) {
  const a = ((x - 1650) / 1580) ** 2 + ((y - 1180) / 1020) ** 2;
  const b = ((x - 2900) / 620) ** 2 + ((y - 620) / 520) ** 2;
  const c = ((x - 620) / 560) ** 2 + ((y - 1760) / 480) ** 2;
  return a < 1 || b < 1 || c < 1;
}

export function createWorld(seed = 7) {
  const rand = rng(seed);
  const trees = [], houses = [], shells = [], npcs = [], flowers = [];
  let guard = 0;
  while (trees.length < 340 && guard++ < 8000) {
    const x = 120 + rand() * (WORLD.w - 240), y = 120 + rand() * (WORLD.h - 240);
    if (!onLand(x, y)) continue;
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 190)) continue;
    trees.push({ x, y, r: 16 + rand() * 22, pine: rand() < 0.45, sway: rand() * 6.28 });
  }
  for (const l of LANDMARKS) {
    const n = l.kind === 'market' ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const a = rand() * 6.28, d = 90 + rand() * 150;
      const x = l.x + Math.cos(a) * d, y = l.y + Math.sin(a) * d * 0.72;
      if (onLand(x, y)) houses.push({ x, y, w: 44 + rand() * 40, h: 34 + rand() * 26,
        roof: ['#b5543c', '#8c5a3b', '#5d7a8c', '#a67c52', '#7a4a56'][Math.floor(rand() * 5)] });
    }
  }
  guard = 0;
  while (shells.length < 40 && guard++ < 4000) {
    const x = 120 + rand() * (WORLD.w - 240), y = 120 + rand() * (WORLD.h - 240);
    if (onLand(x, y)) shells.push({ x, y, got: false, hue: rand() });
  }
  guard = 0;
  while (flowers.length < 260 && guard++ < 6000) {
    const x = 120 + rand() * (WORLD.w - 240), y = 120 + rand() * (WORLD.h - 240);
    if (onLand(x, y)) flowers.push({ x, y, c: ['#e9b44c', '#e2725b', '#f2e3c6', '#c97b9a'][Math.floor(rand() * 4)] });
  }
  for (let i = 0; i < NAMES.length; i++) {
    const home = LANDMARKS[i % LANDMARKS.length];
    npcs.push({ name: NAMES[i], x: home.x + (rand() - 0.5) * 260, y: home.y + (rand() - 0.5) * 180,
      tx: home.x, ty: home.y, home: home.id, speed: 42 + rand() * 30,
      color: ['#4fae9b', '#e9b44c', '#c97b9a', '#7d8fd4', '#e2725b'][i % 5],
      line: CHATTER[i % CHATTER.length], wait: rand() * 3, face: 1 });
  }
  const start = landmark('harbor');
  return {
    t: 0, clock: 0.32, // 0..1 day fraction, starts mid-morning
    weather: 'clear', weatherT: 46,
    player: { x: start.x + 40, y: start.y + 30, vx: 0, vy: 0, face: 1, walk: 0,
      stamina: 1, shells: 0, mode: 'foot' },
    cart: { x: start.x + 130, y: start.y + 70, angle: -0.4 },
    quest: 0, carrying: false, done: false, message: '', messageT: 0,
    trees, houses, shells, flowers, npcs, rand,
    stats: { distance: 0, deliveries: 0 },
  };
}

export function questTarget(w) {
  if (w.done) return null;
  const q = QUESTS[w.quest];
  return landmark(w.carrying ? q.to : q.from);
}

function near(p, l, r = 95) { return Math.hypot(p.x - l.x, p.y - l.y) < r; }

// input: {x, y} desired direction (-1..1), sprint, interact (edge), mount (edge)
export function step(w, input, dt) {
  w.t += dt;
  w.clock = (w.clock + dt / 420) % 1; // a full day in seven minutes
  w.weatherT -= dt;
  if (w.weatherT <= 0) {
    w.weather = w.weather === 'clear' ? 'rain' : 'clear';
    w.weatherT = w.weather === 'rain' ? 34 : 58;
    w.message = w.weather === 'rain' ? 'Sea rain rolls over the island…' : 'The rain clears; gulls return.';
    w.messageT = 4;
  }
  if (w.messageT > 0) w.messageT -= dt;

  const p = w.player;
  let mounted = false;
  if (input.mount && Math.hypot(p.x - w.cart.x, p.y - w.cart.y) < 90) {
    p.mode = p.mode === 'foot' ? 'cart' : 'foot';
    mounted = true;
    w.message = p.mode === 'cart' ? 'You climb onto the tide-cart. E to hop off.' : 'On foot again.';
    w.messageT = 3;
  }
  const sprinting = input.sprint && p.mode === 'foot' && p.stamina > 0.02;
  p.stamina = Math.max(0, Math.min(1, p.stamina + (sprinting ? -dt * 0.22 : dt * 0.14)));
  const speed = p.mode === 'cart' ? 430 : sprinting ? 305 : 205;
  const len = Math.hypot(input.x, input.y) || 1;
  const tx = (input.x / len) * (input.x || input.y ? speed : 0);
  const ty = (input.y / len) * (input.x || input.y ? speed : 0);
  const ease = p.mode === 'cart' ? 2.2 : 9;
  p.vx += (tx - p.vx) * Math.min(1, ease * dt);
  p.vy += (ty - p.vy) * Math.min(1, ease * dt);
  let nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
  if (!onLand(nx, p.y)) { nx = p.x; p.vx = 0; }
  if (!onLand(p.x, ny)) { ny = p.y; p.vy = 0; }
  w.stats.distance += Math.hypot(nx - p.x, ny - p.y);
  p.x = nx; p.y = ny;
  if (Math.abs(p.vx) > 8) p.face = Math.sign(p.vx);
  p.walk += Math.hypot(p.vx, p.vy) * dt * 0.055;
  if (p.mode === 'cart') {
    w.cart.x = p.x; w.cart.y = p.y;
    if (Math.hypot(p.vx, p.vy) > 20) w.cart.angle = Math.atan2(p.vy, p.vx);
  }

  for (const s of w.shells) {
    if (!s.got && Math.hypot(p.x - s.x, p.y - s.y) < 34) {
      s.got = true; p.shells++;
      w.message = `A spiral shell for the collection (${p.shells}/40).`;
      w.messageT = 2.5;
    }
  }

  for (const n of w.npcs) {
    if (n.wait > 0) { n.wait -= dt; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 14) {
      const home = landmark(n.home);
      n.tx = home.x + (w.rand() - 0.5) * 420;
      n.ty = home.y + (w.rand() - 0.5) * 300;
      if (!onLand(n.tx, n.ty)) { n.tx = home.x; n.ty = home.y; }
      n.wait = 1 + w.rand() * 3;
    } else {
      n.x += (dx / d) * n.speed * dt;
      n.y += (dy / d) * n.speed * dt;
      n.face = Math.sign(dx) || 1;
    }
  }

  if (!w.done && input.interact && !mounted) {
    const q = QUESTS[w.quest];
    if (!w.carrying && near(p, landmark(q.from))) {
      w.carrying = true;
      w.message = `${q.giver}: “${q.line}” — carrying ${q.item}.`;
      w.messageT = 6;
    } else if (w.carrying && near(p, landmark(q.to))) {
      w.carrying = false;
      w.stats.deliveries++;
      w.quest++;
      if (w.quest >= QUESTS.length) {
        w.done = true;
        w.message = 'The tide reads the offering and answers with calm water. Island complete!';
      } else {
        w.message = `Delivered to ${landmark(q.to).name}. Next: ${QUESTS[w.quest].giver} at ${landmark(QUESTS[w.quest].from).name}.`;
      }
      w.messageT = 7;
    } else {
      const npc = w.npcs.find((n) => Math.hypot(p.x - n.x, p.y - n.y) < 70);
      if (npc) { w.message = `${npc.name}: “${npc.line}”`; w.messageT = 5; }
    }
  }
  return w;
}
