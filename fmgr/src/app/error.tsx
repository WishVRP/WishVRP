"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="seitenkopf dunkel" style={{ minHeight: "80vh" }}><div className="w"><h1>Hier ist etwas schiefgegangen</h1><p className="vor">Der Fehler liegt bei uns. Ein neuer Versuch hilft oft.</p><p className="reihe"><button className="knopf" onClick={reset}>Erneut versuchen</button></p></div></section>;
}
