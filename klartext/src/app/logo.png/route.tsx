import { ImageResponse } from "next/og";

/** Raster-Logo (512×512) für Organization-Schema und Suchmaschinen. */
export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#080810" }}>
        <div style={{ width: 360, height: 360, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", backgroundImage: "linear-gradient(135deg, #548bff, #8657ff, #e76bce)" }}>
          <div style={{ width: 300, height: 300, borderRadius: 999, background: "#080810", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 120, height: 120, borderRadius: 999, backgroundImage: "linear-gradient(135deg, #548bff, #8657ff, #e76bce)" }} />
          </div>
        </div>
      </div>
    ),
    { width: 512, height: 512, headers: { "Cache-Control": "public, max-age=604800" } },
  );
}
