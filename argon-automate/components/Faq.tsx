"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import Reveal, { RevealGroup, RevealItem } from "./Reveal";
import { EASE } from "@/lib/motion";

const FAQS = [
  {
    q: "¿Tengo que cambiar las herramientas que ya uso?",
    a: "No necesariamente. Conectamos lo que ya funciona — WhatsApp, tu hoja de cálculo, tu correo — y reemplazamos solo lo que te está frenando. El objetivo es ordenar, no obligarte a empezar de cero.",
  },
  {
    q: "¿Cuánto tarda en estar funcionando?",
    a: "Un primer sistema operativo suele estar en marcha en 3 a 6 semanas, según la complejidad. Empezamos por el flujo que más te duele y lo ampliamos desde ahí.",
  },
  {
    q: "¿Esto es una plantilla o se construye a la medida?",
    a: "Se construye alrededor de cómo opera tu empresa. Partimos de un diagnóstico real de tus procesos; no adaptamos tu negocio a un software genérico.",
  },
  {
    q: "¿Necesito un equipo técnico para mantenerlo?",
    a: "No. Entregamos el sistema funcionando, con la operación documentada y la capacitación para tu equipo. Si lo prefieres, nos quedamos dando soporte y evolución.",
  },
  {
    q: "¿Y si no sé exactamente qué necesito?",
    a: "Es lo más normal. Por eso empezamos con un diagnóstico: tú nos cuentas cómo trabajas hoy y nosotros te decimos qué se puede automatizar, ordenar o mejorar.",
  },
];

function Item({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[var(--hairline)]">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full items-center justify-between gap-6 py-6 text-left"
      >
        <span className="font-display text-lg font-medium text-ink transition-colors group-hover:text-argon sm:text-xl">
          {q}
        </span>
        <span
          className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
            open
              ? "border-argon/50 bg-argon/10"
              : "border-[var(--hairline-strong)] group-hover:border-argon/40"
          }`}
        >
          <span className="absolute h-[1.5px] w-3 rounded bg-argon" />
          <span
            className={`absolute h-3 w-[1.5px] rounded bg-argon transition-transform duration-300 ${
              open ? "scale-y-0" : "scale-y-100"
            }`}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 leading-relaxed text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Faq() {
  return (
    <section id="faq" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-shell px-5">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-[1fr_1.4fr] lg:gap-x-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Reveal>
              <p className="eyebrow mb-6">
                <span className="dot">/</span> Preguntas frecuentes
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="display-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
                <span className="text-ink">Lo que casi todos</span>
                <br />
                <span className="text-faint">nos preguntan primero.</span>
              </h2>
            </Reveal>
          </div>

          <RevealGroup className="flex flex-col border-t border-[var(--hairline)]" stagger={0.08}>
            {FAQS.map((f) => (
              <RevealItem key={f.q}>
                <Item q={f.q} a={f.a} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
