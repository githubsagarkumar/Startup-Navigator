import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getResourceBySlug } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  return {
    title: resource?.title ?? "Resource",
    description: resource?.description,
  };
}

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-32">
      <Badge className="mb-4">{resource.type.replaceAll("_", " ")}</Badge>
      <h1 className="font-display text-4xl font-semibold">{resource.title}</h1>
      <p className="mt-4 text-muted-foreground">{resource.description}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {resource.tags.map((tag) => (
          <Badge key={tag} variant="outline">
            {tag}
          </Badge>
        ))}
      </div>
      <div className="mt-8 flex gap-3">
        {resource.externalUrl && (
          <Button asChild variant="gradient">
            <a href={resource.externalUrl} target="_blank" rel="noreferrer">
              Open resource <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/resources">Back to library</Link>
        </Button>
      </div>
    </div>
  );
}
