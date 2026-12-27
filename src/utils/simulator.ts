import type {
  ApiVersionId,
  EndpointDoc,
  EnvironmentConfig,
  SimulatedResponse,
} from '../types/docs';
import { resolveEndpointUrl } from './codeGenerators';

export type SimulationScenario = 'auto' | '200' | '400' | '401' | '404';

export interface PlaygroundRequestInput {
  endpoint: EndpointDoc;
  version: ApiVersionId;
  environment: EnvironmentConfig;
  pathParams: Record<string, string>;
  queryParams: Record<string, string>;
  headers: Record<string, string>;
  bodyText: string;
  scenario: SimulationScenario;
}

function makeLatency(envId: EnvironmentConfig['id']): number {
  if (envId === 'localhost') return Math.floor(14 + Math.random() * 28);
  if (envId === 'staging') return Math.floor(68 + Math.random() * 85);
  return Math.floor(42 + Math.random() * 65);
}

function buildResult(
  status: number,
  statusText: string,
  requestUrl: string,
  version: ApiVersionId,
  env: EnvironmentConfig,
  body: Record<string, unknown>
): SimulatedResponse {
  const jsonText = JSON.stringify(body);
  const sizeBytes = new TextEncoder().encode(jsonText).length;
  const reqId = `req_${version === 'v2.0-beta' ? 'v2_' : ''}${Math.random()
    .toString(36)
    .slice(2, 9)}`;

  return {
    status,
    statusText,
    durationMs: makeLatency(env.id),
    sizeBytes,
    timestamp: new Date().toISOString(),
    requestUrl,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'x-request-id': reqId,
      'x-specsheet-env': env.id,
      'x-specsheet-version': version,
      'x-ratelimit-limit': version === 'v2.0-beta' ? '2400' : '1200',
      'x-ratelimit-remaining': String(Math.floor(1140 + Math.random() * 55)),
    },
    body,
  };
}

