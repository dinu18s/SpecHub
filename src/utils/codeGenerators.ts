import type {
  ApiVersionId,
  CodeLanguage,
  EndpointDoc,
  EnvironmentConfig,
  SchemaField,
} from '../types/docs';

export interface RequestOverrides {
  pathParams?: Record<string, string>;
  queryParams?: Record<string, string>;
  headers?: Record<string, string>;
  bodyText?: string;
}

export function resolveEndpointUrl(
  baseUrl: string,
  rawPath: string,
  pathParams: Record<string, string>,
  queryParams: Record<string, string>
): string {
  let resolvedPath = rawPath;
  for (const [key, value] of Object.entries(pathParams)) {
    const safeVal = value.trim() || `{${key}}`;
    resolvedPath = resolvedPath.replace(`{${key}}`, encodeURIComponent(safeVal));
  }

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    if (value !== undefined && value.trim() !== '') {
      search.set(key, value.trim());
    }
  }
  const qs = search.toString();
  return `${baseUrl}${resolvedPath}${qs ? `?${qs}` : ''}`;
}

export function generateEndpointSnippet(
  endpoint: EndpointDoc,
  version: ApiVersionId,
  env: EnvironmentConfig,
  apiKey: string,
  language: CodeLanguage,
  overrides?: RequestOverrides
): string {
  const spec = endpoint.versions[version];
  const pathParams: Record<string, string> = {};
  const queryParams: Record<string, string> = {};
  const headers: Record<string, string> = {};

  if (endpoint.requiresAuth) {
    headers['Authorization'] = `Bearer ${apiKey || 'sk_test_specsheet_demo_9f2a'}`;
  }

  for (const param of spec.parameters) {
    const fallback = param.example ?? param.defaultValue ?? '';
    if (param.in === 'path') {
      pathParams[param.name] = overrides?.pathParams?.[param.name] ?? fallback;
    } else if (param.in === 'query') {
      const val = overrides?.queryParams?.[param.name] ?? param.example;
      if (val) queryParams[param.name] = val;
    } else if (param.in === 'header') {
      const val = overrides?.headers?.[param.name] ?? param.example;
      if (val) headers[param.name] = val;
    }
  }

  if (overrides?.headers) {
    for (const [k, v] of Object.entries(overrides.headers)) {
      if (v.trim()) headers[k] = v;
    }
  }

  if (version === 'v2.0-beta' && !headers['SpecSheet-Version']) {
    headers['SpecSheet-Version'] = '2026-11-02.beta';
  }

  const hasBody = Boolean(spec.requestBody) && (endpoint.method === 'POST' || endpoint.method === 'PUT');
  if (hasBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const bodyString =
    hasBody && overrides?.bodyText !== undefined
      ? overrides.bodyText
      : hasBody && spec.requestBody
      ? JSON.stringify(spec.requestBody.example, null, 2)
      : '';

  const fullUrl = resolveEndpointUrl(env.baseUrl, spec.path, pathParams, queryParams);

  if (language === 'curl') {
    const lines = [`curl -X ${endpoint.method} "${fullUrl}"`];
    for (const [k, v] of Object.entries(headers)) {
      lines.push(`  -H "${k}: ${v}"`);
    }
    if (hasBody && bodyString) {
      const escapedBody = bodyString.replace(/'/g, "'\\''");
      lines.push(`  -d '${escapedBody}'`);
    }
    return lines.join(' \\\n');
  }

  if (language === 'javascript') {
    const headerLines = Object.entries(headers)
      .map(([k, v]) => `    "${k}": "${v}"`)
      .join(',\n');

    const bodyPart =
      hasBody && bodyString
        ? `,\n  body: JSON.stringify(${bodyString.replace(/\n/g, '\n  ')})`
        : '';

    return `const response = await fetch("${fullUrl}", {
  method: "${endpoint.method}",
  headers: {
${headerLines}
  }${bodyPart}
});

const data = await response.json();
console.log(response.status, data);`;
  }

  // Python (requests)
  const pyHeaders = Object.entries(headers)
    .map(([k, v]) => `        "${k}": "${v}",`)
    .join('\n');

  const basePathUrl = resolveEndpointUrl(env.baseUrl, spec.path, pathParams, {});
  const queryEntries = Object.entries(queryParams);
  const paramsBlock =
    queryEntries.length > 0
      ? `\n    params={\n${queryEntries
          .map(([k, v]) => `        "${k}": "${v}",`)
          .join('\n')}\n    },`
      : '';

  let jsonBlock = '';
  if (hasBody && bodyString) {
    const pyBody = bodyString
      .replace(/\btrue\b/g, 'True')
      .replace(/\bfalse\b/g, 'False')
      .replace(/\bnull\b/g, 'None')
      .replace(/\n/g, '\n    ');
    jsonBlock = `\n    json=${pyBody},`;
  }

  return `import requests

response = requests.${endpoint.method.toLowerCase()}(
    "${basePathUrl}",${paramsBlock}
    headers={
${pyHeaders}
    },${jsonBlock}
)

print(response.status_code)
print(response.json())`;
}

function schemaFieldsToOpenApi(fields: SchemaField[]): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const field of fields) {
    if (field.required) required.push(field.name);
    if (field.children && field.children.length > 0) {
      if (field.type.startsWith('array')) {
        properties[field.name] = {
          type: 'array',
          description: field.description,
          items: schemaFieldsToOpenApi(field.children),
        };
      } else {
        properties[field.name] = {
          description: field.description,
          ...schemaFieldsToOpenApi(field.children),
        };
      }
    } else {
      const normalizedType = field.type.includes('integer')
        ? 'integer'
        : field.type.includes('boolean')
        ? 'boolean'
        : field.type.includes('array')
        ? 'array'
        : field.type.includes('object')
        ? 'object'
        : 'string';

      properties[field.name] = {
        type: normalizedType,
        description: field.description,
        ...(field.example ? { example: field.example } : {}),
      };
    }
  }

  return {
    type: 'object',
    properties,
    ...(required.length > 0 ? { required } : {}),
  };
}

