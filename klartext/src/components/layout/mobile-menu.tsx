"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "../icons";

export function MobileMenu({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button type="button" className="btn-ghost btn-sm" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Menü schließen" : "Menü öffnen"} onClick={() => setOpen((o) => !o)}>
        <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
      </button>
      {open && (
        <nav id="mobile-nav" className="fixed inset-x-0 top-16 bottom-0 z-40 bg-ink/95 backdrop-blur-xl animate-fade-up">
          <ul className="container-x flex flex-col gap-1 py-6">
            {items.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={`block rounded-2xl px-4 py-3.5 text-lg ${pathname === i.href ? "bg-white/5 text-fg" : "text-muted"}`}>
                  {i.label}
                </Link>
              </li>
            ))}
            <li className="pt-4">
              <Link href="/analysen" className="btn-primary w-full">Analyse starten</Link>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
