import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView, articleMetadata } from "@/components/article-view";
import { getPost } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug, "en");
  return post ? articleMetadata(post) : {};
}

export default async function EnGuidePage({ params }: Props) {
  const post = getPost((await params).slug, "en");
  if (!post) notFound();
  return <ArticleView post={post} />;
}
