"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Reveal from "./Reveal";

type Metric = {
  prefix?: string;
  value: number;
  decimals?: number;
  suffix: string;
  label: string;
};

const METRICS: Metric[] = [
  { prefix: "−", value: 68, suffix: "%", label: "Horas operativas recuperadas al mes" },
  { value: 3.4, decimals: 1, suffix: "×", label: "Más rápido el seguimiento a prospectos" },
  { value: 100, suffix: "%", label: "Trazabilidad de cada lead que entra" },
  { value: 0, suffix: "", label: "Datos perdidos entre herramientas" },
];

function useCountUp(target: number, decimals: number, run: boolean, ms = 1400) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (target === 0) {
      setN(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const p = Math.min((now - start) / ms, 1);
      setN(target * ease(p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, decimals, run, ms]);
  return n.toFixed(decimals);
}

function Stat({ m }: { m: Metric }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const display = useCountUp(m.value, m.decimals ?? 0, inView);

  return (
    <div ref={ref} className="px-2 text-center sm:px-6">
      <div className="stat-num font-display text-5xl font-semibold tracking-[-0.03em] text-ink sm:text-6xl">
        {m.prefix}
        {display}
        <span className="text-argon">{m.suffix}</span>
      </div>
      <p className="mx-auto mt-3 max-w-[15rem] text-sm leading-snug text-muted">
        {m.label}
      </p>
    </div>
  );
}

export default function Metricas() {
  return (
    <section className="relative border-y border-[var(--hairline)] bg-[#0a0a0c] py-20 sm:py-24">
      <div className="red-halo left-1/2 top-1/2 h-[260px] w-[680px] -translate-x-1/2 -translate-y-1/2 opacity-20" />
      <div className="relative mx-auto max-w-shell px-5">
        <Reveal className="mb-14 text-center">
          <p className="eyebrow mb-4">
            <span className="dot">/</span> Impacto medible
          </p>
          <h2 className="display-balance mx-auto max-w-2xl font-display text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:text-3xl">
            No prometemos magia. Ordenamos la operación{" "}
            <span className="text-faint">y los números se mueven.</span>
          </h2>
        </Reveal>

        <div className="grid grid-cols-2 gap-y-12 sm:grid-cols-4 sm:divide-x sm:divide-[var(--hairline)]">
          {METRICS.map((m) => (
            <Stat key={m.label} m={m} />
          ))}
        </div>
      </div>
    </section>
  );
}
