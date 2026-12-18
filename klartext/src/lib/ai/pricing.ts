/** API-Preise in USD je 1 Mio. Tokens (Stand der Implementierung, in docs/ki.md dokumentiert). */
export const MODEL_PRICES: Record<string, { input: number; output: number; cacheRead: number }> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01 },
  "claude-fable-5-2": { input: 8, output: 40, cacheRead: 0.2 },
};

export const AVAILABLE_MODELS = Object.keys(MODEL_PRICES);

export function costMicros(
  model: string,
  usage: { input: number; output: number; cacheRead?: number; cacheWrite?: number },
): number {
  const p = MODEL_PRICES[model] ?? MODEL_PRICES["claude-opus-5-5"];
  const usd =
    (usage.input * p.input + usage.output * p.output + (usage.cacheRead ?? 0) * p.cacheRead + (usage.cacheWrite ?? 0) * p.input * 1.25) /
    1_000_000;
  return Math.round(usd * 1_000_000);
}
