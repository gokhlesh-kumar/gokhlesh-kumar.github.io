import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "next-themes";
import { HashRouter, Routes, Route } from "react-router";
import PluckApp from "./app/pluck/PluckApp.tsx";
import "./styles/index.css";

const SaffronApp = lazy(() => import("./app/home/HomeApp.tsx"));
const TownApp = lazy(() => import("./app/TownApp.tsx"));
const ClassicApp = lazy(() => import("./app/ClassicApp.tsx"));

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <HashRouter>
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#08262d" }} />}>
        <Routes>
          <Route path="/" element={<PluckApp />} />
          <Route path="/saffron" element={<SaffronApp />} />
          <Route path="/town" element={<TownApp />} />
          <Route path="/classic" element={<ClassicApp />} />
        </Routes>
      </Suspense>
    </HashRouter>
  </ThemeProvider>,
);
