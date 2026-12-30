import { describe, expect, it } from "vitest";
import { ctaFuer, waLink, wege, zweiteCta } from "@/config/kontakt";
import { rechtsliste } from "@/config/rechtliches";
const leer = { legalName: "", represented: "", legalForm: "", street: "", city: "", email: "", phone: "", taxNumber: "", vatId: "", hosting: "", logDays: "" };
describe("Kontaktwege", () => {
  it("WhatsApp nur mit Ländervorwahl", () => { expect(waLink("+49 (0)151 000-0000")).toBe("https://wa.me/491510000000"); expect(waLink("0049 151 0000000")).toBe("https://wa.me/491510000000"); expect(waLink("0151 0000000")).toBeNull(); expect(waLink("")).toBeNull(); });
  it("zeigt keine leeren oder ungültigen Wege", () => { expect(wege({ email: "", phone: "", whatsapp: "" })).toHaveLength(0); expect(wege({ email: "a@test.example", phone: "", whatsapp: "123" }).map((w) => w[0])).toEqual(["mail"]); });
  it("Handlung passt zur Seite und die zweite ist eine andere", () => { expect(ctaFuer("/preise/").kurz).toBe("Paket finden"); expect(ctaFuer("/lokales-seo/").href).toBe("/seo-check/"); for (const p of ["/", "/preise/", "/seo-geo-optimierung/", "/support/"]) expect(zweiteCta(ctaFuer(p)).text).not.toBe(ctaFuer(p).text); });
});
it("Rechtscheckliste: ohne Angaben ist alles offen", () => { expect(rechtsliste(leer).filter((r) => r.ok)).toHaveLength(0); expect(rechtsliste({ ...leer, street: "x", city: "y" }).find((r) => /Anschrift/.test(r.was))!.ok).toBe(true); });
