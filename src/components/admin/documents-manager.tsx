"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DocumentsManager() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  async function ingestText() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      toast.success("Document indexed into knowledge base");
      setTitle("");
      setContent("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Indexing failed");
    } finally {
      setLoading(false);
    }
  }

  async function uploadPdf() {
    if (!file) return;
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("title", title || file.name);
      const res = await fetch("/api/admin/documents/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      toast.success("PDF uploaded and indexed");
      setFile(null);
      setTitle("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">AI Documents</h1>
        <p className="mt-2 text-muted-foreground">
          Manage the RAG knowledge base — paste text or upload PDFs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ingest text document</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input
            placeholder="Document title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Paste knowledge base content…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[180px]"
          />
          <Button variant="gradient" disabled={loading} onClick={() => void ingestText()}>
            Chunk & embed
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload PDF</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Input
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <Button variant="outline" disabled={loading || !file} onClick={() => void uploadPdf()}>
            Upload to Supabase + index
          </Button>
          <p className="text-xs text-muted-foreground">
            Requires Supabase Storage and Gemini API key for embeddings. Without
            them, text is stored and keyword retrieval still works.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
