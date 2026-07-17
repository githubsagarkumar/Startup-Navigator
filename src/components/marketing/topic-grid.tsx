"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Building2,
  Lightbulb,
  Wallet,
  Handshake,
  Landmark,
  Flag,
  Scale,
  Receipt,
  Calculator,
  Shield,
  FileKey,
  Palette,
  Megaphone,
  UserPlus,
  Users,
  TrendingUp,
  Rocket,
  CircleDollarSign,
  Bot,
  Workflow,
  Lock,
  PieChart,
  BookOpen,
  Presentation,
  LayoutGrid,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SeedCategory } from "@/content/seed-data";

const iconMap: Record<string, LucideIcon> = {
  Building2,
  Lightbulb,
  Wallet,
  Handshake,
  Landmark,
  Flag,
  Scale,
  Receipt,
  Calculator,
  Shield,
  FileKey,
  Palette,
  Megaphone,
  UserPlus,
  Users,
  TrendingUp,
  Rocket,
  CircleDollarSign,
  Bot,
  Workflow,
  Lock,
  PieChart,
  BookOpen,
  Presentation,
  LayoutGrid,
  Target,
};

export function TopicGrid({
  categories,
  limit,
}: {
  categories: SeedCategory[];
  limit?: number;
}) {
  const list = limit ? categories.slice(0, limit) : categories;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((category, index) => {
        const Icon = iconMap[category.icon] ?? Building2;
        return (
          <motion.div
            key={category.slug}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(index * 0.03, 0.3) }}
          >
            <Link href={`/explore/${category.slug}`}>
              <Card className="group h-full hover:-translate-y-1 hover:shadow-glow">
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: category.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <Badge variant="outline">Guide</Badge>
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary">
                    {category.name}
                  </CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-sm font-medium text-primary">
                    Read article →
                  </span>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}
