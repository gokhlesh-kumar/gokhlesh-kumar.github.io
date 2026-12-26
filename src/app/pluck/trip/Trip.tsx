import { useEffect, useRef } from "react";
import { STORY } from "../../home/content";
import type { World } from "./world";
import "./trip.css";

/* One stop per STORY entry: short name for the route, the year painted on the road, and the thing to play with. */
const STOPS = [
  { name: "Chandigarh", year: "2020", art: "degree", play: "Toss the cap", said: (n: number) => (n === 1 ? "Graduated!" : `Graduated ${n} times`) },
  { name: "Samsung", year: "2021", art: "mood", play: "Change the mood", said: () => "Mood: changed" },
  { name: "Softsensor", year: "2023", art: "apps", play: "Deliver a parcel", said: (n: number) => `${n} delivered` },
  { name: "Right now", year: "Now", art: "now", play: "Scan the van", said: () => "2 marks found" },
];
const COUNT = STOPS.length;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const unease = (e: number) => (e < 0.5 ? Math.cbrt(e / 4) : 1 - Math.cbrt((1 - e) / 4));

/* Scroll 0-1 to a place on the road and back. The van waits at every stop for half of its share of the scroll. */
const placeAt = (p: number) => {
  const c = p * COUNT - 0.5;
  const k = Math.floor(c);
  return clamp(k + ease(clamp((c - k - 0.25) / 0.5)), 0, COUNT - 1);
};
const scrollFor = (place: number) => {
  const k = Math.floor(place);
  const part = place - k;
  return (k + 0.5 + (part ? 0.25 + 0.5 * unease(part) : 0)) / COUNT;
};

