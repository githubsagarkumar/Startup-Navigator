"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SeedArticle } from "@/content/seed-data";

export function ArticlesManager({ initial }: { initial: SeedArticle[] }) {
  const [articles, setArticles] = useState(initial);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [categorySlug, setCategorySlug] = useState("company-registration");
  const [loading, setLoading] = useState(false);

  async function createArticle() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          content,
          categorySlug,
          readTime: 8,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setArticles((prev) => [data.article, ...prev]);
      setTitle("");
      setSlug("");
      setExcerpt("");
      setContent("");
      toast.success("Article created");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not create article");
    } finally {
      setLoading(false);
    }
  }

  async function removeArticle(articleSlug: string) {
    const res = await fetch(`/api/admin/articles?slug=${articleSlug}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Delete failed (database may be offline)");
      return;
    }
    setArticles((prev) => prev.filter((a) => a.slug !== articleSlug));
    toast.success("Article deleted");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Articles</h1>
        <p className="mt-2 text-muted-foreground">Create, edit, and delete guides.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create article</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Input placeholder="slug-like-this" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Input
            placeholder="Category slug"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
          />
          <Input placeholder="Excerpt" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
          <Textarea
            placeholder="Markdown content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Button variant="gradient" disabled={loading} onClick={() => void createArticle()}>
            {loading ? "Saving…" : "Create"}
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {articles.map((article) => (
          <Card key={article.slug}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{article.title}</p>
                <p className="text-sm text-muted-foreground">{article.excerpt}</p>
                <Badge variant="outline" className="mt-2">
                  {article.categorySlug}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href={`/explore/${article.slug}`}>View</a>
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => void removeArticle(article.slug)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
