"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import { Mark } from "./Logo";
import { EASE } from "@/lib/motion";
import { SOLUTIONS } from "@/lib/solutions";

const SECTORS = [
  "Finanzas",
  "Ropa / Moda",
  "Decoración",
  "Medicina / Salud",
  "Ecommerce",
  "Tecnología / Software",
  "Alimentos / Restaurantes",
  "Servicios profesionales",
  "Educación",
  "Inmobiliaria",
  "Otro…",
];

function Dropdown({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`flex w-full items-center justify-between rounded-lg border bg-[#0b0b0e] px-4 py-3 text-left text-sm transition-colors ${
          open ? "border-argon/50" : "border-[var(--hairline-strong)]"
        } ${value ? "text-ink" : "text-faint"}`}
      >
        {value || placeholder}
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="shrink-0 text-muted"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-lg border border-[var(--hairline-strong)] bg-[rgba(12,12,15,0.97)] p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          >
            {options.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  role="option"
                  aria-selected={value === s}
                  onClick={() => {
                    onChange(s);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 ${
                    value === s ? "text-argon" : "text-muted hover:text-ink"
                  }`}
                >
                  {s}
                  {value === s && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="shrink-0">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const SOLUCION_OPTIONS = [
  ...SOLUTIONS.map((s) => s.title),
  "Varias / No estoy seguro",
];

const fieldClass =
  "w-full rounded-lg border border-[var(--hairline-strong)] bg-[#0b0b0e] px-4 py-3 text-sm text-ink placeholder:text-faint transition-colors focus:border-argon/50 focus:outline-none";
const labelClass = "mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted";

const WEBHOOK_URL = process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL;

export default function Contacto() {
  const [sector, setSector] = useState("");
  const [otherSector, setOtherSector] = useState("");
  const [solucion, setSolucion] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);

  const isOther = sector === "Otro…";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;

    const fd = new FormData(e.currentTarget);
    const payload = {
      empresa: fd.get("empresa"),
      correo: fd.get("correo"),
      actividad: fd.get("actividad"),
      sector: isOther ? otherSector : sector,
      solucion,
      mensaje: fd.get("mensaje"),
      enviadoEn: new Date().toISOString(),
    };

    setSending(true);
    setError(false);
    try {
      if (!WEBHOOK_URL) throw new Error("Falta NEXT_PUBLIC_N8N_WEBHOOK_URL");
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSent(true);
    } catch (err) {
      console.error("No se pudo enviar el formulario:", err);
      setError(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contacto" className="relative overflow-hidden py-28 sm:py-40">
      <div className="red-halo left-1/2 top-[20%] h-[560px] w-[760px] -translate-x-1/2 opacity-50" />
      <div className="grid-field pointer-events-none absolute inset-0 opacity-25" />

      <div className="relative z-10 mx-auto max-w-shell px-5">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <div className="mb-7 flex justify-center">
              <Mark size={44} className="float-slow" />
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="display-balance font-display text-3xl font-semibold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
              <span className="text-ink">Tu empresa ya tiene procesos.</span>
              <br />
              <span className="text-faint">Ahora necesita que funcionen como </span>
              <span className="text-argon">sistema</span>
              <span className="text-faint">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Cuéntanos cómo opera hoy tu empresa y te diremos qué se puede
              automatizar, organizar o mejorar.
            </p>
          </Reveal>
        </div>

        {/* form card */}
        <Reveal delay={0.12} className="mx-auto mt-12 max-w-2xl">
          <div className="card relative overflow-hidden p-6 sm:p-9">
            <div className="absolute left-0 top-0 h-px w-full bg-gradient-to-r from-transparent via-argon/60 to-transparent" />

            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-argon/40 bg-[#121216] shadow-[0_0_30px_-6px_rgba(255,45,45,0.6)]">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-argon">
                      <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-medium text-ink">
                    Recibido. Vamos a analizarlo.
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-muted">
                    Un humano del equipo ARGON revisará tu operación y te
                    contactará con un diagnóstico concreto.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="mt-6 font-mono text-xs text-faint underline-offset-4 transition-colors hover:text-argon hover:underline"
                  >
                    Enviar otra respuesta
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={onSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="empresa" className={labelClass}>
                        Nombre de la empresa
                      </label>
                      <input id="empresa" name="empresa" required placeholder="Acme S.A." className={fieldClass} />
                    </div>
                    <div>
                      <label htmlFor="correo" className={labelClass}>
                        Correo de la empresa
                      </label>
                      <input id="correo" name="correo" type="email" required placeholder="hola@empresa.com" className={fieldClass} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="actividad" className={labelClass}>
                      ¿A qué se dedica tu empresa?
                    </label>
                    <input id="actividad" name="actividad" required placeholder="Ej: venta de equipos médicos a clínicas" className={fieldClass} />
                  </div>

                  <div>
                    <label className={labelClass}>Sector</label>
                    <Dropdown
                      value={sector}
                      onChange={setSector}
                      options={SECTORS}
                      placeholder="Selecciona un sector"
                      ariaLabel="Sector"
                    />
                  </div>

                  <AnimatePresence>
                    {isOther && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <label htmlFor="otro" className={labelClass}>
                          Especifica tu sector
                        </label>
                        <input
                          id="otro"
                          value={otherSector}
                          onChange={(e) => setOtherSector(e.target.value)}
                          placeholder="¿En qué sector opera tu empresa?"
                          className={fieldClass}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div>
                    <label className={labelClass}>¿Qué solución te interesa?</label>
                    <Dropdown
                      value={solucion}
                      onChange={setSolucion}
                      options={SOLUCION_OPTIONS}
                      placeholder="Selecciona una solución"
                      ariaLabel="Solución de interés"
                    />
                  </div>

                  <div>
                    <label htmlFor="mensaje" className={labelClass}>
                      ¿Qué te gustaría mejorar? <span className="text-faint">(opcional)</span>
                    </label>
                    <textarea
                      id="mensaje"
                      name="mensaje"
                      rows={3}
                      placeholder="Cuéntanos qué se siente lento, desordenado o manual hoy…"
                      className={`${fieldClass} resize-none`}
                    />
                  </div>

                  <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row sm:justify-between">
                    <p className="order-2 font-mono text-xs text-faint sm:order-1">
                      {error ? (
                        <span className="text-argon">
                          No se pudo enviar. Intenta de nuevo en un momento.
                        </span>
                      ) : (
                        "Sin compromisos. Sin soluciones genéricas."
                      )}
                    </p>
                    <button
                      type="submit"
                      disabled={sending}
                      className="btn btn-primary order-1 w-full justify-center sm:order-2 sm:w-auto disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sending ? "Enviando…" : "Diagnosticar mi operación"}
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8h9M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
