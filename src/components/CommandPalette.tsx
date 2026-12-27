import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CornerDownLeft,
  Globe,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { DOC_PAGES, DOC_SECTIONS } from '../data/apiDocs';
import type {
  ApiVersionId,
  EnvironmentId,
  ThemeMode,
} from '../types/docs';
import { MethodBadge } from './MethodBadge';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  version: ApiVersionId;
  environment: EnvironmentId;
  theme: ThemeMode;
  onSelectPage: (id: string) => void;
  onToggleTheme: () => void;
  onSwitchVersion: (v: ApiVersionId) => void;
  onSwitchEnvironment: (e: EnvironmentId) => void;
}

interface PaletteEntry {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  kind: 'endpoint' | 'guide' | 'action';
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
  version,
  environment,
  theme,
  onSelectPage,
  onToggleTheme,
  onSwitchVersion,
  onSwitchEnvironment,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const docEntries: PaletteEntry[] = DOC_PAGES.map((page) => {
      const sectionTitle =
        DOC_SECTIONS.find((s) => s.id === page.section)?.title ?? 'Docs';
      return {
        id: `doc-${page.id}`,
        group: sectionTitle,
        title: page.title,
        subtitle:
          page.kind === 'endpoint' ? page.versions[version].path : page.summary,
        kind: page.kind,
        method: page.kind === 'endpoint' ? page.method : undefined,
        onSelect: () => {
          onSelectPage(page.id);
          onClose();
        },
      };
    });

    const nextVersion: ApiVersionId = version === 'v1.0' ? 'v2.0-beta' : 'v1.0';
    const nextEnv: EnvironmentId =
      environment === 'production'
        ? 'staging'
        : environment === 'staging'
        ? 'localhost'
        : 'production';

    const actionEntries: PaletteEntry[] = [
      {
        id: 'act-theme',
        group: 'Quick Actions',
        title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle UI and syntax highlighting theme',
        kind: 'action',
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-version',
        group: 'Quick Actions',
        title: `Switch API Version to ${nextVersion}`,
        subtitle: `Currently viewing ${version}`,
        kind: 'action',
        onSelect: () => {
          onSwitchVersion(nextVersion);
          onClose();
        },
      },
      {
        id: 'act-env',
        group: 'Quick Actions',
        title: `Switch Environment to ${nextEnv}`,
        subtitle: `Currently targeting ${environment}`,
        kind: 'action',
        onSelect: () => {
          onSwitchEnvironment(nextEnv);
          onClose();
        },
      },
    ];

    return [...docEntries, ...actionEntries];
  }, [
    version,
    environment,
    theme,
    onSelectPage,
    onClose,
    onToggleTheme,
    onSwitchVersion,
    onSwitchEnvironment,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q) ||
        (e.method && e.method.toLowerCase().includes(q))
    );
  }, [entries, query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev + 1) % filtered.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].onSelect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Quick search command palette"
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search endpoints, paths, guides, or actions..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto thin-scrollbar p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No results found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-950 dark:text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.kind === 'endpoint' && item.method ? (
                      <MethodBadge method={item.method} size="xs" />
                    ) : item.kind === 'guide' ? (
                      <span className="w-[42px] flex items-center justify-center text-slate-400">
                        <BookOpen className="w-4 h-4" />
                      </span>
                    ) : (
                      <span className="w-[42px] flex items-center justify-center text-indigo-500">
                        {item.id === 'act-theme' ? (
                          theme === 'dark' ? (
                            <Sun className="w-4 h-4" />
                          ) : (
                            <Moon className="w-4 h-4" />
                          )
                        ) : item.id === 'act-version' ? (
                          <Sparkles className="w-4 h-4" />
                        ) : (
                          <Globe className="w-4 h-4" />
                        )}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.title}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {item.group}
                    </span>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-indigo-500" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <span className="font-mono">{version}</span>
        </div>
      </div>
    </div>
  );
}
