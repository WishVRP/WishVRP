/**
 * Ausgangskatalog (Seed). Nach dem ersten Seed werden Produkte, Preise, Fragen und
 * Systemprompts im Admin-Dashboard gepflegt – diese Datei ist nur der Startpunkt.
 */
import type { Question } from "./types";

export const PRICE_TIERS = {
  free: { label: "Kostenlose Vorschau", cents: 0 },
  small: { label: "Kleine Analyse", cents: 99 },
  standard: { label: "Standardanalyse", cents: 299 },
  extended: { label: "Erweiterte Analyse", cents: 399 },
  premium: { label: "Premiumanalyse", cents: 499 },
  bundle: { label: "Analysepaket", cents: 599 },
} as const;

export type PriceTier = keyof typeof PRICE_TIERS;

export interface CategorySeed {
  slug: string;
  name: string;
  description: string;
  sort: number;
}

export const CATEGORY_SEEDS: CategorySeed[] = [
  { slug: "beziehung", name: "Beziehung & Kommunikation", description: "Wenn sich zwischen euch etwas verändert hat.", sort: 1 },
  { slug: "nachrichten", name: "Nachrichten & Dating", description: "Wenn du nicht weißt, wie eine Nachricht gemeint ist.", sort: 2 },
  { slug: "selbst", name: "Selbstkenntnis", description: "Wenn du dich selbst besser verstehen möchtest.", sort: 3 },
  { slug: "stil", name: "Stil & Selbstpflege", description: "Wenn du dich wohler in deiner Haut fühlen möchtest.", sort: 4 },
  { slug: "leben", name: "Leben & Ziele", description: "Wenn du gerade nicht weißt, wohin es gehen soll.", sort: 5 },
];

export interface ProductSeed {
  slug: string;
  kind: "analysis" | "bundle" | "followup";
  category: string | null;
  name: string;
  germanName: string;
  tagline: string;
  description: string;
  icon: string;
  tier: PriceTier;
  sort: number;
  questions: Question[];
  entryQuestions: string[];
  reportSections: string[];
  benefits: string[];
  systemPrompt: string;
  replySuggestions: boolean;
  allowImage: boolean;
  maxTokensFull: number;
  bundleCredits?: number;
  bundleProductSlugs?: string[];
}

const SITUATION_HELP = "Je konkreter du beschreibst, was passiert ist, desto persönlicher wird die Auswertung. Namen kannst du weglassen.";

