"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 md:pt-40">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="animated-gradient absolute -left-24 top-10 h-72 w-72 rounded-full opacity-30 blur-3xl" />
        <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-secondary/25 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI-powered startup operating system
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight md:text-6xl">
            Launch Your Startup with{" "}
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              AI Guidance
            </span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            Startup Navigator helps founders navigate registration, funding,
            compliance, and growth — with a RAG-powered AI that cites real
            guides and templates.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="gradient" size="lg">
              <Link href="/ai-search">
                Ask AI Search <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/explore">Explore topics</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent" /> India-first compliance
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-secondary" /> Instant RAG answers
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          <div className="gradient-border animate-float rounded-2xl p-1 shadow-glow">
            <div className="rounded-2xl bg-slate-950 p-6 text-slate-100">
              <div className="mb-4 flex items-center justify-between text-xs text-slate-400">
                <span>AI Search</span>
                <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                  streaming
                </span>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl bg-white/5 p-3 text-sm">
                  How do I register a startup in India?
                </div>
                <div className="rounded-xl border border-white/10 bg-gradient-to-br from-blue-500/20 to-violet-500/20 p-3 text-sm leading-relaxed">
                  Start with a Private Limited Company via MCA SPICe+, obtain
                  PAN/TAN, open a current account, then apply for DPIIT
                  recognition for Startup India benefits…
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-md bg-white/10 px-2 py-1 text-[10px]">
                      Source: Company Registration
                    </span>
                    <span className="rounded-md bg-white/10 px-2 py-1 text-[10px]">
                      Source: Startup India
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
