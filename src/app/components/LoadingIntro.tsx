import { motion, AnimatePresence } from "motion/react";

interface LoadingIntroProps {
  show: boolean;
}

export function LoadingIntro({ show }: LoadingIntroProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: "var(--bg-primary)" }}
        >
          <div className="flex items-center gap-1">
            {["G", "K"].map((letter, i) => (
              <motion.span
                key={letter}
                initial={{ opacity: 0, scale: 0.4, rotate: -15, y: 20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.15,
                  ease: [0.34, 1.56, 0.64, 1],
                }}
                className="gradient-text text-6xl sm:text-7xl font-bold"
              >
                {letter}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
