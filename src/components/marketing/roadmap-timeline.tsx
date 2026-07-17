"use client";

import { motion } from "framer-motion";
import { ROADMAP_STEPS } from "@/content/seed-data";

export function RoadmapTimeline() {
  return (
    <div className="relative mx-auto max-w-3xl">
      <div className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-primary via-secondary to-accent md:left-1/2" />
      <div className="space-y-10">
        {ROADMAP_STEPS.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className={`relative flex flex-col gap-2 pl-12 md:w-1/2 md:pl-0 ${
              index % 2 === 0 ? "md:pr-10 md:text-right" : "md:ml-auto md:pl-10"
            }`}
          >
            <span className="absolute left-2.5 top-1 flex h-3 w-3 rounded-full bg-primary shadow-glow md:left-1/2 md:-translate-x-1/2" />
            <h3 className="font-display text-lg font-semibold">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