export function simulateApiRequest(input: PlaygroundRequestInput): SimulatedResponse {
  const {
    endpoint,
    version,
    environment,
    pathParams,
    queryParams,
    headers,
    bodyText,
    scenario,
  } = input;

  const spec = endpoint.versions[version];
  const requestUrl = resolveEndpointUrl(
    environment.baseUrl,
    spec.path,
    pathParams,
    queryParams
  );

  // Forced scenario helper for quick exploration
  if (scenario !== 'auto') {
    const code = Number(scenario);
    if (code === 200) {
      const successSpec =
        spec.responses.find((r) => r.status >= 200 && r.status < 300) ?? spec.responses[0];
      return buildResult(
        successSpec.status,
        successSpec.statusText,
        requestUrl,
        version,
        environment,
        successSpec.example as Record<string, unknown>
      );
    }

    const matched = spec.responses.find((r) => r.status === code);
    const statusMap: Record<number, { text: string; fallback: Record<string, unknown> }> = {
      400: {
        text: 'Bad Request',
        fallback: {
          error: {
            code: 'validation_failed',
            message: 'Simulated 400 Bad Request: invalid parameter or malformed payload.',
          },
        },
      },
      401: {
        text: 'Unauthorized',
        fallback: {
          error: {
            code: 'unauthorized',
            message: 'Simulated 401 Unauthorized: missing or invalid Bearer token.',
          },
        },
      },
      404: {
        text: 'Not Found',
        fallback: {
          error: {
            code: 'resource_not_found',
            message: 'Simulated 404 Not Found: target resource does not exist.',
          },
        },
      },
    };

    const info = statusMap[code] ?? statusMap[400];
    return buildResult(
      code,
      matched?.statusText ?? info.text,
      requestUrl,
      version,
      environment,
      (matched?.example as Record<string, unknown>) ?? info.fallback
    );
  }

  // 1. Check Authorization header
  const authHeader = Object.entries(headers).find(
    ([k]) => k.toLowerCase() === 'authorization'
  )?.[1];

  if (endpoint.requiresAuth) {
    const token = authHeader?.replace(/^Bearer\s+/i, '').trim() ?? '';
    if (!authHeader || !token || token === 'invalid' || token.length < 6) {
      return buildResult(401, 'Unauthorized', requestUrl, version, environment, {
        error: {
          code: version === 'v2.0-beta' ? 'invalid_credentials' : 'unauthorized',
          message:
            'Missing or invalid Authorization Bearer token. Provide a valid key (e.g., sk_test_demo_1234) or save one in the API Key manager.',
        },
      });
    }
  }

  // 2. Check Path Parameter 404 conditions
  for (const param of spec.parameters.filter((p) => p.in === 'path')) {
    const val = (pathParams[param.name] ?? '').trim();
    if (!val) {
      return buildResult(400, 'Bad Request', requestUrl, version, environment, {
        error: {
          code: 'missing_path_parameter',
          message: `Path parameter "${param.name}" is required.`,
        },
      });
    }
    if (
      val.includes('missing') ||
      val.includes('not_found') ||
      val === '404' ||
      val === 'nonexistent'
    ) {
      return buildResult(404, 'Not Found', requestUrl, version, environment, {
        error: {
          code: version === 'v2.0-beta' ? 'resource_not_found' : 'not_found',
          message: `Resource "${val}" for "${param.name}" was not found in ${environment.label}.`,
        },
      });
    }
  }

  // 3. Validate Query Parameters
  for (const param of spec.parameters.filter((p) => p.in === 'query')) {
    const val = (queryParams[param.name] ?? '').trim();
    if (!val) continue;
    if (param.type === 'integer') {
      const n = Number(val);
      if (!Number.isInteger(n) || n < 1 || n > 100) {
        return buildResult(400, 'Bad Request', requestUrl, version, environment, {
          error: {
            code: version === 'v2.0-beta' ? 'validation_failed' : 'invalid_parameter',
            message: `Query parameter "${param.name}" must be an integer between 1 and 100 (received "${val}").`,
            param: param.name,
          },
        });
      }
    }
    if (param.enumValues && !param.enumValues.includes(val)) {
      return buildResult(400, 'Bad Request', requestUrl, version, environment, {
        error: {
          code: version === 'v2.0-beta' ? 'validation_failed' : 'invalid_parameter',
          message: `Query parameter "${param.name}" must be one of: ${param.enumValues.join(', ')}.`,
          param: param.name,
        },
      });
    }
  }

  // 4. Validate JSON Body if POST / PUT
  let parsedBody: Record<string, unknown> | null = null;
  if (spec.requestBody && (endpoint.method === 'POST' || endpoint.method === 'PUT')) {
    try {
      const parsed = JSON.parse(bodyText || '{}');
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('Body must be a JSON object.');
      }
      parsedBody = parsed as Record<string, unknown>;
    } catch (err) {
      return buildResult(400, 'Bad Request', requestUrl, version, environment, {
        error: {
          code: 'invalid_json',
          message: err instanceof Error ? err.message : 'Malformed JSON request body.',
        },
      });
    }

    // Check required schema fields
    const missingFields = spec.requestBody.schema
      .filter((f) => f.required)
      .filter((f) => {
        const val = parsedBody?.[f.name];
        if (val === undefined || val === null) return true;
        if (typeof val === 'string' && val.trim() === '') return true;
        if (Array.isArray(val) && val.length === 0) return true;
        return false;
      })
      .map((f) => f.name);

    if (missingFields.length > 0) {
      return buildResult(400, 'Bad Request', requestUrl, version, environment, {
        error: {
          code: version === 'v2.0-beta' ? 'validation_failed' : 'validation_error',
          message: `Missing required field(s): ${missingFields.join(', ')}.`,
          field_errors: missingFields.map((field) => ({
            field,
            issue: 'Required field cannot be empty.',
          })),
        },
      });
    }
  }

  // 5. Return realistic 200/201 response echoing user's edits!
  const successSpec =
    spec.responses.find((r) => r.status >= 200 && r.status < 300) ?? spec.responses[0];
  const clonedExample = JSON.parse(JSON.stringify(successSpec.example)) as Record<
    string,
    unknown
  >;

  // Echo path ID or body fields into the simulated response for realism
  if (parsedBody) {
    if (version === 'v2.0-beta' && typeof clonedExample.data === 'object' && clonedExample.data) {
      Object.assign(clonedExample.data as Record<string, unknown>, parsedBody);
    } else {
      Object.assign(clonedExample, parsedBody);
    }
  }

  if (pathParams.project_id) {
    if (version === 'v2.0-beta' && typeof clonedExample.data === 'object' && clonedExample.data) {
      (clonedExample.data as Record<string, unknown>).id = pathParams.project_id;
    } else if ('id' in clonedExample) {
      clonedExample.id = pathParams.project_id;
    }
  }

  if (pathParams.webhook_id) {
    if (version === 'v2.0-beta' && typeof clonedExample.data === 'object' && clonedExample.data) {
      (clonedExample.data as Record<string, unknown>).id = pathParams.webhook_id;
    } else if ('id' in clonedExample) {
      clonedExample.id = pathParams.webhook_id;
    }
  }

  return buildResult(
    successSpec.status,
    successSpec.statusText,
    requestUrl,
    version,
    environment,
    clonedExample
  );
}
