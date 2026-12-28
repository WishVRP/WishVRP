import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { abs } from "@/config/site";
import { auth } from "./auth";
import { BusinessError } from "./business";
import { one, q, tx } from "./db";
import { sendMail } from "./mail";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");
type Inv = { id: string; email: string; role: "admin" | "kunde"; project_id: string | null };

export async function invite(email: string, role: "admin" | "kunde", projectId?: string) {
  const token = randomBytes(32).toString("base64url");
  await q("insert into invitations(email,role,project_id,token_hash,expires_at) values (lower($1),$2,$3,$4,now()+interval '7 days')", [email, role, projectId ?? null, hash(token)]);
  const link = abs(`/einladung/${token}/`);
  const status = await sendMail({ to: email, subject: "Ihr Zugang bei FMGR", text: `Guten Tag,\n\nhier ist Ihre persönliche Einladung. Der Link gilt sieben Tage und nur einmal:\n${link}\n\nBitte leiten Sie ihn nicht weiter.\n\nFMGR` });
  return { link, status };
}
export const findInvite = (token: string) => one<Inv>("select id,email,role,project_id from invitations where token_hash=$1 and used_at is null and expires_at>now()", [hash(token)]);
export const hasAccount = async (email: string) => !!(await one('select 1 from "user" where email=$1', [email.toLowerCase()]));

/** Neues Konto oder Projektzuordnung für ein bestehendes, bereits angemeldetes Konto. */
export async function redeem(token: string, d: { name: string; password: string } | { userId: string; email: string }) {
  const inv = await tx(async (c) => {
    const i = await one<Inv>("update invitations set used_at=now() where token_hash=$1 and used_at is null and expires_at>now() returning id,email,role,project_id", [hash(token)], c);
    if (!i) throw new BusinessError("Diese Einladung ist abgelaufen oder wurde schon genutzt.");
    if ("userId" in d && d.email.toLowerCase() !== i.email) throw new BusinessError("Diese Einladung gehört zu einer anderen E-Mail-Adresse.");
    return i;
  });
  try {
    let id: string;
    if ("userId" in d) id = d.userId;
    else {
      const ctx = await auth.$context;
      const u = await ctx.internalAdapter.createUser({ email: inv.email, name: d.name, emailVerified: true, role: inv.role }, { method: "email-password" });
      await ctx.internalAdapter.linkAccount({ userId: u.id, providerId: "credential", accountId: u.id, password: await ctx.password.hash(d.password) });
      id = u.id;
    }
    if (inv.project_id) await q("insert into project_members(project_id,user_id) values ($1,$2) on conflict do nothing", [inv.project_id, id]);
    return inv;
  } catch (e) { await q("update invitations set used_at=null where id=$1", [inv.id]); throw e; }
}
