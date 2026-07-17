import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { ChatInterface } from "@/components/chat/chat-interface";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "AI Search",
  description: "ChatGPT-style RAG search for startup questions with citations.",
};

export default function AiSearchPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl px-4 pt-32">
            <Skeleton className="h-[70vh] w-full" />
          </div>
        }
      >
        <ChatInterface />
      </Suspense>
    </div>
  );
}
