import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  ApiVersionId,
  EndpointDoc,
  EnvironmentConfig,
  SimulatedResponse,
} from '../types/docs';
import { type RequestOverrides, resolveEndpointUrl } from '../utils/codeGenerators';
import { simulateApiRequest, type SimulationScenario } from '../utils/simulator';
import { HighlightedCode } from '../utils/syntaxHighlight';
import { CopyButton } from './CopyButton';
import { MethodBadge } from './MethodBadge';

interface PlaygroundProps {
  endpoint: EndpointDoc;
  version: ApiVersionId;
  environment: EnvironmentConfig;
  apiKey: string;
  onOverridesChange: (overrides: RequestOverrides) => void;
}

export function Playground({
  endpoint,
  version,
  environment,
  apiKey,
  onOverridesChange,
}: PlaygroundProps) {
  const spec = endpoint.versions[version];

  const initialDefaults = useMemo(() => {
    const nextPath: Record<string, string> = {};
    const nextQuery: Record<string, string> = {};
    const nextHeaders: { key: string; value: string }[] = [];

    if (endpoint.requiresAuth) {
      nextHeaders.push({
        key: 'Authorization',
        value: `Bearer ${apiKey || 'sk_test_specsheet_demo_9f2a'}`,
      });
    }

    if (version === 'v2.0-beta') {
      nextHeaders.push({
        key: 'SpecSheet-Version',
        value: '2026-11-02.beta',
      });
    }

    for (const param of spec.parameters) {
      const val = param.example ?? param.defaultValue ?? '';
      if (param.in === 'path') nextPath[param.name] = val;
      else if (param.in === 'query') nextQuery[param.name] = val;
      else if (param.in === 'header') {
        nextHeaders.push({ key: param.name, value: val });
      }
    }

    const initialBody = spec.requestBody
      ? JSON.stringify(spec.requestBody.example, null, 2)
      : '';

    const initialTab: 'params' | 'headers' | 'body' = spec.parameters.some(
      (p) => p.in === 'path' || p.in === 'query'
    )
      ? 'params'
      : spec.requestBody
      ? 'body'
      : 'headers';

    return { nextPath, nextQuery, nextHeaders, initialBody, initialTab };
  }, [apiKey, endpoint.requiresAuth, spec, version]);

  const [activeTab, setActiveTab] = useState<'params' | 'headers' | 'body'>(
    initialDefaults.initialTab
  );
  const [pathParams, setPathParams] = useState<Record<string, string>>(
    initialDefaults.nextPath
  );
  const [queryParams, setQueryParams] = useState<Record<string, string>>(
    initialDefaults.nextQuery
  );
  const [headers, setHeaders] = useState<{ key: string; value: string }[]>(
    initialDefaults.nextHeaders
  );
  const [bodyText, setBodyText] = useState(initialDefaults.initialBody);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [scenario, setScenario] = useState<SimulationScenario>('auto');
  const [isSending, setIsSending] = useState(false);
  const [response, setResponse] = useState<SimulatedResponse | null>(null);
  const [responseView, setResponseView] = useState<'body' | 'headers'>('body');

  // Sync playground edits up to RightCodePanel
  useEffect(() => {
    const headerMap: Record<string, string> = {};
    for (const h of headers) {
      if (h.key.trim()) headerMap[h.key.trim()] = h.value;
    }
    onOverridesChange({
      pathParams,
      queryParams,
      headers: headerMap,
      bodyText: spec.requestBody ? bodyText : undefined,
    });
  }, [pathParams, queryParams, headers, bodyText, spec.requestBody, onOverridesChange]);

  const handleBodyChange = (val: string) => {
    setBodyText(val);
    if (!val.trim()) {
      setJsonError(null);
      return;
    }
    try {
      JSON.parse(val);
      setJsonError(null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const formatBodyJson = () => {
    try {
      const parsed = JSON.parse(bodyText);
      setBodyText(JSON.stringify(parsed, null, 2));
      setJsonError(null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Cannot format invalid JSON');
    }
  };

  const resetBodyExample = () => {
    if (spec.requestBody) {
      setBodyText(JSON.stringify(spec.requestBody.example, null, 2));
      setJsonError(null);
    }
  };

  const handleSend = () => {
    setIsSending(true);
    const headerMap: Record<string, string> = {};
    for (const h of headers) {
      if (h.key.trim()) headerMap[h.key.trim()] = h.value;
    }

    const simulated = simulateApiRequest({
      endpoint,
      version,
      environment,
      pathParams,
      queryParams,
      headers: headerMap,
      bodyText,
      scenario,
    });

    window.setTimeout(() => {
      setResponse(simulated);
      setIsSending(false);
    }, Math.min(260, Math.max(90, simulated.durationMs)));
  };

  const resolvedUrl = resolveEndpointUrl(
    environment.baseUrl,
    spec.path,
    pathParams,
    queryParams
  );

  const pathAndQueryParams = spec.parameters.filter(
    (p) => p.in === 'path' || p.in === 'query'
  );
  const hasBody = Boolean(spec.requestBody);

  const statusPillStyle = (status: number) => {
    if (status >= 200 && status < 300) {
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    }
    if (status >= 400 && status < 500) {
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    }
    return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
  };

  return (
    <section
      id="playground"
      className="scroll-mt-20 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 shadow-sm overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Interactive API Playground
          </h3>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium">
            Try It Out
          </span>
        </div>

        {/* Scenario Switcher */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="sim-scenario"
            className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
          >
            Simulate:
          </label>
          <select
            id="sim-scenario"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as SimulationScenario)}
            className="text-xs px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
          >
            <option value="auto">Auto (Live Validation)</option>
            <option value="200">Force 200 OK / 201</option>
            <option value="400">Force 400 Bad Request</option>
            <option value="401">Force 401 Unauthorized</option>
            <option value="404">Force 404 Not Found</option>
          </select>
        </div>
      </div>

      {/* Request URL & Send Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 min-w-0">
          <MethodBadge method={endpoint.method} size="sm" />
          <span className="font-mono text-xs text-slate-700 dark:text-slate-200 truncate">
            {resolvedUrl}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSend}
          disabled={isSending}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white shadow-sm shadow-indigo-500/20 transition-all cursor-pointer shrink-0"
        >
          <Play className={`w-3.5 h-3.5 ${isSending ? 'animate-pulse' : 'fill-current'}`} />
          <span>{isSending ? 'Sending...' : 'Send Request'}</span>
        </button>
      </div>

      {/* Request Editor Tabs */}
      <div className="px-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-900/40">
        <button
          type="button"
          onClick={() => setActiveTab('params')}
          className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'params'
              ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Parameters ({pathAndQueryParams.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('headers')}
          className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'headers'
              ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-300'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Headers ({headers.length})
        </button>
        {hasBody && (
          <button
            type="button"
            onClick={() => setActiveTab('body')}
            className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'body'
                ? 'border-indigo-600 dark:border-indigo-400 text-indigo-600 dark:text-indigo-300'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span>Body (JSON)</span>
            {jsonError && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
          </button>
        )}
      </div>

      {/* Tab Body */}
      <div className="p-4">
        {activeTab === 'params' && (
          <div className="space-y-3">
            {pathAndQueryParams.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                This endpoint does not take path or query parameters.
              </p>
            ) : (
              pathAndQueryParams.map((param) => {
                const value =
                  param.in === 'path'
                    ? pathParams[param.name] ?? ''
                    : queryParams[param.name] ?? '';
                const updateVal = (next: string) => {
                  if (param.in === 'path') {
                    setPathParams((prev) => ({ ...prev, [param.name]: next }));
                  } else {
                    setQueryParams((prev) => ({ ...prev, [param.name]: next }));
                  }
                };

                return (
                  <div
                    key={`${param.in}-${param.name}`}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                  >
                    <div className="sm:col-span-5 flex items-center gap-2 min-w-0">
                      <code className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {param.name}
                      </code>
                      <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {param.in}
                      </span>
                      {param.required && (
                        <span className="text-[10px] font-semibold text-rose-500">*</span>
                      )}
                    </div>
                    <div className="sm:col-span-7">
                      {param.enumValues ? (
                        <select
                          value={value}
                          onChange={(e) => updateVal(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        >
                          <option value="">(unset)</option>
                          {param.enumValues.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => updateVal(e.target.value)}
                          placeholder={param.example ?? param.type}
                          className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'headers' && (
          <div className="space-y-2.5">
            {headers.map((h, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={h.key}
                  onChange={(e) =>
                    setHeaders((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, key: e.target.value } : item))
                    )
                  }
                  placeholder="Header name"
                  className="w-2/5 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                <input
                  type="text"
                  value={h.value}
                  onChange={(e) =>
                    setHeaders((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item))
                    )
                  }
                  placeholder="Value"
                  className="flex-1 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                <button
                  type="button"
                  onClick={() => setHeaders((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  aria-label="Remove header"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setHeaders((prev) => [...prev, { key: '', value: '' }])}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer pt-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Header
            </button>
          </div>
        )}

        {activeTab === 'body' && hasBody && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Edit JSON request payload (try omitting required fields to test 400 validation)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={formatBodyJson}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Format JSON
                </button>
                <button
                  type="button"
                  onClick={resetBodyExample}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>
            <textarea
              value={bodyText}
              onChange={(e) => handleBodyChange(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full p-3 font-mono text-xs leading-relaxed rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            {jsonError && (
              <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{jsonError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Simulated Response Output */}
      {response && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs font-semibold border ${statusPillStyle(
                  response.status
                )}`}
              >
                {response.status} {response.statusText}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                <Clock className="w-3 h-3" />
                {response.durationMs} ms
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {response.sizeBytes} B
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
                <button
                  type="button"
                  onClick={() => setResponseView('body')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md cursor-pointer ${
                    responseView === 'body'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Body
                </button>
                <button
                  type="button"
                  onClick={() => setResponseView('headers')}
                  className={`px-2 py-0.5 text-[11px] font-medium rounded-md cursor-pointer ${
                    responseView === 'headers'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Headers ({Object.keys(response.headers).length})
                </button>
              </div>
              <CopyButton
                text={JSON.stringify(response.body, null, 2)}
                label="Copy"
                size="xs"
              />
            </div>
          </div>

          {responseView === 'body' ? (
            <div className="max-h-[340px] overflow-auto thin-scrollbar">
              <HighlightedCode
                code={JSON.stringify(response.body, null, 2)}
                language="json"
                showLineNumbers
              />
            </div>
          ) : (
            <div className="p-4 space-y-1.5 font-mono text-xs">
              {Object.entries(response.headers).map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-2">
                  <span className="text-sky-600 dark:text-sky-400 font-medium">{k}:</span>
                  <span className="text-slate-700 dark:text-slate-300 break-all">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
