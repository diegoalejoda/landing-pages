"use client";

import Reveal, { RevealGroup, RevealItem } from "./Reveal";

const STEPS = [
  {
    n: "01",
    title: "Diagnóstico",
    desc: "Entendemos cómo funciona tu empresa hoy, dónde se pierde tiempo y dónde se pierden oportunidades.",
  },
  {
    n: "02",
    title: "Arquitectura",
    desc: "Diseñamos los flujos, pantallas, conexiones, automatizaciones y estructura del sistema.",
  },
  {
    n: "03",
    title: "Construcción",
    desc: "Desarrollamos la solución adaptada a la operación real del negocio.",
  },
  {
    n: "04",
    title: "Implementación",
    desc: "Conectamos el sistema, lo activamos y lo ajustamos con datos reales.",
  },
];

export default function Proceso() {
  return (
    <section id="proceso" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-shell px-5">
        <div className="grid grid-cols-1 gap-y-6 lg:grid-cols-[1fr_1.4fr] lg:gap-x-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Reveal>
              <p className="eyebrow mb-6">
                <span className="dot">/</span> Cómo trabajamos
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="display-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
                <span className="text-ink">No vendemos plantillas.</span>
                <br />
                <span className="text-faint">Construimos alrededor de tu empresa.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-md text-muted">
                Cuatro fases, una sola lógica: que la tecnología siga a la
                operación, y no al revés.
              </p>
            </Reveal>
          </div>

          <RevealGroup className="relative flex flex-col" stagger={0.14}>
            {STEPS.map((s, i) => (
              <RevealItem key={s.n}>
                <div className="group relative border-t border-[var(--hairline)] py-8 transition-colors duration-500 last:border-b hover:border-argon/40">
                  <div className="flex items-baseline gap-6">
                    <span className="font-display text-4xl font-semibold text-faint transition-colors duration-500 group-hover:text-argon sm:text-5xl">
                      {s.n}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-display text-2xl font-medium text-ink">
                        {s.title}
                      </h3>
                      <p className="mt-2 max-w-lg leading-relaxed text-muted">
                        {s.desc}
                      </p>
                    </div>
                    <span className="mt-2 hidden h-2 w-2 shrink-0 rounded-full bg-faint transition-colors duration-500 group-hover:bg-argon sm:block" />
                  </div>
                  {i < STEPS.length - 1 && (
                    <span className="absolute -bottom-px left-0 h-px w-0 bg-argon transition-all duration-700 group-hover:w-full" />
                  )}
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
