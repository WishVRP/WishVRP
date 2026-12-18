import Link from "next/link";
import type { Product } from "@/db/schema";
import { euro } from "@/lib/format";
import { Icon } from "../icons";

const ACCENTS: Record<string, string> = {
  heart: "from-pink/30 to-violet/10 text-pink",
  message: "from-blue/30 to-violet/10 text-blue",
  sparkle: "from-pink/30 to-blue/10 text-pink",
  fingerprint: "from-violet/35 to-blue/10 text-violet-soft",
  compass: "from-blue/30 to-pink/10 text-blue",
  flag: "from-danger/30 to-violet/10 text-danger",
  stack: "from-violet/35 to-pink/10 text-violet-soft",
};

export function ProductIcon({ icon, className = "" }: { icon: string; className?: string }) {
  return (
    <span className={`grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br ${ACCENTS[icon] ?? ACCENTS.stack} ${className}`}>
      <Icon name={icon} className="h-6 w-6" />
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/analysen/${product.slug}/`} className="glass glass-hover group flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <ProductIcon icon={product.icon} />
        <span className="chip">{product.kind === "bundle" ? "Paket" : "Vorschau kostenlos"}</span>
      </div>
      <h3 className="mt-5 text-xl font-semibold">{product.name}</h3>
      <p className="text-sm text-subtle">{product.germanName}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{product.tagline}</p>
      <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
        <span className="text-sm">
          <span className="text-subtle">{product.kind === "bundle" ? "Paketpreis " : "Vollständig "}</span>
          <span className="font-semibold text-fg">{euro(product.priceCents)}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-violet-soft transition group-hover:gap-2">
          {product.kind === "bundle" ? "Ansehen" : "Starten"} <Icon name="arrow" className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
