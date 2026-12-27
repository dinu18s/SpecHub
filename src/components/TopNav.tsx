import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  KeyRound,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
  Check,
  X,
} from 'lucide-react';
import { API_VERSIONS, ENVIRONMENTS } from '../data/apiDocs';
import type { ApiVersionId, EnvironmentId, ThemeMode } from '../types/docs';

interface TopNavProps {
  version: ApiVersionId;
  onVersionChange: (v: ApiVersionId) => void;
  environment: EnvironmentId;
  onEnvironmentChange: (e: EnvironmentId) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  onOpenSearch: () => void;
  onOpenMobileSidebar: () => void;
}

export function TopNav({
  version,
  onVersionChange,
  environment,
  onEnvironmentChange,
  theme,
  onToggleTheme,
  apiKey,
  onApiKeyChange,
  onOpenSearch,
  onOpenMobileSidebar,
}: TopNavProps) {
  const [openMenu, setOpenMenu] = useState<'version' | 'env' | 'key' | null>(null);
  const [draftKey, setDraftKey] = useState(apiKey);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentVersion = API_VERSIONS.find((v) => v.id === version) ?? API_VERSIONS[0];
  const currentEnv = ENVIRONMENTS.find((e) => e.id === environment) ?? ENVIRONMENTS[0];

  const envDotColor: Record<EnvironmentId, string> = {
    production: 'bg-emerald-500',
    staging: 'bg-amber-500',
    localhost: 'bg-sky-500',
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 h-15 border-b border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md"
    >
      <div className="max-w-[1600px] mx-auto h-full px-3 sm:px-5 flex items-center justify-between gap-3">
        {/* Left: Mobile drawer trigger + Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-500/20">
              <Terminal className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[15px] tracking-tight text-slate-900 dark:text-white">
                SpecSheet
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30">
                API HUB
              </span>
            </div>
          </div>

          {/* Version Switcher */}
          <div className="relative ml-1 sm:ml-3">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'version' ? null : 'version')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
              aria-label="Switch API Version"
            >
              <span className="font-mono">{currentVersion.id}</span>
              {currentVersion.status === 'beta' && (
                <span className="hidden md:inline-block px-1 py-0.2 rounded text-[9px] font-semibold uppercase bg-violet-500/15 text-violet-700 dark:text-violet-300">
                  beta
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {openMenu === 'version' && (
              <div className="absolute left-0 mt-2 w-72 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-1.5 z-50">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  API Version
                </div>
                {API_VERSIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onVersionChange(v.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      v.id === version
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="font-mono">{v.label}</span>
                        {v.status === 'beta' && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] bg-violet-500/15 text-violet-700 dark:text-violet-300">
                            <Sparkles className="w-2.5 h-2.5" /> Preview
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {v.summary}
                      </p>
                    </div>
                    {v.id === version && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Command Palette Search Trigger */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden md:flex items-center justify-between gap-3 w-full max-w-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-700 dark:hover:text-slate-200 transition-all cursor-pointer text-xs"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span>Search endpoints, guides, or actions...</span>
          </span>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
            Ctrl K
          </kbd>
        </button>

        {/* Right: Environment Switcher, API Key Manager, Search icon (mobile), Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Open quick search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Environment Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'env' ? null : 'env')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
              aria-label="Switch Environment"
            >
              <span className={`w-2 h-2 rounded-full ${envDotColor[environment]}`} />
              <span className="hidden sm:inline">{currentEnv.label}</span>
              <Globe className="w-3.5 h-3.5 sm:hidden text-slate-400" />
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {openMenu === 'env' && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-1.5 z-50">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Target Environment
                </div>
                {ENVIRONMENTS.map((env) => (
                  <button
                    key={env.id}
                    type="button"
                    onClick={() => {
                      onEnvironmentChange(env.id);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                      env.id === environment
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-100'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className={`w-2 h-2 rounded-full ${envDotColor[env.id]}`} />
                        <span>{env.label}</span>
                      </div>
                      <div className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 truncate mt-0.5">
                        {env.baseUrl}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {env.description}
                      </div>
                    </div>
                    {env.id === environment && (
                      <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* API Key / Token Manager */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setDraftKey(apiKey);
                setOpenMenu(openMenu === 'key' ? null : 'key');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                apiKey
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
              title="Configure saved API key for playground and snippets"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{apiKey ? 'Key Saved' : 'API Key'}</span>
            </button>

            {openMenu === 'key' && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-3.5 z-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    Playground API Key
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2.5 leading-relaxed">
                  Saved in <code className="font-mono">localStorage</code> and injected into all
                  code snippets and playground requests.
                </p>
                <input
                  type="text"
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder="sk_test_specsheet_demo_9f2a"
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                <div className="flex items-center justify-between gap-2 mt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const demo = 'sk_test_specsheet_demo_9f2a';
                      setDraftKey(demo);
                      onApiKeyChange(demo);
                    }}
                    className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    Use demo key
                  </button>
                  <div className="flex items-center gap-1.5">
                    {apiKey && (
                      <button
                        type="button"
                        onClick={() => {
                          setDraftKey('');
                          onApiKeyChange('');
                          setOpenMenu(null);
                        }}
                        className="px-2 py-1 text-[11px] rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onApiKeyChange(draftKey.trim());
                        setOpenMenu(null);
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
