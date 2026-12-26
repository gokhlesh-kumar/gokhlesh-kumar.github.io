import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Pills, type Nature } from "./pills";
import "./how.css";

/* Every pill behaves a little like its word. */
const STEPS: { word: string; line: string; color: string; ink: string; nature: Nature }[] = [
  { word: "Fast", line: "Performance before polish.", color: "#ff7a5c", ink: "#0a2a33", nature: { bounce: 0.35, grip: 0.04, weight: 0.8, level: 26 } },
  { word: "Live", line: "Real-time systems require deterministic state.", color: "#0b766a", ink: "#ffffff", nature: { bounce: 0.45, grip: 0.4, weight: 0.9, level: 26 } },
  { word: "Native", line: "UI must feel native, not cross-platform.", color: "#2f62c9", ink: "#ffffff", nature: { bounce: 0.78, grip: 0.4, weight: 0.9, level: 22 } },
  { word: "Clean", line: "Clean architecture scales teams.", color: "#0a2a33", ink: "#ffffff", nature: { bounce: 0.2, grip: 0.5, weight: 1, level: 60 } },
  { word: "Stable", line: "Production stability over feature velocity.", color: "#ffb02e", ink: "#0a2a33", nature: { bounce: 0.05, grip: 0.8, weight: 3.2, level: 60 } },
];

/** Five words that fall into a short strip. Tap one to read its principle, or throw it about. */
export default function How() {
  const ref = useRef<HTMLElement>(null);
  const [picked, setPicked] = useState(0);
  const world = useRef<Pills | null>(null);

  useEffect(() => {
    const section = ref.current!;
    if (!section.closest(".pk.mo")) return;
    const box = section.querySelector<HTMLElement>(".how_y")!;
    const els = [...box.querySelectorAll<HTMLElement>("button")];
    const pills = (world.current = new Pills(box, els, STEPS.map((s) => s.nature)));
    const abort = new AbortController();
    const { signal } = abort;
    let tour = 0;
    let touched = false;

    const pick = (i: number) => {
      setPicked(i);
      pills.hop(pills.list[i]);
    };
    /* until somebody plays, each word introduces itself once */
    const show = (i: number) => {
      tour = window.setTimeout(() => {
        if (touched) return;
        pick(i);
        if (i) show((i + 1) % STEPS.length);
      }, i === 1 ? 4200 : 2800);
    };
    const mine = () => {
      touched = true;
      clearTimeout(tour);
    };

    let started = false;
    const see = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return pills.run(false);
      pills.run(true);
      if (started || e.intersectionRatio < 0.45) return;
      started = true;
      section.classList.add("in");
      pills.measure();
      pills.drop();
      show(1);
    }, { threshold: [0, 0.45] });
    see.observe(section);
    const size = new ResizeObserver(() => pills.measure());
    size.observe(box);
    document.fonts?.ready.then(() => { if (!signal.aborted) pills.measure(); });

    let y = scrollY;
    addEventListener("scroll", () => {
      const by = scrollY - y;
      y = scrollY;
      if (Math.abs(by) > 24) pills.jolt(by);
    }, { passive: true, signal });

    const at = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top] as const;
    };
    els.forEach((el, i) => {
      let from: readonly [number, number] | null = null;
      let far = false;
      el.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        mine();
        from = at(e);
        far = false;
        el.setPointerCapture(e.pointerId);
        pills.grab(pills.list[i], ...from);
      }, { signal });
      el.addEventListener("pointermove", (e) => {
        if (!from) return;
        const p = at(e);
        if (Math.hypot(p[0] - from[0], p[1] - from[1]) > 6) far = true;
        pills.pull(...p);
      }, { signal });
      const up = () => {
        from = null;
        pills.letGo();
      };
      el.addEventListener("pointerup", up, { signal });
      el.addEventListener("pointercancel", up, { signal });
      /* click also comes from the keyboard; after a throw it only selects */
      el.addEventListener("click", () => {
        mine();
        if (far) setPicked(i);
        else pick(i);
        far = false;
      }, { signal });
    });

    return () => {
      abort.abort();
      clearTimeout(tour);
      see.disconnect();
      size.disconnect();
      pills.run(false);
    };
  }, []);

  return (
    <section className="how" data-tone="light" data-bar="soft" ref={ref}>
      <div className="how_h">
        <h2>How I build</h2>
        <p key={picked} aria-hidden="true">{STEPS[picked].line}</p>
      </div>
      <ul className="how_s">{STEPS.map((s) => <li key={s.word}><h3>{s.word}</h3><p>{s.line}</p></li>)}</ul>
      <div className="how_y" role="group" aria-label="Pick a principle">
        {STEPS.map((s, i) => (
          <button key={s.word} type="button" aria-pressed={i === picked} style={{ "--c": s.color, "--k": s.ink } as CSSProperties}>{s.word}</button>
        ))}
      </div>
    </section>
  );
}
