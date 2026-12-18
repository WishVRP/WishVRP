"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="container-x max-w-xl pt-40 text-center">
      <h1 className="text-3xl font-semibold">Da ist etwas schiefgelaufen.</h1>
      <p className="mt-3 text-muted">Bitte versuche es noch einmal. Deine Daten sind sicher.</p>
      <button onClick={reset} className="btn-primary mt-8">Erneut versuchen</button>
    </div>
  );
}
