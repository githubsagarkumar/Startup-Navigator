import type { Metadata, Viewport } from "next";
import { Outfit, Sora } from "next/font/google";
import { Toaster } from "sonner";
import { ConditionalClerkProvider } from "@/components/providers/clerk-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: {
    default: "Startup Navigator – Comprehensive Guide to Startups",
    template: "%s | Startup Navigator",
  },
  description:
    "AI-powered guidance for company registration, funding, compliance, and scaling your startup in India.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
  openGraph: {
    title: "Startup Navigator",
    description: "Launch your startup with AI guidance.",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Startup Navigator",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} ${sora.variable} antialiased`}>
        <ConditionalClerkProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <QueryProvider>
              {children}
              <Toaster richColors position="top-right" closeButton />
            </QueryProvider>
          </ThemeProvider>
        </ConditionalClerkProvider>
      </body>
    </html>
  );
}