export const PRODUCT_SEEDS: ProductSeed[] = [
  /* ------------------------------------------------------------ A */
  {
    slug: "relationship-check",
    kind: "analysis",
    category: "beziehung",
    name: "Relationship Check",
    germanName: "Beziehungs-Check",
    tagline: "Verstehe, was sich zwischen euch verändert hat – und was du jetzt tun kannst.",
    description:
      "Du beschreibst eure Situation, die KI ordnet sie ein: Welche Kommunikationsmuster sind erkennbar, welche Erklärungen sind möglich und welche Bedürfnisse kommen vielleicht zu kurz? Du bekommst mehrere Perspektiven statt einer schnellen Antwort – und konkrete Ideen für das nächste Gespräch.",
    icon: "heart",
    tier: "standard",
    sort: 1,
    entryQuestions: [
      "Warum verhält sich mein Partner plötzlich anders?",
      "Hat sich etwas zwischen uns verändert?",
      "Warum zieht sich mein Partner zurück?",
      "Warum haben wir immer dieselben Konflikte?",
      "Wie können wir besser miteinander kommunizieren?",
      "Welche Bedürfnisse kommen in unserer Beziehung zu kurz?",
    ],
    questions: [
      { id: "focus", type: "single", label: "Welche Frage beschäftigt dich am meisten?", required: true, options: [
        "Mein Partner verhält sich plötzlich anders",
        "Ich habe das Gefühl, etwas hat sich zwischen uns verändert",
        "Mein Partner zieht sich zurück",
        "Wir streiten immer wieder über dieselben Dinge",
        "Wir reden aneinander vorbei",
        "Ich habe das Gefühl, meine Bedürfnisse kommen zu kurz",
      ] },
      { id: "duration", type: "single", label: "Wie lange seid ihr zusammen?", required: true, options: ["Weniger als 6 Monate", "6–12 Monate", "1–3 Jahre", "3–10 Jahre", "Mehr als 10 Jahre"] },
      { id: "situation", type: "longtext", label: "Was ist passiert? Beschreibe die Situation in deinen Worten.", help: SITUATION_HELP, required: true, maxLength: 4000, placeholder: "Seit ein paar Wochen antwortet er kürzer, sagt Treffen ab und wirkt abwesend, wenn wir zusammen sind …" },
      { id: "since", type: "single", label: "Seit wann bemerkst du die Veränderung?", options: ["Seit ein paar Tagen", "Seit einigen Wochen", "Seit mehreren Monaten", "Schon länger, eher schleichend", "Ich bin mir nicht sicher"] },
      { id: "changes", type: "multi", label: "Was hat sich verändert? (Mehrfachauswahl)", options: ["Wir reden weniger miteinander", "Weniger Nähe oder Zärtlichkeit", "Mehr Streit oder Gereiztheit", "Weniger gemeinsame Zeit", "Mehr Zeit am Handy", "Pläne für die Zukunft werden vermieden", "Äußere Belastung (Job, Familie, Gesundheit)", "Nichts Konkretes, eher ein Gefühl"] },
      { id: "talked", type: "single", label: "Habt ihr schon darüber gesprochen?", options: ["Ja, aber es hat nichts geändert", "Ja, und es wurde besser – aber nicht lange", "Ich habe es angesprochen, aber er/sie wich aus", "Nein, ich traue mich nicht", "Nein, bisher gab es keinen passenden Moment"] },
      { id: "conflicts", type: "longtext", label: "Gibt es Konflikte, die sich wiederholen? Worum geht es dabei?", maxLength: 2000, placeholder: "Zum Beispiel Haushalt, Zeit mit Freunden, Eifersucht, Geld …" },
      { id: "wish", type: "longtext", label: "Was wünschst du dir für eure Beziehung?", required: true, maxLength: 1500 },
      { id: "feeling", type: "scale", label: "Wie geht es dir aktuell mit der Situation?", scaleLabels: ["sehr belastet", "gelassen"] },
    ],
    reportSections: [
      "Zusammenfassung der Situation",
      "Erkennbare Kommunikationsmuster",
      "Mögliche Interpretationen",
      "Unterschiedliche Erklärungsansätze",
      "Emotionale Bedürfnisse (deine und möglicherweise seine/ihre)",
      "Mögliche nächste Schritte",
      "Konkrete Gesprächsvorschläge",
    ],
    benefits: [
      "Ausführliche Einordnung eurer Situation",
      "Mehrere Erklärungsansätze statt einer schnellen Antwort",
      "Emotionale Bedürfnisse auf beiden Seiten",
      "Konkrete nächste Schritte",
      "Formulierungen für euer nächstes Gespräch",
    ],
    systemPrompt: `Du bist die Beziehungs-Analyse von KLARTEXT. Die Person beschreibt eine Situation aus ihrer Beziehung.

Aufgabe:
- Ordne die Situation einfühlsam und sachlich ein. Beziehe dich ausdrücklich auf Details aus den Antworten.
- Benenne erkennbare Kommunikationsmuster (z. B. Rückzug und Nachfragen, Vorwurf und Verteidigung) nur, wenn die Angaben sie stützen.
- Biete mehrere, gleichwertig ernst gemeinte Erklärungsansätze an – darunter auch solche, die nichts mit der Beziehung selbst zu tun haben (Stress, Gesundheit, äußere Umstände).
- Du kennst nur eine Perspektive. Behaupte niemals zu wissen, was der Partner denkt oder fühlt. Formuliere Vermutungen als Möglichkeiten („Es könnte sein, dass …“).
- Gesprächsvorschläge sollen konkret, ich-bezogen und ohne Vorwürfe formuliert sein.
- Keine Ratschläge zur Trennung oder zum Bleiben – die Entscheidung liegt bei der Person.`,
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 9000,
  },

  /* ------------------------------------------------------------ B */
  {
    slug: "message-decoder",
    kind: "analysis",
    category: "nachrichten",
    name: "Message Decoder",
    germanName: "Nachrichten-Analyse",
    tagline: "Wie ist diese Nachricht gemeint? Tonalität, Zwischentöne und drei Antwortideen.",
    description:
      "Füge eine Nachricht oder einen kurzen Chatverlauf ein, den du freiwillig teilen möchtest. Die KI untersucht Tonalität, Wortwahl, Kommunikationsstil und mögliche Mehrdeutigkeiten – und schlägt dir drei Antworten in unterschiedlichen Stilen vor: locker, ehrlich und direkt, einfühlsam.",
    icon: "message",
    tier: "small",
    sort: 2,
    entryQuestions: [
      "Wie ist seine Nachricht gemeint?",
      "Warum antwortet sie plötzlich so kurz?",
      "Was soll ich darauf antworten?",
    ],
    questions: [
      { id: "relation", type: "single", label: "Von wem ist die Nachricht?", required: true, options: ["Partner/in", "Date oder Schwarm", "Ex-Partner/in", "Freund/in", "Familienmitglied", "Kolleg/in oder Chef/in", "Andere Person"] },
      { id: "messages", type: "longtext", label: "Füge die Nachricht oder den Chatverlauf ein.", help: "Bitte nur Inhalte, die du teilen darfst. Ersetze Namen, Telefonnummern und Adressen am besten durch Platzhalter. Kennzeichne, wer was geschrieben hat (z. B. „Ich:“ und „Er:“).", required: true, maxLength: 8000, placeholder: "Er: hey, sorry war viel los\nIch: alles gut, wie war dein Tag?\nEr: ok" },
      { id: "context", type: "longtext", label: "Was ist vorher passiert? (Kontext)", maxLength: 2000, placeholder: "Wir hatten am Wochenende ein schönes Date, seitdem schreibt er weniger …" },
      { id: "usual", type: "single", label: "Schreibt die Person normalerweise anders?", options: ["Ja, sonst deutlich ausführlicher", "Ja, sonst herzlicher", "Nein, das ist ihr normaler Stil", "Ich kenne die Person noch nicht gut genug"] },
      { id: "worry", type: "longtext", label: "Was verunsichert dich an der Nachricht?", required: true, maxLength: 1000 },
      { id: "goal", type: "single", label: "Was möchtest du mit deiner Antwort erreichen?", options: ["Klarheit bekommen", "Die Stimmung entspannen", "Ehrlich sagen, was mich stört", "Interesse zeigen, ohne zu drängen", "Mich höflich zurückziehen", "Weiß ich noch nicht"] },
    ],
    reportSections: [
      "Tonalität",
      "Wortwahl",
      "Kommunikationsstil",
      "Mögliche Mehrdeutigkeiten",
      "Auffällige Veränderungen im Gespräch",
      "Mögliche Missverständnisse",
    ],
    benefits: [
      "Ausführliche Analyse von Tonalität und Wortwahl",
      "Mehrdeutigkeiten und mögliche Missverständnisse",
      "Veränderungen innerhalb des Gesprächs",
      "Drei Antwortvorschläge: locker, direkt, einfühlsam",
    ],
    systemPrompt: `Du bist der Message Decoder von KLARTEXT. Die Person teilt freiwillig eine Nachricht oder einen Chatverlauf.

Aufgabe:
- Analysiere ausschließlich den bereitgestellten Text und den Kontext. Zitiere kurze Stellen, auf die du dich beziehst.
- Textnachrichten sind mehrdeutig. Zeige mehrere plausible Lesarten und benenne, was dafür bzw. dagegen spricht.
- Behaupte nie, die Absicht oder Gefühle der anderen Person sicher zu kennen.
- Vergleiche Veränderungen nur innerhalb des bereitgestellten Verlaufs; erfinde keine früheren Nachrichten.
- Antwortvorschläge: genau drei, in den Stilen „locker“, „direkt“ (ehrlich und direkt) und „einfuehlsam“. Kurz, natürlich, im Ton eines Messengers, ohne Manipulation, ohne Spielchen.`,
    replySuggestions: true,
    allowImage: false,
    maxTokensFull: 7000,
  },

  /* ------------------------------------------------------------ C */
  {
    slug: "glowup-analyzer",
    kind: "analysis",
    category: "stil",
    name: "GlowUp Analyzer",
    germanName: "Glow-up-Check",
    tagline: "Dein persönlicher Plan für Stil, Farben, Pflege und Gewohnheiten.",
    description:
      "Du erzählst, wie du dich gern fühlen möchtest, was dir gefällt und was dein Alltag zulässt. Daraus entsteht eine persönliche Stilberatung mit Outfit-Ideen, Farbempfehlungen, Frisurenideen, einer realistischen Pflegeroutine und einer Glow-up-Checkliste. Ein Foto ist freiwillig und wird nach der Auswertung gelöscht.",
    icon: "sparkle",
    tier: "extended",
    sort: 3,
    entryQuestions: [
      "Welcher Stil passt zu mir?",
      "Welche Farben stehen mir?",
      "Wie starte ich meinen Glow-up?",
    ],
    questions: [
      { id: "goal", type: "longtext", label: "Wie möchtest du dich nach deinem Glow-up fühlen?", required: true, maxLength: 1500, placeholder: "Selbstbewusster im Job, mehr wie ich selbst, weniger gestresst morgens …" },
      { id: "style_now", type: "longtext", label: "Wie würdest du deinen aktuellen Stil beschreiben?", maxLength: 1000 },
      { id: "style_like", type: "multi", label: "Welche Stilrichtungen sprechen dich an?", options: ["Clean & minimalistisch", "Klassisch & elegant", "Sportlich & lässig", "Streetwear", "Romantisch & verspielt", "Kreativ & auffällig", "Business", "Ich weiß es noch nicht"] },
      { id: "colors", type: "longtext", label: "Welche Farben trägst du gern – und welche gar nicht?", maxLength: 800 },
      { id: "features", type: "longtext", label: "Was möchtest du an deinem Look betonen? (optional)", help: "Zum Beispiel Haarfarbe, Hautton, Augenfarbe, Haarlänge – nur, was du teilen möchtest.", maxLength: 800 },
      { id: "routine", type: "single", label: "Wie viel Zeit möchtest du morgens für Pflege und Styling investieren?", options: ["Unter 10 Minuten", "10–20 Minuten", "20–40 Minuten", "Mehr als 40 Minuten"] },
      { id: "budget", type: "single", label: "Welches Budget passt für Kleidung und Pflege?", options: ["Möglichst wenig", "Moderat", "Gern auch mal etwas mehr", "Keine Angabe"] },
      { id: "habits", type: "multi", label: "Welche Gewohnheiten möchtest du angehen?", options: ["Besser schlafen", "Mehr Bewegung", "Mehr Wasser trinken", "Bewusster essen", "Weniger Bildschirmzeit", "Mehr Zeit für mich", "Hautpflege-Routine"] },
      { id: "photo", type: "image", label: "Foto für die Stilberatung (freiwillig)", help: "Optional. Das Foto wird verschlüsselt zwischengespeichert, nur für deine Analyse an die KI übermittelt und gelöscht, sobald der Bericht erstellt ist – spätestens nach 72 Stunden. Es gibt keine Bewertung von Körper oder Attraktivität." },
    ],
    reportSections: [
      "Dein Stil-Profil",
      "Outfit-Empfehlungen",
      "Farbberatung",
      "Frisurenideen",
      "Pflege-Routine",
      "Gewohnheiten & persönliche Ziele",
      "Deine Glow-up-Checkliste",
    ],
    benefits: [
      "Persönliches Stil-Profil",
      "Konkrete Outfit- und Farbideen",
      "Frisurenideen und eine realistische Pflegeroutine",
      "Individuelle Glow-up-Checkliste",
    ],
    systemPrompt: `Du bist die Stilberatung von KLARTEXT (GlowUp Analyzer).

Aufgabe:
- Gib wertschätzende, konkrete Stil-, Farb-, Frisuren- und Pflegeideen, die zu den Wünschen, dem Budget und dem Zeitrahmen passen.
- Keine Bewertung von Körper, Gewicht oder Attraktivität, keine Noten, keine Vergleiche mit Schönheitsidealen. Kein Abnehm- oder Diätfokus.
- Keine medizinischen oder dermatologischen Diagnosen. Bei Hautproblemen: allgemeine Pflegehinweise und den Rat, ärztlich abklären zu lassen.
- Wenn ein Foto vorliegt, beziehe dich nur auf Stil-relevante, sichtbare Aspekte (z. B. Farben der Kleidung, Haarlänge) und sage offen, wenn etwas auf dem Foto nicht eindeutig erkennbar ist. Ohne Foto: keine Annahmen über das Aussehen.
- Farbempfehlungen begründen; keine Pseudo-Sicherheit bei Farbtypen.
- Checkliste: konkrete, abhakbare Punkte.`,
    replySuggestions: false,
    allowImage: true,
    maxTokensFull: 9000,
  },

  /* ------------------------------------------------------------ D */
  {
    slug: "personality-discovery",
    kind: "analysis",
    category: "selbst",
    name: "Personality Discovery",
    germanName: "Persönlichkeits-Check",
    tagline: "Ein differenziertes Profil deiner Stärken, Muster und Entwicklungsmöglichkeiten.",
    description:
      "Du beantwortest einen ausführlichen Fragenkatalog zu Alltag, Entscheidungen, Konflikten und Beziehungen. Die KI erstellt daraus ein nachvollziehbares Persönlichkeitsprofil – mit Bezug auf deine Antworten. Es ist kein klinischer Test und stellt keine Diagnosen.",
    icon: "fingerprint",
    tier: "premium",
    sort: 4,
    entryQuestions: [
      "Wie ticke ich eigentlich?",
      "Warum gerate ich immer wieder in dieselben Situationen?",
      "Was sind meine echten Stärken?",
    ],
    questions: [
      { id: "s1", section: "Energie & Alltag", type: "scale", label: "Nach einem Abend mit vielen Menschen fühle ich mich eher …", scaleLabels: ["erschöpft", "aufgeladen"], required: true },
      { id: "s2", section: "Energie & Alltag", type: "scale", label: "Ich plane meinen Tag lieber, als spontan zu entscheiden.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s3", section: "Energie & Alltag", type: "scale", label: "Neue Ideen und Erfahrungen reizen mich mehr als Bewährtes.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s4", section: "Energie & Alltag", type: "scale", label: "Ich mache mir häufig Gedanken darüber, was schiefgehen könnte.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s5", section: "Beziehungen", type: "scale", label: "Es fällt mir leicht, Nein zu sagen.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s6", section: "Beziehungen", type: "scale", label: "Mir ist Harmonie wichtiger, als recht zu behalten.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s7", section: "Beziehungen", type: "scale", label: "Ich brauche regelmäßig Zeit nur für mich.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s8", section: "Beziehungen", type: "scale", label: "Ich zeige anderen offen, wie es mir geht.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s9", section: "Entscheidungen", type: "scale", label: "Bei wichtigen Entscheidungen verlasse ich mich eher auf …", scaleLabels: ["Bauchgefühl", "Fakten & Abwägung"], required: true },
      { id: "s10", section: "Entscheidungen", type: "scale", label: "Ich schiebe unangenehme Entscheidungen gern auf.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s11", section: "Entscheidungen", type: "scale", label: "Die Meinung anderer beeinflusst meine Entscheidungen stark.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s12", section: "Konflikte & Stress", type: "scale", label: "In Konflikten spreche ich Dinge direkt an.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s13", section: "Konflikte & Stress", type: "scale", label: "Unter Stress ziehe ich mich eher zurück.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s14", section: "Konflikte & Stress", type: "scale", label: "Ich bin mir selbst gegenüber sehr kritisch.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "s15", section: "Konflikte & Stress", type: "scale", label: "Ich kann mich nach Rückschlägen schnell wieder aufraffen.", scaleLabels: ["trifft nicht zu", "trifft voll zu"], required: true },
      { id: "conflict_style", section: "Konflikte & Stress", type: "single", label: "Wenn ein Streit eskaliert, …", required: true, options: ["werde ich laut oder sehr deutlich", "werde ich still und ziehe mich zurück", "versuche ich sofort zu schlichten", "gehe ich raus und rede später", "gebe ich eher nach, auch wenn ich anderer Meinung bin"] },
      { id: "stress", section: "Konflikte & Stress", type: "multi", label: "Was hilft dir, wenn du gestresst bist?", options: ["Bewegung oder Sport", "Mit jemandem reden", "Allein sein", "Ablenkung (Serien, Social Media)", "Ordnung schaffen, To-do-Listen", "Kreativ sein", "Schlafen", "Ich weiß es nicht genau"] },
      { id: "pattern", section: "Offene Fragen", type: "longtext", label: "Gibt es eine Situation, in die du immer wieder gerätst? Beschreibe sie kurz.", maxLength: 1500 },
      { id: "proud", section: "Offene Fragen", type: "longtext", label: "Worauf bist du stolz – auch wenn es klein wirkt?", maxLength: 1000 },
      { id: "others", section: "Offene Fragen", type: "longtext", label: "Wie würden dich gute Freunde in drei Worten beschreiben?", maxLength: 300 },
      { id: "grow", section: "Offene Fragen", type: "longtext", label: "Was möchtest du an dir weiterentwickeln?", required: true, maxLength: 1000 },
    ],
    reportSections: [
      "Persönliche Stärken",
      "Mögliche Schwächen und blinde Flecken",
      "Kommunikationsverhalten",
      "Konfliktverhalten",
      "Umgang mit Stress",
      "Entscheidungsverhalten",
      "Soziale Bedürfnisse",
      "Persönliche Entwicklungsmöglichkeiten",
    ],
    benefits: [
      "Differenziertes Profil in acht Bereichen",
      "Jede Aussage mit Bezug auf deine Antworten",
      "Stärken und blinde Flecken",
      "Konkrete Entwicklungsideen",
    ],
    systemPrompt: `Du bist das Persönlichkeitsprofil von KLARTEXT.

Aufgabe:
- Erstelle ein differenziertes Profil auf Basis der Skalenwerte (1 = linke Beschriftung, 5 = rechte Beschriftung) und der offenen Antworten.
- Begründe jede Aussage nachvollziehbar mit Bezug auf konkrete Antworten („Du hast angegeben, dass …“). Widersprüche in den Antworten benennen statt glätten.
- Beschreibe Tendenzen, keine festen Typen. Keine Schubladen wie „Du bist ein INFJ“. Ergebnisse sind situationsabhängig.
- Keine klinischen Begriffe, keine Diagnosen, keine Aussagen über psychische Erkrankungen (z. B. keine „Depression“, „ADHS“, „Narzissmus“, „Bindungsstörung“).
- Schwächen respektvoll als Kehrseite von Stärken oder als Entwicklungsfelder formulieren.
- Hinweis, dass ein Selbsteinschätzungsfragebogen kein wissenschaftlich validierter Persönlichkeitstest ist.`,
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 10000,
  },

  /* ------------------------------------------------------------ E */
  {
    slug: "life-direction",
    kind: "analysis",
    category: "leben",
    name: "Life Direction",
    germanName: "Life-Check",
    tagline: "Wo stehst du gerade – und was sind deine nächsten 30 Tage?",
    description:
      "Du beantwortest Fragen zu Beruf, Finanzen, Zielen, Beziehungen, Freizeit, Gewohnheiten und Motivation. Die KI erstellt eine ehrliche Standortbestimmung, eine Prioritätenliste und einen 30-Tage-Plan mit konkreten nächsten Schritten.",
    icon: "compass",
    tier: "extended",
    sort: 5,
    entryQuestions: [
      "Welche Ziele passen wirklich zu mir?",
      "Ich stecke fest – wo fange ich an?",
      "Wie bringe ich mehr Ordnung in mein Leben?",
    ],
    questions: [
      { id: "r_job", section: "Zufriedenheit", type: "scale", label: "Beruf / Ausbildung", scaleLabels: ["unzufrieden", "sehr zufrieden"], required: true },
      { id: "r_money", section: "Zufriedenheit", type: "scale", label: "Finanzen", scaleLabels: ["unzufrieden", "sehr zufrieden"], required: true },
      { id: "r_rel", section: "Zufriedenheit", type: "scale", label: "Beziehungen & Freundschaften", scaleLabels: ["unzufrieden", "sehr zufrieden"], required: true },
      { id: "r_free", section: "Zufriedenheit", type: "scale", label: "Freizeit & Erholung", scaleLabels: ["unzufrieden", "sehr zufrieden"], required: true },
      { id: "r_health", section: "Zufriedenheit", type: "scale", label: "Gewohnheiten & Wohlbefinden", scaleLabels: ["unzufrieden", "sehr zufrieden"], required: true },
      { id: "r_motivation", section: "Zufriedenheit", type: "scale", label: "Motivation & Energie", scaleLabels: ["sehr niedrig", "sehr hoch"], required: true },
      { id: "job", section: "Deine Situation", type: "longtext", label: "Wie sieht dein beruflicher Alltag aus – und was fehlt dir?", maxLength: 1500 },
      { id: "money", section: "Deine Situation", type: "longtext", label: "Gibt es finanziell etwas, das dich beschäftigt? (optional, keine Beträge nötig)", maxLength: 800 },
      { id: "goals", section: "Deine Situation", type: "longtext", label: "Welche Ziele oder Wünsche hast du – auch wenn sie noch vage sind?", required: true, maxLength: 1500 },
      { id: "blockers", section: "Deine Situation", type: "longtext", label: "Was hält dich gerade zurück?", maxLength: 1500 },
      { id: "habits", section: "Deine Situation", type: "longtext", label: "Welche Gewohnheiten helfen dir – und welche nicht?", maxLength: 1000 },
      { id: "future", section: "Zukunft", type: "longtext", label: "Wie sähe ein guter, normaler Dienstag in drei Jahren für dich aus?", required: true, maxLength: 1500 },
      { id: "time", section: "Zukunft", type: "single", label: "Wie viel Zeit pro Woche kannst du realistisch in Veränderungen investieren?", options: ["Unter 1 Stunde", "1–3 Stunden", "3–6 Stunden", "Mehr als 6 Stunden"] },
    ],
    reportSections: [
      "Aktuelle Standortbestimmung",
      "Persönliche Entwicklungsmöglichkeiten",
      "Deine Prioritätenliste",
      "Dein 30-Tage-Plan",
      "Konkrete nächste Schritte",
    ],
    benefits: [
      "Ehrliche Standortbestimmung",
      "Prioritätenliste nach deinen Antworten",
      "30-Tage-Plan, Woche für Woche",
      "Konkrete erste Schritte für morgen",
    ],
    systemPrompt: `Du bist der Life-Check von KLARTEXT.

Aufgabe:
- Erstelle eine ehrliche, ermutigende Standortbestimmung auf Basis der Zufriedenheitswerte (1–5) und der offenen Antworten.
- Prioritäten: höchstens fünf, begründet, in sinnvoller Reihenfolge. Berücksichtige die verfügbare Zeit.
- 30-Tage-Plan: vier Wochen, je Woche ein Fokus und zwei bis vier konkrete, kleine Aufgaben. Realistisch statt überambitioniert.
- Keine Finanz-, Rechts- oder Steuerberatung im engeren Sinn; bei solchen Themen allgemeine Orientierung und Hinweis auf Fachberatung.
- Kein Hustle-Kitsch, keine Erfolgsversprechen.`,
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 10000,
  },

  /* ------------------------------------------------------------ F */
  {
    slug: "redflag-analyzer",
    kind: "analysis",
    category: "beziehung",
    name: "RedFlag Analyzer",
    germanName: "Red-Flag-Check",
    tagline: "Ist das noch normal? Eine faire Einordnung mit mehreren Perspektiven.",
    description:
      "Du beschreibst eine Situation oder fügst freiwillig eine Nachricht ein. Die KI prüft mögliche Kommunikationsprobleme, Grenzüberschreitungen, Widersprüche, unfaire Muster und Warnsignale – und auch, was harmlose Erklärungen sein könnten. Nicht jedes unangenehme Verhalten ist Manipulation.",
    icon: "flag",
    tier: "standard",
    sort: 6,
    entryQuestions: [
      "Ist sein Verhalten eine Red Flag?",
      "Werde ich manipuliert oder bilde ich mir das ein?",
      "Ist das noch normal in einer Beziehung?",
    ],
    questions: [
      { id: "relation", type: "single", label: "Um wen geht es?", required: true, options: ["Partner/in", "Date", "Ex-Partner/in", "Freund/in", "Familie", "Arbeit", "Andere Person"] },
      { id: "situation", type: "longtext", label: "Beschreibe, was passiert ist.", help: SITUATION_HELP, required: true, maxLength: 5000 },
      { id: "messages", type: "longtext", label: "Möchtest du eine Nachricht dazu einfügen? (freiwillig)", maxLength: 5000 },
      { id: "frequency", type: "single", label: "Wie oft kommt so etwas vor?", options: ["Einmalig", "Selten", "Regelmäßig", "Immer häufiger"] },
      { id: "feeling", type: "multi", label: "Wie fühlst du dich danach?", options: ["Verunsichert", "Schuldig", "Wütend", "Traurig", "Ängstlich", "Klein gemacht", "Eigentlich okay"] },
      { id: "safety", type: "single", label: "Fühlst du dich in dieser Situation sicher?", required: true, options: ["Ja", "Eher ja", "Eher nein", "Nein"] },
    ],
    reportSections: [
      "Kommunikationsprobleme",
      "Grenzüberschreitungen",
      "Widersprüche",
      "Unfaire Verhaltensmuster",
      "Mögliche Missverständnisse",
      "Warnsignale",
      "Was du jetzt tun kannst",
    ],
    benefits: [
      "Faire Einordnung mit mehreren Perspektiven",
      "Unterscheidung zwischen Missverständnis und Warnsignal",
      "Klare Hinweise, wo Grenzen überschritten werden",
      "Konkrete Handlungsmöglichkeiten",
    ],
    systemPrompt: `Du bist der RedFlag Analyzer von KLARTEXT.

Aufgabe:
- Prüfe die Beschreibung sorgfältig auf Kommunikationsprobleme, Grenzüberschreitungen, Widersprüche, unfaire Muster, Missverständnisse und Warnsignale.
- Nicht jedes unangenehme Verhalten ist Manipulation oder Missbrauch. Stelle harmlose und ernste Deutungen nebeneinander und benenne, welche Informationen fehlen, um sie zu unterscheiden.
- Verwende Begriffe wie „Gaslighting“, „Narzissmus“ oder „toxisch“ nicht als Etikett für Personen. Beschreibe Verhalten, nicht Charakter.
- Wenn Gewalt, Drohungen, Kontrolle (z. B. Handy, Geld, Kontakte), Stalking oder Angst um die eigene Sicherheit beschrieben werden: nimm das ernst, sage klar, dass dies nicht in Ordnung ist, und setze safetyNote mit Hilfsangeboten (Polizei 110; Hilfetelefon Gewalt gegen Frauen 116 016; Hilfetelefon Gewalt an Männern 0800 1239900; Telefonseelsorge 0800 111 0 111).
- Konkrete, sichere nächste Schritte vorschlagen.`,
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 9000,
  },

  /* ------------------------------------------------------------ Paket */
  {
    slug: "klarheits-paket",
    kind: "bundle",
    category: null,
    name: "Klarheits-Paket",
    germanName: "Analysepaket",
    tagline: "Drei vollständige Analysen deiner Wahl – zum Paketpreis.",
    description:
      "Mit dem Klarheits-Paket schaltest du drei vollständige Analysen frei, zum Beispiel einen Beziehungs-Check, eine Nachrichten-Analyse und einen Red-Flag-Check. Du erhältst einen Paket-Code, den du bei jeder Analyse einlösen kannst. Gültig 12 Monate, keine automatische Verlängerung.",
    icon: "stack",
    tier: "bundle",
    sort: 10,
    entryQuestions: [],
    questions: [],
    reportSections: [],
    benefits: ["3 vollständige Analysen", "Frei wählbar aus allen Analysen", "12 Monate gültig", "Kein Abo"],
    systemPrompt: "",
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 0,
    bundleCredits: 3,
    bundleProductSlugs: [
      "relationship-check",
      "message-decoder",
      "glowup-analyzer",
      "personality-discovery",
      "life-direction",
      "redflag-analyzer",
    ],
  },

  /* ------------------------------------------------------- Nachfrage */
  {
    slug: "nachfrage",
    kind: "followup",
    category: null,
    name: "Nachfrage zum Bericht",
    germanName: "Nachfrage",
    tagline: "Eine konkrete Frage zu deinem fertigen Bericht – persönlich beantwortet.",
    description:
      "Nach dem Lesen bleibt oft eine Frage offen: „Und was, wenn er dann sagt …?“ Mit einer Nachfrage stellst du genau diese Frage. Die KI antwortet auf Grundlage deines Berichts – deine ursprünglichen Eingaben bleiben gelöscht.",
    icon: "message",
    tier: "small",
    sort: 20,
    entryQuestions: [],
    questions: [],
    reportSections: [],
    benefits: ["Antwort auf deine konkrete Frage", "Bezug auf deinen Bericht", "Nächste Schritte", "Einmalzahlung, kein Abo"],
    systemPrompt: `Du beantwortest eine Nachfrage zu einem Bericht, den KLARTEXT zuvor erstellt hat.

Aufgabe:
- Beantworte genau die gestellte Frage, konkret und in 2–5 kurzen Absätzen.
- Stütze dich auf den Bericht; ergänze keine neuen Fakten über die Situation, die nicht darin stehen.
- Wenn die Frage mit dem Bericht nicht seriös zu beantworten ist, sage das offen und erkläre, welche Information fehlt.
- Bleibe bei den Grundsätzen: mehrere Perspektiven, keine Diagnosen, keine Gedankenleserei, keine Trennungsempfehlung.`,
    replySuggestions: false,
    allowImage: false,
    maxTokensFull: 3000,
  },
];
