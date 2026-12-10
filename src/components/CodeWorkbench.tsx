import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  DEFAULT_WALKER_OPTIONS,
  WalkerOptions,
  generateFunctionsSetupPhp,
  generateHeaderTemplatePhp,
  generateWalkerPhp,
} from '../data/walkerGenerator';
import { CodeBlock } from './CodeBlock';

type FileTab = 'walker' | 'header' | 'functions';

interface CodeWorkbenchProps {
  options: WalkerOptions;
  onChangeOptions: (next: WalkerOptions) => void;
  onDownloadFile: (filename: string, content: string) => void;
}

export function CodeWorkbench({
  options,
  onChangeOptions,
  onDownloadFile,
}: CodeWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<FileTab>('walker');

  const walkerPhp = generateWalkerPhp(options);
  const headerPhp = generateHeaderTemplatePhp(options);
  const functionsPhp = generateFunctionsSetupPhp();

  const activeFile =
    activeTab === 'walker'
      ? { filename: 'inc/class-bootstrap-6-navwalker.php', code: walkerPhp }
      : activeTab === 'header'
        ? { filename: 'template-parts/header-navbar.php', code: headerPhp }
        : { filename: 'functions.php', code: functionsPhp };

  const toggleOption = (key: keyof Pick<
    WalkerOptions,
    | 'mapLegacyAlignment'
    | 'buttonForHashToggles'
    | 'supportSubmenus'
    | 'supportDividersAndHeaders'
    | 'strictNullSafety'
  >) => {
    onChangeOptions({
      ...options,
      [key]: !options[key],
    });
  };

  return (
    <section id="walker-code" className="scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            01. Refactored WordPress Walker &amp; Theme Files
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Configure Bootstrap 6 Menu, Drawer, and WordPress 7.0+ PHP compatibility options. All three generated theme files update immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeOptions(DEFAULT_WALKER_OPTIONS)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer self-start lg:self-auto whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Configuration Panel */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Walker Architecture Options
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Tailor output for legacy WP menu migrations or strict Bootstrap 6 markup.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            <label className="flex items-start justify-between gap-3 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Map Legacy Alignment Classes
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Auto-convert dropdown-menu-end &amp; dropup to Floating UI data-bs-placement.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.mapLegacyAlignment}
                onChange={() => toggleOption('mapLegacyAlignment')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-start justify-between gap-3 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Native &lt;button&gt; for # Toggles
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Render &lt;button type="button"&gt; instead of &lt;a href="#"&gt; on menu triggers.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.buttonForHashToggles}
                onChange={() => toggleOption('buttonForHashToggles')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-start justify-between gap-3 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Nested .submenu Support
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Wrap depth &ge; 1 parent items in &lt;div class="submenu"&gt; cleanly.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.supportSubmenus}
                onChange={() => toggleOption('supportSubmenus')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-start justify-between gap-3 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  Dividers &amp; Menu Headers
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Support menu-divider (or ---) and menu-header classes inside .menu.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.supportDividersAndHeaders}
                onChange={() => toggleOption('supportDividersAndHeaders')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
              />
            </label>

            <label className="flex items-start justify-between gap-3 py-3 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  PHP 8.3+ Null-Safe $args
                </span>
                <span className="block text-xs text-slate-500 mt-0.5">
                  Guard $args-&gt;before, link_before, and after with null coalescing.
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.strictNullSafety}
                onChange={() => toggleOption('strictNullSafety')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Navbar Expand Breakpoint
              </span>
              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['sm', 'md', 'lg', 'xl'] as const).map((bp) => (
                  <button
                    key={bp}
                    type="button"
                    onClick={() => onChangeOptions({ ...options, drawerBreakpoint: bp })}
                    className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      options.drawerBreakpoint === bp
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {bp}:
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Mobile &lt;dialog class="drawer"&gt; Side
              </span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                {(['drawer-end', 'drawer-start'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => onChangeOptions({ ...options, drawerPlacement: side })}
                    className={`py-1.5 px-2 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      options.drawerPlacement === side
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    .{side}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setActiveTab('walker')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'walker'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Walker Class (.php)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('header')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'header'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                header-navbar.php
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('functions')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'functions'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                functions.php (ESM)
              </button>
            </div>

            <span className="text-xs text-slate-500">
              {activeTab === 'walker' && 'Drop into /inc/ and require from functions.php'}
              {activeTab === 'header' && 'Replaces .navbar-collapse with <dialog class="drawer">'}
              {activeTab === 'functions' && 'Uses wp_enqueue_script_module() for ESM-only BS6'}
            </span>
          </div>

          <CodeBlock
            filename={activeFile.filename}
            code={activeFile.code}
            language="php"
            onDownload={() =>
              onDownloadFile(
                activeFile.filename.split('/').pop() || 'walker.php',
                activeFile.code
              )
            }
          />
        </div>
      </div>
    </section>
  );
}
