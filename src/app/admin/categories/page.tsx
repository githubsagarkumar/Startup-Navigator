import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategories } from "@/lib/content";

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Categories</h1>
        <p className="mt-2 text-muted-foreground">
          Topic taxonomy used across explore and resources.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <Card key={category.slug}>
            <CardHeader>
              <CardTitle className="text-base">{category.name}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              <p>{category.description}</p>
              <p className="mt-2 text-xs">slug: {category.slug}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
