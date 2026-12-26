import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight } from "lucide-react";
import { AREAS, CONTACTS, FAQ, FEATURES, LINKS, NAV, PLAYGROUND, PRINCIPLES, RESEARCH, STATS, STORY, TOOLS } from "./content";
import { Arches, Bloom, CardArt, Coin, Phone, Seal, SlideArt } from "./art";
import { EXPO, externalProps, GridLines, LineReveal, Logo, Marquee, NoiseReveal, Pill } from "./primitives";
import { scrollToId, scrollToY } from "./scroll";
import { VeinCanvas } from "./VeinCanvas";

export function Hero({ delay }: { delay: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end center"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <section ref={ref} className="gk-hero">
      <motion.div style={{ opacity }} className="gk-fill"><VeinCanvas gain={1.25} calmCenter /></motion.div>
      <p className="gk-hero-tag t-md">Gokhlesh Kumar is a senior software engineer building mobile apps.</p>
      <div className="gk-hero-center">
        <h1 className="t-display"><LineReveal text="Fast, fluid, and alive" delay={delay} /></h1>
        <Pill onClick={() => scrollToId("work")} icon={<ArrowDown size={16} />}>Explore work</Pill>
      </div>
      <dl className="gk-stats t-cap">
        {STATS.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <Marquee items={TOOLS} />
    </section>
  );
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, (t - 0.25) / 0.5));
  return x * x * (3 - 2 * x);
};

export function Work() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const last = FEATURES.length - 1;

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const raw = p * last;
    const position = Math.floor(raw) + smooth(raw % 1);
    track.current?.style.setProperty("--pos", position.toFixed(4));
    setActive(Math.round(position));
  });

  const go = (index: number) => {
    const el = ref.current!;
    scrollToY(el.offsetTop + ((el.offsetHeight - window.innerHeight) * index) / last);
  };

  return (
    <section ref={ref} id="work" className="gk-work">
      <div className="gk-work-pin">
        <VeinCanvas gain={0.7} />
        <NoiseReveal className="gk-center-head">
          <h2 className="t-h2">Inside the delivery platform</h2>
          <p className="t-lg">Driver and admin apps, built in React Native for Android and iOS.</p>
        </NoiseReveal>
        <div className="gk-track-view">
          <div ref={track} className="gk-track">
            {FEATURES.map((f, i) => (
              <article key={f.label} className={`gk-slide ${i === active ? "is-active" : ""}`}>
                <SlideArt name={f.art} />
                <h3 className="t-cap">{f.label}</h3>
                <p className="t-md">{f.text}</p>
              </article>
            ))}
          </div>
          <button type="button" className="gk-arrow is-prev" aria-label="Previous feature" disabled={active === 0} onClick={() => go(active - 1)}><ArrowLeft size={14} /></button>
          <button type="button" className="gk-arrow is-next" aria-label="Next feature" disabled={active === last} onClick={() => go(active + 1)}><ArrowRight size={14} /></button>
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="gk-split gk-section is-ink2">
      <div className="gk-split-copy">
        <NoiseReveal>
          <h2 className="t-h2">Currently building</h2>
          <p className="t-lg">Real-time delivery systems at production scale.</p>
        </NoiseReveal>
        <p className="t-md">
          I specialize in scalable, high-performance mobile apps with real-time systems and
          production deployments across Android and iOS.
        </p>
        <p className="t-md">
          Right now the focus is React Native performance, AI-based damage detection and live operations.
        </p>
        <Pill href={LINKS.resume}>View resume</Pill>
        <ul className="gk-rows t-cap">
          <li>Based in Jaipur, India</li>
          <li>Open to freelance and full-time</li>
        </ul>
      </div>
      <div className="gk-split-art"><Coin /></div>
    </section>
  );
}

