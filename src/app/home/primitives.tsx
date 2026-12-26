import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";

export const EXPO = [0.19, 1, 0.22, 1] as const;

export function NoiseReveal({ children, className }: { children: ReactNode; className?: string }) {
  const id = `noise${useId().replace(/:/g, "")}`;
  const ref = useRef<HTMLDivElement>(null);
  const matrix = useRef<SVGFEColorMatrixElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView || reduced) return;
    // Turbulence values cluster around .5, so sweeping the threshold from .8 to .1 covers the whole dissolve.
    const controls = animate(-0.8, -0.1, {
      duration: 1.5,
      ease: "easeInOut",
      onUpdate: (bias) =>
        matrix.current?.setAttribute("values", `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 40 0 0 0 ${bias * 40}`),
      onComplete: () => setDone(true),
    });
    return () => controls.stop();
  }, [inView, reduced]);

  const revealed = done || reduced;
  return (
    <div ref={ref} className={className} style={revealed ? undefined : { filter: `url(#${id})` }}>
      {!revealed && (
        <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
          <filter id={id} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" />
            <feColorMatrix ref={matrix} values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0" result="mask" />
            <feComposite in="SourceGraphic" in2="mask" operator="in" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}

export function LineReveal({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(" ").map((word, i) => (
          <span key={i} className="gk-word">
            <motion.span
              initial={reduced ? false : { y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, delay: delay + i * 0.08, ease: EXPO }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </span>
    </>
  );
}

interface PillProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  icon?: ReactNode;
}

export function Pill({ children, href, onClick, icon }: PillProps) {
  const content = (
    <>
      {children}
      {icon}
    </>
  );
  if (!href) return <button type="button" onClick={onClick} className="gk-pill">{content}</button>;
  return (
    <a href={href} className="gk-pill" {...externalProps(href)}>
      {content}
    </a>
  );
}

export function externalProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export function Marquee({ items, bracketed = false }: { items: string[]; bracketed?: boolean }) {
  return (
    <div className={`gk-marquee ${bracketed ? "is-bracketed" : ""}`}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1}>
          {items.map((item) => (
            <li key={item}>
              {bracketed && <i aria-hidden />}
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export function GridLines() {
  return (
    <div className="gk-lines" aria-hidden>
      {[25, 50, 75].map((left, i) => (
        <motion.span
          key={left}
          style={{ left: `${left}%` }}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.6, delay: i * 0.12, ease: EXPO }}
        />
      ))}
    </div>
  );
}

export function Logo() {
  return (
    <span className="gk-logo">
      <svg viewBox="0 0 32 40" aria-hidden>
        <rect width="32" height="40" rx="4" fill="#ece7e0" />
        <path d="M14 10H9.5A3.5 3.5 0 0 0 6 13.5v13A3.5 3.5 0 0 0 9.5 30H14v-9h-3.5M19 10v20M26.5 10 19 20l7.5 10" fill="none" stroke="#000" strokeWidth="2.6" />
      </svg>
      Gokhlesh
    </span>
  );
}
