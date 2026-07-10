import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function PrivacyPage() {
  const contentPath = path.join(process.cwd(), 'src', 'content', 'privacy.md');
  const content = fs.readFileSync(contentPath, 'utf8');

  return (
    <div className="flex flex-col gap-6 pt-6">
      <div className="flex items-center gap-3">
        <Link
          href="/settings"
          className="p-1.5 -ml-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer text-foreground"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold">Privacy Policy</h1>
      </div>

      <div className="glass-card p-5 prose prose-sm prose-invert max-w-none">
        <style>{`
          .prose h1 { display: none; } /* Hide h1 as it's in the header */
          .prose h2 { margin-top: 1.5em; margin-bottom: 0.5em; color: var(--foreground); font-size: 1.125rem; }
          .prose p { color: var(--muted-foreground); margin-bottom: 1em; line-height: 1.6; }
          .prose strong { color: var(--foreground); font-weight: 600; }
        `}</style>
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
