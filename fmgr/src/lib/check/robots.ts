/** Kleine robots.txt-Auswertung nach RFC 9309: längste passende Regel gewinnt, bei Gleichstand Allow. */
export function allowed(txt: string, agent: string, path: string): boolean {
  type G = { agents: string[]; rules: { allow: boolean; path: string }[] };
  const groups: G[] = [];
  let cur: G | null = null, open = false;
  for (const raw of txt.slice(0, 512_000).split(/\r\n|\r|\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(raw.replace(/#.*$/, ""));
    if (!m) continue;
    const key = m[1].toLowerCase(), v = m[2];
    if (key === "user-agent") {
      if (!cur || !open) { cur = { agents: [], rules: [] }; groups.push(cur); open = true; }
      cur.agents.push(v.toLowerCase());
    } else if ((key === "allow" || key === "disallow") && cur) { open = false; if (v) cur.rules.push({ allow: key === "allow", path: v }); }
  }
  const a = agent.toLowerCase();
  let hit = groups.filter((g) => g.agents.includes(a));
  if (!hit.length) hit = groups.filter((g) => g.agents.includes("*"));
  let best = -1, ok = true;
  for (const r of hit.flatMap((g) => g.rules)) if (matches(r.path, path) && (r.path.length > best || (r.path.length === best && r.allow))) { best = r.path.length; ok = r.allow; }
  return ok;
}

/** Platzhalter * und $ ohne reguläre Ausdrücke, damit fremde Muster keine Rechenzeit binden. */
function matches(pattern: string, path: string): boolean {
  const end = pattern.endsWith("$");
  const parts = (end ? pattern.slice(0, -1) : pattern).split("*");
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    if (end && i === parts.length - 1) return path.length - parts[i].length >= pos && path.endsWith(parts[i]);
    const at = path.indexOf(parts[i], pos);
    if (at < 0) return false;
    pos = at + parts[i].length;
  }
  return end ? pos === path.length : true;
}
