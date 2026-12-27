export type ApiVersionId = 'v1.0' | 'v2.0-beta';
export type EnvironmentId = 'production' | 'staging' | 'localhost';
export type CodeLanguage = 'curl' | 'javascript' | 'python';
export type ThemeMode = 'light' | 'dark';
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type DocSectionId =
  | 'getting-started'
  | 'authentication'
  | 'core-endpoints'
  | 'webhooks';

export type ParamLocation = 'path' | 'query' | 'header';

export interface ParameterSpec {
  name: string;
  in: ParamLocation;
  type: string;
  required?: boolean;
  defaultValue?: string;
  example?: string;
  enumValues?: string[];
  description: string;
}

export interface SchemaField {
  name: string;
  type: string;
  required?: boolean;
  description: string;
  example?: string;
  children?: SchemaField[];
}

export interface ResponseSpec {
  status: number;
  statusText: string;
  description: string;
  schema?: SchemaField[];
  example: Record<string, unknown> | unknown[];
}

export interface VersionNote {
  type: 'info' | 'warning' | 'beta' | 'deprecated';
  title: string;
  body: string;
}

export interface EndpointVersionSpec {
  path: string;
  versionNote?: VersionNote;
  parameters: ParameterSpec[];
  requestBody?: {
    description: string;
    schema: SchemaField[];
    example: Record<string, unknown>;
  };
  responses: ResponseSpec[];
}

export interface EndpointDoc {
  kind: 'endpoint';
  id: string;
  section: DocSectionId;
  title: string;
  summary: string;
  method: HttpMethod;
  requiresAuth: boolean;
  scopes?: string[];
  rateLimit?: string;
  tags: string[];
  versions: Record<ApiVersionId, EndpointVersionSpec>;
}

export interface GuideCallout {
  variant: 'info' | 'warning' | 'tip';
  title: string;
  content: string;
}

export interface GuideBlock {
  id: string;
  heading: string;
  paragraphs: string[];
  callout?: GuideCallout;
  table?: {
    headers: string[];
    rows: string[][];
  };
  codeSample?: {
    title?: string;
    curl: string;
    javascript: string;
    python: string;
  };
}

export interface GuideDoc {
  kind: 'guide';
  id: string;
  section: DocSectionId;
  title: string;
  summary: string;
  readTime: string;
  versions: Record<
    ApiVersionId,
    {
      versionNote?: VersionNote;
      blocks: GuideBlock[];
    }
  >;
}

export type DocPage = EndpointDoc | GuideDoc;

export interface DocSectionMeta {
  id: DocSectionId;
  title: string;
  description: string;
}

export interface EnvironmentConfig {
  id: EnvironmentId;
  label: string;
  baseUrl: string;
  badgeColor: string;
  description: string;
}

export interface ApiVersionConfig {
  id: ApiVersionId;
  label: string;
  status: 'stable' | 'beta';
  releaseDate: string;
  summary: string;
}

export interface SimulatedResponse {
  status: number;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  timestamp: string;
  requestUrl: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}
