import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import {
  DIFF_CHANGE_BLOCKS,
  DiffCategory,
  ORIGINAL_BS5_WALKER_CODE,
} from '../data/migrationData';
import { CodeBlock } from './CodeBlock';

export function DiffExplorer() {
  const [filter, setFilter] = useState<DiffCategory>('all');
  const [showOriginalSource, setShowOriginalSource] = useState(false);

  const visibleBlocks =
    filter === 'all'
      ? DIFF_CHANGE_BLOCKS
      : DIFF_CHANGE_BLOCKS.filter((block) => block.category === filter);

  const tabs: { id: DiffCategory; label: string }[] = [
    { id: 'all', label: 'All Changes' },
    { id: 'bootstrap6', label: 'Bootstrap 6 Markup' },
    { id: 'wordpress-php8', label: 'WordPress 7 / PHP 8+' },
    { id: 'bugs-a11y', label: 'Bug Fixes & A11y' },
  ];

  return (
    <section id="diff-explorer" className="scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            02. Before &amp; After Refactoring Diff
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Line-by-line architectural changes between the original{' '}
            <span className="font-mono text-xs text-slate-800">
              AlexWebLab/bootstrap-5-wordpress-navbar-walker
            </span>{' '}
            and the Bootstrap 6 + WordPress 7.0+ implementation.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start lg:self-auto overflow-x-auto max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {visibleBlocks.map((block) => (
          <article
            key={block.id}
            className="rounded-xl border border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100">
              <div className="text-xs text-slate-500 mb-1">
                <span>{block.categoryLabel}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900">
                {block.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {block.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 bg-slate-950">
              <div className="min-w-0">
                <div className="px-4 py-2 bg-rose-950/40 border-b border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-rose-300">
                    Bootstrap 5 Original (functions.php)
                  </span>
                  <span className="font-mono text-[11px] text-rose-400/80">
                    Removed / Replaced
                  </span>
                </div>
                <pre className="p-4 overflow-x-auto font-mono text-xs leading-6 text-rose-100/90">
                  {block.before}
                </pre>
              </div>

              <div className="min-w-0">
                <div className="px-4 py-2 bg-emerald-950/40 border-b border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-emerald-300">
                    Bootstrap 6 + WordPress 7.0+
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400/80">
                    Refactored
                  </span>
                </div>
                <pre className="p-4 overflow-x-auto font-mono text-xs leading-6 text-emerald-100/95">
                  {block.after}
                </pre>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setShowOriginalSource((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {showOriginalSource ? (
            <ChevronUp className="w-4 h-4 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
          )}
          <span>
            {showOriginalSource
              ? 'Hide Original Repository Source (bootstrap_5_wp_nav_menu_walker)'
              : 'Inspect Full Original Repository Source (bootstrap_5_wp_nav_menu_walker)'}
          </span>
        </button>

        {showOriginalSource && (
          <div className="mt-3">
            <CodeBlock
              filename="original/AlexWebLab/bootstrap-5-wordpress-navbar-walker/functions.php"
              code={ORIGINAL_BS5_WALKER_CODE}
              language="php"
              maxHeightClass="max-h-[380px]"
            />
          </div>
        )}
      </div>
    </section>
  );
}
