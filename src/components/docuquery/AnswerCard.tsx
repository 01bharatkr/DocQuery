'use client';

import { Lightbulb, BookOpen } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';

interface AnswerCardProps {
  answer: string;
  sources: string[];
}

export default function AnswerCard({ answer, sources }: AnswerCardProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
        <p className="text-card-foreground whitespace-pre-wrap">{answer}</p>
      </div>
      {sources && sources.length > 0 && (
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger className="py-2 hover:no-underline text-sm text-accent hover:text-accent/90">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>View Sources</span>
                <Badge variant="outline" className="border-accent text-accent">{sources.length}</Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-3 pt-2 text-sm text-muted-foreground border-t">
                {sources.map((source, index) => (
                  <li key={index} className="relative pl-5">
                    <div className="absolute left-0 top-1 h-2 w-2 rounded-full bg-accent/50" />
                    <span className="italic">"{source}"</span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}
