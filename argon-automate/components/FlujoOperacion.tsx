"use client";

import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Reveal from "./Reveal";
import { EASE } from "@/lib/motion";

const STEPS = [
  { t: "Cliente", tag: "ORIGEN", d: "Una persona con una necesidad real." },
  { t: "Anuncio / Landing page", tag: "CAPTA", d: "El primer contacto, diseñado para convertir." },
  { t: "Formulario o WhatsApp", tag: "ENTRADA", d: "El interés entra al sistema, no a un chat perdido." },
  { t: "CRM", tag: "ORDENA", d: "Cada prospecto, con su estado y su historia." },
  { t: "Automatización", tag: "ACTÚA", d: "Responde, clasifica y asigna sin intervención." },
  { t: "Equipo comercial", tag: "CIERRA", d: "Tu gente trabaja con foco, no buscando datos." },
  { t: "Dashboard", tag: "MIDE", d: "Lo que pasa en la operación, en tiempo real." },
  { t: "Decisión", tag: "RESULTADO", d: "Con datos claros, no a ciegas." },
];

function Step({ step, index }: { step: (typeof STEPS)[number]; index: number }) {
  const ref = useRef(null);
  const active = useInView(ref, { once: false, margin: "-45% 0px -45% 0px" });
  const left = index % 2 === 0;

  return (
    <div
      ref={ref}
      className="relative grid grid-cols-1 items-center lg:grid-cols-[1fr_auto_1fr] lg:gap-x-10"
    >
      {/* card */}
      <div
        className={`pl-16 lg:pl-0 ${
          left ? "lg:col-start-1 lg:text-right" : "lg:col-start-3"
        }`}
      >
        <motion.article
          initial={{ opacity: 0, y: 22 }}
          animate={active ? { opacity: 1, y: 0 } : { opacity: 0.55, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className={`card my-3 inline-block w-full max-w-sm p-5 transition-colors duration-500 lg:my-4 ${
            active ? "!border-[rgba(255,45,45,0.45)]" : ""
          }`}
          style={
            active
              ? { boxShadow: "0 24px 60px -34px rgba(255,45,45,0.5)" }
              : undefined
          }
        >
          <div className={`flex items-center gap-3 ${left ? "lg:flex-row-reverse" : ""}`}>
            <span className="font-mono text-xs text-argon">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="eyebrow text-[0.6rem]">{step.tag}</span>
          </div>
          <h3 className="mt-2 font-display text-lg font-medium text-ink">{step.t}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{step.d}</p>
        </motion.article>
      </div>

      {/* spine marker */}
      <div className="absolute left-[28px] top-1/2 -translate-x-1/2 -translate-y-1/2 lg:static lg:col-start-2 lg:translate-x-0 lg:translate-y-0">
        <div className="relative flex h-7 w-7 items-center justify-center">
          <span
            className={`absolute inset-0 rounded-full transition-all duration-500 ${
              active ? "bg-argon/25 scale-100" : "scale-0"
            }`}
          />
          <span
            className={`h-3 w-3 rounded-full border transition-all duration-500 ${
              active
                ? "border-argon bg-argon shadow-[0_0_16px_2px_rgba(255,45,45,0.7)]"
                : "border-[var(--hairline-strong)] bg-panel"
            }`}
          />
        </div>
      </div>

      <div className="hidden lg:block" />
    </div>
  );
}

export default function FlujoOperacion() {
  const flowRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: flowRef,
    offset: ["start 65%", "end 55%"],
  });
  const litHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="casos" className="relative overflow-hidden py-28 sm:py-36">
      <div className="grid-field pointer-events-none absolute inset-0 opacity-50" />
      <div className="red-halo left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 opacity-25" />

      <div className="relative mx-auto max-w-shell px-5">
        <div className="text-center">
          <Reveal>
            <p className="eyebrow mb-6">
              <span className="dot">/</span> El sistema
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="display-balance mx-auto max-w-3xl font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
              De procesos dispersos a una{" "}
              <span className="text-argon">operación conectada</span>.
            </h2>
          </Reveal>
        </div>

        {/* flow */}
        <div ref={flowRef} className="relative mx-auto mt-20 max-w-4xl">
          {/* spine base */}
          <div className="absolute bottom-0 left-[28px] top-0 w-px -translate-x-1/2 bg-[var(--hairline-strong)] lg:left-1/2" />
          {/* lit spine */}
          <motion.div
            style={{ height: litHeight }}
            className="absolute left-[28px] top-0 w-px -translate-x-1/2 bg-gradient-to-b from-argon via-argon to-transparent shadow-[0_0_12px_rgba(255,45,45,0.6)] lg:left-1/2"
          />
          {/* traveling pulse */}
          <motion.span
            style={{ top: litHeight }}
            className="absolute left-[28px] z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-argon shadow-[0_0_18px_4px_rgba(255,45,45,0.8)] lg:left-1/2"
          />

          <div className="relative flex flex-col gap-2 lg:gap-6">
            {STEPS.map((s, i) => (
              <Step key={s.t} step={s} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
