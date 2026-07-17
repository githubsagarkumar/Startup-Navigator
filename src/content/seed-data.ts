export type SeedCategory = {
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  order: number;
};

export type SeedArticle = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  featured?: boolean;
  readTime: number;
};

export type SeedResource = {
  title: string;
  slug: string;
  description: string;
  type:
    | "PDF"
    | "TEMPLATE"
    | "CHECKLIST"
    | "LINK"
    | "POLICY"
    | "PITCH_DECK"
    | "LEGAL"
    | "BUSINESS_PLAN";
  categorySlug: string;
  externalUrl?: string;
  tags: string[];
  featured?: boolean;
};

export const CATEGORIES: SeedCategory[] = [
  { name: "Company Registration", slug: "company-registration", description: "Incorporate your startup legally in India", icon: "Building2", color: "#2563EB", order: 1 },
  { name: "Business Ideas", slug: "business-ideas", description: "Validate and refine startup ideas", icon: "Lightbulb", color: "#7C3AED", order: 2 },
  { name: "Funding", slug: "funding", description: "Raise capital from angels to VCs", icon: "Wallet", color: "#14B8A6", order: 3 },
  { name: "Investors", slug: "investors", description: "Find and pitch the right investors", icon: "Handshake", color: "#2563EB", order: 4 },
  { name: "Government Schemes", slug: "government-schemes", description: "Central and state startup incentives", icon: "Landmark", color: "#7C3AED", order: 5 },
  { name: "Startup India", slug: "startup-india", description: "DPIIT recognition and benefits", icon: "Flag", color: "#14B8A6", order: 6 },
  { name: "Legal Compliance", slug: "legal-compliance", description: "Stay compliant as you scale", icon: "Scale", color: "#2563EB", order: 7 },
  { name: "GST", slug: "gst", description: "GST registration, filing, and credits", icon: "Receipt", color: "#7C3AED", order: 8 },
  { name: "Income Tax", slug: "income-tax", description: "Tax planning for startups", icon: "Calculator", color: "#14B8A6", order: 9 },
  { name: "Trademark", slug: "trademark", description: "Protect your brand identity", icon: "Shield", color: "#2563EB", order: 10 },
  { name: "Patent", slug: "patent", description: "IP protection for inventions", icon: "FileKey", color: "#7C3AED", order: 11 },
  { name: "Branding", slug: "branding", description: "Build a memorable brand", icon: "Palette", color: "#14B8A6", order: 12 },
  { name: "Marketing", slug: "marketing", description: "Acquire customers cost-effectively", icon: "Megaphone", color: "#2563EB", order: 13 },
  { name: "Hiring", slug: "hiring", description: "Recruit early talent", icon: "UserPlus", color: "#7C3AED", order: 14 },
  { name: "HR", slug: "hr", description: "People ops and culture", icon: "Users", color: "#14B8A6", order: 15 },
  { name: "Sales", slug: "sales", description: "Close deals and build pipelines", icon: "TrendingUp", color: "#2563EB", order: 16 },
  { name: "Scaling", slug: "scaling", description: "Grow operations without breaking", icon: "Rocket", color: "#7C3AED", order: 17 },
  { name: "Fundraising", slug: "fundraising", description: "Run an effective raise", icon: "CircleDollarSign", color: "#14B8A6", order: 18 },
  { name: "AI Tools", slug: "ai-tools", description: "Leverage AI across your stack", icon: "Bot", color: "#2563EB", order: 19 },
  { name: "Automation", slug: "automation", description: "Automate ops and workflows", icon: "Workflow", color: "#7C3AED", order: 20 },
  { name: "Cyber Security", slug: "cyber-security", description: "Secure product and data", icon: "Lock", color: "#14B8A6", order: 21 },
  { name: "Finance", slug: "finance", description: "Runway, burn, and forecasting", icon: "PieChart", color: "#2563EB", order: 22 },
  { name: "Accounting", slug: "accounting", description: "Books, payroll, and audits", icon: "BookOpen", color: "#7C3AED", order: 23 },
  { name: "Pitch Deck", slug: "pitch-deck", description: "Craft investor-ready decks", icon: "Presentation", color: "#14B8A6", order: 24 },
  { name: "Business Model", slug: "business-model", description: "Design sustainable monetization", icon: "LayoutGrid", color: "#2563EB", order: 25 },
  { name: "Customer Acquisition", slug: "customer-acquisition", description: "Find and convert your market", icon: "Target", color: "#7C3AED", order: 26 },
];

