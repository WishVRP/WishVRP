/** Strukturiertes Logging (JSON-Zeilen). Niemals Nutzereingaben oder Geheimnisse loggen. */
type Fields = Record<string, unknown>;

function write(level: "info" | "warn" | "error", event: string, fields?: Fields) {
  const line = JSON.stringify({ t: new Date().toISOString(), level, event, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else if (process.env.NODE_ENV !== "test") console.log(line);
}

export const log = {
  info: (e: string, f?: Fields) => write("info", e, f),
  warn: (e: string, f?: Fields) => write("warn", e, f),
  error: (e: string, f?: Fields) => write("error", e, f),
};
