import { describe, expect, it } from "vitest";
import { decrypt, encrypt, hashPassword, readableCode, sha256, verifyPassword } from "@/lib/crypto";
import { sniffImage, validateAnswers } from "@/lib/analyses/validate";
import { normalizeCode } from "@/lib/payments/credits";
import type { Question } from "@/products/types";

describe("Verschlüsselung", () => {
  it("verschlüsselt und entschlüsselt (Roundtrip, Umlaute)", () => {
    const c = encrypt("Grüße – „Klartext“ 🚀");
    expect(c.startsWith("v1.")).toBe(true);
    expect(c).not.toContain("Grüße");
    expect(decrypt(c)).toBe("Grüße – „Klartext“ 🚀");
  });
  it("erkennt Manipulation (GCM-Tag)", () => {
    const parts = encrypt("geheim").split(".");
    parts[3] = Buffer.from("anders").toString("base64url");
    expect(() => decrypt(parts.join("."))).toThrow();
  });
  it("hasht Passwörter mit Salt und prüft sie", async () => {
    const h1 = await hashPassword("ein-langes-passwort");
    const h2 = await hashPassword("ein-langes-passwort");
    expect(h1).not.toBe(h2);
    expect(await verifyPassword("ein-langes-passwort", h1)).toBe(true);
    expect(await verifyPassword("falsch-falsch", h1)).toBe(false);
  });
  it("erzeugt lesbare Codes, die normalisiert gleich hashen", () => {
    const code = readableCode(3, 4);
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(sha256(normalizeCode(code.toLowerCase().replace(/-/g, " ")))).toBe(sha256(code));
  });
});

describe("Antwort-Validierung", () => {
  const qs: Question[] = [
    { id: "a", type: "single", label: "A", required: true, options: ["x", "y"] },
    { id: "b", type: "multi", label: "B", options: ["1", "2"] },
    { id: "c", type: "scale", label: "C", required: true },
    { id: "d", type: "longtext", label: "D", maxLength: 10 },
    { id: "e", type: "image", label: "E" },
  ];
  it("akzeptiert gültige Antworten und trimmt Text", () => {
    const r = validateAnswers(qs, { a: "x", b: ["1"], c: "4", d: "  hallo  ", fremd: "ignoriert" });
    expect(r.errors).toEqual({});
    expect(r.answers).toEqual({ a: "x", b: ["1"], c: 4, d: "hallo" });
  });
  it("meldet Pflichtfelder, unbekannte Optionen, Skalen und Länge", () => {
    const r = validateAnswers(qs, { a: "z", b: ["3"], c: 9, d: "x".repeat(11) });
    expect(Object.keys(r.errors).sort()).toEqual(["a", "b", "c", "d"]);
    expect(validateAnswers(qs, {}).errors.a).toBeTruthy();
  });
  it("erkennt Bildtypen anhand der Magic Bytes", () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0]);
    const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const fake = new TextEncoder().encode("<svg onload=alert(1)>....");
    expect(sniffImage(png)).toBe("image/png");
    expect(sniffImage(jpg)).toBe("image/jpeg");
    expect(sniffImage(fake)).toBeNull();
  });
});
