'use client';

import { Clipboard } from 'lucide-react';
import { useState } from 'react';

interface Props {
  article: string;
  createdAt: string;
}

export function MessageBubble({ article, createdAt }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(article);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Function to detect and style different text elements
  const renderContent = (text: string) => {
    const lines = text.split('\n');
    
    return lines.map((line, index) => {
      const trimmedLine = line.trim();
      
      // Function to convert markdown bold syntax to HTML
      const convertMarkdownBold = (text: string) => {
        return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      };
      
      // Article title detection (usually the first line with specific patterns)
      if (index === 0 && (trimmedLine.match(/^[A-Z][A-Za-z\s,]+$/) || trimmedLine.length > 20)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h1 
            key={index}
            className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 mt-0 text-center"
            style={{
              lineHeight: '1.2',
              letterSpacing: '-0.03em',
              textShadow: '0 1px 2px rgba(0,0,0,0.1)'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      }
      
      // Main section headings (e.g., "INTRODUCTION:", "CONCLUSION:", "ABSTRACT:")
      if (trimmedLine.match(/^[A-Z][A-Z\s]+:$/)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h2 
            key={index}
            className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 mt-8 first:mt-6 border-b-2 border-blue-200 dark:border-blue-700 pb-2"
            style={{
              lineHeight: '1.3',
              letterSpacing: '-0.02em'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      } 
      
      // Numbered section headings (e.g., "1. Analysis", "2. Discussion")
      else if (trimmedLine.match(/^\d+\.\s+[A-Z][A-Za-z\s]+/)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h3 
            key={index}
            className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 mt-6 text-blue-800 dark:text-blue-300"
            style={{
              lineHeight: '1.4',
              letterSpacing: '-0.01em'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      } 
      
      // Sub-headings (e.g., "Background:", "Methods:", "Results:")
      else if (trimmedLine.match(/^[A-Z][a-z\s]+:$/)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h4 
            key={index}
            className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3 mt-5 text-gray-800 dark:text-gray-200"
            style={{
              lineHeight: '1.4',
              letterSpacing: '-0.01em'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      } 
      
      // Bullet points with capital letters (likely sub-sections)
      else if (trimmedLine.match(/^•\s+[A-Z]/) || trimmedLine.match(/^-\s+[A-Z]/)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h5 
            key={index}
            className="text-base font-medium text-gray-900 dark:text-gray-100 mb-2 mt-3 text-gray-700 dark:text-gray-300"
            style={{
              lineHeight: '1.5'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      } 
      
      // References section detection
      else if (trimmedLine.match(/^References?:?$/i) || trimmedLine.match(/^Bibliography:?$/i)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <h2 
            key={index}
            className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 mt-8 border-b-2 border-green-200 dark:border-green-700 pb-2"
            style={{
              lineHeight: '1.3',
              letterSpacing: '-0.02em'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      }
      
      // Reference entries (numbered or bulleted)
      else if (trimmedLine.match(/^\d+\.\s+[A-Z]/) || trimmedLine.match(/^\[?\d+\]?\s+[A-Z]/)) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <div 
            key={index}
            className="mb-3 text-sm leading-6 text-gray-700 dark:text-gray-300 font-mono bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg border-l-4 border-green-300 dark:border-green-600"
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      }
      
      // Regular paragraph with better spacing
      else if (trimmedLine.length > 0) {
        const processedText = convertMarkdownBold(trimmedLine);
        return (
          <p 
            key={index}
            className="mb-4 text-base leading-7 font-normal text-gray-900 dark:text-gray-100 last:mb-0"
            style={{
              lineHeight: '1.75',
              letterSpacing: '0.01em',
              wordSpacing: '0.05em'
            }}
            dangerouslySetInnerHTML={{ __html: processedText }}
          />
        );
      } 
      
      // Empty line for spacing
      else {
        return <div key={index} className="h-3"></div>;
      }
    });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="prose prose-lg dark:prose-invert max-w-none">
        <div className="article-content text-gray-900 dark:text-gray-100 leading-relaxed">
          {renderContent(article)}
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
        <span className="font-medium">{new Date(createdAt).toLocaleString()}</span>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 font-medium"
          aria-label="Copy article to clipboard"
        >
          <Clipboard size={14} />
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
}