export function buildOpenApiEndpointJson(
  endpoint: EndpointDoc,
  version: ApiVersionId,
  env: EnvironmentConfig
): string {
  const spec = endpoint.versions[version];
  const openApiResponses: Record<string, unknown> = {};

  for (const resp of spec.responses) {
    openApiResponses[String(resp.status)] = {
      description: resp.description,
      content: {
        'application/json': {
          ...(resp.schema ? { schema: schemaFieldsToOpenApi(resp.schema) } : {}),
          example: resp.example,
        },
      },
    };
  }

  const doc = {
    openapi: '3.1.0',
    info: {
      title: 'SpecSheet Cloud API',
      version,
    },
    servers: [
      {
        url: env.baseUrl,
        description: env.description,
      },
    ],
    paths: {
      [spec.path]: {
        [endpoint.method.toLowerCase()]: {
          operationId: endpoint.id.replace(/-/g, '_'),
          summary: endpoint.title,
          description: endpoint.summary,
          tags: endpoint.tags,
          ...(endpoint.requiresAuth
            ? { security: [{ bearerAuth: endpoint.scopes ?? [] }] }
            : {}),
          parameters: spec.parameters.map((p) => ({
            name: p.name,
            in: p.in,
            required: Boolean(p.required || p.in === 'path'),
            description: p.description,
            schema: {
              type: p.type === 'integer' ? 'integer' : p.type === 'boolean' ? 'boolean' : 'string',
              ...(p.enumValues ? { enum: p.enumValues } : {}),
              ...(p.defaultValue ? { default: p.defaultValue } : {}),
            },
          })),
          ...(spec.requestBody
            ? {
                requestBody: {
                  required: true,
                  description: spec.requestBody.description,
                  content: {
                    'application/json': {
                      schema: schemaFieldsToOpenApi(spec.requestBody.schema),
                      example: spec.requestBody.example,
                    },
                  },
                },
              }
            : {}),
          responses: openApiResponses,
        },
      },
    },
  };

  return JSON.stringify(doc, null, 2);
}
