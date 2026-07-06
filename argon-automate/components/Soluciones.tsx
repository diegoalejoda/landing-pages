"use client";

import Reveal, { RevealGroup, RevealItem } from "./Reveal";
import { ReactNode } from "react";
import { SOLUTIONS } from "@/lib/solutions";
import SpotlightCard from "./SpotlightCard";

/* ---------- per-module mini visualizations ---------- */

const VizFrame = ({ children }: { children: ReactNode }) => (
  <div className="relative mb-6 h-28 overflow-hidden rounded-lg border border-[var(--hairline)] bg-[#0b0b0e]">
    <div className="grid-field absolute inset-0 opacity-40" />
    {children}
  </div>
);

function VizCRM() {
  return (
    <VizFrame>
      <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full">
        {[0, 1, 2].map((i) => (
          <g key={i} style={{ animation: `pulse-soft ${3 + i * 0.4}s ease-in-out infinite` }}>
            <rect x="18" y={20 + i * 26} width="70" height="16" rx="4" fill="#16161a" stroke="rgba(255,255,255,0.1)" />
            <circle cx="28" cy={28 + i * 26} r="3.5" fill="#FF2D2D" />
            <rect x="38" y={26 + i * 26} width="40" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
            <path d={`M88 ${28 + i * 26} H120`} stroke="#FF2D2D" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.6" />
          </g>
        ))}
        <rect x="120" y="34" width="62" height="46" rx="6" fill="#121216" stroke="rgba(255,45,45,0.35)" />
        <rect x="130" y="44" width="40" height="4" rx="2" fill="#FF2D2D" />
        <rect x="130" y="54" width="30" height="3" rx="1.5" fill="rgba(255,255,255,0.2)" />
        <rect x="130" y="62" width="36" height="3" rx="1.5" fill="rgba(255,255,255,0.15)" />
      </svg>
    </VizFrame>
  );
}

function VizFunnel() {
  return (
    <VizFrame>
      <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={30 + i * 8}
            y={20 + i * 18}
            width={140 - i * 16}
            height="12"
            rx="3"
            fill="#16161a"
            stroke="rgba(255,255,255,0.1)"
          />
        ))}
        <circle r="3.5" fill="#FF2D2D">
          <animateMotion dur="3.2s" repeatCount="indefinite" path="M36 26 L40 44 L48 62 L56 80" />
          <animate attributeName="opacity" values="0;1;1;0" dur="3.2s" repeatCount="indefinite" />
        </circle>
      </svg>
    </VizFrame>
  );
}

function VizAutomation() {
  return (
    <VizFrame>
      <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full" fill="none">
        <path d="M30 56 H80 M80 56 C100 56 100 30 120 30 M80 56 C100 56 100 82 120 82" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
        <path d="M30 56 H80" stroke="#FF2D2D" strokeWidth="1.6" pathLength={1000} strokeDasharray="200 800" style={{ animation: "dash-travel 2.6s linear infinite" }} />
        <circle cx="30" cy="56" r="6" fill="#FF2D2D" />
        <rect x="118" y="22" width="52" height="16" rx="4" fill="#121216" stroke="rgba(255,45,45,0.4)" />
        <rect x="118" y="74" width="52" height="16" rx="4" fill="#121216" stroke="rgba(255,255,255,0.12)" />
        <circle cx="124" cy="30" r="2.6" fill="#FF2D2D"><animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" /></circle>
        <circle cx="80" cy="56" r="4" fill="#16161a" stroke="#FF2D2D" />
      </svg>
    </VizFrame>
  );
}

function VizApp() {
  return (
    <VizFrame>
      <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full">
        {[
          [60, 20], [108, 20], [60, 56], [108, 56],
        ].map(([x, y], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width="38"
            height="30"
            rx="5"
            fill="#16161a"
            stroke="rgba(255,255,255,0.1)"
            style={{ animation: `pulse-soft ${2.6 + i * 0.5}s ease-in-out infinite` }}
          />
        ))}
        <rect x="60" y="20" width="38" height="4" rx="2" fill="#FF2D2D" />
        <rect x="108" y="56" width="38" height="4" rx="2" fill="#FF2D2D" />
      </svg>
    </VizFrame>
  );
}

function VizLanding() {
  return (
    <VizFrame>
      <svg viewBox="0 0 200 112" className="absolute inset-0 h-full w-full">
        <rect x="64" y="16" width="72" height="80" rx="6" fill="#121216" stroke="rgba(255,255,255,0.1)" />
        <rect x="72" y="24" width="40" height="6" rx="2" fill="#FF2D2D" />
        <rect x="72" y="36" width="56" height="4" rx="2" fill="rgba(255,255,255,0.18)" />
        <rect x="72" y="44" width="48" height="4" rx="2" fill="rgba(255,255,255,0.12)" />
        <rect x="72" y="58" width="30" height="10" rx="3" fill="#FF2D2D">
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2.4s" repeatCount="indefinite" />
        </rect>
        <rect x="72" y="76" width="56" height="12" rx="3" fill="#16161a" stroke="rgba(255,255,255,0.08)" />
      </svg>
    </VizFrame>
  );
}

/* ---------- id -> visualization ---------- */

const VIZ: Record<string, () => ReactNode> = {
  crm: VizCRM,
  embudos: VizFunnel,
  automatizaciones: VizAutomation,
  apps: VizApp,
  landing: VizLanding,
};

export default function Soluciones() {
  return (
    <section id="soluciones" className="relative py-28 sm:py-36">
      <div className="red-halo left-[40%] top-0 h-[300px] w-[420px] opacity-30" />
      <div className="mx-auto max-w-shell px-5">
        <Reveal>
          <p className="eyebrow mb-6">
            <span className="dot">/</span> Soluciones · {SOLUTIONS.length} módulos
          </p>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="display-balance max-w-2xl font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] sm:text-5xl">
            Construimos lo que tu operación{" "}
            <span className="text-argon">realmente</span> necesita.
          </h2>
        </Reveal>

        <RevealGroup className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.09}>
          {SOLUTIONS.map(({ id, n, title, desc }) => {
            const Viz = VIZ[id];
            return (
              <RevealItem key={id} className="h-full">
                <SpotlightCard id={`sol-${id}`} className="group h-full scroll-mt-28 p-6">
                  {Viz && <Viz />}
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-argon">{n}</span>
                    <div className="h-px flex-1 bg-[var(--hairline)]" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-medium text-ink">{title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{desc}</p>
                </SpotlightCard>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
