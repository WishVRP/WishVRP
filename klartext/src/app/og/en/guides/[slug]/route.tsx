import { getPost } from "@/lib/blog";
import { ogImage } from "@/lib/og";

/** /og/en/guides/{slug}.png */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug.replace(/\.png$/, ""), "en");
  if (!post) return new Response("Not found", { status: 404 });
  return ogImage({ eyebrow: "Guide", title: post.h1, footer: `${post.readingMinutes} min read · KLARTEXT` });
}
