/* Motion for the "plucked string" page: one scroll loop that writes CSS variables, no libraries.
   Markup hooks:
   data-ltr      letters arrive out of a blur, once
   data-lit      words light up while scrolling
   data-p="a,b"  sets --p from 0 to 1 while the element travels between two screen heights
   data-string   a line that can be plucked
   data-draw     pinned drawing scene (trip/ runs itself)
   data-box      slices, one open
   data-tone     "dark" or "light" on every full-width section, so the header can match it
   data-cursor   label that follows the pointer
   The page must stay static in React: this code splits text nodes that React rendered. */

const SVG = "http://www.w3.org/2000/svg";
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type Job = { get: () => number | null; set: (v: number) => void; v: number | null; last?: number; k: number };

/** Wraps every word (and optionally every letter) in a span. Screen readers get the text once, whole. */
function split(el: HTMLElement, letters: boolean) {
  if (el.dataset.split) return;
  el.dataset.split = "1";
  const text = el.textContent ?? "";
  const needsCopy = letters && !el.closest("[aria-hidden]");
  const out = document.createDocumentFragment();
  let i = 0;

  const walk = (src: Node, dst: Node) => {
    for (const node of [...src.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) {
        const copy = node.cloneNode(false);
        dst.appendChild(copy);
        walk(node, copy);
        continue;
      }
      for (const word of (node.textContent ?? "").split(/(\s+)/)) {
        if (!word) continue;
        if (!word.trim()) {
          dst.appendChild(document.createTextNode(" "));
          continue;
        }
        const wd = document.createElement("span");
        wd.className = "wd";
        if (letters) {
          for (const letter of word) {
            const ch = document.createElement("span");
            ch.className = "ch";
            ch.textContent = letter;
            ch.style.setProperty("--i", String(i++));
            wd.appendChild(ch);
          }
        } else {
          wd.textContent = word;
          wd.style.setProperty("--i", String(i++));
        }
        dst.appendChild(wd);
      }
    }
  };
  walk(el, out);

  el.textContent = "";
  if (needsCopy) {
    const copy = document.createElement("span");
    copy.className = "sr";
    copy.textContent = text;
    const shown = document.createElement("span");
    shown.setAttribute("aria-hidden", "true");
    shown.appendChild(out);
    el.append(copy, shown);
  } else {
    el.appendChild(out);
  }
  el.style.setProperty("--n", String(i));
}

