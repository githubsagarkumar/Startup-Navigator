import type { Metadata } from "next";
import { ResourcesBrowser } from "./resources-browser";
import { getResources } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Downloadable templates, government links, checklists, and startup policies.",
};

export default async function ResourcesPage() {
  const resources = await getResources();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-32">
      <div className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Resources
        </h1>
        <p className="mt-3 text-muted-foreground">
          Pitch decks, legal outlines, GST portals, and founder checklists —
          filtered and bookmarkable.
        </p>
      </div>
      <ResourcesBrowser resources={resources} />
    </div>
  );
}
