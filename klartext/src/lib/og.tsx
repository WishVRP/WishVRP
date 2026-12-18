import { ImageResponse } from "next/og";

/**
 * Gemeinsames Open-Graph-Bild (1200×630) im KLARTEXT-Look.
 * Hinweis: style-Objekte werden hier von Satori zu einem PNG gerendert – sie landen nicht im HTML (CSP unberührt).
 */
export function ogImage({ eyebrow, title, footer }: { eyebrow: string; title: string; footer?: string }) {
  const size = title.length > 70 ? 54 : title.length > 45 ? 62 : 72;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#080810",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(134,87,255,0.55), transparent 45%), radial-gradient(circle at 75% 85%, rgba(231,107,206,0.35), transparent 40%), radial-gradient(circle at 10% 90%, rgba(84,139,255,0.25), transparent 40%)",
          color: "#f5f4fb",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundImage: "linear-gradient(135deg, #548bff, #8657ff, #e76bce)",
            }}
          >
            <div style={{ width: 46, height: 46, borderRadius: 999, background: "#080810", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 18, height: 18, borderRadius: 999, backgroundImage: "linear-gradient(135deg, #548bff, #e76bce)" }} />
            </div>
          </div>
          <div style={{ fontSize: 34, letterSpacing: 8, fontWeight: 700 }}>KLARTEXT</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 26, letterSpacing: 5, textTransform: "uppercase", color: "#a989ff" }}>{eyebrow}</div>
          <div style={{ fontSize: size, lineHeight: 1.1, fontWeight: 700, maxWidth: 1000 }}>{title}</div>
        </div>
        <div style={{ fontSize: 26, color: "#a7a5bd" }}>{footer ?? "Persönliche KI-Einschätzungen · kostenlose Vorschau · kein Abo"}</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" } },
  );
}
