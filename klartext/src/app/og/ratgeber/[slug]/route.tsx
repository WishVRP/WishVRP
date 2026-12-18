import { getPost } from "@/lib/blog";
import { ogImage } from "@/lib/og";

/** /og/ratgeber/{slug}.png */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug.replace(/\.png$/, ""));
  if (!post) return new Response("Nicht gefunden", { status: 404 });
  return ogImage({ eyebrow: "Ratgeber", title: post.h1, footer: `${post.readingMinutes} Min. Lesezeit · KLARTEXT Ratgeber` });
}
