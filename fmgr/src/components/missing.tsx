import { site } from "@/config/site";
/** Kennzeichnet fehlende Betreiberangaben. Im Livebetrieb darf es keine geben: scripts/golive.ts bricht dann ab. */
export const Missing = ({ what }: { what: string }) => (site.mode === "live" ? null : <mark className="fehlt">Noch offen: {what}</mark>);
