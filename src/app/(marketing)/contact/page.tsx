import type { Metadata } from "next";
import { ContactForm } from "@/components/marketing/contact-form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Startup Navigator team.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-32">
      <div className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Contact us
        </h1>
        <p className="mt-3 text-muted-foreground">
          Partnerships, product feedback, or enterprise knowledge-base setups —
          we read every message.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <ContactForm />

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Mail className="h-4 w-4 text-primary" /> Email
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              hello@startupnavigator.app
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" /> Office
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Bengaluru, Karnataka, India
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-4 w-4 text-primary" /> Social
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4 text-sm">
              <a className="text-primary hover:underline" href="https://x.com" target="_blank" rel="noreferrer">
                X / Twitter
              </a>
              <a className="text-primary hover:underline" href="https://linkedin.com" target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a className="text-primary hover:underline" href="https://github.com" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </CardContent>
          </Card>

          <div className="overflow-hidden rounded-2xl border border-border/60 shadow-soft">
            <iframe
              title="Startup Navigator office map"
              src="https://maps.google.com/maps?q=Bengaluru&t=&z=12&ie=UTF8&iwloc=&output=embed"
              className="h-64 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto mt-16 max-w-3xl">
        <h2 className="mb-4 font-display text-2xl font-semibold">Contact FAQ</h2>
        <Accordion type="single" collapsible>
          <AccordionItem value="1">
            <AccordionTrigger>How fast do you reply?</AccordionTrigger>
            <AccordionContent>
              Usually within 1–2 business days. Enterprise requests are prioritized.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="2">
            <AccordionTrigger>Can you white-label the knowledge base?</AccordionTrigger>
            <AccordionContent>
              Yes. Contact us with your corpus size and compliance requirements.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