function articleBody(topic: string, steps: string[]) {
  return `# ${topic}

## Overview
${topic} is a critical milestone for Indian founders. This guide walks you through practical steps, common pitfalls, and resources used by successful startups.

## Why it matters
Getting this right early reduces legal risk, improves fundraising outcomes, and builds trust with customers and partners.

## Step-by-step guide
${steps.map((s, i) => `### Step ${i + 1}\n${s}`).join("\n\n")}

## Checklist
${steps.map((s) => `- [ ] ${s.split(".")[0]}`).join("\n")}

## Common mistakes
- Skipping documentation and verbal-only agreements
- Ignoring compliance until a funding round
- Copying templates without localization for India
- Underestimating timelines and government processing delays

## Expert tips
- Keep a shared founder folder for certificates and filings
- Use professional advisors for incorporation and tax elections
- Document decisions in board minutes even as a small team
- Revisit this topic every funding or hiring milestone

## Related resources
Explore templates, government portals, and checklists in the Resources section of Startup Navigator.

## Next actions
1. Complete the checklist above
2. Bookmark related articles
3. Ask AI Search a follow-up question specific to your stage
`;
}

export const ARTICLES: SeedArticle[] = CATEGORIES.map((cat, index) => ({
  title: `Complete Guide to ${cat.name} for Startups`,
  slug: cat.slug,
  excerpt: cat.description + ". Practical steps, checklists, and India-specific guidance for founders.",
  categorySlug: cat.slug,
  featured: index < 8,
  readTime: 8 + (index % 5),
  content: articleBody(cat.name, [
    `Research the regulatory and market context for ${cat.name.toLowerCase()} in India.`,
    `Prepare required documents, accounts, and stakeholder approvals before you start.`,
    `Execute the core process using official portals or reputable platforms.`,
    `Validate outcomes, store certificates securely, and set calendar reminders for renewals.`,
    `Integrate ${cat.name.toLowerCase()} into your operating cadence and fundraising narrative.`,
  ]),
}));

export const RESOURCES: SeedResource[] = [
  {
    title: "DPIIT Startup Recognition Checklist",
    slug: "dpiit-startup-recognition-checklist",
    description: "Step-by-step checklist to apply for Startup India recognition.",
    type: "CHECKLIST",
    categorySlug: "startup-india",
    externalUrl: "https://www.startupindia.gov.in/",
    tags: ["government", "dpiit", "recognition"],
    featured: true,
  },
  {
    title: "Pitch Deck Template (Series A ready)",
    slug: "pitch-deck-template-series-a",
    description: "12-slide investor pitch deck structure used by funded startups.",
    type: "PITCH_DECK",
    categorySlug: "pitch-deck",
    tags: ["fundraising", "investors", "template"],
    featured: true,
  },
  {
    title: "Founders Agreement Legal Template",
    slug: "founders-agreement-template",
    description: "Equity, vesting, IP assignment, and decision rights template outline.",
    type: "LEGAL",
    categorySlug: "legal-compliance",
    tags: ["legal", "founders", "equity"],
    featured: true,
  },
  {
    title: "GST Registration Guide PDF",
    slug: "gst-registration-guide",
    description: "How to register for GST, file returns, and claim input tax credit.",
    type: "PDF",
    categorySlug: "gst",
    externalUrl: "https://www.gst.gov.in/",
    tags: ["gst", "tax", "compliance"],
  },
  {
    title: "Business Plan Canvas",
    slug: "business-plan-canvas",
    description: "One-page business model canvas for early validation.",
    type: "BUSINESS_PLAN",
    categorySlug: "business-model",
    tags: ["lean", "canvas", "validation"],
  },
  {
    title: "Hiring Scorecard Template",
    slug: "hiring-scorecard-template",
    description: "Structured interview scorecard for first 10 hires.",
    type: "TEMPLATE",
    categorySlug: "hiring",
    tags: ["hr", "recruiting"],
  },
  {
    title: "MSME / Udyam Registration Link",
    slug: "msme-udyam-link",
    description: "Official portal for Udyam registration and MSME benefits.",
    type: "LINK",
    categorySlug: "government-schemes",
    externalUrl: "https://udyamregistration.gov.in/",
    tags: ["msme", "government"],
  },
  {
    title: "Trademark Filing Policy Notes",
    slug: "trademark-filing-policy",
    description: "Class selection, search strategy, and filing timeline overview.",
    type: "POLICY",
    categorySlug: "trademark",
    externalUrl: "https://ipindia.gov.in/",
    tags: ["ip", "brand"],
  },
  {
    title: "Runway & Burn Tracker",
    slug: "runway-burn-tracker",
    description: "Spreadsheet structure to track monthly burn and runway.",
    type: "TEMPLATE",
    categorySlug: "finance",
    tags: ["finance", "runway"],
    featured: true,
  },
  {
    title: "Customer Acquisition Playbook",
    slug: "customer-acquisition-playbook",
    description: "Channels, CAC benchmarks, and experiment backlog for early growth.",
    type: "PDF",
    categorySlug: "customer-acquisition",
    tags: ["growth", "marketing", "sales"],
  },
];

export const SUGGESTED_QUESTIONS = [
  "How do I register a startup in India?",
  "What documents do I need for DPIIT recognition?",
  "How should I structure my pitch deck?",
  "What government schemes can my SaaS startup use?",
  "How do I register for GST as a new company?",
  "What is a fair founder equity split?",
  "How do I find angel investors in India?",
  "What are the steps to trademark my brand?",
];

export const TESTIMONIALS = [
  {
    name: "Ananya Rao",
    role: "Founder, NovaHealth",
    quote: "Startup Navigator replaced weeks of scattered Google searches with clear, cited answers. We incorporated in days, not months.",
  },
  {
    name: "Vikram Shah",
    role: "CEO, Parcelly",
    quote: "The AI search with real sources is what sold us. It feels like having a startup counsel on call.",
  },
  {
    name: "Meera Iyer",
    role: "COO, SkillMint",
    quote: "From GST to fundraising templates, everything is actionable. Our team bookmarks resources constantly.",
  },
];

export const ROADMAP_STEPS = [
  { title: "Ideate & Validate", description: "Pressure-test the problem, market, and willingness to pay." },
  { title: "Incorporate", description: "Choose entity type, register, and open accounts." },
  { title: "Comply", description: "GST, labor, IP, and Startup India recognition." },
  { title: "Build & Launch", description: "Ship MVP, acquire first customers, measure retention." },
  { title: "Fundraise", description: "Story, deck, data room, and investor outreach." },
  { title: "Scale", description: "Hire, automate, expand markets, and strengthen moats." },
];

export const STATS = [
  { label: "Topics covered", value: "26+" },
  { label: "Founder guides", value: "50+" },
  { label: "Templates & links", value: "100+" },
  { label: "AI answers / day", value: "10k+" },
];
