import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CommandPalette } from './components/CommandPalette';
import { DocContent } from './components/DocContent';
import { RightCodePanel, type TocItem } from './components/RightCodePanel';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { DOC_PAGES, ENVIRONMENTS } from './data/apiDocs';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  ApiVersionId,
  CodeLanguage,
  EnvironmentId,
  ThemeMode,
} from './types/docs';
import type { RequestOverrides } from './utils/codeGenerators';

export function App() {
  const [theme, setTheme] = useLocalStorage<ThemeMode>('specsheet.theme', 'dark');
  const [language, setLanguage] = useLocalStorage<CodeLanguage>(
    'specsheet.language',
    'curl'
  );
  const [version, setVersion] = useLocalStorage<ApiVersionId>(
    'specsheet.version',
    'v1.0'
  );
  const [environmentId, setEnvironmentId] = useLocalStorage<EnvironmentId>(
    'specsheet.environment',
    'production'
  );
  const [apiKey, setApiKey] = useLocalStorage<string>(
    'specsheet.apiKey',
    'sk_test_specsheet_demo_9f2a'
  );
  const [activePageId, setActivePageId] = useLocalStorage<string>(
    'specsheet.activePageId',
    'list-projects'
  );

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [playgroundOverrides, setPlaygroundOverrides] = useState<
    RequestOverrides | undefined
  >(undefined);
  const [activeSectionId, setActiveSectionId] = useState('');

  // Apply light/dark root class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentPageIndex = useMemo(() => {
    const idx = DOC_PAGES.findIndex((p) => p.id === activePageId);
    return idx >= 0 ? idx : 0;
  }, [activePageId]);

  const activePage = DOC_PAGES[currentPageIndex];
  const prevPage = currentPageIndex > 0 ? DOC_PAGES[currentPageIndex - 1] : null;
  const nextPage =
    currentPageIndex < DOC_PAGES.length - 1 ? DOC_PAGES[currentPageIndex + 1] : null;

  const activeEnvironment =
    ENVIRONMENTS.find((e) => e.id === environmentId) ?? ENVIRONMENTS[0];

  // Build "On this page" TOC items dynamically
  const tocItems = useMemo<TocItem[]>(() => {
    if (activePage.kind === 'endpoint') {
      const spec = activePage.versions[version];
      const items: TocItem[] = [
        { id: 'overview', label: 'Overview & Endpoint' },
        { id: 'parameters', label: 'Parameters' },
      ];
      if (spec.requestBody) {
        items.push({ id: 'request-body', label: 'Request Body' });
      }
      items.push({ id: 'responses', label: 'Response Definitions' });
      items.push({ id: 'playground', label: 'Interactive Playground' });
      return items;
    }

    return activePage.versions[version].blocks.map((b) => ({
      id: b.id,
      label: b.heading,
    }));
  }, [activePage, version]);

  // Scroll-spy highlighting for "On this page" TOC
  useEffect(() => {
    if (tocItems.length === 0) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const offset = 130;
      let current = tocItems[0].id;

      for (const item of tocItems) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollY;
          if (scrollY + offset >= top) {
            current = item.id;
          }
        }
      }

      // Highlight last section when scrolled to bottom
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = tocItems[tocItems.length - 1].id;
      }

      setActiveSectionId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocItems]);

  const handleSelectPage = useCallback(
    (id: string) => {
      setActivePageId(id);
      setPlaygroundOverrides(undefined);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setActivePageId]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopNav
        version={version}
        onVersionChange={setVersion}
        environment={environmentId}
        onEnvironmentChange={setEnvironmentId}
        theme={theme}
        onToggleTheme={toggleTheme}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        onOpenSearch={() => setPaletteOpen(true)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
      />

      {/* Three-Column Documentation Layout */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto flex flex-col lg:flex-row">
        {/* Left Column: Collapsible Sidebar */}
        <Sidebar
          activePageId={activePage.id}
          onSelectPage={handleSelectPage}
          version={version}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Center Column: Structured Docs + Interactive Playground + Prev/Next */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1">
            <DocContent
              page={activePage}
              version={version}
              environment={activeEnvironment}
              language={language}
              apiKey={apiKey}
              onOverridesChange={setPlaygroundOverrides}
            />
          </div>

          {/* Previous / Next Navigation Footer */}
          <footer className="max-w-4xl w-full mx-auto px-4 sm:px-8 lg:px-10 pb-10">
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800/90 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => handleSelectPage(prevPage.id)}
                  className="group p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-slate-50/50 dark:bg-slate-900/40 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform" />
                    <span>Previous</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {prevPage.title}
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextPage && (
                <button
                  type="button"
                  onClick={() => handleSelectPage(nextPage.id)}
                  className="group p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-slate-50/50 dark:bg-slate-900/40 text-right transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-end gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Next</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {nextPage.title}
                  </div>
                </button>
              )}
            </div>
          </footer>
        </div>

        {/* Right Column: Sticky Code Snippets, Response Examples & Scroll-Spy TOC */}
        <RightCodePanel
          page={activePage}
          version={version}
          environment={activeEnvironment}
          language={language}
          onLanguageChange={setLanguage}
          apiKey={apiKey}
          tocItems={tocItems}
          activeSectionId={activeSectionId}
          playgroundOverrides={
            activePage.kind === 'endpoint' ? playgroundOverrides : undefined
          }
        />
      </div>

      {paletteOpen && (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          version={version}
          environment={environmentId}
          theme={theme}
          onSelectPage={handleSelectPage}
          onToggleTheme={toggleTheme}
          onSwitchVersion={setVersion}
          onSwitchEnvironment={setEnvironmentId}
        />
      )}
    </div>
  );
}

export default App;
