import { Download } from 'lucide-react';
import { useState } from 'react';
import { CodeWorkbench } from './components/CodeWorkbench';
import { DiffExplorer } from './components/DiffExplorer';
import { LiveSimulator } from './components/LiveSimulator';
import { MigrationAuditTable } from './components/MigrationAuditTable';
import {
  DEFAULT_WALKER_OPTIONS,
  WalkerOptions,
  generateWalkerPhp,
} from './data/walkerGenerator';

export default function App() {
  const [options, setOptions] = useState<WalkerOptions>(DEFAULT_WALKER_OPTIONS);

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleDownloadWalker = () => {
    downloadFile('class-bootstrap-6-navwalker.php', generateWalkerPhp(options));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            BS6 Walker Studio
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#walker-code"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Walker Code
            </a>
            <a
              href="#diff-explorer"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Code Diff
            </a>
            <a
              href="#live-simulator"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Simulator
            </a>
            <a
              href="#migration-matrix"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Migration Matrix
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadWalker}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download PHP</span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-16">
        {/* Hero Overview */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>AlexWebLab/bootstrap-5-wordpress-navbar-walker</span>
              <span aria-hidden="true">·</span>
              <span>Bootstrap 6.0 Alpha 2</span>
              <span aria-hidden="true">·</span>
              <span>WordPress 7.0+</span>
              <span aria-hidden="true">·</span>
              <span>PHP 8.3–8.5</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Bootstrap 6 &amp; WordPress Navbar Walker Refactor
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Migrates the classic Bootstrap 5 WordPress nav walker to Bootstrap 6&apos;s native{' '}
              <span className="font-mono text-sm text-slate-800">.menu</span> and{' '}
              <span className="font-mono text-sm text-slate-800">&lt;dialog class="drawer"&gt;</span>{' '}
              architecture, Floating UI placement attributes, ESM script modules, and strict PHP 8+ parent signatures.
            </p>
          </div>

          {/* 4-Column Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-200">
            <div className="py-2">
              <div className="text-xs text-slate-500">Overlay Engine</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                .menu + Floating UI
              </div>
            </div>
            <div className="py-2">
              <div className="text-xs text-slate-500">Mobile Collapse</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                &lt;dialog class="drawer"&gt;
              </div>
            </div>
            <div className="py-2">
              <div className="text-xs text-slate-500">WordPress Target</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                WP 7.0+ / PHP 8.3–8.5
              </div>
            </div>
            <div className="py-2">
              <div className="text-xs text-slate-500">JS Delivery</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                wp_enqueue_script_module()
              </div>
            </div>
          </div>
        </section>

        <CodeWorkbench
          options={options}
          onChangeOptions={setOptions}
          onDownloadFile={downloadFile}
        />

        <DiffExplorer />

        <LiveSimulator options={options} />

        <MigrationAuditTable />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Refactored from AlexWebLab/bootstrap-5-wordpress-navbar-walker for Bootstrap 6 &amp; WordPress 7.0+
          </span>
          <a
            href="#walker-code"
            className="text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Back to Walker Code
          </a>
        </div>
      </footer>
    </div>
  );
}
