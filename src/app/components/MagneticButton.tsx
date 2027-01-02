import { useRef } from "react";
import { motion, useMotionValue, useSpring, type TargetAndTransition } from "motion/react";
import type { ReactNode, MouseEvent } from "react";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  strength?: number;
  whileHover?: TargetAndTransition;
  whileTap?: TargetAndTransition;
}

export function MagneticButton({
  children,
  className = "",
  style,
  onClick,
  href,
  target,
  rel,
  strength = 0.35,
  whileHover,
  whileTap,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 15, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 200, damping: 15, mass: 0.3 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    const maxOffset = 10;
    x.set(Math.max(-maxOffset, Math.min(maxOffset, relX * strength)));
    y.set(Math.max(-maxOffset, Math.min(maxOffset, relY * strength)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const Component = href ? motion.a : motion.button;

  return (
    <Component
      ref={ref as any}
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={whileHover}
      whileTap={whileTap}
      style={{ x: springX, y: springY, ...style }}
      className={className}
    >
      {children}
    </Component>
  );
}
