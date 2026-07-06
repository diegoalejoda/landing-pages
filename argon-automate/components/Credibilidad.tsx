"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Reveal from "./Reveal";
import { EASE } from "@/lib/motion";

const PAIRS = [
  { less: "Menos tareas manuales.", more: "Más control." },
  { less: "Menos fugas de ventas.", more: "Más seguimiento." },
  { less: "Menos desorden.", more: "Más velocidad operativa." },
  { less: "Menos decisiones a ciegas.", more: "Más datos reales." },
];

export default function Credibilidad() {
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    if (m.matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % PAIRS.length), 3200);
    return () => clearInterval(id);
  }, []);

  if (reduced) {
    return (
      <section className="relative py-28 sm:py-36">
        <div className="mx-auto max-w-shell px-5">
          <p className="eyebrow mb-10">
            <span className="dot">/</span> El resultado
          </p>
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {PAIRS.map((p) => (
              <div key={p.more}>
                <p className="font-display text-2xl text-faint">{p.less}</p>
                <p className="font-display text-3xl font-semibold text-ink">
                  {p.more}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden py-32 sm:py-44">
      <div className="red-halo left-1/2 top-1/2 h-[420px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-30" />
      <div className="relative mx-auto max-w-shell px-5 text-center">
        <Reveal>
          <p className="eyebrow mb-14">
            <span className="dot">/</span> El resultado
          </p>
        </Reveal>

        <div className="relative mx-auto flex min-h-[180px] max-w-3xl items-center justify-center sm:min-h-[230px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="absolute"
            >
              <p className="font-display text-3xl font-medium text-faint sm:text-5xl">
                {PAIRS[i].less}
              </p>
              <p className="mt-3 font-display text-4xl font-semibold tracking-[-0.02em] text-ink sm:text-7xl">
                {PAIRS[i].more.split("Más")[0]}
                <span className="text-argon">Más</span>
                {PAIRS[i].more.split("Más")[1]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2">
          {PAIRS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setI(idx)}
              aria-label={`Ver afirmación ${idx + 1}`}
              className="group h-2 rounded-full transition-all duration-500"
              style={{
                width: idx === i ? 28 : 8,
                background:
                  idx === i ? "var(--argon)" : "var(--hairline-strong)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
