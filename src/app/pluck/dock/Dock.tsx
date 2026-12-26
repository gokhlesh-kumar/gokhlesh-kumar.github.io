import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { LINKS, NAV } from "../../home/content";
import "./dock.css";

const ART: Record<string, string> = { work: "apps", about: "now", stack: "s_tool", experience: "scan", contact: "chat" };

/** Phones: one floating bar for the menu and "Get in touch". The menu grows out of it, so everything stays under the thumb. */
export default function Dock({ goTo, img }: { goTo: (id: string) => void; img: (name: string) => string }) {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");
  const [small, setSmall] = useState(false);
  const [width, setWidth] = useState(0);
  const menu = useRef<HTMLButtonElement>(null);
  const touch = useRef<HTMLAnchorElement>(null);
  const from = useRef(0);
  const ending = here === "contact";

  /* Which section is on screen. The two pinned scenes use the whole screen, so there only the menu icon stays. */
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      let id = "", inScene = false;
      for (const n of NAV) {
        const r = document.getElementById(n.id)?.getBoundingClientRect();
        if (!r || r.top > innerHeight * 0.5 || r.bottom < innerHeight * 0.5) continue;
        id = n.id;
        inScene = (n.id === "work" && r.top < -80) || (n.id === "experience" && r.height > innerHeight * 2);
      }
      setHere(id);
      setSmall(inScene);
    };
    const queue = () => { frame ||= requestAnimationFrame(look); };
    look();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);

  /* The bar is as wide as its label */
  useEffect(() => {
    const el = touch.current!;
    const size = new ResizeObserver(() => setWidth(el.offsetWidth + 6));
    size.observe(el);
    return () => size.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const start = scrollY;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menu.current?.focus();
    };
    const scroll = () => { if (Math.abs(scrollY - start) > 24) setOpen(false); };
    addEventListener("keydown", key);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      removeEventListener("keydown", key);
      removeEventListener("scroll", scroll);
    };
  }, [open]);

  /* Swipe the bar up to open it, the menu down to close it */
  const swipe = {
    onTouchStart: (e: TouchEvent) => { from.current = e.touches[0].clientY; },
    onTouchEnd: (e: TouchEvent) => {
      const list = (e.target as Element).closest(".dock_l");
      if (list && list.scrollHeight > list.clientHeight + 1) return; // that swipe scrolls the menu
      const d = e.changedTouches[0].clientY - from.current;
      if (Math.abs(d) > 36) setOpen(d < 0);
    },
  };
  const visit = (id: string) => { setOpen(false); goTo(id); };

  return (
    <>
      <div className="dock_s" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
      <nav className="dock" aria-label="Menu" data-open={open} data-small={small && !open} style={{ "--cw": `${width}px` } as CSSProperties}>
        <div className="dock_c" {...swipe}>
          <div className="dock_b">
            <button ref={menu} type="button" className="dock_m" aria-expanded={open} aria-controls="pk-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
              <i /><i />
            </button>
            <a
              ref={touch}
              className="dock_t"
              href={LINKS.email}
              inert={small && !open ? "" : undefined}
              onClick={(e) => { if (ending) return; e.preventDefault(); visit("contact"); }}
            >
              {ending ? "Email me" : "Get in touch"}
            </a>
            <a className="dock_r" href={LINKS.resume} target="_blank" rel="noreferrer" inert={open ? undefined : ""}>Resume</a>
          </div>
          <ul id="pk-menu" className="dock_l" inert={open ? undefined : ""}>
            {NAV.map((n, i) => (
              <li key={n.id} style={{ "--n": i } as CSSProperties}>
                <button type="button" aria-current={here === n.id ? "true" : undefined} onClick={() => visit(n.id)}>
                  <img src={img(ART[n.id])} alt="" loading="lazy" width={56} height={56} />
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
