import { currentUser } from "@/lib/session";
import { isUuid, one } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser(), { id } = await params;
  const no = new Response("Nicht gefunden", { status: 404 });
  if (!u || !isUuid(id)) return no;
  const admin = u.role === "admin" && u.mfa;
  const d = await one<{ name: string; mime: string; bytes: Buffer }>(`select d.name,d.mime,d.bytes from documents d where d.id=$1 ${admin ? "and $2::text is not null" : "and exists (select 1 from project_members m where m.project_id=d.project_id and m.user_id=$2)"}`, [id, u.id]);
  if (!d) return no;
  return new Response(new Uint8Array(d.bytes), { headers: { "content-type": d.mime, "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(d.name)}`, "x-content-type-options": "nosniff", "cache-control": "private, no-store", "content-security-policy": "sandbox; default-src 'none'" } });
}
