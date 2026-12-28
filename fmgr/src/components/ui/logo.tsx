import { MARK, WORD } from "./logo-paths";
export function Logo({ className, claim }: { className?: string; claim?: boolean }) {
  return (
    <svg className={className} viewBox={claim ? "50 40 4400 1215" : "50 40 4400 1215"} aria-hidden="true" focusable="false">
      <path fill="var(--logo-zeichen, #D6FA53)" fillRule="evenodd" d={MARK} />
      <g transform={claim ? "translate(1380 30)" : "translate(1380 235)"}><path fill="currentColor" fillRule="evenodd" d={WORD} /></g>
      {claim && <text x="1412" y="1140" fontFamily="var(--display)" fontWeight="600" fontSize="292" textLength="3010" fill="currentColor">Webdesign · SEO · GEO</text>}
    </svg>
  );
}
