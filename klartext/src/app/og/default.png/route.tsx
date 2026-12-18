import { ogImage } from "@/lib/og";

export function GET() {
  return ogImage({ eyebrow: "Persönliche KI-Analysen", title: "Manchmal brauchst du einfach KLARTEXT." });
}
