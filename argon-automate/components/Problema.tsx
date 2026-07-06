"use client";

import Reveal, { RevealGroup, RevealItem } from "./Reveal";
import SpotlightCard from "./SpotlightCard";

const PROBLEMS = [
  {
    n: "01",
    text: "Clientes que preguntan y nadie responde a tiempo.",
    icon: (
      <path
        d="M4 5h16v11H8l-4 4V5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
    ),
  },
  {
    n: "02",
    text: "Información perdida entre WhatsApp, Excel y notas.",
    icon: (
      <>
        <path d="M5 4h9l5 5v11H5z" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinejoin="round" />
        <path d="M14 4v5h5" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </>
    ),
  },
  {
    n: "03",
    text: "Procesos manuales que consumen horas todos los días.",
    icon: (
      <>
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" />
        <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </>
    ),
  },
  {
    n: "04",
    text: "Decisiones tomadas sin datos claros.",
    icon: (
      <>
        <path d="M4 19V5M4 19h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M8 15l3-4 3 2 4-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    ),
  },
];

export default function Problema() {
  return (
    <section className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-shell px-5">
        <Reveal>
          <p className="eyebrow mb-6">
            <span className="dot">/</span> El diagnóstico
          </p>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="display-balance max-w-3xl font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
            <span className="text-ink">Tu empresa no está lenta porque trabaje mucho.</span>{" "}
            <span className="text-faint">Está lenta porque trabaja desordenada.</span>
          </h2>
        </Reveal>

        <RevealGroup className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2" stagger={0.12}>
          {PROBLEMS.map((p) => (
            <RevealItem key={p.n} className="h-full">
              <SpotlightCard className="group h-full p-7 sm:p-8">
                <div className="flex items-start justify-between">
                  <span className="text-argon" aria-hidden>
                    <svg width="26" height="26" viewBox="0 0 24 24">
                      {p.icon}
                    </svg>
                  </span>
                  <span className="font-mono text-sm text-faint transition-colors group-hover:text-argon">
                    {p.n}
                  </span>
                </div>
                <p className="mt-10 max-w-sm text-lg leading-snug text-ink/90">
                  {p.text}
                </p>
                <div className="accent-line mt-7 w-12 origin-left scale-x-50 opacity-50 transition-transform duration-500 group-hover:scale-x-100" />
              </SpotlightCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
