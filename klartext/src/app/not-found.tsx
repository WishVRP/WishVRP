import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x max-w-xl pt-40 text-center">
      <p className="font-display text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-4 text-3xl font-semibold">Diese Seite gibt es nicht (mehr).</h1>
      <p className="mt-3 text-muted">Analysen sind nur über ihren persönlichen Link erreichbar und werden nach Ablauf der Speicherfrist gelöscht.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Zur Startseite</Link>
        <Link href="/analysen/" className="btn-secondary">Alle Analysen</Link>
        <Link href="/ratgeber/" className="btn-secondary">Ratgeber</Link>
        <Link href="/faq/" className="btn-ghost">Häufige Fragen</Link>
      </div>
    </div>
  );
}
