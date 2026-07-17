import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getArticleBySlug, getArticles, getCategories } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article" };
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const categories = await getCategories();
  const category = categories.find((c) => c.slug === article.categorySlug);
  const related = (await getArticles())
    .filter((a) => a.slug !== slug)
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-4 pb-20 pt-32">
      <Button asChild variant="ghost" className="mb-6 -ml-3">
        <Link href="/explore">
          <ArrowLeft className="h-4 w-4" /> Back to topics
        </Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {category && <Badge>{category.name}</Badge>}
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <Clock className="h-3.5 w-3.5" /> {article.readTime} min read
        </span>
      </div>

      <h1 className="font-display text-4xl font-semibold tracking-tight">
        {article.title}
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">{article.excerpt}</p>

      <div className="prose-chat mt-10 space-y-2">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>

      <div className="mt-12">
        <h2 className="mb-4 font-display text-xl font-semibold">Related guides</h2>
        <div className="grid gap-3">
          {related.map((item) => (
            <Card key={item.slug} className="hover:shadow-glow">
              <CardContent className="p-4">
                <Link
                  href={`/explore/${item.slug}`}
                  className="font-medium hover:text-primary"
                >
                  {item.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">{item.excerpt}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-10 rounded-2xl border border-border/60 bg-primary/5 p-6">
        <p className="font-medium">Have a follow-up question?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Ask AI Search with citations from this knowledge base.
        </p>
        <Button asChild variant="gradient" className="mt-4">
          <Link href={`/ai-search?q=${encodeURIComponent(article.title)}`}>
            Ask about this topic
          </Link>
        </Button>
      </div>
    </article>
  );
}
