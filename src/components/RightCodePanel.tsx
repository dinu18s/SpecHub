import { useState } from 'react';
import { List, Terminal } from 'lucide-react';
import type {
  ApiVersionId,
  CodeLanguage,
  DocPage,
  EnvironmentConfig,
} from '../types/docs';
import { generateEndpointSnippet, type RequestOverrides } from '../utils/codeGenerators';
import { HighlightedCode } from '../utils/syntaxHighlight';
import { CopyButton } from './CopyButton';

export interface TocItem {
  id: string;
  label: string;
}

interface RightCodePanelProps {
  page: DocPage;
  version: ApiVersionId;
  environment: EnvironmentConfig;
  language: CodeLanguage;
  onLanguageChange: (lang: CodeLanguage) => void;
  apiKey: string;
  tocItems: TocItem[];
  activeSectionId: string;
  playgroundOverrides?: RequestOverrides;
}

const LANG_TABS: { id: CodeLanguage; label: string }[] = [
  { id: 'curl', label: 'cURL' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
];

export function RightCodePanel({
  page,
  version,
  environment,
  language,
  onLanguageChange,
  apiKey,
  tocItems,
  activeSectionId,
  playgroundOverrides,
}: RightCodePanelProps) {
  const [responseSelection, setResponseSelection] = useState<{
    key: string;
    idx: number;
  }>({ key: `${page.id}-${version}`, idx: 0 });

  const currentKey = `${page.id}-${version}`;
  const selectedResponseIdx =
    responseSelection.key === currentKey ? responseSelection.idx : 0;

  const effectiveKey = apiKey || 'sk_test_specsheet_demo_9f2a';

  const requestCode =
    page.kind === 'endpoint'
      ? generateEndpointSnippet(
          page,
          version,
          environment,
          effectiveKey,
          language,
          playgroundOverrides
        )
      : (() => {
          const blockWithCode = page.versions[version].blocks.find((b) => b.codeSample);
          if (!blockWithCode?.codeSample) {
            return `# ${page.title} (${version})\n# Base URL: ${environment.baseUrl}\n# Auth: Bearer ${effectiveKey}`;
          }
          return blockWithCode.codeSample[language]
            .replace(/\{\{BASE_URL\}\}/g, environment.baseUrl)
            .replace(/\{\{API_KEY\}\}/g, effectiveKey);
        })();

  const endpointSpec = page.kind === 'endpoint' ? page.versions[version] : null;
  const activeResponse =
    endpointSpec?.responses[selectedResponseIdx] ?? endpointSpec?.responses[0];
  const responseJson = activeResponse
    ? JSON.stringify(activeResponse.example, null, 2)
    : '';

  const statusBadgeClass = (status: number) => {
    if (status >= 200 && status < 300) {
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    }
    if (status >= 400 && status < 500) {
      return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30';
    }
    return 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30';
  };

  return (
    <aside className="xl:w-[440px] lg:w-[370px] w-full shrink-0 lg:sticky lg:top-15 lg:max-h-[calc(100vh-3.75rem)] lg:overflow-y-auto thin-scrollbar px-4 sm:px-6 lg:px-5 py-6 space-y-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800/90 bg-slate-50/40 dark:bg-slate-950/40">
      {/* Bonus: Mini "On this page" Table of Contents with Scroll-Spy */}
      {tocItems.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            <List className="w-3.5 h-3.5" />
            <span>On this page</span>
          </div>
          <ul className="space-y-1 border-l border-slate-200 dark:border-slate-800 ml-1">
            {tocItems.map((item) => {
              const active = item.id === activeSectionId;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`block pl-3 py-1 text-xs transition-all -ml-px border-l-2 ${
                      active
                        ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-300 font-medium'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Sticky Code Snippet Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {page.kind === 'endpoint' ? 'Request Example' : 'Code Snippet'}
            </span>
          </div>
          <CopyButton text={requestCode} label="Copy Code" size="xs" />
        </div>

        {/* Language Tabs */}
        <div className="flex items-center justify-between px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
          <div className="flex items-center gap-1">
            {LANG_TABS.map((tab) => {
              const active = language === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onLanguageChange(tab.id)}
                  className={`px-2.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-300'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
            {environment.label}
          </span>
        </div>

        {/* Code Body */}
        <div className="max-h-[340px] overflow-auto thin-scrollbar">
          <HighlightedCode code={requestCode} language={language} showLineNumbers />
        </div>
      </div>

      {/* Response Example Card (for endpoints) */}
      {endpointSpec && activeResponse && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Response Example
            </span>
            <CopyButton text={responseJson} label="Copy JSON" size="xs" />
          </div>

          <div className="flex items-center gap-1.5 px-3 py-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            {endpointSpec.responses.map((resp, idx) => (
              <button
                key={resp.status}
                type="button"
                onClick={() => setResponseSelection({ key: currentKey, idx })}
                className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold border transition-all cursor-pointer ${
                  idx === selectedResponseIdx
                    ? statusBadgeClass(resp.status)
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {resp.status}
              </button>
            ))}
          </div>

          <div className="max-h-[320px] overflow-auto thin-scrollbar">
            <HighlightedCode code={responseJson} language="json" />
          </div>
        </div>
      )}
    </aside>
  );
}
