"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SeedResource } from "@/content/seed-data";

export function ResourcesManager({ initial }: { initial: SeedResource[] }) {
  const [resources, setResources] = useState(initial);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    description: "",
    type: "TEMPLATE",
    categorySlug: "pitch-deck",
    externalUrl: "",
    tags: "template,startup",
  });

  async function createResource() {
    const res = await fetch("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to create");
      return;
    }
    setResources((prev) => [data.resource, ...prev]);
    toast.success("Resource created");
  }

  async function removeResource(slug: string) {
    const res = await fetch(`/api/admin/resources?slug=${slug}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    setResources((prev) => prev.filter((r) => r.slug !== slug));
    toast.success("Deleted");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Resources</h1>
        <p className="mt-2 text-muted-foreground">CRUD for templates and links.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Create resource</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {(["title", "slug", "type", "categorySlug", "externalUrl", "tags"] as const).map(
            (key) => (
              <Input
                key={key}
                placeholder={key}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            )
          )}
          <Textarea
            placeholder="description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Button variant="gradient" onClick={() => void createResource()}>
            Create
          </Button>
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {resources.map((resource) => (
          <Card key={resource.slug}>
            <CardContent className="flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{resource.title}</p>
                <Badge variant="outline">{resource.type}</Badge>
              </div>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => void removeResource(resource.slug)}
              >
                Delete
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
