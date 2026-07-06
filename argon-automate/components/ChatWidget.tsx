"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Logo";
import { CHAT_EVENT } from "./ChatTrigger";
import { EASE } from "@/lib/motion";

type Msg = { id: number; role: "argon" | "user"; text: string };

const WELCOME =
  "Hola, soy ARGON, el asistente de ARGON.automate. Cuéntame cómo opera tu empresa y te diré qué se puede automatizar, organizar o conectar. ¿En qué te ayudo?";

const SUGGESTIONS = [
  "¿Qué pueden automatizar?",
  "Quiero un CRM",
  "¿Cómo es el proceso?",
];

/**
 * Canned demo brain. Swap this single async function for a real LLM call later:
 *   const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages }) });
 *   return (await res.json()).reply;
 */
async function getReply(input: string): Promise<string> {
  const t = input.toLowerCase();
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));

  if (/(precio|costo|cuánto|cuanto|cobran|tarifa)/.test(t))
    return "Cada sistema se cotiza según tu operación: primero hacemos un diagnóstico gratuito y luego una propuesta a medida. Déjanos tus datos en el formulario de abajo y te damos una estimación concreta.";
  if (/(crm)/.test(t))
    return "Construimos CRMs a la medida de tu proceso de ventas: estados, seguimientos, asignación de equipo y reportes. Se conecta con WhatsApp, formularios y tus anuncios. ¿Quieres que lo aterricemos a tu caso?";
  if (/(whatsapp|wasap|chat)/.test(t))
    return "Sí: integramos WhatsApp con formularios, CRM y automatizaciones para que ningún prospecto se pierda y todo quede registrado. ¿Qué usas hoy para atender clientes?";
  if (/(proceso|trabajan|cómo|como funciona|empezar)/.test(t))
    return "Trabajamos en 4 fases: Diagnóstico → Arquitectura → Construcción → Implementación. Empezamos entendiendo tu operación real, no vendiendo plantillas. ¿Quieres agendar el diagnóstico?";
  if (/(automatiz)/.test(t))
    return "Automatizamos respuestas, clasificación de leads, asignación, seguimientos y reportes — todo lo que hoy consume horas manuales. ¿Qué tarea te quita más tiempo cada día?";
  return "Buena pregunta. Esto es una demo del asistente; muy pronto responderé en tiempo real. Mientras tanto, déjanos tus datos en el formulario de abajo y un humano del equipo te contacta con un diagnóstico.";
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { id: 0, role: "argon", text: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unseen, setUnseen] = useState(false);
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(CHAT_EVENT, onOpen);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(CHAT_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setUnseen(false);
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    const userMsg: Msg = { id: idRef.current++, role: "user", text: clean };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setTyping(true);
    const reply = await getReply(clean);
    setTyping(false);
    setMessages((m) => [...m, { id: idRef.current++, role: "argon", text: reply }]);
    if (!open) setUnseen(true);
  }

  return (
    <>
      {/* floating launcher */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <AnimatePresence>
          {open && (
            <motion.div
              key="panel"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.4, ease: EASE }}
              style={{ transformOrigin: "bottom right" }}
              className="flex h-[34rem] max-h-[78vh] w-[calc(100vw-2.5rem)] max-w-[24rem] flex-col overflow-hidden rounded-2xl border border-[var(--hairline-strong)] bg-[rgba(10,10,12,0.92)] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] backdrop-blur-2xl"
            >
              {/* header */}
              <div className="relative flex items-center gap-3 border-b border-[var(--hairline)] px-4 py-3.5">
                <div className="red-halo -left-6 -top-6 h-24 w-24 opacity-40" />
                <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(255,45,45,0.4)] bg-[#121216]">
                  <Mark size={18} />
                </div>
                <div className="relative flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-medium text-ink">ARGON</span>
                    <span className="flex items-center gap-1 font-mono text-[0.6rem] uppercase tracking-widest text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
                      en línea
                    </span>
                  </div>
                  <p className="font-mono text-[0.6rem] text-faint">Asistente virtual</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar chat"
                  className="relative flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-white/5 hover:text-ink"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              {/* messages */}
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
                {messages.map((m) => (
                  <Bubble key={m.id} msg={m} />
                ))}
                {typing && <Typing />}

                {messages.length === 1 && !typing && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full border border-[var(--hairline-strong)] px-3 py-1.5 text-xs text-muted transition-colors hover:border-argon/50 hover:text-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* input */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2 border-t border-[var(--hairline)] p-3"
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escribe tu mensaje…"
                  className="flex-1 bg-transparent px-2 text-sm text-ink placeholder:text-faint focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Enviar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-b from-[#ff3a3a] to-[#e01414] text-white shadow-[0_0_18px_-4px_rgba(255,45,45,0.7)] transition-opacity disabled:opacity-30"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M4 12l16-8-6 8 6 8z" fill="currentColor" />
                  </svg>
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* launcher button */}
        <motion.button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Cerrar chat" : "Hablar con ARGON"}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1, duration: 0.5, ease: EASE }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(255,45,45,0.45)] bg-[#0e0e11] shadow-[0_10px_40px_-8px_rgba(255,45,45,0.5)]"
        >
          <span className="absolute inset-0 rounded-full bg-argon/20 opacity-0 blur-md transition-opacity group-hover:opacity-100" />
          <span
            className="absolute inset-0 rounded-full border border-argon/30"
            style={{ animation: "halo-breathe 3s ease-in-out infinite" }}
          />
          <AnimatePresence mode="wait">
            {open ? (
              <motion.svg
                key="x"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                className="relative text-ink"
              >
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </motion.svg>
            ) : (
              <motion.span
                key="mark"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative"
              >
                <Mark size={26} />
              </motion.span>
            )}
          </AnimatePresence>

          {unseen && !open && (
            <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#0e0e11] bg-argon" />
          )}
        </motion.button>
      </div>
    </>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  const isArgon = msg.role === "argon";
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      className={`flex ${isArgon ? "justify-start" : "justify-end"}`}
    >
      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isArgon
            ? "rounded-tl-sm border border-[var(--hairline)] bg-[#16161a] text-ink/90"
            : "rounded-tr-sm bg-gradient-to-b from-[#ff3a3a] to-[#d81414] text-white"
        }`}
      >
        {msg.text}
      </div>
    </motion.div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-[var(--hairline)] bg-[#16161a] px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-argon"
            style={{ animation: `pulse-soft 1s ease-in-out ${i * 0.18}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}
