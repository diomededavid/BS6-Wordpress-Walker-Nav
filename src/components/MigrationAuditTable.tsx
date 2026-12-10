import { Search } from 'lucide-react';
import { useState } from 'react';
import { MIGRATION_AUDIT_ROWS } from '../data/migrationData';

export function MigrationAuditTable() {
  const [query, setQuery] = useState('');

  const normalized = query.trim().toLowerCase();
  const filteredRows = normalized
    ? MIGRATION_AUDIT_ROWS.filter(
        (row) =>
          row.area.toLowerCase().includes(normalized) ||
          row.legacyBs5.toLowerCase().includes(normalized) ||
          row.refactoredBs6.toLowerCase().includes(normalized) ||
          row.impact.toLowerCase().includes(normalized)
      )
    : MIGRATION_AUDIT_ROWS;

  return (
    <section id="migration-matrix" className="scroll-mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            04. Bootstrap 6 &amp; WordPress 7.0 Migration Matrix
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Reference checklist covering Bootstrap 6 Alpha 2 markup changes, Floating UI positioning, ESM module loading, and WordPress PHP 8.3–8.5 walker requirements.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter classes or hooks..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Component / Hook</th>
                <th className="py-3 px-4">Bootstrap 5 / Legacy WP</th>
                <th className="py-3 px-4">Bootstrap 6 / WordPress 7.0+</th>
                <th className="py-3 px-4">Migration Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 px-4 text-center text-sm text-slate-500"
                  >
                    No migration rules match "{query}". Clear the search field to view all 9 entries.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.area} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {row.area}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-rose-700">
                      {row.legacyBs5}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-emerald-700">
                      {row.refactoredBs6}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 leading-relaxed min-w-[240px]">
                      {row.impact}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
