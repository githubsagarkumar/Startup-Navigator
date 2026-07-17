"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-4 text-center text-white">
        <h1 className="text-3xl font-semibold">500 — Server error</h1>
        <p className="max-w-md text-slate-300">
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          onClick={reset}
          className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-medium"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
