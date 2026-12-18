/**
 * SEO-Landingpages. Themen basieren auf häufig gestellten, öffentlich diskutierten Fragen
 * (Recherche siehe docs/marketing.md). Keine Heilversprechen, keine erfundenen Zahlen.
 */
export interface Landing {
  category: string;
  topic: string;
  product: string;
  title: string; // <title>
  description: string; // Meta-Description
  h1: string;
  intro: string;
  problemHeading: string;
  problem: string[];
  analysisHeading: string;
  analysis: string[];
  faqs: { q: string; a: string }[];
  cta: string;
}

export const LANDINGS: Landing[] = [
  {
    category: "beziehung",
    topic: "partner-verhaelt-sich-anders",
    product: "relationship-check",
    title: "Partner verhält sich plötzlich anders? Situation einordnen | KLARTEXT",
    description:
      "Dein Partner wirkt distanziert, gereizt oder abwesend? Ordne die Veränderung mit einer KI-Analyse ein – mit mehreren Perspektiven und konkreten nächsten Schritten.",
    h1: "Dein Partner verhält sich plötzlich anders – und du weißt nicht, warum.",
    intro:
      "Kürzere Antworten, weniger Nähe, abgesagte Pläne: Wenn sich jemand verändert, den man gut zu kennen glaubte, sucht der Kopf sofort nach Erklärungen. Oft nach der schlimmsten.",
    problemHeading: "Warum dich das so beschäftigt",
    problem: [
      "Veränderungen in einer Beziehung sind selten eindeutig. Dasselbe Verhalten kann Stress im Job bedeuten, Unsicherheit, gesundheitliche Sorgen, unausgesprochenen Ärger – oder dass sich in der Beziehung etwas verschoben hat.",
      "Solange du nur rätst, drehen sich die Gedanken im Kreis. Hilfreicher ist es, die Situation geordnet anzuschauen: Was genau hat sich verändert, seit wann, und was wurde schon versucht?",
    ],
    analysisHeading: "So hilft dir der Beziehungs-Check",
    analysis: [
      "Du beantwortest Fragen zu eurer Situation. Die KI fasst sie zusammen, beschreibt erkennbare Kommunikationsmuster und stellt mehrere mögliche Erklärungen nebeneinander – ohne zu behaupten, die Gedanken deines Partners zu kennen.",
      "Die erste Einschätzung ist kostenlos. Die vollständige Analyse enthält zusätzlich emotionale Bedürfnisse auf beiden Seiten, nächste Schritte und konkrete Formulierungen für ein Gespräch.",
    ],
    faqs: [
      { q: "Kann die KI sagen, was mein Partner fühlt?", a: "Nein. Sie kennt nur deine Beschreibung. Sie zeigt mögliche Erklärungen und hilft dir, die richtigen Fragen zu stellen – die Antwort kann nur dein Partner geben." },
      { q: "Ersetzt das eine Paarberatung?", a: "Nein. Die Analyse kann dir helfen, Gedanken zu ordnen. Bei festgefahrenen Konflikten ist eine Paarberatung oft der bessere Weg." },
      { q: "Was kostet die vollständige Analyse?", a: "Die erste Einschätzung ist kostenlos. Den Preis der vollständigen Analyse siehst du vor dem Kauf – es ist eine Einmalzahlung ohne Abo." },
    ],
    cta: "Beziehungs-Check starten",
  },
  {
    category: "beziehung",
    topic: "partner-zieht-sich-zurueck",
    product: "relationship-check",
    title: "Partner zieht sich zurück: Was steckt dahinter? | KLARTEXT",
    description:
      "Wenn sich dein Partner emotional zurückzieht, gibt es viele mögliche Gründe. Eine KI-Analyse hilft dir, eure Situation einzuordnen und ein gutes Gespräch vorzubereiten.",
    h1: "Dein Partner zieht sich zurück. Was jetzt?",
    intro:
      "Weniger Gespräche, weniger Nähe, mehr Zeit allein oder am Handy. Rückzug fühlt sich oft wie Ablehnung an – ist es aber nicht immer.",
    problemHeading: "Rückzug hat viele Gesichter",
    problem: [
      "Manche Menschen ziehen sich zurück, wenn sie überfordert sind, Abstand brauchen oder mit einem eigenen Problem kämpfen. Andere, weil sie Konflikte vermeiden oder sich nicht gehört fühlen. Manchmal ist es ein Zeichen, dass die Beziehung Aufmerksamkeit braucht.",
      "Typisch ist ein Kreislauf: Eine Person zieht sich zurück, die andere fragt nach – und das Nachfragen verstärkt den Rückzug. Wer das Muster erkennt, kann es leichter durchbrechen.",
    ],
    analysisHeading: "Was du von der Analyse bekommst",
    analysis: [
      "Die KI betrachtet deine Beschreibung aus mehreren Blickwinkeln, benennt mögliche Muster zwischen euch und schlägt Gesprächseinstiege vor, die nicht nach Vorwurf klingen.",
    ],
    faqs: [
      { q: "Bedeutet Rückzug, dass er oder sie die Beziehung beenden will?", a: "Nicht unbedingt. Rückzug kann viele Ursachen haben. Die Analyse zeigt mögliche Erklärungen, eine sichere Antwort gibt es nur im Gespräch." },
      { q: "Werden meine Angaben gespeichert?", a: "Deine Eingaben werden verschlüsselt gespeichert, nur für deine Analyse verwendet und nach festen Fristen gelöscht. Details stehen in der Datenschutzerklärung." },
    ],
    cta: "Situation jetzt einordnen",
  },
  {
    category: "beziehung",
    topic: "nachrichten-analysieren",
    product: "message-decoder",
    title: "Nachrichten analysieren: Wie ist das gemeint? | KLARTEXT",
    description:
      "Unsicher, wie eine Nachricht deines Partners gemeint ist? Die KI-Analyse untersucht Tonalität, Wortwahl und Mehrdeutigkeiten und schlägt drei passende Antworten vor.",
    h1: "Du liest seine Nachricht zum fünften Mal – und bist dir immer noch nicht sicher.",
    intro:
      "„ok.“ Mit Punkt. Oder ohne Emoji. In Textnachrichten fehlen Stimme, Mimik und Kontext – genau deshalb entstehen so viele Missverständnisse.",
    problemHeading: "Warum Nachrichten so leicht missverstanden werden",
    problem: [
      "Kurze Antworten können Desinteresse bedeuten – oder einfach einen langen Arbeitstag. Wer verunsichert ist, liest oft die negativste Variante heraus.",
      "Ein zweiter Blick auf Wortwahl, Tonfall und Veränderungen im Gesprächsverlauf hilft, die Nachricht realistischer einzuordnen.",
    ],
    analysisHeading: "So funktioniert der Message Decoder",
    analysis: [
      "Du fügst die Nachricht oder einen Ausschnitt eures Chats ein, den du teilen möchtest, und beschreibst kurz den Kontext. Die KI zeigt dir mehrere mögliche Lesarten und was jeweils dafür spricht.",
      "In der vollständigen Analyse bekommst du drei Antwortvorschläge: locker, ehrlich und direkt oder einfühlsam.",
    ],
    faqs: [
      { q: "Darf ich Chatverläufe von anderen einfügen?", a: "Teile nur, was du teilen darfst, und ersetze Namen oder Nummern durch Platzhalter. Je weniger persönliche Daten, desto besser." },
      { q: "Weiß die KI, was die Person gemeint hat?", a: "Nein. Sie zeigt plausible Lesarten. Wenn du es sicher wissen willst, hilft am Ende nur nachfragen – dafür gibt es die Antwortvorschläge." },
    ],
    cta: "Nachricht analysieren",
  },
  {
    category: "dating",
    topic: "nachricht-verstehen",
    product: "message-decoder",
    title: "Dating-Nachricht verstehen: Interesse oder nicht? | KLARTEXT",
    description:
      "Er schreibt plötzlich kürzer, sie antwortet erst nach Stunden? Lass deine Dating-Nachrichten von der KI einordnen und erhalte drei Antwortideen in unterschiedlichen Stilen.",
    h1: "Interessiert oder nicht? Wenn du aus einer Dating-Nachricht nicht schlau wirst.",
    intro:
      "Nach dem Date war alles gut – und jetzt kommen nur noch kurze Antworten. Oder gar keine. Beim Dating wird jede Nachricht zum Rätsel.",
    problemHeading: "Was hinter kurzen Antworten stecken kann",
    problem: [
      "Zeitmangel, Nervosität, ein anderer Schreibstil oder tatsächlich nachlassendes Interesse – aus einzelnen Nachrichten lässt sich das selten sicher ablesen.",
      "Hilfreich ist der Vergleich innerhalb des Gesprächs: Hat sich der Ton verändert? Kommen noch Fragen zurück? Wer schlägt Treffen vor?",
    ],
    analysisHeading: "Was der Message Decoder für dich tut",
    analysis: [
      "Die KI vergleicht nur, was du bereitstellst, und zeigt dir mögliche Lesarten mit Begründung. Dazu drei Antwortvorschläge, die zu deinem Ziel passen – ohne Spielchen.",
    ],
    faqs: [
      { q: "Was kostet die Analyse?", a: "Die Kurzeinschätzung ist kostenlos. Die ausführliche Analyse mit Antwortvorschlägen gibt es als günstige Einmalzahlung, der Preis steht vor dem Kauf fest." },
      { q: "Ist das nicht Ghosting, wenn gar nichts mehr kommt?", a: "Möglich, aber nicht sicher. Die Analyse hilft dir einzuschätzen, ob eine Nachfrage sinnvoll ist und wie du sie formulieren kannst." },
    ],
    cta: "Dating-Nachricht verstehen",
  },
  {
    category: "dating",
    topic: "situationship-klarheit",
    product: "relationship-check",
    title: "Situationship: Was ist das zwischen uns? | KLARTEXT",
    description:
      "Mehr als Freundschaft, aber keine Beziehung? Ordne deine Situationship mit einer KI-Analyse ein und finde Worte für das Gespräch, das du schon lange führen willst.",
    h1: "Mehr als Freunde, aber keine Beziehung. Und jetzt?",
    intro:
      "Ihr schreibt jeden Tag, trefft euch regelmäßig – aber niemand spricht aus, was das eigentlich ist. Eine Situationship kann leicht sein. Oder ziemlich belastend.",
    problemHeading: "Warum Unklarheit so anstrengend ist",
    problem: [
      "Ohne klare Absprachen interpretiert jede Person die Verbindung auf ihre Weise. Erwartungen bleiben unausgesprochen, und die Angst, durch eine Frage alles kaputtzumachen, wächst.",
    ],
    analysisHeading: "So hilft dir die Analyse",
    analysis: [
      "Du beschreibst eure Situation. Die KI zeigt dir, welche Muster erkennbar sind, welche Bedürfnisse vielleicht zu kurz kommen und wie du das Gespräch über „Was sind wir?“ ruhig und ohne Druck beginnen kannst.",
    ],
    faqs: [
      { q: "Sagt mir die KI, ob ich bleiben oder gehen soll?", a: "Nein. Diese Entscheidung liegt bei dir. Die Analyse hilft dir, deine eigenen Bedürfnisse klarer zu sehen." },
    ],
    cta: "Klarheit gewinnen",
  },
  {
    category: "beziehung",
    topic: "red-flags-erkennen",
    product: "redflag-analyzer",
    title: "Red Flags erkennen: Ist das noch normal? | KLARTEXT",
    description:
      "Ist sein Verhalten eine Red Flag oder ein Missverständnis? Der RedFlag Analyzer ordnet deine Situation fair ein und zeigt Warnsignale und harmlose Erklärungen.",
    h1: "Ist das noch normal – oder eine Red Flag?",
    intro:
      "Ein Kommentar, der hängen bleibt. Eine Reaktion, die sich falsch anfühlt. Manchmal ist es ein Missverständnis. Manchmal ein Muster, das du ernst nehmen solltest.",
    problemHeading: "Nicht jede Red Flag ist eine – und manche werden übersehen",
    problem: [
      "Begriffe wie „toxisch“ oder „Gaslighting“ sind schnell zur Hand. Nicht jedes unangenehme Verhalten ist Manipulation. Gleichzeitig gibt es Verhalten, das Grenzen überschreitet, auch wenn es kleingeredet wird.",
      "Eine faire Einordnung stellt beides nebeneinander: mögliche harmlose Erklärungen und echte Warnsignale.",
    ],
    analysisHeading: "Was der RedFlag Analyzer prüft",
    analysis: [
      "Kommunikationsprobleme, Grenzüberschreitungen, Widersprüche, unfaire Muster, mögliche Missverständnisse und Warnsignale – mit Bezug auf deine Beschreibung und konkreten nächsten Schritten.",
      "Wenn du dich nicht sicher fühlst: Wende dich bitte direkt an die Polizei (110) oder an das Hilfetelefon Gewalt gegen Frauen (116 016) bzw. das Hilfetelefon Gewalt an Männern (0800 1239900).",
    ],
    faqs: [
      { q: "Kann die KI Manipulation sicher erkennen?", a: "Nein. Sie kann Hinweise einordnen und benennen, welche Informationen fehlen. Bei ernsten Sorgen sind Beratungsstellen die richtige Anlaufstelle." },
    ],
    cta: "Situation fair einordnen",
  },
  {
    category: "persoenlichkeit",
    topic: "persoenlichkeitstest",
    product: "personality-discovery",
    title: "Persönlichkeitstest mit KI-Auswertung | KLARTEXT",
    description:
      "Lerne deine Stärken, dein Konfliktverhalten und deinen Umgang mit Stress kennen. Ausführlicher Fragebogen mit persönlicher, nachvollziehbarer KI-Auswertung – ohne Diagnosen.",
    h1: "Wie tickst du eigentlich?",
    intro:
      "Warum reagierst du in Konflikten so, wie du reagierst? Was gibt dir Energie, was raubt sie dir? Personality Discovery hilft dir, Antworten zu finden.",
    problemHeading: "Mehr als ein Typ",
    problem: [
      "Viele Tests stecken Menschen in Schubladen. Persönlichkeit ist aber eine Mischung aus Tendenzen, die je nach Situation unterschiedlich stark sind.",
    ],
    analysisHeading: "Was du bekommst",
    analysis: [
      "Ein Profil in acht Bereichen: Stärken, blinde Flecken, Kommunikation, Konflikte, Stress, Entscheidungen, soziale Bedürfnisse und Entwicklungsmöglichkeiten. Jede Aussage bezieht sich auf deine Antworten.",
      "Wichtig: Es handelt sich um eine Selbsteinschätzung mit KI-Auswertung, nicht um einen wissenschaftlich validierten oder klinischen Test.",
    ],
    faqs: [
      { q: "Ist das ein psychologischer Test?", a: "Nein. Es ist ein Fragebogen zur Selbstreflexion. Er stellt keine Diagnosen und ersetzt keine psychologische Beratung." },
      { q: "Wie lange dauert der Fragebogen?", a: "Rechne mit etwa zehn Minuten, je nachdem, wie ausführlich du die offenen Fragen beantwortest." },
    ],
    cta: "Persönlichkeits-Check starten",
  },
  {
    category: "persoenlichkeit",
    topic: "immer-wieder-dieselben-muster",
    product: "personality-discovery",
    title: "Warum gerate ich immer wieder in dieselben Situationen? | KLARTEXT",
    description:
      "Immer wieder dieselben Konflikte, dieselben Enttäuschungen? Erkenne deine Muster mit einer ausführlichen Selbstreflexion und persönlicher KI-Auswertung – ohne Diagnosen.",
    h1: "Warum gerätst du immer wieder in dieselben Situationen?",
    intro:
      "Anderer Job, andere Beziehung – und doch fühlt sich etwas vertraut an. Wiederkehrende Muster zu erkennen, ist der erste Schritt, sie zu verändern.",
    problemHeading: "Muster sind kein Schicksal",
    problem: [
      "Oft haben Muster eine sinnvolle Geschichte: Sie haben uns irgendwann geholfen. Heute passen sie vielleicht nicht mehr zu dem, was wir wollen.",
    ],
    analysisHeading: "So hilft dir Personality Discovery",
    analysis: [
      "Der Fragebogen fragt nach deinem Verhalten in Konflikten, unter Stress und bei Entscheidungen – und nach der Situation, die sich bei dir wiederholt. Die Auswertung zeigt Zusammenhänge und konkrete Entwicklungsideen.",
    ],
    faqs: [
      { q: "Bekomme ich eine Diagnose?", a: "Nein. KLARTEXT stellt keine Diagnosen. Wenn dich etwas stark belastet, sprich bitte mit einer Ärztin, einem Arzt oder einer Beratungsstelle." },
    ],
    cta: "Eigene Muster entdecken",
  },
  {
    category: "glowup",
    topic: "persoenlicher-stil",
    product: "glowup-analyzer",
    title: "Persönlichen Stil finden: Dein Glow-up-Plan | KLARTEXT",
    description:
      "Finde deinen Stil: persönliche Outfit-Ideen, Farbberatung, Frisurenideen und eine realistische Pflegeroutine – als individueller Glow-up-Plan ohne Körperbewertung.",
    h1: "Dein Glow-up beginnt bei dir – nicht bei einem Ideal.",
    intro:
      "Du möchtest dich wohler in deiner Haut fühlen, morgens schneller fertig sein oder endlich wissen, welche Farben dir stehen? Der GlowUp Analyzer erstellt deinen persönlichen Plan.",
    problemHeading: "Warum Stilberatung persönlich sein muss",
    problem: [
      "Trends kommen und gehen. Was zählt, ist, was zu deinem Alltag, deinem Budget und deiner Persönlichkeit passt.",
    ],
    analysisHeading: "Was du bekommst",
    analysis: [
      "Stil-Profil, Outfit-Empfehlungen, Farbberatung, Frisurenideen, Pflegeroutine und eine abhakbare Glow-up-Checkliste. Ein Foto ist freiwillig. Es gibt keine Bewertung von Körper oder Attraktivität und keine medizinischen Aussagen.",
    ],
    faqs: [
      { q: "Muss ich ein Foto hochladen?", a: "Nein. Das Foto ist freiwillig. Wenn du eines hochlädst, wird es verschlüsselt zwischengespeichert und gelöscht, sobald dein Bericht erstellt ist – spätestens nach 72 Stunden." },
      { q: "Bekomme ich eine Bewertung meines Aussehens?", a: "Nein. Es gibt keine Noten und keine Körperbewertung – nur Ideen, die zu deinen Wünschen passen." },
    ],
    cta: "Glow-up-Plan erstellen",
  },
  {
    category: "leben",
    topic: "ziele-finden",
    product: "life-direction",
    title: "Ziele finden, die wirklich zu dir passen | KLARTEXT",
    description:
      "Du steckst fest und weißt nicht, wo du anfangen sollst? Life Direction erstellt deine Standortbestimmung, eine Prioritätenliste und einen realistischen 30-Tage-Plan.",
    h1: "Du willst etwas verändern, weißt aber nicht, wo du anfangen sollst?",
    intro:
      "Job, Geld, Beziehungen, Gewohnheiten – wenn überall ein bisschen etwas nicht stimmt, wirkt alles gleichzeitig zu groß. Life Direction hilft dir, Ordnung hineinzubringen.",
    problemHeading: "Warum es so schwer ist, anzufangen",
    problem: [
      "Zu viele Baustellen gleichzeitig führen oft dazu, dass man gar keine angeht. Prioritäten und kleine, konkrete Schritte machen den Unterschied.",
    ],
    analysisHeading: "Was du bekommst",
    analysis: [
      "Eine ehrliche Standortbestimmung, persönliche Entwicklungsmöglichkeiten, eine Prioritätenliste und einen 30-Tage-Plan, der zu der Zeit passt, die du wirklich hast.",
    ],
    faqs: [
      { q: "Ist das eine Finanz- oder Karriereberatung?", a: "Nein. Die Analyse gibt Orientierung. Für rechtliche, steuerliche oder finanzielle Entscheidungen ist eine Fachberatung sinnvoll." },
    ],
    cta: "Life-Check starten",
  },
];

export function findLanding(category: string, topic: string) {
  return LANDINGS.find((l) => l.category === category && l.topic === topic) ?? null;
}
