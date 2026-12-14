import type { Metadata } from "next";

import { FAQ_ITEMS } from "@/lib/content/faq";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Tanya Jawab",
  description: "Jawaban atas pertanyaan umum seputar durasi, biaya, jadwal, booking, dan kerahasiaan konseling.",
  alternates: { canonical: "/faq" },
};

export default function FAQPage() {
  return (
    <div className="py-10 md:py-14">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <div className="grid gap-4 border-b border-border pb-8 sm:grid-cols-[0.8fr_1.2fr] sm:items-end">
            <h1 className="font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Tanya jawab</h1>
            <p className="text-muted-foreground">Informasi mengenai layanan, jadwal, biaya, dan kerahasiaan konseling.</p>
          </div>
          <Accordion type="single" collapsible className="mt-2 w-full">
            {FAQ_ITEMS.map((item, index) => (
              <AccordionItem key={item.question} value={`item-${index}`}>
                <AccordionTrigger>{item.question}</AccordionTrigger>
                <AccordionContent>{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
