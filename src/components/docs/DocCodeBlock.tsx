import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../lib/utils';

export interface DocCodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  isTerminal?: boolean;
  className?: string;
}

export const DocCodeBlock: React.FC<DocCodeBlockProps> = ({
  code,
  language = 'bash',
  title,
  isTerminal = false,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    copyToClipboard(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // For non-terminal blocks, use the title; otherwise fall back to the language label.
  const label = title ?? (isTerminal ? 'Terminal' : language);

  return (
    <div
      className={`rounded-xl border border-border bg-[#F1F1F2] dark:bg-[#18181B] text-text-primary overflow-hidden my-5 transition-colors ${className}`}
    >
      {/* Header bar — theme-aware hairline bar matching Skill & Component Detail blocks */}
      <div className="flex items-center justify-between pl-4 pr-1.5 min-h-[42px] border-b border-border">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-subtle truncate">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code to clipboard'}
          className="inline-flex items-center justify-center min-w-11 min-h-11 sm:min-w-9 sm:min-h-9 rounded-lg text-text-subtle hover:text-text-primary hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--indicator-active)] focus-visible:ring-offset-1 focus-visible:ring-offset-[#F1F1F2] dark:focus-visible:ring-offset-[#18181B] cursor-pointer shrink-0"
          title={copied ? 'Copied' : 'Copy'}
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Code area */}
      <pre className="px-4 sm:px-5 py-4 text-[13px] font-mono text-text-primary leading-[1.65] overflow-x-auto scrollbar-none whitespace-pre">
        <code>{code.trim()}</code>
      </pre>

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Code copied to clipboard' : ''}
      </span>
    </div>
  );
};