function mountTrip(section: HTMLElement) {
  const stage = section.firstElementChild as HTMLElement;
  const canvas = section.querySelector("canvas")!;
  const cards = [...section.querySelectorAll<HTMLElement>(".trip_c > li")];
  const stops = [...section.querySelectorAll<HTMLButtonElement>(".trip_r button")];
  const abort = new AbortController();
  const { signal } = abort;
  const played = STOPS.map(() => 0);
  let world: World | null = null;
  let current = -1;
  let drag: { x: number; y: number; from: number; sign: number; moved: boolean; place: number; id: number } | null = null;

  const range = () => section.offsetHeight - innerHeight;
  const top = () => section.getBoundingClientRect().top + scrollY;
  const go = (i: number) => scrollTo({ top: top() + scrollFor(clamp(i, 0, COUNT - 1)) * range(), behavior: "smooth" });

  const play = (i: number, object?: Parameters<World["play"]>[1]) => {
    if (!world) return;
    world.play(i, object);
    played[i]++;
    cards[i].querySelector("output")!.textContent = STOPS[i].said(played[i]);
  };

  /* on tall screens the road is centred between the title and the tallest card */
  const fit = () => {
    const box = canvas.getBoundingClientRect();
    const title = section.querySelector("h2")!.getBoundingClientRect().bottom - box.top;
    const card = Math.max(...cards.map((c) => c.offsetHeight));
    const foot = section.querySelector(".trip_c")!.getBoundingClientRect().bottom - box.top;
    world?.resize([title + 8, foot - card - 4]);
  };

  const show = (i: number) => {
    if (i === current) return;
    current = i;
    section.classList.toggle("going", i > 0);
    cards.forEach((c, j) => {
      c.classList.toggle("on", j === i);
      c.inert = j !== i;
    });
    stops.forEach((b, j) => {
      if (j === i) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  };

  const update = () => {
    const place = drag?.moved ? drag.place : placeAt(clamp(-section.getBoundingClientRect().top / Math.max(1, range())));
    section.style.setProperty("--t", (place / (COUNT - 1)).toFixed(4));
    show(Math.round(place));
    world?.drive(place, !!drag?.moved);
  };
  addEventListener("scroll", update, { passive: true, signal });
  update();

  stops.forEach((b, i) => b.addEventListener("click", () => go(i), { signal }));
  cards.forEach((c, i) => c.querySelector("button")!.addEventListener("click", () => play(i), { signal }));
  section.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(current + step);
    if (stops.includes(document.activeElement as HTMLButtonElement)) stops[clamp(current + step, 0, COUNT - 1)].focus({ preventScroll: true });
  }, { signal });

  /* Grab the van and it follows the hand; grab the road and the road does. A short press is a tap. */
  canvas.addEventListener("pointerdown", (e) => {
    if (!world || e.button) return;
    const hit = world.pick(e.clientX, e.clientY);
    drag = { x: e.clientX, y: e.clientY, from: world.position(), sign: hit.kind === "van" ? 1 : -1, moved: false, place: 0, id: e.pointerId };
  }, { signal });
  canvas.addEventListener("pointermove", (e) => {
    if (!world) return;
    const r = canvas.getBoundingClientRect();
    world.look(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    if (!drag) {
      const hit = world.pick(e.clientX, e.clientY);
      canvas.dataset.cursor = hit.kind === "van" ? "Drive me" : hit.kind === "prop" ? STOPS[hit.stop].play : "Drag the road";
      canvas.classList.toggle("hot", hit.kind === "prop");
      return;
    }
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 7) return;
      drag.moved = true;
      canvas.setPointerCapture(drag.id);
      canvas.classList.add("held");
      world.hold(drag.sign > 0);
    }
    const reach = drag.sign > 0 ? 2.2 : 1.3;
    drag.place = clamp(drag.from + (dx * drag.sign * reach * world.unitsPerPixel()) / 15, 0, COUNT - 1);
    scrollTo({ top: top() + scrollFor(drag.place) * range(), behavior: "instant" });
    update();
  }, { signal });
  const drop = (e: PointerEvent) => {
    if (!drag || !world) return;
    const was = drag;
    drag = null;
    canvas.classList.remove("held");
    world.hold(false);
    if (was.moved) {
      /* a clear pull goes on to the next stop, a small one falls back */
      const d = was.place - was.from;
      go(Math.abs(d) > 0.18 ? (d > 0 ? Math.ceil(was.place - 0.02) : Math.floor(was.place + 0.02)) : Math.round(was.from));
    } else if (e.type === "pointerup") {
      const hit = world.pick(e.clientX, e.clientY);
      if (hit.kind === "van") world.honk();
      else if (hit.kind === "prop") hit.stop === current ? play(hit.stop, hit.object) : go(hit.stop);
    }
  };
  canvas.addEventListener("pointerup", drop, { signal });
  canvas.addEventListener("pointercancel", drop, { signal });

  /* three.js is only fetched when the section is about to be seen, and only draws while it is on screen */
  let visible = false;
  const arrive = () => {
    if (world && visible && !played[current] && Math.abs(world.position() - current) < 0.03 && !drag) play(current);
  };
  const timer = window.setInterval(arrive, 250);
  const load = new IntersectionObserver(async (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    load.disconnect();
    try {
      const [{ createWorld }] = await Promise.all([import("./world"), document.fonts.load('700 40px "Funnel Display"').catch(() => {})]);
      if (signal.aborted) return;
      world = createWorld(canvas, STOPS.map((s) => s.year));
      fit();
      world.run(visible);
      update();
      section.classList.add("ready");
    } catch {
      section.classList.add("flat");
    }
  }, { rootMargin: "150% 0px" });
  load.observe(section);
  const see = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    world?.run(visible);
  });
  see.observe(stage);
  const size = new ResizeObserver(() => {
    fit();
    update();
  });
  size.observe(canvas);

  return () => {
    abort.abort();
    clearInterval(timer);
    load.disconnect();
    see.disconnect();
    size.disconnect();
    world?.dispose();
  };
}

/** Experience as a delivery route. Without motion it is a plain grid of four cards. */
export default function Trip() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (el.closest(".pk.mo")) return mountTrip(el);
  }, []);
  return (
    <section className="scene trip" data-tone="light" id="experience" tabIndex={-1} ref={ref} style={{ "--len": 520 } as React.CSSProperties}>
      <div className="scene_s">
        <canvas aria-hidden="true" data-cursor="Drag the road" />
        <div className="trip_h">
          <h2 data-ltr>Experience</h2>
          <p className="trip_i">Drive the van, tap things, or just keep scrolling.</p>
        </div>
        <ol className="trip_c">
          {STORY.map((s, i) => (
            <li key={s.title}>
              <img src={`${import.meta.env.BASE_URL}pluck/${STOPS[i].art}.webp`} alt="" loading="lazy" width={900} height={900} />
              <div>
                <p className="mono">{s.when}</p>
                <h3>{s.title}</h3>
                <p className="where">{s.where}</p>
                <p>{s.text}</p>
                <div className="trip_a">
                  <button type="button" className="btn">{STOPS[i].play}</button>
                  <output className="mono" />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <nav className="trip_r" aria-label="Career stops">
          <ol>{STOPS.map((s) => <li key={s.name}><button type="button"><i aria-hidden="true" /><b>{s.name}</b><span className="mono">{s.year === "Now" ? "Today" : s.year}</span></button></li>)}</ol>
        </nav>
      </div>
    </section>
  );
}
