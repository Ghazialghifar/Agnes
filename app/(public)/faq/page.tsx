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
        <div className="mx-auto max-w-2xl">
          <h1 className="text-center font-serif text-[2rem] font-semibold sm:text-4xl md:text-5xl">Tanya jawab</h1>
          <p className="mt-3 text-center text-muted-foreground">Beberapa hal yang sering ditanyakan sebelum memulai. Semoga membuatmu sedikit lebih tenang.</p>
          <Accordion type="single" collapsible className="mt-10 w-full">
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
