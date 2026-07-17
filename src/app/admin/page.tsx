import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getArticles, getCategories, getResources } from "@/lib/content";
import { ARTICLES, RESOURCES, CATEGORIES } from "@/content/seed-data";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminHomePage() {
  const [articles, resources, categories] = await Promise.all([
    getArticles(),
    getResources(),
    getCategories(),
  ]);

  const stats = [
    { label: "Articles", value: articles.length || ARTICLES.length },
    { label: "Resources", value: resources.length || RESOURCES.length },
    { label: "Categories", value: categories.length || CATEGORIES.length },
    { label: "AI Documents", value: articles.length || ARTICLES.length },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold">Admin dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Manage content, users, and the AI knowledge base.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="hover:shadow-glow">
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-3xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3 text-sm">
          <a className="rounded-xl border px-4 py-2 hover:bg-accent" href="/admin/articles">
            Create / edit articles
          </a>
          <a className="rounded-xl border px-4 py-2 hover:bg-accent" href="/admin/resources">
            Manage resources
          </a>
          <a className="rounded-xl border px-4 py-2 hover:bg-accent" href="/admin/documents">
            Upload AI documents
          </a>
          <a className="rounded-xl border px-4 py-2 hover:bg-accent" href="/admin/users">
            Manage users
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
