"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import Reveal from "./Reveal";
import { EASE } from "@/lib/motion";

/* Each input tool exists in BOTH states — only its position changes, so the
   chips physically glide from chaos into an ordered column when you toggle.
   Coordinates are % of the panel. */
type Chip = {
  id: string;
  label: string;
  a: { x: number; y: number; r: number }; // antes (scattered)
  d: { x: number; y: number }; // después (ordered stack on the left)
};

const CHIPS: Chip[] = [
  { id: "anuncio", label: "Anuncio", a: { x: 8, y: 6, r: -7 }, d: { x: 4, y: 8 } },
  { id: "whatsapp", label: "WhatsApp", a: { x: 58, y: 12, r: 9 }, d: { x: 4, y: 30 } },
  { id: "form", label: "Formulario", a: { x: 14, y: 62, r: 6 }, d: { x: 4, y: 52 } },
  { id: "email", label: "Email", a: { x: 60, y: 66, r: -8 }, d: { x: 4, y: 74 } },
];

// chip center anchor in después, for drawing the connection lines (right edge ~ x+20)
const CORE = { x: 50, y: 50 };
const OUT = [
  { x: 84, y: 30, label: "CRM" },
  { x: 84, y: 70, label: "Dashboard" },
];

const ROWS = [
  { antes: "Mensajes sin responder a tiempo", despues: "Respuesta automática al instante" },
  { antes: "Excel y notas que se desactualizan", despues: "Una sola fuente de verdad" },
  { antes: "Leads que se enfrían y se pierden", despues: "Seguimiento que no deja escapar a nadie" },
  { antes: "Decisiones tomadas a ciegas", despues: "Dashboard en tiempo real" },
];

