"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";

type Node = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  lines: number;
  depth: number; // parallax factor
};

const NODES: Node[] = [
  { id: "ingest", x: 28, y: 54, w: 150, h: 66, label: "INGEST", lines: 2, depth: 1.4 },
  { id: "leads", x: 452, y: 40, w: 158, h: 70, label: "LEADS", lines: 3, depth: 1.1 },
  { id: "queue", x: 18, y: 322, w: 150, h: 66, label: "QUEUE", lines: 2, depth: 1.3 },
  { id: "rules", x: 458, y: 322, w: 156, h: 70, label: "RULES", lines: 2, depth: 1.0 },
];

// connection paths into the core and out to the dashboard
const LINKS = [
  { d: "M178 87 C 250 110, 250 200, 318 232", delay: 0 },
  { d: "M452 75 C 380 110, 380 200, 322 232", delay: 1.1 },
  { d: "M168 355 C 250 330, 250 300, 318 288", delay: 0.6 },
  { d: "M458 357 C 380 332, 380 300, 322 288", delay: 1.7 },
  { d: "M320 320 C 320 372, 320 372, 320 412", delay: 0.9 },
];

function Panel({ node }: { node: Node }) {
  const { x, y, w, h, label, lines } = node;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={9}
        fill="#121216"
        stroke="rgba(255,255,255,0.10)"
      />
      {/* header */}
      <rect x={x + 14} y={y + 14} width={36} height={4} rx={2} fill="#FF2D2D" />
      <circle cx={x + w - 16} cy={y + 18} r={3} fill="#FF2D2D">
        <animate
          attributeName="opacity"
          values="0.35;1;0.35"
          dur="2.6s"
          repeatCount="indefinite"
        />
      </circle>
      <text
        x={x + 56}
        y={y + 21}
        fill="#9a9aa2"
        fontFamily="var(--font-mono), monospace"
        fontSize="9"
        letterSpacing="2"
      >
        {label}
      </text>
      {/* content lines */}
      {Array.from({ length: lines }).map((_, i) => (
        <rect
          key={i}
          x={x + 14}
          y={y + 34 + i * 12}
          width={w - 28 - (i % 2) * 24}
          height={4}
          rx={2}
          fill="rgba(255,255,255,0.08)"
        />
      ))}
    </g>
  );
}

export default function DataFlow() {
  const wrap = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });

  const onMove = (e: React.MouseEvent) => {
    const r = wrap.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  const tx = useTransform(sx, (v) => v * 10);
  const ty = useTransform(sy, (v) => v * 10);
  const txCore = useTransform(sx, (v) => v * 4);
  const tyCore = useTransform(sy, (v) => v * 4);

  return (
    <div
      ref={wrap}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="relative w-full"
      aria-hidden
    >
      <div className="red-halo left-1/2 top-1/2 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2" />
      <motion.svg
        viewBox="0 0 640 470"
        className="relative w-full h-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      >
        <defs>
          <linearGradient id="wire" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF2D2D" stopOpacity="0" />
            <stop offset="50%" stopColor="#FF2D2D" stopOpacity="1" />
            <stop offset="100%" stopColor="#FF2D2D" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="coreGlow">
            <stop offset="0%" stopColor="#FF2D2D" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FF2D2D" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* base wires (faint) */}
        <g fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1.5">
          {LINKS.map((l, i) => (
            <path key={i} d={l.d} />
          ))}
        </g>

        {/* traveling light along wires */}
        <g fill="none" stroke="url(#wire)" strokeWidth="2" strokeLinecap="round">
          {LINKS.map((l, i) => (
            <path
              key={i}
              d={l.d}
              pathLength={1000}
              strokeDasharray="120 880"
              style={{
                animation: `dash-travel 3.4s linear ${l.delay}s infinite`,
              }}
            />
          ))}
        </g>

        {/* peripheral nodes with parallax */}
        <motion.g style={{ x: tx, y: ty }}>
          {NODES.map((n) => (
            <Panel key={n.id} node={n} />
          ))}
        </motion.g>

        {/* core */}
        <motion.g style={{ x: txCore, y: tyCore }}>
          <circle cx={320} cy={260} r={70} fill="url(#coreGlow)" />
          <g
            style={{
              transformOrigin: "320px 260px",
              animation: "pulse-soft 4s ease-in-out infinite",
            }}
          >
            <polygon
              points="320,206 366,233 366,287 320,314 274,287 274,233"
              fill="#141418"
              stroke="rgba(255,45,45,0.55)"
              strokeWidth="1.5"
            />
          </g>
          {/* mark inside core */}
          <g transform="translate(320 261) scale(1.05) translate(-50 -49)">
            <path d="M50 20 L70 64 L62 64 L50 40 L38 64 L30 64 Z" fill="#FF2D2D" />
            <path d="M50 60 L56 69 L50 78 L44 69 Z" fill="#FF2D2D" />
          </g>
        </motion.g>

        {/* dashboard / output panel */}
        <g>
          <rect
            x={236}
            y={412}
            width={168}
            height={50}
            rx={9}
            fill="#121216"
            stroke="rgba(255,255,255,0.10)"
          />
          <text
            x={252}
            y={432}
            fill="#9a9aa2"
            fontFamily="var(--font-mono), monospace"
            fontSize="9"
            letterSpacing="2"
          >
            DASHBOARD
          </text>
          {/* mini bars */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={252 + i * 24}
              y={448 - (i % 3) * 5}
              width={10}
              height={6 + (i % 3) * 5}
              rx={1.5}
              fill="#FF2D2D"
              opacity={0.85}
            >
              <animate
                attributeName="height"
                values={`${6 + (i % 3) * 5};${14 + (i % 3) * 4};${6 + (i % 3) * 5}`}
                dur={`${2.4 + i * 0.3}s`}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </g>
      </motion.svg>
    </div>
  );
}
