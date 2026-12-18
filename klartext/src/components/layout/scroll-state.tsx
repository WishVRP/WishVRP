"use client";

import { useEffect } from "react";

/** Setzt data-scrolled am Header, damit er beim Scrollen dezent hinterlegt wird. */
export function ScrollState({ targetId }: { targetId: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const on = () => (el.dataset.scrolled = window.scrollY > 12 ? "1" : "0");
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [targetId]);
  return null;
}