function Panel({ after }: { after: boolean }) {
  return (
    <div className="relative h-[340px] overflow-hidden rounded-xl border border-[var(--hairline)] bg-[#0a0a0c] sm:h-[400px]">
      <div className="grid-field absolute inset-0 opacity-40" />
      <AnimatePresence>
        {after && (
          <motion.div
            key="halo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="red-halo left-1/2 top-1/2 h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2"
          />
        )}
      </AnimatePresence>

      {/* connection lines — only in "después" */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        aria-hidden
      >
        <AnimatePresence>
          {after && (
            <motion.g
              key="wires"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {CHIPS.map((c, i) => (
                <motion.line
                  key={c.id}
                  x1={c.d.x + 17}
                  y1={c.d.y + 5}
                  x2={CORE.x}
                  y2={CORE.y}
                  stroke="#FF2D2D"
                  strokeWidth="0.5"
                  strokeOpacity="0.55"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.08, ease: EASE }}
                />
              ))}
              {OUT.map((o, i) => (
                <motion.line
                  key={o.label}
                  x1={CORE.x + 4}
                  y1={CORE.y}
                  x2={o.x}
                  y2={o.y + 4}
                  stroke="#FF2D2D"
                  strokeWidth="0.5"
                  strokeOpacity="0.55"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, delay: 0.45 + i * 0.1, ease: EASE }}
                />
              ))}
            </motion.g>
          )}
        </AnimatePresence>
      </svg>

      {/* input chips — glide between scattered and stacked */}
      {CHIPS.map((c) => (
        <motion.div
          key={c.id}
          className="absolute"
          initial={false}
          animate={{
            left: `${after ? c.d.x : c.a.x}%`,
            top: `${after ? c.d.y : c.a.y}%`,
            rotate: after ? 0 : c.a.r,
          }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs transition-colors duration-500 ${
              after
                ? "border-argon/40 bg-[#141418] text-ink"
                : "border-[var(--hairline-strong)] bg-[#141418] text-muted"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                after ? "bg-argon" : "bg-faint"
              }`}
            />
            {c.label}
          </span>
        </motion.div>
      ))}

      {/* chaos badges in "antes" */}
      <AnimatePresence>
        {!after && (
          <motion.div
            key="chaos"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0"
          >
            <span className="absolute left-[40%] top-[40%] -translate-x-1/2 rounded-full border border-[var(--hairline-strong)] bg-[#141418] px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint">
              Sin conexión
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* core + outputs in "después" */}
      <AnimatePresence>
        {after && (
          <>
            <motion.div
              key="core"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.5, ease: EASE }}
              // center via framer's own transform (x/y) so the animated `scale`
              // doesn't wipe out a Tailwind -translate-* class
              style={{ x: "-50%", y: "-50%" }}
              className="absolute left-1/2 top-1/2"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-argon/50 bg-[#141418] shadow-[0_0_30px_-6px_rgba(255,45,45,0.6)]">
                <svg width="22" height="22" viewBox="15 14 70 70" aria-hidden>
                  <path d="M50 20 L70 64 L62 64 L50 40 L38 64 L30 64 Z" fill="#FF2D2D" />
                  <path d="M50 60 L56 69 L50 78 L44 69 Z" fill="#FF2D2D" />
                </svg>
              </div>
            </motion.div>
            {OUT.map((o, i) => (
              <motion.div
                key={o.label}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.1, ease: EASE }}
                className="absolute"
                // y:"-50%" centers vertically; keeping it in framer's transform
                // so the animated `x` slide doesn't drop the vertical centering
                style={{ left: `${o.x - 6}%`, top: `${o.y}%`, y: "-50%" }}
              >
                <span className="inline-flex items-center gap-2 rounded-lg border border-argon/40 bg-[#141418] px-3 py-2 font-mono text-xs text-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-argon" />
                  {o.label}
                </span>
              </motion.div>
            ))}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AntesDespues() {
  const [after, setAfter] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-30% 0px -30% 0px" });

  // auto-toggle while on screen and not being hovered, so the morph is seen
  useEffect(() => {
    if (!inView || hovered) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (m.matches) return;
    const id = setInterval(() => setAfter((v) => !v), 3000);
    return () => clearInterval(id);
  }, [inView, hovered]);

  return (
    <section id="transformacion" ref={ref} className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-shell px-5">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* left: narrative + toggle */}
          <div>
            <Reveal>
              <p className="eyebrow mb-6">
                <span className="dot">/</span> Antes y después
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="display-balance font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
                <span className="text-ink">Las mismas herramientas.</span>{" "}
                <span className="text-faint">Una operación </span>
                <span className="text-argon">completamente distinta</span>
                <span className="text-faint">.</span>
              </h2>
            </Reveal>

            {/* segmented toggle */}
            <Reveal delay={0.1}>
              <div
                className="mt-9 inline-flex rounded-xl border border-[var(--hairline-strong)] bg-[#0b0b0e] p-1"
                role="tablist"
                aria-label="Antes o después"
              >
                {[
                  { k: false, label: "Antes" },
                  { k: true, label: "Después" },
                ].map((opt) => {
                  const active = after === opt.k;
                  return (
                    <button
                      key={opt.label}
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setAfter(opt.k);
                        setHovered(true);
                      }}
                      className={`relative rounded-lg px-6 py-2.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                        active ? "text-white" : "text-muted hover:text-ink"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="ad-pill"
                          className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#ff3a3a] to-[#e01414] shadow-[0_8px_24px_-10px_rgba(255,45,45,0.8)]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </Reveal>

            {/* transformation rows */}
            <Reveal delay={0.15}>
              <ul className="mt-10 space-y-px overflow-hidden rounded-xl border border-[var(--hairline)]">
                {ROWS.map((row) => (
                  <li
                    key={row.antes}
                    className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-[#0b0b0e] px-4 py-3.5 text-sm sm:gap-4 sm:px-5"
                  >
                    <span
                      className={`truncate transition-colors duration-500 ${
                        after ? "text-faint line-through" : "text-muted"
                      }`}
                    >
                      {row.antes}
                    </span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className={`shrink-0 transition-colors duration-500 ${
                        after ? "text-argon" : "text-faint"
                      }`}
                    >
                      <path
                        d="M3 8h9M8 4l4 4-4 4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className={`truncate text-right font-medium transition-colors duration-500 ${
                        after ? "text-ink" : "text-faint/60"
                      }`}
                    >
                      {row.despues}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* right: the morphing panel */}
          <Reveal
            delay={0.1}
            className="relative"
          >
            <div
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              <Panel after={after} />
              <p className="mt-4 text-center font-mono text-xs text-faint">
                {after
                  ? "Todo entra a un solo sistema conectado."
                  : "Herramientas sueltas. Información dispersa."}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
