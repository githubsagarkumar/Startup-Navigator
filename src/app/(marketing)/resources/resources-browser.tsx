"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, ExternalLink, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { SeedResource } from "@/content/seed-data";

const TYPES = [
  "ALL",
  "PDF",
  "TEMPLATE",
  "CHECKLIST",
  "LINK",
  "POLICY",
  "PITCH_DECK",
  "LEGAL",
  "BUSINESS_PLAN",
] as const;

export function ResourcesBrowser({ resources }: { resources: SeedResource[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("ALL");
  const [favorites, setFavorites] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const matchesType = type === "ALL" || r.type === type;
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some((t) => t.includes(q));
      return matchesType && matchesQuery;
    });
  }, [resources, query, type]);

  function toggleFavorite(slug: string) {
    setFavorites((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search templates, policies, checklists…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search resources"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <Button
            key={t}
            size="sm"
            variant={type === t ? "default" : "outline"}
            onClick={() => setType(t)}
          >
            {t === "ALL" ? "All" : t.replaceAll("_", " ")}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            No resources match your filters. Try another keyword.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((resource) => (
            <Card key={resource.slug} className="hover:shadow-glow">
              <CardHeader>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="secondary">{resource.type.replaceAll("_", " ")}</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleFavorite(resource.slug)}
                    aria-label="Bookmark resource"
                  >
                    {favorites.includes(resource.slug) ? "★ Saved" : "☆ Save"}
                  </Button>
                </div>
                <CardTitle className="text-lg">{resource.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {resource.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {resource.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  {resource.externalUrl ? (
                    <Button asChild size="sm" variant="gradient">
                      <a
                        href={resource.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  ) : (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/resources/${resource.slug}`}>
                        View <Download className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
