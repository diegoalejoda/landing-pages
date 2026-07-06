"use client";

import { motion } from "framer-motion";
import DataFlow from "./DataFlow";
import { EASE } from "@/lib/motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE },
  },
};

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-36 pb-24 sm:pt-44 lg:pb-32">
      {/* background field */}
      <div className="aurora z-0" aria-hidden />
      <div className="grid-field pointer-events-none absolute inset-0 z-0" />
      <div className="red-halo left-[14%] top-[18%] h-[420px] w-[420px] opacity-60" />
      <div className="red-halo right-[6%] bottom-[2%] h-[360px] w-[360px] opacity-40" />

      <div className="relative z-10 mx-auto grid max-w-shell grid-cols-1 items-center gap-14 px-5 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        {/* copy */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item} className="eyebrow mb-7 flex items-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-argon" />
            Custom software<span className="dot">.</span> Business automated
            <span className="dot">.</span>
          </motion.div>

          <h1 className="display-balance font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.4rem]">
            <motion.span variants={item} className="block text-ink">
              Tu empresa no necesita
            </motion.span>
            <motion.span variants={item} className="block text-faint">
              más herramientas.
            </motion.span>
            <motion.span variants={item} className="mt-3 block text-ink">
              Necesita un sistema
            </motion.span>
            <motion.span variants={item} className="block">
              <span className="text-ink">que </span>
              <span className="relative text-argon">
                funcione
                <span className="absolute -bottom-1 left-0 h-[3px] w-full bg-argon/40" />
              </span>
              <span className="text-ink">.</span>
            </motion.span>
          </h1>

          <motion.p
            variants={item}
            className="mt-8 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            Diseñamos embudos de venta, CRMs, automatizaciones, aplicaciones
            internas y experiencias digitales conectadas alrededor de cómo opera
            realmente tu empresa.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-wrap items-center gap-4">
            <a href="#contacto" className="btn btn-primary">
              Diagnosticar mi operación
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M3 8h9M8 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a href="#soluciones" className="btn btn-ghost">
              Ver soluciones
            </a>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-xs text-faint"
          >
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-argon" /> CRM + automatización
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-argon" /> Integraciones reales
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-argon" /> Construido a medida
            </span>
          </motion.div>
        </motion.div>

        {/* visualization */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
          className="relative"
        >
          <DataFlow />
        </motion.div>
      </div>
    </section>
  );
}
