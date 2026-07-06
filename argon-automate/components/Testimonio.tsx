"use client";

import Reveal from "./Reveal";

export default function Testimonio() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div className="red-halo left-1/2 top-1/2 h-[360px] w-[560px] -translate-x-1/2 -translate-y-1/2 opacity-20" />
      <div className="relative mx-auto max-w-shell px-5">
        <Reveal className="mx-auto max-w-4xl text-center">
          <span
            className="block font-display text-7xl leading-none text-argon/30"
            aria-hidden
          >
            “
          </span>
          <blockquote className="-mt-6 font-display text-2xl font-medium leading-[1.3] tracking-[-0.01em] text-ink sm:text-[2.1rem]">
            Pasamos de perseguir mensajes en cinco apps distintas a tener{" "}
            <span className="text-argon">una sola pantalla</span> donde vemos
            cada cliente, su estado y qué sigue. El equipo dejó de apagar
            incendios y empezó a vender.
          </blockquote>

          <div className="mt-9 flex items-center justify-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--hairline-strong)] bg-panel font-display text-sm font-semibold text-argon">
              MR
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-ink">Mariana Restrepo</p>
              <p className="font-mono text-xs text-faint">
                Directora de Operaciones · Distribuidora médica
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
