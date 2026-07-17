"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const timeline = [
  { year: "2024", title: "Idea", text: "Founders drowning in fragmented startup advice." },
  { year: "2025", title: "Knowledge base", text: "Curated India-first playbooks and templates." },
  { year: "2026", title: "AI Search", text: "RAG-powered answers with citations and history." },
];

export function AboutContent() {
  return (
    <div className="space-y-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl"
      >
        <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          Meet Startup Navigator
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          We built the operating guide we wished we had — calm, premium, and
          powered by retrieval-augmented AI instead of generic chatbots.
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mission</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Help every founder move from idea to incorporation, compliance, and
            growth with clear, trustworthy guidance.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Vision</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Become the default AI co-pilot for startups across India and emerging
            markets.
          </CardContent>
        </Card>
      </div>

      <section>
        <h2 className="mb-4 font-display text-2xl font-semibold">Technology</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Next.js 15", "App Router, Server Actions, streaming UI"],
            ["Gemini + LangChain", "Embeddings, chunking, RAG generation"],
            ["Neon + pgvector", "Postgres knowledge store with similarity search"],
          ].map(([title, body]) => (
            <Card key={title} className="hover:shadow-glow">
              <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{body}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-8 font-display text-2xl font-semibold">Timeline</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {timeline.map((item, i) => (
            <motion.div
              key={item.year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <p className="text-sm text-primary">{item.year}</p>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {item.text}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
