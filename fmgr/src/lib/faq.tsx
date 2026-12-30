import "server-only";
import { rich } from "@/components/rich";
import { faqVorgabe, type Frage, type Gruppe } from "@/config/faq";
import { einsetzen } from "@/config/katalog";
import { getKatalog, inhalt } from "./inhalte";
export const alleFragen = async (): Promise<Frage[]> => (await inhalt<Frage[]>("faq")) ?? faqVorgabe;
export async function fragen(g: Gruppe | "start") {
  const k = await getKatalog();
  return (await alleFragen()).filter((f) => (g === "start" ? f.start : f.gruppe === g)).map((f) => ({ q: einsetzen(k, f.frage), a: <p>{rich(k, f.antwort)}</p> }));
}
