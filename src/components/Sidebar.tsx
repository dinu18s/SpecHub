import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { DOC_PAGES, DOC_SECTIONS } from '../data/apiDocs';
import type { ApiVersionId, DocPage, DocSectionId } from '../types/docs';
import { MethodBadge } from './MethodBadge';

interface SidebarProps {
  activePageId: string;
  onSelectPage: (id: string) => void;
  version: ApiVersionId;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activePageId,
  onSelectPage,
  version,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const [collapsedSections, setCollapsedSections] = useState<Record<DocSectionId, boolean>>({
    'getting-started': false,
    authentication: false,
    'core-endpoints': false,
    webhooks: false,
  });

  const normalizedQuery = query.trim().toLowerCase();

  const groupedPages = useMemo(() => {
    return DOC_SECTIONS.map((section) => {
      const items = DOC_PAGES.filter((page) => page.section === section.id).filter((page) => {
        if (!normalizedQuery) return true;
        const pathMatch =
          page.kind === 'endpoint'
            ? page.versions[version].path.toLowerCase().includes(normalizedQuery) ||
              page.method.toLowerCase().includes(normalizedQuery)
            : false;
        return (
          page.title.toLowerCase().includes(normalizedQuery) ||
          page.summary.toLowerCase().includes(normalizedQuery) ||
          section.title.toLowerCase().includes(normalizedQuery) ||
          pathMatch
        );
      });
      return { section, items };
    }).filter((g) => g.items.length > 0);
  }, [normalizedQuery, version]);

  const toggleSection = (id: DocSectionId) => {
    setCollapsedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderPageItem = (page: DocPage) => {
    const isActive = page.id === activePageId;
    return (
      <button
        key={page.id}
        type="button"
        onClick={() => {
          onSelectPage(page.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition-all cursor-pointer text-left ${
          isActive
            ? 'bg-indigo-50 text-indigo-700 font-medium dark:bg-indigo-500/15 dark:text-indigo-300 shadow-[inset_2px_0_0_0_#4f46e5] dark:shadow-[inset_2px_0_0_0_#818cf8]'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {page.kind === 'guide' && (
            <BookOpen className="w-3.5 h-3.5 shrink-0 opacity-65" />
          )}
          <span className="truncate">{page.title}</span>
        </span>
        {page.kind === 'endpoint' && <MethodBadge method={page.method} size="xs" />}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Real-time sidebar filter input */}
      <div className="p-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter navigation..."
            aria-label="Filter navigation"
            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/35 focus:border-indigo-500/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              aria-label="Clear filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible tree */}
      <nav className="flex-1 overflow-y-auto thin-scrollbar p-3 space-y-4">
        {groupedPages.length === 0 ? (
          <div className="text-center py-8 px-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              No docs match &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-2 text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          </div>
        ) : (
          groupedPages.map(({ section, items }) => {
            const isCollapsed = normalizedQuery ? false : collapsedSections[section.id];
            return (
              <div key={section.id}>
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>{section.title}</span>
                  {isCollapsed ? (
                    <ChevronRight className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                {!isCollapsed && (
                  <div className="mt-1 space-y-0.5">{items.map(renderPageItem)}</div>
                )}
              </div>
            );
          })
        )}
      </nav>

      {/* Footer note */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span>OpenAPI 3.1 Ready</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          All Systems Operational
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-950 sticky top-15 h-[calc(100vh-3.75rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-76 max-w-[85vw] h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Documentation
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{sidebarContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}
