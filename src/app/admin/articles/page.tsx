import { ArticlesManager } from "@/components/admin/articles-manager";
import { getArticles } from "@/lib/content";

export default async function AdminArticlesPage() {
  const articles = await getArticles();
  return <ArticlesManager initial={articles} />;
}
