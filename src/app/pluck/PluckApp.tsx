import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { AREAS, CONTACTS, FAQ, FEATURES, LINKS, NAV, PLAYGROUND, RESEARCH, STATS } from "../home/content";
import { mountPluck } from "./motion";
import How from "./how/How";
import Trip from "./trip/Trip";
import "./pluck.css";
import "./page.css";

const img = (name: string) => `${import.meta.env.BASE_URL}pluck/${name}.webp`;
const vars = (v: Record<string, string | number>) => v as CSSProperties;

const AREA_ART: Record<string, [string, string]> = {
  Mobile: ["s_mobile", "#0b766a"],
  Frontend: ["s_front", "#2f62c9"],
  Backend: ["s_back", "#b05a08"],
  "Real-time": ["s_live", "#0a4a4c"],
  State: ["s_state", "#5c4bb0"],
  Tooling: ["s_tool", "#c0442a"],
};
const PLAY_ART = ["town", "fractal", "tree"];

const motionAllowed = () =>
  !/[?&]motion=off/.test(location.search) && matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** The router owns the hash, so sections are reached by scrolling to them. */
function goTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const still = !el.closest(".pk.mo");
  const top = el.getBoundingClientRect().top + scrollY;
  /* The work pictures live inside the opening scene, so stop where the first one is drawn. */
  const offset = id === "work" && !still ? (el.offsetHeight - innerHeight) * 0.225 : 0;
  scrollTo({ top: top + offset, behavior: still ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
}

const Arrow = ({ back = false }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true"><path d={back ? "M12 5l-5 5 5 5" : "M8 5l5 5-5 5"} /></svg>
);

function Arrows({ what }: { what: string }) {
  return (
    <div className="arrows">
      <button type="button" data-prev aria-label={`Previous ${what}`}><Arrow back /></button>
      <span className="mono" data-count />
      <button type="button" data-next aria-label={`Next ${what}`}><Arrow /></button>
    </div>
  );
}

function PhoneMenu() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    addEventListener("keydown", key);
    addEventListener("scroll", close, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("scroll", close);
    };
  }, [open]);
  return (
    <div className="menu">
      <button ref={button} type="button" className="menu_b" aria-expanded={open} aria-controls="pk-menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <ul id="pk-menu" className="menu_l" hidden={!open}>
        {NAV.map((n) => (
          <li key={n.id}>
            <button type="button" onClick={() => { setOpen(false); goTo(n.id); }}>{n.label}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Header() {
  return (
    <header className="nav top over-night">
      <button type="button" className="brand" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>Gokhlesh Kumar</button>
      <nav aria-label="Main">
        <ul>{NAV.slice(0, 4).map((n) => <li key={n.id}><button type="button" onClick={() => goTo(n.id)}>{n.label}</button></li>)}</ul>
      </nav>
      <PhoneMenu />
      <button type="button" className="btn" onClick={() => goTo("contact")}>Get in touch</button>
    </header>
  );
}

function Hero() {
  return (
    <section className="scene hero night" id="work" tabIndex={-1} data-draw=".16" data-r="-9" data-y=".52" data-tone="dark" style={vars({ "--len": 620 })}>
      <div className="scene_s">
        <div className="draw_t">
          <div className="ht">
            <p className="mono">Software Engineer</p>
            <p>Scalable, high-performance mobile apps with real-time systems, in production on Android and iOS.</p>
            <div className="acts">
              <button type="button" className="btn" onClick={() => goTo("work")}>See the work</button>
              <a className="btn btn--line" href={LINKS.resume} target="_blank" rel="noreferrer">Resume</a>
            </div>
          </div>
          <h1><small>Building mobile experiences that feel </small>fast, fluid, and&nbsp;alive.</h1>
        </div>
        <ul className="sr">{FEATURES.map((f) => <li key={f.art}>{f.label}: {f.text}</li>)}</ul>
        <div className="draw_p" aria-hidden="true">
          {FEATURES.map((f) => (
            <figure className="draw_f" key={f.art}>
              <img src={img(f.art)} alt="" width={1700} height={1020} />
              <figcaption>{f.label}<small>{f.text}</small></figcaption>
            </figure>
          ))}
        </div>
        <div className="draw_c" aria-hidden="true">
          {FEATURES.map((f) => <p key={f.art}>{f.label}<small>{f.text}</small></p>)}
        </div>
        <img className="draw_o" src={img("stylus")} alt="" width={2600} height={280} />
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="sec about" data-tone="light" id="about" tabIndex={-1}>
      <h2 className="apart" data-p="1,.3"><span>Software</span><i data-string aria-hidden="true" /><span>engineer</span></h2>
      <div className="about_g">
        <p className="lead" data-lit>
          I own end-to-end development of multiple React Native apps for a large-scale delivery management platform: live tracking, in-app chat and AI-based workflows, for drivers and for the admins behind them.
        </p>
        <div className="about_s">
          <p>React Native, TypeScript, Firebase and Node.js, on top of a real-time architecture. I drop into Swift and Kotlin when a feature needs a native module.</p>
          <a className="btn btn--line" href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}

function Facts() {
  return (
    <section className="sec facts" data-tone="light">
      <h2 className="sr">In numbers</h2>
      <div className="scat" data-p="1,-.4">
        <img className="turn" src={img("stylus")} alt="" loading="lazy" width={2600} height={280} />
        <ul>{STATS.map(([label, n]) => <li key={label}><p className="num">{n}</p><p>{label}</p></li>)}</ul>
      </div>
    </section>
  );
}

function Stack() {
  const areas = Object.entries(AREAS);
  return (
    <section className="sec stack" data-tone="light" data-bar="soft" data-box id="stack" tabIndex={-1}>
      <div className="head"><h2 data-ltr>What I build with</h2><Arrows what="area" /></div>
      <div className="box">
        {areas.map(([name]) => (
          <button className="sl" type="button" data-cursor={name} key={name} style={vars({ "--c": AREA_ART[name][1] })}>
            <img src={img(AREA_ART[name][0])} alt="" loading="lazy" width={1100} height={920} />
            <b>{name}</b>
          </button>
        ))}
      </div>
      <div className="box_p">
        {areas.map(([name, skills]) => (
          <div key={name}>
            <h3>{name}</h3>
            <ul>{skills.map(([s, v]) => <li key={s} style={vars({ "--v": v / 100 })}><span>{s}</span><span className="mono">{v}%</span></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Research() {
  return (
    <section className="sec research" data-tone="light">
      <h2 data-ltr>Research at Samsung R&amp;D</h2>
      <ul>
        {RESEARCH.map(([t, text], i) => (
          <li className="rv" key={t} style={vars({ "--n": i })}><h3>{t}</h3><p>{text}</p></li>
        ))}
      </ul>
    </section>
  );
}

function Playground() {
  const words = ["Walk", "run", "solve"];
  return (
    <section className="sec play" data-tone="light">
      <h2 className="sr">Playground</h2>
      <div className="inl" data-p="1,.35">
        {PLAYGROUND.map((p, i) => (
          <span className="inl_g" key={p.title}>
            <span aria-hidden="true">{words[i]}</span>
            <a href={p.href} tabIndex={-1} aria-hidden="true" data-cursor={p.cta} {...external(p.href)} style={vars({ "--iw": [1.35, 0.95, 1.15][i] })}>
              <img src={img(PLAY_ART[i])} alt="" loading="lazy" />
            </a>
          </span>
        ))}
      </div>
      <ul className="play_l">
        {PLAYGROUND.map((p) => (
          <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p><a className="btn btn--line" href={p.href} {...external(p.href)}>{p.cta}</a></li>
        ))}
      </ul>
    </section>
  );
}

const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {});

function Ending() {
  return (
    <>
      <div className="rise" data-tone="dark"><svg className="swell" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path /></svg></div>
      <footer className="night sec end" data-tone="dark" id="contact" tabIndex={-1}>
        <div className="end_g">
          <div>
            <h2 data-ltr>Before you write</h2>
            <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
          <ul className="contacts">
            {CONTACTS.map((c) => (
              <li key={c.label}><a href={c.href} {...external(c.href)}><span className="mono">{c.label}</span><b>{c.detail}</b></a></li>
            ))}
          </ul>
        </div>
        <p className="apart close" data-p="1,.5"><span>Say</span><i data-string aria-hidden="true" /><a href={LINKS.email}>hello</a></p>
        <img className="rest" src={img("stylus")} alt="" loading="lazy" width={2600} height={280} />
        <div className="base">
          <p>Gokhlesh Kumar, Software Engineer</p>
          <ul>
            <li><a href="#/town">3D town</a></li>
            <li><a href="#/saffron">Dark edition</a></li>
            <li><a href="#/classic">Classic</a></li>
            <li><button type="button" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}>Back to top</button></li>
          </ul>
        </div>
      </footer>
    </>
  );
}

/* Everything below the header is rendered once: motion.ts splits its text, so it must not re-render. */
export default function PluckApp() {
  const root = useRef<HTMLDivElement>(null);
  const [mo] = useState(motionAllowed);

  useLayoutEffect(() => {
    document.title = "Gokhlesh Kumar | Software Engineer";
    document.documentElement.classList.add("pk-html");
    scrollTo({ top: 0, behavior: "instant" });
    const unmount = mountPluck(root.current!);
    return () => {
      unmount();
      document.documentElement.classList.remove("pk-html");
    };
  }, []);

  return (
    <div className={mo ? "pk mo" : "pk"} ref={root}>
      <div className="frame" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <About />
        <How />
        <Trip />
        <Facts />
        <Stack />
        <Research />
        <Playground />
      </main>
      <Ending />
      <div className="cur-l" aria-hidden="true" />
    </div>
  );
}
