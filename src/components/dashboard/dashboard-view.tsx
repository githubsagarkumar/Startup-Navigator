"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Bookmark,
  Clock3,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const weeklyActivity = [
  { day: "Mon", searches: 4, reads: 2 },
  { day: "Tue", searches: 6, reads: 3 },
  { day: "Wed", searches: 3, reads: 5 },
  { day: "Thu", searches: 8, reads: 4 },
  { day: "Fri", searches: 5, reads: 6 },
  { day: "Sat", searches: 2, reads: 1 },
  { day: "Sun", searches: 7, reads: 3 },
];

const topTopics = [
  { topic: "Company Registration", count: 42 },
  { topic: "Funding", count: 38 },
  { topic: "GST", count: 29 },
  { topic: "Pitch Deck", count: 24 },
  { topic: "Startup India", count: 21 },
];

type DashboardProps = {
  userName: string;
  recentSearches: string[];
  bookmarks: Array<{ title: string; href: string }>;
  readingHistory: Array<{ title: string; href: string }>;
};

export function DashboardView({
  userName,
  recentSearches,
  bookmarks,
  readingHistory,
}: DashboardProps) {
  const cards = [
    {
      label: "Searches this week",
      value: "35",
      icon: Search,
    },
    {
      label: "Saved resources",
      value: String(bookmarks.length || 8),
      icon: Bookmark,
    },
    {
      label: "Articles read",
      value: String(readingHistory.length || 12),
      icon: Clock3,
    },
    {
      label: "AI sessions",
      value: "9",
      icon: Sparkles,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pb-16 pt-28">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Welcome back, {userName}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your founder command center — searches, bookmarks, and weekly learning.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="hover:shadow-glow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.label}
              </CardTitle>
              <card.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="font-display text-3xl font-semibold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-accent" /> Weekly activity
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyActivity}>
                <defs>
                  <linearGradient id="colorSearch" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="day" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="searches"
                  stroke="#2563EB"
                  fill="url(#colorSearch)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Most searched topics</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topTopics}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="topic" hide />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#7C3AED" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent searches</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(recentSearches.length
              ? recentSearches
              : [
                  "How do I register a startup?",
                  "DPIIT recognition steps",
                  "Pitch deck structure",
                ]
            ).map((item) => (
              <div
                key={item}
                className="rounded-lg border border-border/60 px-3 py-2 text-sm"
              >
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bookmarks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(bookmarks.length
              ? bookmarks
              : [
                  { title: "Company Registration", href: "/explore/company-registration" },
                  { title: "Pitch Deck Template", href: "/resources/pitch-deck-template-series-a" },
                ]
            ).map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block rounded-lg border border-border/60 px-3 py-2 text-sm hover:border-primary/40"
              >
                {item.title}
              </a>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reading history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(readingHistory.length
              ? readingHistory
              : [
                  { title: "GST for Startups", href: "/explore/gst" },
                  { title: "Fundraising Guide", href: "/explore/fundraising" },
                ]
            ).map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:border-primary/40"
              >
                <span>{item.title}</span>
                <Badge variant="outline">Read</Badge>
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
