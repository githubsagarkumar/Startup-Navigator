import type { Metadata } from "next";
import { TopicGrid } from "@/components/marketing/topic-grid";
import { getCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Explore Topics",
  description:
    "Browse startup topics from company registration to customer acquisition.",
};

export default async function ExplorePage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-32">
      <div className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Explore topics
        </h1>
        <p className="mt-3 text-muted-foreground">
          Deep guides across registration, funding, compliance, growth, and
          operations — written for Indian founders.
        </p>
      </div>
      <TopicGrid categories={categories} />
    </div>
  );
}
