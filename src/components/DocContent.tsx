import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileJson,
  Info,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { DOC_SECTIONS } from '../data/apiDocs';
import type {
  ApiVersionId,
  CodeLanguage,
  DocPage,
  EndpointDoc,
  EnvironmentConfig,
  GuideCallout,
  SchemaField,
  VersionNote,
} from '../types/docs';
import { buildOpenApiEndpointJson, type RequestOverrides } from '../utils/codeGenerators';
import { HighlightedCode } from '../utils/syntaxHighlight';
import { CopyButton } from './CopyButton';
import { MethodBadge } from './MethodBadge';
import { Playground } from './Playground';

interface DocContentProps {
  page: DocPage;
  version: ApiVersionId;
  environment: EnvironmentConfig;
  language: CodeLanguage;
  apiKey: string;
  onOverridesChange: (overrides: RequestOverrides) => void;
}

function VersionCallout({ note }: { note: VersionNote }) {
  const styles: Record<VersionNote['type'], string> = {
    info: 'border-sky-500/30 bg-sky-500/8 text-sky-900 dark:text-sky-200',
    beta: 'border-violet-500/35 bg-violet-500/10 text-violet-950 dark:text-violet-200',
    warning: 'border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-200',
    deprecated: 'border-rose-500/35 bg-rose-500/10 text-rose-950 dark:text-rose-200',
  };

  const Icon =
    note.type === 'beta'
      ? Sparkles
      : note.type === 'warning' || note.type === 'deprecated'
      ? AlertTriangle
      : Info;

  return (
    <div className={`rounded-xl border p-4 flex items-start gap-3 ${styles[note.type]}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="text-xs leading-relaxed">
        <div className="font-semibold mb-0.5">{note.title}</div>
        <div className="opacity-90">{note.body}</div>
      </div>
    </div>
  );
}

function GuideCalloutBox({ callout }: { callout: GuideCallout }) {
  const styles: Record<GuideCallout['variant'], string> = {
    info: 'border-sky-500/30 bg-sky-500/8 text-sky-950 dark:text-sky-200',
    warning: 'border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-200',
    tip: 'border-emerald-500/30 bg-emerald-500/8 text-emerald-950 dark:text-emerald-200',
  };
  const Icon =
    callout.variant === 'warning'
      ? AlertTriangle
      : callout.variant === 'tip'
      ? Lightbulb
      : Info;

  return (
    <div className={`rounded-xl border p-4 flex items-start gap-3 ${styles[callout.variant]}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div className="text-xs leading-relaxed">
        <div className="font-semibold mb-0.5">{callout.title}</div>
        <div className="opacity-90">{callout.content}</div>
      </div>
    </div>
  );
}

function SchemaFieldTree({ fields, depth = 0 }: { fields: SchemaField[]; depth?: number }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div className={depth > 0 ? 'pl-4 border-l border-slate-200 dark:border-slate-800 ml-2 mt-2 space-y-2' : 'divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900/50'}>
      {fields.map((field) => {
        const hasChildren = Boolean(field.children && field.children.length > 0);
        const isOpen = expanded[field.name] ?? true;

        return (
          <div key={field.name} className={depth > 0 ? 'py-1.5' : 'p-3.5'}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {hasChildren && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [field.name]: !isOpen }))
                    }
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    aria-label={`Toggle ${field.name} nested fields`}
                  >
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
                <code className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {field.name}
                </code>
                <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                  {field.type}
                </span>
                {field.required ? (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    required
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    optional
                  </span>
                )}
              </div>
              {field.example && (
                <code className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  e.g. &ldquo;{field.example}&rdquo;
                </code>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {field.description}
            </p>
            {hasChildren && isOpen && field.children && (
              <SchemaFieldTree fields={field.children} depth={depth + 1} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function EndpointBody({
  endpoint,
  version,
  environment,
  apiKey,
  onOverridesChange,
}: {
  endpoint: EndpointDoc;
  version: ApiVersionId;
  environment: EnvironmentConfig;
  apiKey: string;
  onOverridesChange: (overrides: RequestOverrides) => void;
}) {
  const spec = endpoint.versions[version];
  const [copiedOpenApi, setCopiedOpenApi] = useState(false);
  const [showOpenApiModal, setShowOpenApiModal] = useState(false);

  const openApiJson = buildOpenApiEndpointJson(endpoint, version, environment);

  const handleCopyOpenApi = async () => {
    try {
      await navigator.clipboard.writeText(openApiJson);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = openApiJson;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedOpenApi(true);
    window.setTimeout(() => setCopiedOpenApi(false), 1800);
  };

  return (
    <div className="space-y-8">
      {/* Endpoint Overview Section */}
      <section id="overview" className="scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            {endpoint.requiresAuth && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                Bearer Auth
              </span>
            )}
            {endpoint.scopes?.map((scope) => (
              <span
                key={scope}
                className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20"
              >
                {scope}
              </span>
            ))}
            {endpoint.rateLimit && (
              <span className="px-2 py-0.5 rounded-md font-mono text-[11px] bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400">
                {endpoint.rateLimit}
              </span>
            )}
          </div>

          {/* Bonus: Copy as OpenAPI / JSON Export Button */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyOpenApi}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                copiedOpenApi
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500'
              }`}
            >
              {copiedOpenApi ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied OpenAPI JSON!</span>
                </>
              ) : (
                <>
                  <FileJson className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Copy as OpenAPI / JSON</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowOpenApiModal(true)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Preview OpenAPI 3.1 JSON"
              aria-label="Preview OpenAPI 3.1 JSON"
            >
              <Code2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Full Resolved Path Bar */}
        <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 overflow-x-auto">
          <MethodBadge method={endpoint.method} size="md" />
          <div className="font-mono text-xs sm:text-[13px] whitespace-nowrap">
            <span className="text-slate-400 dark:text-slate-500">{environment.baseUrl}</span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold">{spec.path}</span>
          </div>
        </div>

        {spec.versionNote && <VersionCallout note={spec.versionNote} />}
      </section>

      {/* Parameters Section */}
      <section id="parameters" className="scroll-mt-20 space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Parameters
        </h2>
        {spec.parameters.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-4">
            No path, query, or custom header parameters are required for this endpoint.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3.5">Parameter</th>
                  <th className="py-2.5 px-3.5">Location</th>
                  <th className="py-2.5 px-3.5">Type</th>
                  <th className="py-2.5 px-3.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {spec.parameters.map((param) => (
                  <tr key={`${param.in}-${param.name}`}>
                    <td className="py-3 px-3.5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {param.name}
                        </code>
                        {param.required && (
                          <span className="text-[10px] font-semibold text-rose-500">
                            required
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3.5 align-top">
                      <span className="px-1.5 py-0.5 rounded font-mono text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {param.in}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 align-top font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                      {param.type}
                    </td>
                    <td className="py-3 px-3.5 align-top text-slate-600 dark:text-slate-300 leading-relaxed">
                      <p>{param.description}</p>
                      {param.enumValues && (
                        <div className="mt-1 flex items-center gap-1 flex-wrap">
                          <span className="text-[11px] text-slate-400">Values:</span>
                          {param.enumValues.map((v) => (
                            <code
                              key={v}
                              className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px]"
                            >
                              {v}
                            </code>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Request Body Schema (when present) */}
      {spec.requestBody && (
        <section id="request-body" className="scroll-mt-20 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Request Body
            </h2>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              application/json
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {spec.requestBody.description}
          </p>
          <SchemaFieldTree fields={spec.requestBody.schema} />
        </section>
      )}

      {/* Response Schemas Section */}
      <section id="responses" className="scroll-mt-20 space-y-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Response Definitions
        </h2>
        <div className="space-y-3">
          {spec.responses.map((resp) => {
            const isSuccess = resp.status >= 200 && resp.status < 300;
            return (
              <div
                key={resp.status}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`px-2 py-0.5 rounded-md font-mono text-xs font-semibold border ${
                      isSuccess
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {resp.status} {resp.statusText}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    {resp.description}
                  </span>
                </div>
                {resp.schema && <SchemaFieldTree fields={resp.schema} />}
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Playground */}
      <Playground
        key={`${endpoint.id}-${version}-${apiKey}`}
        endpoint={endpoint}
        version={version}
        environment={environment}
        apiKey={apiKey}
        onOverridesChange={onOverridesChange}
      />

      {/* OpenAPI 3.1 Preview Modal */}
      {showOpenApiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileJson className="w-4 h-4 text-indigo-500" />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  OpenAPI 3.1 Endpoint Spec ({version})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CopyButton text={openApiJson} label="Copy JSON" size="xs" />
                <button
                  type="button"
                  onClick={() => setShowOpenApiModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="overflow-auto thin-scrollbar">
              <HighlightedCode code={openApiJson} language="json" showLineNumbers />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DocContent({
  page,
  version,
  environment,
  language,
  apiKey,
  onOverridesChange,
}: DocContentProps) {
  const sectionMeta = DOC_SECTIONS.find((s) => s.id === page.section);

  return (
    <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-10 py-8 max-w-4xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
        <span>{sectionMeta?.title}</span>
        <span>/</span>
        <span className="text-slate-800 dark:text-slate-200 font-medium">
          {page.title}
        </span>
        <span className="ml-auto font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          {version}
        </span>
      </div>

      {/* Page Title & Summary */}
      <header className="pb-6 mb-7 border-b border-slate-200 dark:border-slate-800/90">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {page.title}
          </h1>
          {page.kind === 'guide' && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {page.readTime}
            </span>
          )}
        </div>
        <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
          {page.summary}
        </p>
      </header>

      {page.kind === 'endpoint' ? (
        <EndpointBody
          endpoint={page}
          version={version}
          environment={environment}
          apiKey={apiKey}
          onOverridesChange={onOverridesChange}
        />
      ) : (
        <div className="space-y-8">
          {page.versions[version].versionNote && (
            <VersionCallout note={page.versions[version].versionNote!} />
          )}

          {page.versions[version].blocks.map((block) => (
            <section key={block.id} id={block.id} className="scroll-mt-20 space-y-3.5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
                {block.heading}
              </h2>

              {block.paragraphs.map((p, idx) => (
                <p
                  key={idx}
                  className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {p}
                </p>
              ))}

              {block.callout && <GuideCalloutBox callout={block.callout} />}

              {block.table && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {block.table.headers.map((h) => (
                          <th key={h} className="py-2.5 px-3.5">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      {block.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2.5 px-3.5 ${
                                cIdx === 0
                                  ? 'font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.codeSample && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                  <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {block.codeSample.title ?? 'Example'} ({language})
                    </span>
                    <CopyButton
                      text={block.codeSample[language]
                        .replace(/\{\{BASE_URL\}\}/g, environment.baseUrl)
                        .replace(
                          /\{\{API_KEY\}\}/g,
                          apiKey || 'sk_test_specsheet_demo_9f2a'
                        )}
                      size="xs"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <HighlightedCode
                      code={block.codeSample[language]
                        .replace(/\{\{BASE_URL\}\}/g, environment.baseUrl)
                        .replace(
                          /\{\{API_KEY\}\}/g,
                          apiKey || 'sk_test_specsheet_demo_9f2a'
                        )}
                      language={language}
                    />
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
