import { useEffect, useState } from "react";

interface ScrambleTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

export function ScrambleText({ text, className = "", delay = 0 }: ScrambleTextProps) {
  const [displayChars, setDisplayChars] = useState<string[]>(() => text.split(""));

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setDisplayChars(text.split(""));
      return;
    }

    let frame = 0;
    let rafId: number;
    const letters = text.split("");
    const revealFrame = letters.map((char, i) =>
      char === " " ? 0 : 8 + i * 2,
    );
    const maxFrame = Math.max(...revealFrame) + 8;

    const startTimeout = setTimeout(() => {
      const tick = () => {
        frame += 1;
        setDisplayChars(
          letters.map((char, i) => {
            if (char === " ") return " ";
            if (frame >= revealFrame[i]) return char;
            return randomChar();
          }),
        );

        if (frame < maxFrame) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplayChars(letters);
        }
      };
      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(startTimeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span className={className} aria-label={text}>
      {displayChars.map((char, i) => (
        <span key={i} aria-hidden="true">
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}