export function Stack() {
  const [area, setArea] = useState("Mobile");
  return (
    <section id="stack" className="gk-stack gk-section">
      <Arches />
      <div className="gk-stack-body">
        <div>
          <div className="gk-tabs" role="group" aria-label="Filter by area">
            {Object.keys(AREAS).map((name) => (
              <button key={name} type="button" className="t-cap" aria-pressed={name === area} onClick={() => setArea(name)}>{name}</button>
            ))}
          </div>
          <ul className="gk-table t-cap" aria-live="polite">
            {AREAS[area].map(([skill, level], i) => (
              <motion.li
                key={`${area}-${skill}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: i * 0.05, ease: EXPO }}
              >
                <span>{skill}</span>
                <span className="gk-meter" aria-hidden>
                  <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: level / 100 }} transition={{ duration: 1, delay: 0.1 + i * 0.05, ease: EXPO }} />
                </span>
                <span>{level}%</span>
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="gk-stack-copy">
          <NoiseReveal>
            <h2 className="t-h2">The tech arsenal</h2>
            <p className="t-lg">From native modules to the server.</p>
          </NoiseReveal>
          <p className="t-md">Core technologies and tools I use to build scalable production apps, from the first screen to the store release.</p>
          <Pill href={LINKS.github}>See my GitHub</Pill>
        </div>
      </div>
    </section>
  );
}

export function Philosophy() {
  return (
    <section className="gk-philosophy gk-section is-umber">
      <GridLines />
      <NoiseReveal className="gk-seal-wrap"><Seal /></NoiseReveal>
      <div className="gk-two-col">
        <div>
          <NoiseReveal>
            <h2 className="t-h2">Performance first, polish on top</h2>
            <p className="t-lg">How I build software that people rely on every day.</p>
          </NoiseReveal>
          <Pill onClick={() => scrollToId("contact")}>Work with me</Pill>
        </div>
        <p className="t-md">
          An app that supports thousands of daily operations can't afford to stutter, drift out of sync or
          fall over. These are the principles I hold every feature to before it ships.
        </p>
      </div>
      <Marquee items={PRINCIPLES} bracketed />
    </section>
  );
}

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const scale = useTransform(enter, [0, 1], [0.75, 1]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const position = Math.min(p * STORY.length, STORY.length - 0.001);
    stage.current?.style.setProperty("--p", p.toFixed(4));
    stage.current?.style.setProperty("--step", (position % 1).toFixed(4));
    setStep(Math.floor(position));
  });

  const entry = STORY[step];
  return (
    <section ref={ref} id="experience" className="gk-story gk-section is-ink2">
      <h2 className="sr-only">Experience</h2>
      <ol className="sr-only">
        {STORY.map((s) => <li key={s.title}>{s.when}: {s.title}, {s.where}. {s.text}</li>)}
      </ol>
      <div ref={stage} className="gk-story-pin" aria-hidden>
        <motion.div className="gk-story-frame" style={{ scale }}>
          <Phone />
          <div className="gk-story-box">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                <p className="t-cap gk-gold">{entry.when}</p>
                <p className="t-lg">{entry.title}</p>
                <p className="t-cap gk-dim">{entry.where}</p>
                <p className="t-md">{entry.text}</p>
              </motion.div>
            </AnimatePresence>
            <i />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function Research() {
  return (
    <section id="research" className="gk-split gk-section is-ink2 is-flipped">
      <div className="gk-split-art"><Bloom /></div>
      <div className="gk-split-copy">
        <NoiseReveal>
          <h2 className="t-h2">Teaching machines to read emotion</h2>
          <p className="t-lg">Deep learning research at Samsung R&amp;D Institute, Bangalore.</p>
        </NoiseReveal>
        <dl className="gk-rows">
          {RESEARCH.map(([label, text]) => (
            <div key={label}><dt className="t-cap">{label}</dt><dd className="t-md">{text}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Playground() {
  return (
    <section id="playground" className="gk-playground gk-section is-umber">
      <GridLines />
      <NoiseReveal className="gk-center-head">
        <h2 className="t-h2">The playground</h2>
        <p className="t-lg">Side quests, experiments and things built for fun.</p>
      </NoiseReveal>
      <div className="gk-cards">
        {PLAYGROUND.map((card) => (
          <a key={card.title} href={card.href} className="gk-card" {...externalProps(card.href)}>
            <span className="gk-card-bg" />
            <CardArt name={card.art} />
            <h3 className="t-lg">{card.title}</h3>
            <p className="t-md">{card.text}</p>
            <span className="t-cap gk-card-cta">{card.cta} <ArrowUpRight size={14} /></span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="gk-faq gk-section is-ink2">
      <h2 className="t-h2">Frequently asked questions</h2>
      <div>
        {FAQ.map(([question, answer], i) => {
          const isOpen = open === i;
          return (
            <div key={question} className={`gk-faq-item ${isOpen ? "is-open" : ""}`}>
              <h3>
                <button type="button" className="t-md" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                  {question}<ArrowDown size={16} />
                </button>
              </h3>
              <motion.div id={`faq-${i}`} initial={false} animate={{ height: isOpen ? "auto" : 0, visibility: isOpen ? "visible" : "hidden" }} transition={{ duration: 0.6, ease: EXPO }}>
                <p className="t-md">{answer}</p>
              </motion.div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="gk-contact gk-section is-ink2">
      <NoiseReveal className="gk-center-head">
        <h2 className="t-h2">Got an idea? Let's make it a fast, beautiful app</h2>
        <p className="t-lg">Available for freelance projects and full-time opportunities.</p>
      </NoiseReveal>
      <Pill href={LINKS.email}>Say hello</Pill>
      <div className="gk-boxes">
        <VeinCanvas gain={1.2} />
        {CONTACTS.map((c) => (
          <a key={c.label} href={c.href} className="gk-box" {...externalProps(c.href)}>
            <span className="gk-box-panel" />
            <span className="t-cap gk-box-label">{c.label}</span>
            <span className="t-md gk-box-detail">{c.detail}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="gk-footer">
      <div className="gk-footer-brand">
        <Logo />
        <p className="t-md">Mobile and software engineer. React Native, TypeScript, Firebase and everything real-time.</p>
        <Pill href={LINKS.resume}>View resume</Pill>
      </div>
      <nav aria-label="Sections">
        <h2 className="t-cap gk-gold">Menu</h2>
        {NAV.map((n) => <button key={n.id} type="button" className="t-cap gk-uline" onClick={() => scrollToId(n.id)}>{n.label}</button>)}
      </nav>
      <nav aria-label="Playground">
        <h2 className="t-cap gk-gold">Play</h2>
        {PLAYGROUND.map((p) => <a key={p.title} className="t-cap gk-uline" href={p.href} {...externalProps(p.href)}>{p.title}</a>)}
      </nav>
      <nav aria-label="Social">
        <h2 className="t-cap gk-gold">Connect</h2>
        {CONTACTS.map((c) => <a key={c.label} className="t-cap gk-uline" href={c.href} {...externalProps(c.href)}>{c.label}</a>)}
      </nav>
      <p className="t-cap gk-legal">© {new Date().getFullYear()} Gokhlesh Kumar</p>
    </footer>
  );
}

export function Header() {
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - previous) > 2) setHidden(y > previous && y > 200);
  });
  return <HeaderBar hidden={hidden} />;
}

function HeaderBar({ hidden }: { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <header className={`gk-header ${hidden && !open ? "is-hidden" : ""}`}>
        <button type="button" onClick={() => scrollToY(0)} aria-label="Gokhlesh Kumar, back to top"><Logo /></button>
        <nav className="gk-nav" aria-label="Main">
          {NAV.map((n) => <button key={n.id} type="button" className="t-cap gk-uline" onClick={() => go(n.id)}>{n.label}</button>)}
        </nav>
        <div className="gk-header-actions">
          <Pill href={LINKS.resume}>Resume</Pill>
          <button ref={toggle} type="button" className={`gk-burger ${open ? "is-open" : ""}`} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <i /><i /><i />
          </button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div
            className="gk-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.75, ease: EXPO }}
          >
            <nav aria-label="Menu">
              {NAV.map((n, i) => (
                <button key={n.id} ref={i === 0 ? firstLink : undefined} type="button" className="t-h2" onClick={() => go(n.id)}>{n.label}</button>
              ))}
            </nav>
            <div className="t-cap">
              {PLAYGROUND.map((p) => <a key={p.title} href={p.href} className="gk-uline" {...externalProps(p.href)}>{p.title}</a>)}
              {CONTACTS.map((c) => <a key={c.label} href={c.href} className="gk-uline" {...externalProps(c.href)}>{c.label}</a>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
