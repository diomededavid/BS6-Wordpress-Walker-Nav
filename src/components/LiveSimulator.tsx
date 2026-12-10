import {
  ChevronDown,
  ChevronRight,
  Menu as MenuIcon,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  INITIAL_DEMO_MENU,
  MenuNode,
  WalkerOptions,
  renderSimulatedHtml,
} from '../data/walkerGenerator';
import { CodeBlock } from './CodeBlock';

interface LiveSimulatorProps {
  options: WalkerOptions;
}

export function LiveSimulator({ options }: LiveSimulatorProps) {
  const [menuNodes, setMenuNodes] = useState<MenuNode[]>(INITIAL_DEMO_MENU);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [navbarTheme, setNavbarTheme] = useState<'light' | 'dark'>('light');
  const [openMenuId, setOpenMenuId] = useState<number | null>(102);
  const [openSubmenuId, setOpenSubmenuId] = useState<number | null>(205);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newItemLabel, setNewItemLabel] = useState('');

  const generatedHtml = renderSimulatedHtml(menuNodes, options);

  const setActiveItem = (targetId: number) => {
    const updateTree = (nodes: MenuNode[]): { items: MenuNode[]; hasActive: boolean } => {
      let branchActive = false;
      const items = nodes.map((node) => {
        if (node.children && node.children.length > 0) {
          const childResult = updateTree(node.children);
          const isSelf = node.id === targetId;
          if (isSelf || childResult.hasActive) {
            branchActive = true;
          }
          return {
            ...node,
            current: isSelf,
            currentAncestor: !isSelf && childResult.hasActive,
            children: childResult.items,
          };
        }
        const isSelf = node.id === targetId;
        if (isSelf) branchActive = true;
        return {
          ...node,
          current: isSelf,
          currentAncestor: false,
        };
      });
      return { items, hasActive: branchActive };
    };

    setMenuNodes((prev) => updateTree(prev).items);
  };

  const cyclePlacement = (targetId: number) => {
    const placements = ['bottom-start', 'bottom-end', 'top-start'];
    setMenuNodes((prev) =>
      prev.map((node) => {
        if (node.id !== targetId) return node;
        const currentIdx = placements.indexOf(node.placement || 'bottom-start');
        const nextPlacement = placements[(currentIdx + 1) % placements.length];
        return { ...node, placement: nextPlacement };
      })
    );
  };

  const toggleDisabled = (targetId: number) => {
    const toggleTree = (nodes: MenuNode[]): MenuNode[] =>
      nodes.map((node) => ({
        ...node,
        disabled: node.id === targetId ? !node.disabled : node.disabled,
        children: node.children ? toggleTree(node.children) : undefined,
      }));
    setMenuNodes((prev) => toggleTree(prev));
  };

  const removeTopLevelItem = (targetId: number) => {
    setMenuNodes((prev) => prev.filter((n) => n.id !== targetId));
    if (openMenuId === targetId) setOpenMenuId(null);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newItemLabel.trim();
    if (!trimmed) return;
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setMenuNodes((prev) => [
      ...prev,
      {
        id: Date.now(),
        title: trimmed,
        url: `/${slug || 'page'}`,
      },
    ]);
    setNewItemLabel('');
  };

  const isDark = navbarTheme === 'dark';

  return (
    <section id="live-simulator" className="scroll-mt-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            03. Interactive Bootstrap 6 Navbar &amp; HTML Simulator
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Click items in the live navbar preview to test <span className="font-mono text-xs text-slate-800">.menu</span>, nested <span className="font-mono text-xs text-slate-800">.submenu</span>, and mobile <span className="font-mono text-xs text-slate-800">&lt;dialog class="drawer"&gt;</span> behaviors while inspecting generated markup.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setViewport('desktop');
                setDrawerOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewport === 'desktop'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Desktop ({options.drawerBreakpoint}:navbar-expand)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewport('mobile');
                setOpenMenuId(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                viewport === 'mobile'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mobile Drawer</span>
            </button>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setNavbarTheme('light')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                navbarTheme === 'light'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              bg-1 (Light)
            </button>
            <button
              type="button"
              onClick={() => setNavbarTheme('dark')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                navbarTheme === 'dark'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              data-bs-theme="dark"
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Preview + Menu Tree Editor */}
        <div className="lg:col-span-6 space-y-5 min-w-0">
          {/* Simulated Bootstrap 6 Browser Canvas */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-visible">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 rounded-t-xl flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">
                Live Bootstrap 6 Preview ({viewport === 'desktop' ? 'Expanded' : 'Drawer'})
              </span>
              <span className="font-mono text-xs text-slate-500">
                {options.drawerBreakpoint}:navbar-expand · {options.drawerPlacement}
              </span>
            </div>

            <div
              className={`p-4 sm:p-6 min-h-[340px] relative rounded-b-xl transition-colors ${
                isDark ? 'bg-slate-950' : 'bg-slate-100'
              }`}
            >
              <div
                className={`mx-auto transition-all duration-200 rounded-lg border ${
                  viewport === 'mobile' ? 'max-w-[360px]' : 'w-full'
                } ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-100'
                    : 'bg-white border-slate-200 text-slate-900'
                }`}
              >
                {/* Simulated <nav class="navbar"> */}
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="font-semibold text-sm tracking-tight whitespace-nowrap shrink-0">
                    WordPress Theme
                  </span>

                  {viewport === 'desktop' ? (
                    <ul className="flex items-center gap-1 flex-wrap">
                      {menuNodes.map((item) => {
                        const hasChildren = Boolean(item.children?.length);
                        const isOpen = openMenuId === item.id;
                        const isCurrent = item.current || item.currentAncestor;

                        return (
                          <li key={item.id} className="relative">
                            <button
                              type="button"
                              onClick={() => {
                                if (hasChildren) {
                                  setOpenMenuId(isOpen ? null : item.id);
                                } else {
                                  setActiveItem(item.id);
                                  setOpenMenuId(null);
                                }
                              }}
                              aria-expanded={hasChildren ? isOpen : undefined}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                isCurrent
                                  ? isDark
                                    ? 'text-indigo-400 bg-indigo-950/60'
                                    : 'text-indigo-700 bg-indigo-50'
                                  : isDark
                                    ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                              }`}
                            >
                              <span>{item.title}</span>
                              {hasChildren && (
                                <ChevronDown
                                  className={`w-3.5 h-3.5 transition-transform ${
                                    isOpen ? 'rotate-180' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                            </button>

                            {/* Simulated <div class="menu"> */}
                            {hasChildren && isOpen && (
                              <div
                                className={`absolute z-20 mt-2 w-60 rounded-lg border p-1.5 shadow-lg ${
                                  item.placement === 'bottom-end'
                                    ? 'right-0'
                                    : 'left-0'
                                } ${
                                  isDark
                                    ? 'bg-slate-900 border-slate-700 text-slate-100'
                                    : 'bg-white border-slate-200 text-slate-800'
                                }`}
                              >
                                {item.children!.map((child) => {
                                  if (options.supportDividersAndHeaders && child.divider) {
                                    return (
                                      <hr
                                        key={child.id}
                                        className={`my-1.5 ${
                                          isDark ? 'border-slate-800' : 'border-slate-200'
                                        }`}
                                      />
                                    );
                                  }
                                  if (options.supportDividersAndHeaders && child.header) {
                                    return (
                                      <div
                                        key={child.id}
                                        className={`px-2.5 py-1 text-xs font-semibold ${
                                          isDark ? 'text-slate-400' : 'text-slate-500'
                                        }`}
                                      >
                                        {child.title}
                                      </div>
                                    );
                                  }

                                  const hasSub =
                                    options.supportSubmenus &&
                                    Boolean(child.children?.length);
                                  const isSubOpen = openSubmenuId === child.id;

                                  return (
                                    <div key={child.id} className="relative">
                                      <button
                                        type="button"
                                        disabled={child.disabled}
                                        onClick={() => {
                                          if (child.disabled) return;
                                          if (hasSub) {
                                            setOpenSubmenuId(isSubOpen ? null : child.id);
                                          } else {
                                            setActiveItem(child.id);
                                          }
                                        }}
                                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium text-left transition-colors ${
                                          child.disabled
                                            ? 'opacity-45 cursor-not-allowed'
                                            : child.current
                                              ? isDark
                                                ? 'bg-indigo-600 text-white cursor-pointer'
                                                : 'bg-indigo-600 text-white cursor-pointer'
                                              : isDark
                                                ? 'hover:bg-slate-800 text-slate-200 cursor-pointer'
                                                : 'hover:bg-slate-100 text-slate-700 cursor-pointer'
                                        }`}
                                      >
                                        <span className="truncate">{child.title}</span>
                                        {hasSub && (
                                          <ChevronRight
                                            className="w-3.5 h-3.5 shrink-0"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </button>

                                      {/* Simulated <div class="submenu"> */}
                                      {hasSub && isSubOpen && (
                                        <div
                                          className={`mt-1 ml-2 pl-2 border-l space-y-0.5 ${
                                            isDark ? 'border-slate-700' : 'border-slate-200'
                                          }`}
                                        >
                                          {child.children!.map((grandchild) => (
                                            <button
                                              key={grandchild.id}
                                              type="button"
                                              onClick={() => setActiveItem(grandchild.id)}
                                              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                                grandchild.current
                                                  ? 'bg-indigo-600 text-white'
                                                  : isDark
                                                    ? 'text-slate-300 hover:bg-slate-800'
                                                    : 'text-slate-600 hover:bg-slate-100'
                                              }`}
                                            >
                                              {grandchild.title}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      aria-label="Toggle navigation"
                      className={`p-2 rounded-md border transition-colors cursor-pointer ${
                        isDark
                          ? 'border-slate-700 text-slate-200 hover:bg-slate-800'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <MenuIcon className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Simulated <dialog class="drawer"> inside Mobile Viewport */}
                {viewport === 'mobile' && (
                  <div className="relative h-64 overflow-hidden border-t border-dashed border-slate-300/60 flex items-center justify-center px-4">
                    {!drawerOpen ? (
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        className="px-3.5 py-2 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-500 transition-colors cursor-pointer"
                      >
                        Open &lt;dialog class="drawer"&gt;
                      </button>
                    ) : (
                      <div
                        className={`absolute inset-0 bg-slate-950/40 flex ${
                          options.drawerPlacement === 'drawer-end'
                            ? 'justify-end'
                            : 'justify-start'
                        }`}
                      >
                        <div
                          className={`w-64 h-full p-4 overflow-y-auto shadow-xl ${
                            isDark
                              ? 'bg-slate-900 text-slate-100 border-l border-slate-800'
                              : 'bg-white text-slate-900 border-l border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/20">
                            <span className="text-sm font-semibold">Menu</span>
                            <button
                              type="button"
                              onClick={() => setDrawerOpen(false)}
                              aria-label="Close drawer"
                              className="p-1 rounded hover:bg-slate-500/15 cursor-pointer"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                          <ul className="space-y-1">
                            {menuNodes.map((item) => (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  onClick={() => setActiveItem(item.id)}
                                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-medium cursor-pointer ${
                                    item.current || item.currentAncestor
                                      ? 'bg-indigo-600 text-white'
                                      : 'hover:bg-slate-500/10'
                                  }`}
                                >
                                  {item.title}
                                </button>
                                {item.children && (
                                  <div className="ml-3 mt-1 space-y-0.5 border-l border-slate-400/30 pl-2">
                                    {item.children
                                      .filter((c) => !c.divider && !c.header)
                                      .map((c) => (
                                        <button
                                          key={c.id}
                                          type="button"
                                          disabled={c.disabled}
                                          onClick={() => !c.disabled && setActiveItem(c.id)}
                                          className={`w-full text-left px-2 py-1 rounded text-xs ${
                                            c.disabled
                                              ? 'opacity-40 cursor-not-allowed'
                                              : c.current
                                                ? 'bg-indigo-600 text-white cursor-pointer'
                                                : 'hover:bg-slate-500/10 cursor-pointer'
                                          }`}
                                        >
                                          {c.title}
                                        </button>
                                      ))}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Menu Structure Mutator */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  WordPress Menu Items
                </h3>
                <p className="text-xs text-slate-500">
                  Modify active states, Floating UI placement, or add items to inspect HTML output.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuNodes(INITIAL_DEMO_MENU)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Menu</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {menuNodes.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                      <span className="truncate">{item.title}</span>
                      {(item.current || item.currentAncestor) && (
                        <span className="text-xs text-indigo-600 font-normal">
                          · active
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-mono text-slate-500">
                      {item.url}
                      {item.children ? ` · ${item.children.length} children` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveItem(item.id)}
                      className="px-2.5 py-1 rounded text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                    >
                      Set Current
                    </button>

                    {item.children && (
                      <button
                        type="button"
                        onClick={() => cyclePlacement(item.id)}
                        className="px-2.5 py-1 rounded text-xs font-mono border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        {item.placement || 'bottom-start'}
                      </button>
                    )}

                    {!item.children && (
                      <button
                        type="button"
                        onClick={() => toggleDisabled(item.id)}
                        className="px-2.5 py-1 rounded text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        {item.disabled ? 'Enable' : 'Disable'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => removeTopLevelItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddItem} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                placeholder="Add top-level menu link (e.g. Changelog)"
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Item</span>
              </button>
            </form>
          </div>
        </div>

        {/* Live Rendered HTML Output */}
        <div className="lg:col-span-6 min-w-0">
          <CodeBlock
            filename="rendered-output.html"
            code={generatedHtml}
            language="html"
            maxHeightClass="max-h-[650px]"
          />
        </div>
      </div>
    </section>
  );
}
