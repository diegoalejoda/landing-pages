"use client";

import { ReactNode, useRef } from "react";

/**
 * A card that tracks the cursor with a soft red glow.
 * Keeps the existing `.card` look and adds a premium hover interaction.
 */
export default function SpotlightCard({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} id={id} onMouseMove={onMove} className={`card spotlight ${className}`}>
      <span className="spotlight__glow" aria-hidden />
      <div className="spotlight__content">{children}</div>
    </div>
  );
}