export function mountPluck(root: HTMLElement): () => void {
  const mo = root.classList.contains("mo");
  const abort = new AbortController();
  const { signal } = abort;
  const passive = { passive: true, signal };
  const observers: { disconnect(): void }[] = [];
  const all = (s: string, r: ParentNode = root) => [...r.querySelectorAll<HTMLElement>(s)];
  const one = (s: string, r: ParentNode = root) => r.querySelector<HTMLElement>(s);

  const watch = (el: Element, rootMargin: string, run: () => void) => {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        run();
      },
      { rootMargin },
    );
    io.observe(el);
    observers.push(io);
  };

  /* One loop: every tracked value eases towards the scroll position, then the loop sleeps. */
  const jobs: Job[] = [];
  let running = false;
  const track = (get: Job["get"], set: Job["set"], k = 0.16) => jobs.push({ get, set, v: null, k });
  const tick = () => {
    if (signal.aborted) return;
    let busy = false;
    for (const job of jobs) {
      const target = job.get();
      if (target === null) continue;
      if (job.v === null || !mo) job.v = target;
      else {
        const d = target - job.v;
        if (Math.abs(d) > 0.0004) {
          job.v += d * job.k;
          busy = true;
        } else job.v = target;
      }
      if (job.v !== job.last) {
        job.last = job.v;
        job.set(job.v);
      }
    }
    if (busy) requestAnimationFrame(tick);
    else running = false;
  };
  const wake = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(tick);
  };
  addEventListener("scroll", wake, passive);

  const near = (r: DOMRect) => r.bottom >= -innerHeight && r.top <= 2 * innerHeight;
  const cross = (el: Element, a: number, b: number) => () => {
    const r = el.getBoundingClientRect();
    return near(r) ? clamp((a * innerHeight - r.top) / ((a - b) * innerHeight)) : null;
  };
  const pinned = (el: Element) => () => {
    const r = el.getBoundingClientRect();
    return near(r) ? clamp(-r.top / Math.max(1, r.height - innerHeight)) : null;
  };

  /* Text */
  if (mo) {
    for (const el of all("[data-ltr]")) {
      split(el, true);
      el.classList.add("ltr");
      el.style.setProperty("--p", "0");
      watch(el, "0px 0px -10% 0px", () => {
        const length = 420 + Number(el.style.getPropertyValue("--n")) * 34;
        let start = 0;
        const frame = (t: number) => {
          start ||= t;
          const k = clamp((t - start) / length);
          el.style.setProperty("--p", k.toFixed(3));
          if (k < 1) requestAnimationFrame(frame);
          else el.classList.remove("ltr");
        };
        requestAnimationFrame(frame);
      });
    }
    for (const el of all("[data-lit]")) {
      split(el, false);
      el.classList.add("lit");
      track(cross(el, 0.9, 0.42), (v) => el.style.setProperty("--p", v.toFixed(3)));
    }
    for (const el of all("[data-p]")) {
      const [a, b] = (el.dataset.p || "1,0").split(",").map(Number);
      track(cross(el, a, b), (v) => el.style.setProperty("--p", v.toFixed(4)));
    }
    for (const el of all(".rv")) watch(el, "0px 0px -8% 0px", () => el.classList.add("in"));
  }

  /* Header takes the tone of whatever is under it */
  const nav = one(".nav")!;
  const tones = all("[data-tone]");
  const tone = () => {
    const y = nav.getBoundingClientRect().bottom + 6;
    let current = "light";
    let bar = "";
    for (const s of tones) {
      const r = s.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        current = s.dataset.tone!;
        bar = s.dataset.bar || "";
      }
    }
    nav.classList.toggle("on-soft", bar === "soft");
    nav.classList.toggle("over-night", current === "dark");
    nav.classList.toggle("top", scrollY < 48);
  };
  addEventListener("scroll", tone, passive);
  tone();

  /* String */
  for (const host of all("[data-string]")) {
    host.querySelector("svg")?.remove();
    const svg = document.createElementNS(SVG, "svg");
    const path = document.createElementNS(SVG, "path");
    svg.appendChild(path);
    svg.setAttribute("aria-hidden", "true");
    host.classList.add("str");
    host.appendChild(svg);

    let amp = 0;
    let at = 0.5;
    let start = 0;
    let on = false;
    let last: number | null = null;
    const line = (o: number) => {
      const w = host.clientWidth;
      const c = host.clientHeight / 2;
      path.setAttribute("d", `M0 ${c} Q${(w * at).toFixed(1)} ${(c + o * 2).toFixed(2)} ${w} ${c}`);
    };
    const frame = (t: number) => {
      if (signal.aborted) return;
      const k = Math.max(0, t - start) / 1000;
      const a = amp * Math.exp(-2.6 * k);
      line(a * Math.cos(k * 2 * Math.PI * 7));
      if (Math.abs(a) > 0.15) requestAnimationFrame(frame);
      else {
        on = false;
        line(0);
      }
    };
    const pluck = (x: number, a: number) => {
      at = clamp(x, 0.12, 0.88);
      amp = a;
      start = performance.now();
      if (!on) {
        on = true;
        requestAnimationFrame(frame);
      }
    };
    line(0);
    const ro = new ResizeObserver(() => {
      if (!on) line(0);
    });
    ro.observe(host);
    observers.push(ro);
    if (!mo) continue;

    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      const y = e.clientY - r.top - r.height / 2;
      if (last !== null && last < 0 !== y < 0) pluck((e.clientX - r.left) / r.width, clamp((y - last) * 1.6, -38, 38) || 14);
      last = y;
    }, { signal });
    host.addEventListener("pointerleave", () => { last = null; }, { signal });
    watch(host, "0px 0px -20% 0px", () => setTimeout(() => pluck(0.4, 26), 260));
  }

  /* Drawing scene: the opening leaves, then each picture is wiped open behind the tip, left to right and back */
  if (mo) {
    for (const scene of all("[data-draw]")) {
      const frames = all(".draw_f", scene);
      const captions = all(".draw_c > *", scene);
      const object = one(".draw_o", scene)!;
      const opening = one(".draw_t", scene)!;
      const board = one(".draw_p", scene)!;
      const stage = scene.firstElementChild as HTMLElement;
      const intro = opening.firstElementChild as HTMLElement;
      const count = frames.length;
      const IN = Number(scene.dataset.draw) || 0.16;
      for (const c of captions) {
        split(c, true);
        c.classList.add("ltr");
      }

      track(pinned(scene), (v) => {
        const W = board.clientWidth, H = board.clientHeight, L = board.offsetLeft, U = board.offsetTop;
        const vw = stage.clientWidth, vh = stage.clientHeight;
        const a = clamp(v / IN);
        const g = clamp((v - IN * 0.55) / (1 - IN * 0.55)) * count;
        const k = Math.min(count - 1, Math.floor(g));
        const t = clamp(g - k);
        const w = ease(clamp(t / 0.56));
        const back = k % 2 === 1;
        const last = k === count - 1;

        captions.forEach((c, i) => {
          c.style.setProperty("--p", String(i < k ? 1 : i > k ? 0 : clamp((t - 0.2) / 0.3).toFixed(3)));
          c.style.setProperty("--q", String(i < k ? 1 : i > k || last ? 0 : clamp((t - 0.86) / 0.14).toFixed(3)));
          c.style.visibility = i === k && t > 0.2 ? "visible" : "hidden";
        });
        opening.style.setProperty("--q", a.toFixed(3));
        opening.style.visibility = a >= 1 ? "hidden" : "";
        opening.inert = a >= 0.6;

        frames.forEach((f, i) => {
          const open = i < k ? 1 : i === k ? w : 0;
          f.style.setProperty(i % 2 ? "--cl" : "--cr", `${((1 - open) * 100).toFixed(2)}%`);
          f.style.setProperty(i % 2 ? "--cr" : "--cl", "0%");
          f.style.visibility = open > 0 && i >= k - 1 ? "visible" : "hidden";
          if (i === k) f.style.setProperty("--z", (1.14 - 0.12 * t).toFixed(4));
        });

        const swing = Math.sin(w * Math.PI * 5);
        const x = L + (back ? 1 - w : w) * W;
        const y = U + H * (0.52 + 0.13 * swing);
        const up = Math.sin(clamp((t - 0.5) / 0.5) * Math.PI);
        let rx = x + up * vw * (back ? 0.3 : 0.06);
        let ry = y - up * vh * (back ? 0.34 : 0.16);
        let r = -34 - 5 * swing - up * 12;
        if (last) {
          const e = ease(clamp((t - 0.56) / 0.44));
          rx = x + e * vw * 0.7;
          ry = y - e * vh * 0.8;
          r = -34;
        }
        const e = ease(a);
        const clear = intro.offsetTop + intro.offsetHeight + 104;
        let restX = vw * (Number(scene.dataset.x) || 0.07);
        let restY = Math.max(vh * (Number(scene.dataset.y) || 0.6), clear);
        let restR = Number(scene.dataset.r) || -17;
        let restZ = Number(scene.dataset.z) || 1.18;
        /* A phone on its side: a small object to the right of the words */
        if (vh < 520 && vw > vh) {
          restX = vw * 0.5;
          restY = vh * 0.62;
          restR = -17;
          restZ = Math.min(restZ, (vw * 0.46) / object.offsetWidth);
        }
        /* Upright screens: lie across the gap between the intro and the title, so the whole object shows */
        if (vh > vw) {
          const title = opening.lastElementChild as HTMLElement;
          const top = intro.offsetTop + intro.offsetHeight, room = title.offsetTop - top;
          const wide = vw * 0.93 - restX, thick = wide * 0.12;
          const tilt = clamp(Math.atan2(room - thick - 44, wide), 0.12, 0.66);
          restR = (-tilt * 180) / Math.PI;
          restZ = Math.min(restZ, wide / Math.cos(tilt) / object.offsetWidth);
          restY = top + room / 2 + (wide * Math.tan(tilt)) / 2;
        }
        const tx = mix(restX, rx, e).toFixed(1);
        const ty = (mix(restY, ry, e) - object.offsetHeight / 2).toFixed(1);
        const turn = mix(restR, r, e).toFixed(2);
        const zoom = mix(restZ, 1, e).toFixed(3);
        object.style.transform = `translate(${tx}px,${ty}px) rotate(${turn}deg) scale(${zoom})`;
      }, 0.13);
    }
  }

  /* Box: closed slices, one opens into a picture */
  for (const host of all("[data-box]")) {
    const box = one(".box", host)!;
    const slices = all(".sl", box);
    const counter = one("[data-count]", host);
    const isRow = () => box.scrollWidth > box.clientWidth + 4;
    let k = -1;
    let hover = 0;
    let settle = 0;
    const show = (to: number, bring = false) => {
      const i = (to + slices.length) % slices.length;
      if (i !== k) {
        k = i;
        slices.forEach((e, j) => {
          e.classList.toggle("on", j === i);
          e.setAttribute("aria-pressed", String(j === i));
        });
        if (counter) counter.textContent = `${i + 1} / ${slices.length}`;
      }
      if (bring && isRow()) {
        const s = slices[i];
        box.scrollTo({ left: s.offsetLeft - box.offsetLeft - (box.clientWidth - s.offsetWidth) / 2, behavior: mo ? "smooth" : "auto" });
      }
    };
    const size = () => box.style.setProperty("--open", `${Math.round(box.clientWidth * 0.62)}px`);
    size();
    addEventListener("resize", size, { signal });
    slices.forEach((e, i) => {
      e.addEventListener("pointerenter", (ev) => {
        if (ev.pointerType !== "mouse" || isRow()) return;
        clearTimeout(hover);
        hover = window.setTimeout(() => show(i), 110);
      }, { signal });
      e.addEventListener("focus", () => { if (e.matches(":focus-visible")) show(i, true); }, { signal });
      e.addEventListener("click", () => {
        clearTimeout(hover);
        show(i, true);
      }, { signal });
    });
    box.addEventListener("pointerleave", () => clearTimeout(hover), { signal });
    one("[data-prev]", host)!.addEventListener("click", () => show(k - 1, true), { signal });
    one("[data-next]", host)!.addEventListener("click", () => show(k + 1, true), { signal });
    box.addEventListener("scroll", () => {
      clearTimeout(settle);
      settle = window.setTimeout(() => {
        if (isRow()) show(nearest(slices, box.scrollLeft + box.offsetLeft + box.clientWidth / 2, (e) => e.offsetLeft + e.offsetWidth / 2));
      }, 90);
    }, passive);
    show(0);
  }

  /* Swell: the dark ground that rises through the page */
  for (const svg of all(".swell")) {
    const path = svg.querySelector("path")!;
    const draw = (v: number) => {
      const c = 430 - 370 * v;
      const b = 170 + 60 * (1 - v);
      const n = (x: number) => x.toFixed(1);
      path.setAttribute(
        "d",
        `M0 300 C${n(c * 0.55)} ${n(b)} ${n(c * 0.62)} 0 ${n(c)} 0 L${n(1000 - c)} 0 C${n(1000 - c * 0.62)} 0 ${n(1000 - c * 0.55)} ${n(b)} 1000 300 Z`,
      );
    };
    draw(1);
    if (mo) track(cross(svg, 1, 0.1), draw);
  }

  /* Pointer */
  for (const b of all(".btn")) {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--x", `${e.clientX - r.left}px`);
      b.style.setProperty("--y", `${e.clientY - r.top}px`);
    }, { signal });
  }
  const label = one(".cur-l");
  if (label && mo && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0, y = 0, tx = 0, ty = 0, going = false;
    const move = () => {
      if (signal.aborted) return;
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      label.style.translate = `${(x + 16).toFixed(1)}px ${(y + 18).toFixed(1)}px`;
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) requestAnimationFrame(move);
      else going = false;
    };
    addEventListener("pointermove", (e) => {
      const target = (e.target as Element).closest?.<HTMLElement>("[data-cursor]");
      if (target) label.textContent = target.dataset.cursor!;
      if (target && !label.classList.contains("on")) {
        x = e.clientX;
        y = e.clientY;
      }
      label.classList.toggle("on", !!target);
      tx = e.clientX;
      ty = e.clientY;
      if (!going) {
        going = true;
        requestAnimationFrame(move);
      }
    }, passive);
    addEventListener("scroll", () => label.classList.remove("on"), passive);
  }

  /* Sizes change after fonts and pictures arrive and on resize, so place everything again */
  const refresh = () => {
    for (const job of jobs) job.last = undefined;
    tone();
    wake();
  };
  addEventListener("resize", refresh, { signal });
  addEventListener("load", refresh, { signal });
  document.fonts?.ready.then(() => { if (!signal.aborted) refresh(); });
  root.querySelector<HTMLImageElement>(".draw_o img")?.addEventListener("load", refresh, { signal });
  wake();

  return () => {
    abort.abort();
    for (const o of observers) o.disconnect();
  };
}

function nearest(items: HTMLElement[], target: number, position: (e: HTMLElement) => number) {
  let best = 0;
  items.forEach((e, i) => {
    if (Math.abs(position(e) - target) < Math.abs(position(items[best]) - target)) best = i;
  });
  return best;
}
