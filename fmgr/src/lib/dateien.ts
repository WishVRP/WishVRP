/** Annahme von Dateien: Endung und Inhalt müssen zusammenpassen. SVG und HTML sind ausgeschlossen, weil sie Skripte enthalten können. */
const arten: Record<string, { mime: string; echt: (b: Uint8Array) => boolean }> = {
  pdf: { mime: "application/pdf", echt: (b) => kopf(b, "%PDF-") },
  png: { mime: "image/png", echt: (b) => b[0] === 0x89 && kopf(b.subarray(1), "PNG") },
  jpg: { mime: "image/jpeg", echt: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  webp: { mime: "image/webp", echt: (b) => kopf(b, "RIFF") && kopf(b.subarray(8), "WEBP") },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", echt: (b) => kopf(b, "PK") },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", echt: (b) => kopf(b, "PK") },
  txt: { mime: "text/plain; charset=utf-8", echt: (b) => !b.includes(0) }, csv: { mime: "text/csv; charset=utf-8", echt: (b) => !b.includes(0) },
};
arten.jpeg = arten.jpg;
const kopf = (b: Uint8Array, s: string) => [...s].every((c, i) => b[i] === c.charCodeAt(0));
export const MAX_DATEI = 4_000_000;
export const erlaubt = ".pdf,.png,.jpg,.jpeg,.webp,.docx,.xlsx,.txt,.csv";
export function pruefeDatei(name: string, b: Uint8Array): { ok: true; name: string; mime: string } | { ok: false; fehler: string } {
  if (!b.length) return { ok: false, fehler: "Bitte wählen Sie eine Datei aus." };
  if (b.length > MAX_DATEI) return { ok: false, fehler: "Die Datei ist größer als 4 MB. Bitte verkleinern oder aufteilen." };
  const a = arten[name.split(".").pop()?.toLowerCase() ?? ""];
  if (!a) return { ok: false, fehler: "Dieses Format nehmen wir nicht an. Möglich sind PDF, PNG, JPG, WebP, DOCX, XLSX, TXT und CSV." };
  if (!a.echt(b)) return { ok: false, fehler: "Der Inhalt passt nicht zur Dateiendung. Bitte speichern Sie die Datei neu ab." };
  return { ok: true, mime: a.mime, name: name.replace(/[^\p{L}\p{N}._ -]/gu, "_").replace(/^\.+/, "_").slice(-150) };
}
