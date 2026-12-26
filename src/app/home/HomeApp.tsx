import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { About, Contact, Faq, Footer, Header, Hero, Philosophy, Playground, Research, Stack, Story, Work } from "./sections";
import { Logo } from "./primitives";
import { useSmoothScroll } from "./scroll";
import "./home.css";

const SEEN_KEY = "gk-intro-seen";

export default function HomeApp() {
  const [loading, setLoading] = useState(
    () => !sessionStorage.getItem(SEEN_KEY) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [introDelay] = useState(loading ? 1 : 0.1);
  useSmoothScroll();

  useEffect(() => {
    document.title = "Gokhlesh Kumar | Senior Software Engineer";
    document.documentElement.classList.add("gk-html");
    window.scrollTo(0, 0);
    sessionStorage.setItem(SEEN_KEY, "1");
    const timer = setTimeout(() => setLoading(false), 900);
    return () => {
      clearTimeout(timer);
      document.documentElement.classList.remove("gk-html");
    };
  }, []);

  return (
    <div className="gk">
      <AnimatePresence>
        {loading && (
          <motion.div className="gk-loader" exit={{ clipPath: "inset(0 0 100% 0)" }} initial={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1] }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}><Logo /></motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Header />
      <main>
        <Hero delay={introDelay} />
        <Work />
        <About />
        <Stack />
        <Philosophy />
        <Story />
        <Research />
        <Playground />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
