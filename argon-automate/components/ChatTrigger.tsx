"use client";

import { ReactNode } from "react";

export const CHAT_EVENT = "argon:open-chat";

export function openChat() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CHAT_EVENT));
  }
}

export default function ChatTrigger({
  children,
  className = "",
  ariaLabel = "Hablar con ARGON",
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button type="button" onClick={openChat} className={className} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
