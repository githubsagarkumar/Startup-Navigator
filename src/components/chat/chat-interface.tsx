"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { motion } from "framer-motion";
import { Loader2, Plus, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SUGGESTED_QUESTIONS } from "@/content/seed-data";
import { cn } from "@/lib/utils";
import "highlight.js/styles/github-dark.css";

type Source = {
  title: string;
  url?: string | null;
  score?: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
};

export function ChatInterface() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; title: string }>>(
    []
  );
  const bottomRef = useRef<HTMLDivElement>(null);
  const bootstrapped = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  useEffect(() => {
    if (bootstrapped.current) return;
    bootstrapped.current = true;
    if (initialQ) {
      setInput(initialQ);
      void sendMessage(initialQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ]);

  const related = useMemo(() => {
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    return last?.sources?.slice(0, 3) ?? [];
  }, [messages]);

  async function sendMessage(text?: string) {
    const question = (text ?? input).trim();
    if (!question || streaming) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: question,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setStreaming(true);

    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "", sources: [] },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          sessionId,
          history: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!res.ok || !res.body) throw new Error("Chat failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let sources: Source[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data:")) continue;
          const payload = line.replace(/^data:\s*/, "");
          if (payload === "[DONE]") continue;

          try {
            const json = JSON.parse(payload) as {
              type: string;
              content?: string;
              sessionId?: string;
              sources?: Source[];
              title?: string;
            };

            if (json.type === "session" && json.sessionId) {
              setSessionId(json.sessionId);
              if (json.title) {
                setHistory((prev) => [
                  { id: json.sessionId!, title: json.title! },
                  ...prev.filter((h) => h.id !== json.sessionId),
                ]);
              }
            }
            if (json.type === "sources" && json.sources) {
              sources = json.sources;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, sources } : m
                )
              );
            }
            if (json.type === "token" && json.content) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + json.content }
                    : m
                )
              );
            }
          } catch {
            // ignore malformed chunks
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  "Something went wrong generating an answer. Please try again.",
              }
            : m
        )
      );
    } finally {
      setStreaming(false);
    }
  }

  function newChat() {
    setSessionId(null);
    setMessages([]);
    setInput("");
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 pb-10 pt-28 lg:grid-cols-[260px_1fr]">
      <aside className="hidden rounded-2xl border border-border/60 bg-card/70 p-4 backdrop-blur lg:block">
        <Button variant="gradient" className="mb-4 w-full" onClick={newChat}>
          <Plus className="h-4 w-4" /> New chat
        </Button>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          History
        </p>
        <ScrollArea className="h-[60vh]">
          <div className="space-y-1">
            {history.length === 0 && (
              <p className="text-sm text-muted-foreground">No chats yet</p>
            )}
            {history.map((item) => (
              <button
                key={item.id}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-accent",
                  sessionId === item.id && "bg-accent"
                )}
                onClick={() => setSessionId(item.id)}
              >
                {item.title}
              </button>
            ))}
          </div>
        </ScrollArea>
      </aside>

      <div className="flex min-h-[70vh] flex-col rounded-2xl border border-border/60 bg-card/60 shadow-soft backdrop-blur">
        <div className="border-b border-border/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h1 className="font-display text-lg font-semibold">AI Search</h1>
            <Badge variant="accent">RAG</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask anything about launching and scaling a startup. Answers cite the
            knowledge base.
          </p>
        </div>

        <ScrollArea className="flex-1 px-4 py-6">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-2xl space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <h2 className="font-display text-2xl font-semibold">
                  What do you want to figure out?
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Try a suggested question or type your own.
                </p>
              </motion.div>
              <div className="grid gap-2 sm:grid-cols-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => void sendMessage(q)}
                    className="rounded-xl border border-border/60 bg-background/70 p-3 text-left text-sm transition hover:border-primary/40 hover:shadow-glow"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[90%] rounded-2xl px-4 py-3 text-sm",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "border border-border/60 bg-background/80"
                    )}
                  >
                    {message.role === "assistant" ? (
                      <div className="prose-chat">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight]}
                        >
                          {message.content || (streaming ? "▍" : "")}
                        </ReactMarkdown>
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-4 space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                              Sources
                            </p>
                            <div className="grid gap-2">
                              {message.sources.map((source, idx) => (
                                <a
                                  key={`${source.title}-${idx}`}
                                  href={source.url ?? "#"}
                                  className="rounded-xl border border-border/60 bg-muted/40 p-3 hover:border-primary/40"
                                >
                                  <p className="font-medium">{source.title}</p>
                                  {source.url && (
                                    <p className="text-xs text-muted-foreground">
                                      {source.url}
                                    </p>
                                  )}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      message.content
                    )}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        {related.length > 0 && (
          <div className="border-t border-border/60 px-4 py-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Related articles
            </p>
            <div className="flex flex-wrap gap-2">
              {related.map((item) => (
                <Badge key={item.title} variant="outline">
                  {item.url ? (
                    <a href={item.url}>{item.title}</a>
                  ) : (
                    item.title
                  )}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <form
          className="border-t border-border/60 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
        >
          <div className="mx-auto flex max-w-3xl gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about registration, GST, fundraising…"
              className="min-h-[56px] resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              aria-label="Chat message"
            />
            <Button
              type="submit"
              variant="gradient"
              size="icon"
              className="h-14 w-14 shrink-0"
              disabled={streaming || !input.trim()}
              aria-label="Send message"
            >
              {streaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </form>
      </div>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">How RAG works here</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Your question is embedded, matched against knowledge chunks, then
          passed to Gemini with citations. If the corpus misses a detail, the
          model still provides practical founder guidance.
        </CardContent>
      </Card>
    </div>
  );
}
