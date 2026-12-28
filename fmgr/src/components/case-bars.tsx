import { change, num } from "@/config/case-ulbrich";
/** Zwei Balken, beide beginnen bei null. Werte stehen als Text daneben. */
export function Bars({ title, before, after, labels }: { title: string; before: number; after: number; labels: readonly [string, string] }) {
  const max = Math.max(before, after, 1);
  return (
    <figure className="balken">
      <figcaption style={{ margin: 0, fontSize: "1.05rem" }}><strong>{title}</strong> {change(before, after)}</figcaption>
      {[[labels[0], before, ""], [labels[1], after, "neu"]].map(([l, v, c]) => (
        <div key={l as string} className={`bz ${c}`}>
          <div className="bw"><span>{l}</span><b>{num(v as number)}</b></div>
          <div className="spur" aria-hidden="true"><div className="fuell" style={{ width: `${((v as number) / max) * 100}%` }} /></div>
        </div>
      ))}
    </figure>
  );
}
