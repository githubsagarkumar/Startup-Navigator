import Link from "next/link";
import {
  Bot,
  BookOpen,
  Compass,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import { HeroSection } from "@/components/marketing/hero-section";
import { TopicGrid } from "@/components/marketing/topic-grid";
import { RoadmapTimeline } from "@/components/marketing/roadmap-timeline";
import { NewsletterForm } from "@/components/marketing/newsletter-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCategories } from "@/lib/content";
import { STATS, TESTIMONIALS } from "@/content/seed-data";

const features = [
  {
    icon: Search,
    title: "Semantic AI Search",
    description: "RAG over startup guides with citations and follow-ups.",
  },
  {
    icon: BookOpen,
    title: "Curated playbooks",
    description: "Registration, GST, funding, hiring, and scale-up topics.",
  },
  {
    icon: Layers,
    title: "Templates & resources",
    description: "Pitch decks, checklists, legal outlines, and policy links.",
  },
  {
    icon: Bot,
    title: "Founder dashboard",
    description: "Track searches, bookmarks, and weekly learning activity.",
  },
];

const faqs = [
  {
    q: "Is Startup Navigator free?",
    a: "Core guides and AI search are available to all users. Authenticated accounts unlock dashboard analytics, bookmarks, and history.",
  },
  {
    q: "How does AI Search work?",
    a: "We retrieve relevant chunks from our knowledge base using semantic similarity, then generate answers with Gemini while showing source citations.",
  },
  {
    q: "Is the content India-specific?",
    a: "Yes. Guides emphasize MCA, DPIIT, GST, Startup India, and other India-first pathways while remaining useful globally.",
  },
  {
    q: "Can admins upload new documents?",
    a: "Admins can manage articles, resources, and upload PDFs into the RAG knowledge base from the admin panel.",
  },
];

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <>
      <HeroSection />

      <section className="border-y border-border/50 bg-slate-50/70 py-10 dark:bg-slate-900/30">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-8 px-4 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Trusted by founders building</span>
          {["SaaS", "Fintech", "Health", "Edtech", "D2C"].map((label) => (
            <span key={label} className="rounded-lg border border-border/60 px-3 py-1">
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Everything you need to launch
          </h2>
          <p className="mt-2 text-muted-foreground">
            Premium tooling with a calm, modern SaaS experience — not another
            content dump.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <Card key={feature.title} className="hover:shadow-glow">
              <CardHeader>
                <feature.icon className="mb-2 h-5 w-5 text-primary" />
                <CardTitle className="text-base">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {feature.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="bg-gradient-to-b from-transparent via-primary/5 to-transparent py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-semibold">Startup roadmap</h2>
            <p className="mt-2 text-muted-foreground">
              A clear path from idea to scale.
            </p>
          </div>
          <RoadmapTimeline />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold">Popular topics</h2>
            <p className="mt-2 text-muted-foreground">
              Start with the guides founders open most.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/explore">View all</Link>
          </Button>
        </div>
        <TopicGrid categories={categories} limit={6} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-semibold">Loved by founders</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name}>
              <CardContent className="space-y-4 p-6">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  “{t.quote}”
                </p>
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border/50 bg-slate-950 py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-display text-4xl font-semibold text-teal-300">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-slate-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20">
        <h2 className="mb-6 text-center font-display text-3xl font-semibold">FAQ</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq) => (
            <AccordionItem key={faq.q} value={faq.q}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <Card className="overflow-hidden border-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 shadow-glow">
          <CardContent className="space-y-4 p-10 text-center">
            <Compass className="mx-auto h-8 w-8 text-primary" />
            <h2 className="font-display text-3xl font-semibold">
              Weekly founder briefings
            </h2>
            <p className="mx-auto max-w-xl text-muted-foreground">
              Get schemes, fundraising tips, and product launches in one calm
              email.
            </p>
            <NewsletterForm />
            <div className="pt-4">
              <Button asChild variant="gradient">
                <Link href="/ai-search">
                  <Sparkles className="h-4 w-4" /> Try AI Search now
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
