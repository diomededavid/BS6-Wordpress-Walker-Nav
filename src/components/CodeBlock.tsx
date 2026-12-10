import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';

interface CodeBlockProps {
  filename: string;
  code: string;
  language?: 'php' | 'html';
  onDownload?: () => void;
  maxHeightClass?: string;
}

export function CodeBlock({
  filename,
  code,
  language = 'php',
  onDownload,
  maxHeightClass = 'max-h-[560px]',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const lines = code.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono text-xs font-medium text-slate-200 truncate">
            {filename}
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {lines.length} lines · {language.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>

          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save File</span>
            </button>
          )}
        </div>
      </div>

      <div className={`overflow-auto ${maxHeightClass}`}>
        <table className="w-full border-collapse font-mono text-[13px] leading-6">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-900/70 transition-colors">
                <td
                  className="select-none w-12 px-3 text-right text-xs text-slate-500 border-r border-slate-800/80 tabular-nums align-top"
                  aria-hidden="true"
                >
                  {idx + 1}
                </td>
                <td className="px-4 whitespace-pre text-slate-100 align-top">
                  {line || ' '}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
