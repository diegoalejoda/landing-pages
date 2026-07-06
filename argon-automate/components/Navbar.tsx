"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mark, Wordmark } from "./Logo";
import { EASE } from "@/lib/motion";
import { openChat } from "./ChatTrigger";

const LINKS = [
  { label: "Soluciones", href: "#soluciones" },
  { label: "Antes y después", href: "#transformacion" },
  { label: "Cómo trabajamos", href: "#proceso" },
  { label: "Preguntas", href: "#faq" },
  { label: "Contacto", href: "#contacto" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4"
    >
      <nav
        className={`mt-3 flex w-full max-w-shell items-center justify-between rounded-xl px-4 transition-all duration-500 sm:px-5 ${
          scrolled
            ? "border border-[var(--hairline-strong)] bg-[rgba(8,8,10,0.72)] py-2.5 backdrop-blur-xl shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)]"
            : "border border-transparent bg-transparent py-4"
        }`}
      >
        <a href="#top" className="flex items-center gap-2.5" aria-label="ARGON.automate inicio">
          <Mark size={scrolled ? 24 : 28} className="transition-all duration-500" />
          <Wordmark className="text-[1.05rem]" />
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative text-sm text-muted transition-colors hover:text-ink"
            >
              {l.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-argon transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button onClick={openChat} className="btn btn-primary hidden sm:inline-flex !py-2.5 !text-sm">
            Hablar con ARGON
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--hairline-strong)] md:hidden"
            aria-label="Menú"
            aria-expanded={open}
          >
            <div className="flex flex-col gap-1">
              <span
                className={`h-px w-4 bg-ink transition-all ${open ? "translate-y-[3px] rotate-45" : ""}`}
              />
              <span
                className={`h-px w-4 bg-ink transition-all ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
              />
            </div>
          </button>
        </div>
      </nav>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-[72px] max-h-[80vh] w-[calc(100%-2rem)] max-w-shell overflow-y-auto rounded-xl border border-[var(--hairline-strong)] bg-[rgba(8,8,10,0.96)] p-4 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm text-muted transition-colors hover:bg-white/5 hover:text-ink"
              >
                {l.label}
              </a>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                openChat();
              }}
              className="btn btn-primary mt-2 justify-center"
            >
              Hablar con ARGON
            </button>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}
