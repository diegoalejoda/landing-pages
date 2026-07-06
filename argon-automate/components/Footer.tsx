import { Mark, Wordmark } from "./Logo";
import ChatTrigger from "./ChatTrigger";

const COLS = [
  {
    title: "Soluciones",
    links: ["CRMs personalizados", "Embudos de venta", "Automatizaciones", "Aplicaciones internas"],
  },
  {
    title: "Empresa",
    links: ["Cómo trabajamos", "Casos", "Contacto"],
  },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-[var(--hairline)] py-16">
      <div className="mx-auto max-w-shell px-5">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-2">
            <div className="flex items-center gap-2.5">
              <Mark size={26} />
              <Wordmark className="text-[1.05rem]" />
            </div>
            <p className="eyebrow mt-4 text-[0.62rem]">
              Custom software<span className="dot">.</span> Business automated
              <span className="dot">.</span>
            </p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              Construimos el sistema operativo digital de tu empresa: a medida,
              conectado y hecho para funcionar.
            </p>
          </div>

          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-faint">
                {c.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {c.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-muted transition-colors hover:text-ink"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[var(--hairline)] pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-faint">
            © {new Date().getFullYear()} ARGON.automate — Todos los derechos reservados.
          </p>
          <ChatTrigger className="text-sm text-muted transition-colors hover:text-argon">
            Hablar con ARGON →
          </ChatTrigger>
        </div>
      </div>
    </footer>
  );
}
