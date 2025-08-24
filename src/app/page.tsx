'use client';

import { useState } from 'react';
import type { Message } from '@/components/docuquery/ChatInterface';
import FileUpload from '@/components/docuquery/FileUpload';
import ChatInterface from '@/components/docuquery/ChatInterface';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, FileText, Upload } from 'lucide-react';

export default function DocQueryPage() {
  const [document, setDocument] = useState<{ name: string; content: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleDocumentUpload = (file: File) => {
    // Client-side text extraction is limited. 
    // For a production app, use a server-side service to parse PDF, DOCX, etc.
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setDocument({ name: file.name, content });
        setMessages([
          {
            id: '1',
            role: 'assistant',
            content: `Document "${file.name}" uploaded successfully. You can now ask questions about its content.`,
          },
        ]);
      };
      reader.readAsText(file);
    } else {
      // Simulate reading for other file types by creating dummy content.
      const dummyContent = `This is a placeholder for the content of "${file.name}". A real application would extract the text from the file on a server. You can ask questions based on this simulated content. For example: "What is this document about?"`;
      setDocument({ name: file.name, content: dummyContent });
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: `Document "${file.name}" uploaded. What would you like to know?`,
        },
      ]);
    }
  };

  const handleReset = () => {
    setDocument(null);
    setMessages([]);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="bg-card border-b shadow-sm sticky top-0 z-10">
        <div className="container mx-auto p-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold font-headline text-primary">DocQuery</h1>
           {document && <Button onClick={handleReset} variant="outline"><Upload className="mr-2 h-4 w-4"/>Upload New</Button>}
        </div>
      </header>
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start h-full">
          <Card className="lg:col-span-2 lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="text-primary" />
                <span>Your Document</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {document ? (
                <div className="space-y-4 text-center">
                    <p className="font-semibold text-lg">{document.name}</p>
                    <p className="text-sm text-muted-foreground p-4 bg-muted rounded-md h-48 overflow-y-auto text-left">
                      {document.content}
                    </p>
                </div>
              ) : (
                <FileUpload onFileUpload={handleDocumentUpload} />
              )}
            </CardContent>
          </Card>
          
          <Card className="lg:col-span-3 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="text-primary" />
                <span>Chat with Document</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ChatInterface
                messages={messages}
                setMessages={setMessages}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                documentContent={document?.content}
              />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
