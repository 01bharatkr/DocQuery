'use client';

import { useState, useCallback, DragEvent, useRef, useEffect } from 'react';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
}

export default function FileUpload({ onFileUpload }: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isUploading) {
      setProgress(0);
      timer = setInterval(() => {
        setProgress(oldProgress => {
          if (oldProgress >= 100) {
            clearInterval(timer);
            return 100;
          }
          const diff = Math.random() * 20;
          return Math.min(oldProgress + diff, 100);
        });
      }, 200);
    }
    return () => {
      clearInterval(timer);
    };
  }, [isUploading]);

  const handleFile = useCallback((file: File) => {
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        onFileUpload(file);
        // The parent component will set its state, causing this component to unmount.
        // No need to setIsUploading(false) here.
      }, 1500);
    }
  }, [onFileUpload]);

  const handleDrag = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  const onButtonClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors
        ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={handleChange}
        accept=".pdf,.docx,.txt"
        disabled={isUploading}
      />
      <div className="flex flex-col items-center gap-4">
        <UploadCloud className="w-12 h-12 text-muted-foreground" />
        {isUploading ? (
          <div className="w-full max-w-xs space-y-2">
            <p className="text-primary font-semibold">Processing document...</p>
            <Progress value={progress} className="w-full" />
          </div>
        ) : isDragActive ? (
          <p className="text-primary font-semibold">Drop the file here...</p>
        ) : (
          <div>
            <p className="mb-2">Drag & drop a document here</p>
            <p className="text-xs text-muted-foreground">Supported: PDF, DOCX, TXT</p>
          </div>
        )}
        <Button variant="outline" className="mt-4" onClick={onButtonClick} disabled={isUploading}>
          Select Document
        </Button>
      </div>
    </div>
  );
}
