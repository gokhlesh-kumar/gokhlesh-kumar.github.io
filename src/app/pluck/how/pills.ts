/* A very small physics world for a handful of pills: capsules, a floor, two walls and a ceiling.
   Units are px and seconds; y grows downwards like on the page. */
export type Nature = {
  /** 0 = dead stop, 1 = bounces back fully */
  bounce: number;
  grip: number;
  weight: number;
  /** how eagerly it turns its text level again */
  level: number;
};

export type Pill = Nature & {
  el: HTMLElement;
  w: number; h: number;
  /** half the length of the straight middle part, and the radius of the round ends */
  half: number; rad: number;
  im: number; ii: number;
  x: number; y: number; a: number;
  vx: number; vy: number; va: number;
};

type Contact = { a: Pill; b: Pill | null; x: number; y: number; nx: number; ny: number; depth: number; push: number; jn: number; jt: number };

const GRAVITY = 3000;
const STEP = 1 / 240;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export class Pills {
  readonly list: Pill[];
  private W = 1;
  private H = 1;
  private open = true;
  private frame = 0;
  private before = 0;
  private rest = 0;
  private calm = 0;
  private hand: { p: Pill; lx: number; ly: number; x: number; y: number } | null = null;

  constructor(private box: HTMLElement, els: HTMLElement[], natures: Nature[]) {
    this.list = els.map((el, i) => ({ ...natures[i], el, w: 1, h: 1, half: 0, rad: 1, im: 1, ii: 1, x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }));
    this.measure();
  }

  measure() {
    const W = this.box.clientWidth;
    const H = this.box.clientHeight;
    for (const p of this.list) {
      p.w = p.el.offsetWidth;
      p.h = p.el.offsetHeight;
      p.rad = p.h / 2;
      p.half = Math.max(0, p.w / 2 - p.rad);
      const m = (p.w * p.h * p.weight) / 10000;
      p.im = 1 / m;
      p.ii = 12 / (m * (p.w * p.w + p.h * p.h));
      /* keep everyone inside when the window changes */
      p.x = (p.x * W) / this.W;
      p.y += H - this.H;
    }
    this.W = W;
    this.H = H;
    this.wake();
  }

  /** Everybody starts above the strip and falls in, one after the other. */
  drop() {
    this.open = true;
    const order = [2, 0, 4, 1, 3];
    const total = this.list.reduce((s, p) => s + p.w, 0);
    let x = 0;
    const slots = this.list.map((p) => {
      const at = (x + p.w / 2) / total;
      x += p.w;
      return at;
    });
    this.list.forEach((p, i) => {
      p.x = clamp(slots[i] * this.W, p.w / 2 + 4, this.W - p.w / 2 - 4);
      p.y = -p.h * (1 + order[i] * 1.5);
      p.a = (i % 2 ? -1 : 1) * (0.3 + i * 0.07);
      p.vx = p.va = 0;
      p.vy = 500;
    });
    this.wake();
  }

  hop(p: Pill) {
    p.vy = Math.min(p.vy, 0) - 780;
    p.va += (p.x < this.W / 2 ? 1 : -1) * 2.2;
    this.wake();
  }

  /** The page moved under them. */
  jolt(by: number) {
    if (this.open) return;
    for (const p of this.list) p.vy -= clamp(Math.abs(by) * 2.2, 0, 260) * (0.4 + p.bounce);
    this.wake();
  }

  grab(p: Pill, x: number, y: number) {
    const c = Math.cos(p.a), s = Math.sin(p.a);
    const dx = x - p.x, dy = y - p.y;
    this.hand = { p, lx: dx * c + dy * s, ly: -dx * s + dy * c, x, y };
    this.wake();
  }
  pull(x: number, y: number) {
    if (!this.hand) return;
    this.hand.x = x;
    this.hand.y = y;
    this.wake();
  }
  drag() {
    return !!this.hand;
  }
  letGo() {
    this.hand = null;
  }

  private wake() {
    this.calm = 0;
    if (this.frame || !this.running) return;
    this.before = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }
  private running = false;
  run(on: boolean) {
    this.running = on;
    if (on) return this.wake();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private loop = (now: number) => {
    this.rest += Math.min(0.05, (now - this.before) / 1000);
    this.before = now;
    while (this.rest >= STEP) {
      this.rest -= STEP;
      this.step();
    }
    let energy = 0;
    for (const p of this.list) {
      p.el.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px,${(p.y - p.h / 2).toFixed(1)}px) rotate(${p.a.toFixed(4)}rad)`;
      energy = Math.max(energy, Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) * 60);
    }
    /* nothing moves: stop drawing until somebody touches a pill */
    this.calm = energy < 14 && !this.hand ? this.calm + 1 : 0;
    this.frame = this.calm > 40 ? 0 : requestAnimationFrame(this.loop);
  };

  private step() {
    const dt = STEP;
    for (const p of this.list) {
      p.vy += GRAVITY * dt;
      p.va -= Math.sin(p.a) * p.level * dt;
      p.vx *= 1 - 0.25 * dt;
      p.va *= 1 - 2.6 * dt;
    }
    const g = this.hand;
    if (g) {
      const { p } = g;
      const c = Math.cos(p.a), s = Math.sin(p.a);
      const rx = g.lx * c - g.ly * s, ry = g.lx * s + g.ly * c;
      const vx = p.vx - p.va * ry, vy = p.vy + p.va * rx;
      const m = 1 / p.im;
      const max = 90000 * m;
      const fx = clamp(((g.x - p.x - rx) * 420 - vx * 38) * m, -max, max);
      const fy = clamp(((g.y - p.y - ry) * 420 - vy * 38) * m - GRAVITY * m, -max, max);
      p.vx += fx * p.im * dt;
      p.vy += fy * p.im * dt;
      p.va += (rx * fy - ry * fx) * p.ii * dt * 0.35;
      p.va *= 1 - 7 * dt;
    }

    const hits = this.contacts();
    for (const h of hits) {
      const v = this.closing(h);
      const e = Math.max(h.a.bounce, h.b?.bounce ?? 0);
      h.push = (v < -140 ? -v * e : 0) + clamp((h.depth - 0.6) * 24, 0, 260);
    }
    for (let k = 0; k < 8; k++) for (const h of hits) this.solve(h);

    let inside = true;
    for (const p of this.list) {
      p.vx = clamp(p.vx, -3600, 3600);
      p.vy = clamp(p.vy, -3600, 3600);
      p.va = clamp(p.va, -16, 16);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      if (p.y < p.h) inside = false;
    }
    /* the lid closes once everyone has fallen in */
    if (this.open && inside) this.open = false;
  }

  private ends(p: Pill) {
    const c = Math.cos(p.a) * p.half, s = Math.sin(p.a) * p.half;
    return [p.x - c, p.y - s, p.x + c, p.y + s] as const;
  }

  private contacts() {
    const out: Contact[] = [];
    const add = (a: Pill, b: Pill | null, x: number, y: number, nx: number, ny: number, depth: number) =>
      out.push({ a, b, x, y, nx, ny, depth, push: 0, jn: 0, jt: 0 });
    const L = this.list;
    for (let i = 0; i < L.length; i++) {
      const a = L[i];
      const A = this.ends(a);
      for (let e = 0; e < 4; e += 2) {
        const x = A[e], y = A[e + 1];
        if (y + a.rad > this.H) add(a, null, x, y + a.rad, 0, -1, y + a.rad - this.H);
        if (x - a.rad < 0) add(a, null, x - a.rad, y, 1, 0, a.rad - x);
        if (x + a.rad > this.W) add(a, null, x + a.rad, y, -1, 0, x + a.rad - this.W);
        if (!this.open && y - a.rad < 0) add(a, null, x, y - a.rad, 0, 1, a.rad - y);
      }
      for (let j = i + 1; j < L.length; j++) {
        const b = L[j];
        const reach = a.half + b.half + a.rad + b.rad;
        if (Math.abs(a.x - b.x) > reach || Math.abs(a.y - b.y) > reach) continue;
        const B = this.ends(b);
        this.touch(a, b, A, B, add, 1);
        this.touch(b, a, B, A, add, -1);
      }
    }
    return out;
  }

  /** The round ends of `p` against the body of `q`. */
  private touch(p: Pill, q: Pill, P: readonly number[], Q: readonly number[], add: (a: Pill, b: Pill, x: number, y: number, nx: number, ny: number, d: number) => void, sign: 1 | -1) {
    const ux = Q[2] - Q[0], uy = Q[3] - Q[1];
    const len = ux * ux + uy * uy || 1;
    for (let e = 0; e < 4; e += 2) {
      const t = clamp(((P[e] - Q[0]) * ux + (P[e + 1] - Q[1]) * uy) / len, 0, 1);
      const cx = Q[0] + ux * t, cy = Q[1] + uy * t;
      let nx = P[e] - cx, ny = P[e + 1] - cy;
      const d = Math.hypot(nx, ny);
      const depth = p.rad + q.rad - d;
      if (depth <= 0) continue;
      /* centres on top of each other: fall back to pushing the bodies apart */
      if (d < 0.01) {
        nx = p.x - q.x || 0.01;
        ny = p.y - q.y;
      }
      const n = Math.hypot(nx, ny);
      nx /= n;
      ny /= n;
      const x = cx + nx * q.rad, y = cy + ny * q.rad;
      if (sign === 1) add(p, q, x, y, nx, ny, depth);
      else add(q, p, x, y, -nx, -ny, depth);
    }
  }

  private slip(h: Contact) {
    const { a, b } = h;
    let vx = a.vx - a.va * (h.y - a.y), vy = a.vy + a.va * (h.x - a.x);
    if (b) {
      vx -= b.vx - b.va * (h.y - b.y);
      vy -= b.vy + b.va * (h.x - b.x);
    }
    return [vx, vy] as const;
  }
  private closing(h: Contact) {
    const [vx, vy] = this.slip(h);
    return vx * h.nx + vy * h.ny;
  }
  private give(h: Contact, nx: number, ny: number) {
    const ra = (h.x - h.a.x) * ny - (h.y - h.a.y) * nx;
    const rb = h.b ? (h.x - h.b.x) * ny - (h.y - h.b.y) * nx : 0;
    return h.a.im + ra * ra * h.a.ii + (h.b ? h.b.im + rb * rb * h.b.ii : 0);
  }
  private kick(h: Contact, jx: number, jy: number) {
    const { a, b } = h;
    a.vx += jx * a.im;
    a.vy += jy * a.im;
    a.va += ((h.x - a.x) * jy - (h.y - a.y) * jx) * a.ii;
    if (!b) return;
    b.vx -= jx * b.im;
    b.vy -= jy * b.im;
    b.va -= ((h.x - b.x) * jy - (h.y - b.y) * jx) * b.ii;
  }
  private solve(h: Contact) {
    const jn = Math.max(0, h.jn + (h.push - this.closing(h)) / this.give(h, h.nx, h.ny));
    const dn = jn - h.jn;
    h.jn = jn;
    this.kick(h, h.nx * dn, h.ny * dn);
    const tx = -h.ny, ty = h.nx;
    const [vx, vy] = this.slip(h);
    const grip = h.b ? Math.min(h.a.grip, h.b.grip) : h.a.grip;
    const jt = clamp(h.jt - (vx * tx + vy * ty) / this.give(h, tx, ty), -grip * h.jn, grip * h.jn);
    const d = jt - h.jt;
    h.jt = jt;
    this.kick(h, tx * d, ty * d);
  }
}
