import type { Metadata } from "next";
import { AboutContent } from "@/components/marketing/about-content";

export const metadata: Metadata = {
  title: "About",
  description: "Mission, vision, and technology behind Startup Navigator.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-32">
      <AboutContent />
    </div>
  );
}
