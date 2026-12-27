import type {
  ApiVersionConfig,
  DocPage,
  DocSectionMeta,
  EnvironmentConfig,
} from '../types/docs';

export const API_VERSIONS: ApiVersionConfig[] = [
  {
    id: 'v1.0',
    label: 'v1.0 (Stable)',
    status: 'stable',
    releaseDate: '2025-09-15',
    summary: 'Production-ready REST API with offset pagination and standard project schemas.',
  },
  {
    id: 'v2.0-beta',
    label: 'v2.0-beta',
    status: 'beta',
    releaseDate: '2026-11-02',
    summary: 'Next-gen API featuring cursor pagination, unified deployment filtering, and strict idempotency.',
  },
];

export const ENVIRONMENTS: EnvironmentConfig[] = [
  {
    id: 'production',
    label: 'Production',
    baseUrl: 'https://api.specsheet.dev',
    badgeColor: 'emerald',
    description: 'Live production cluster (TLS 1.3, multi-region edge)',
  },
  {
    id: 'staging',
    label: 'Staging',
    baseUrl: 'https://staging-api.specsheet.dev',
    badgeColor: 'amber',
    description: 'Pre-release sandbox environment with isolated test data',
  },
  {
    id: 'localhost',
    label: 'Localhost',
    baseUrl: 'http://localhost:8080',
    badgeColor: 'sky',
    description: 'Local SpecSheet CLI mock & development server',
  },
];

export const DOC_SECTIONS: DocSectionMeta[] = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Platform fundamentals, versioning, and error conventions.',
  },
  {
    id: 'authentication',
    title: 'Authentication',
    description: 'Securing requests with API keys, bearer tokens, and scopes.',
  },
  {
    id: 'core-endpoints',
    title: 'Core Endpoints',
    description: 'Manage projects, environments, and cloud deployments.',
  },
  {
    id: 'webhooks',
    title: 'Webhooks',
    description: 'Real-time event delivery and HMAC-SHA256 signature verification.',
  },
];

export const DOC_PAGES: DocPage[] = [
  // =========================================================================
  // GETTING STARTED
  // =========================================================================
  {
    kind: 'guide',
    id: 'introduction',
    section: 'getting-started',
    title: 'Introduction & Overview',
    summary:
      'Learn how the SpecSheet REST API is organized, how requests and responses are formatted, and how versioning works across environments.',
    readTime: '3 min read',
    versions: {
      'v1.0': {
        versionNote: {
          type: 'info',
          title: 'Stable Release (v1.0)',
          body: 'You are viewing documentation for API v1.0. All endpoints use the /v1 path prefix and offset-based pagination.',
        },
        blocks: [
          {
            id: 'architecture',
            heading: 'RESTful Architecture',
            paragraphs: [
              'The SpecSheet API is organized around predictable, resource-oriented URLs. It accepts JSON-encoded request bodies, returns JSON-encoded responses, and uses standard HTTP response codes, authentication headers, and verbs.',
              'All production API traffic must be served over HTTPS. Requests sent over plain HTTP to production or staging endpoints are automatically rejected.',
            ],
            callout: {
              variant: 'tip',
              title: 'Interactive Playground Ready',
              content:
                'Every endpoint page includes a built-in "Try It Out" runner. Store your test API key once in the top bar and it will automatically persist across all endpoints and code snippets.',
            },
          },
          {
            id: 'base-urls',
            heading: 'Base URLs & Environments',
            paragraphs: [
              'Use the Environment Switcher in the top navigation bar to toggle between Production, Staging, and Localhost. Every code snippet and playground request automatically adapts to your selected base URL.',
            ],
            table: {
              headers: ['Environment', 'Base URL', 'Purpose'],
              rows: [
                ['Production', 'https://api.specsheet.dev', 'Live customer traffic and production data'],
                ['Staging', 'https://staging-api.specsheet.dev', 'Pre-release testing and CI integration'],
                ['Localhost', 'http://localhost:8080', 'Local CLI emulator for offline development'],
              ],
            },
          },
          {
            id: 'conventions',
            heading: 'Response Envelope & Timestamps',
            paragraphs: [
              'Timestamps across all resources follow ISO 8601 format in UTC (for example, 2026-12-27T14:20:00Z). Resource identifiers use prefixed strings such as proj_01J9X4K2 or dep_8831A9 for quick visual debugging.',
            ],
          },
        ],
      },
      'v2.0-beta': {
        versionNote: {
          type: 'beta',
          title: 'v2.0-beta Preview',
          body: 'v2.0-beta introduces cursor-based pagination, unified /v2/deployments queries, and strict Idempotency-Key headers on write operations.',
        },
        blocks: [
          {
            id: 'architecture',
            heading: 'What Changed in v2.0-beta',
            paragraphs: [
              'SpecSheet API v2.0-beta retains the clean JSON resource design of v1.0 while eliminating offset pagination bottlenecks and standardizing trace metadata across every response.',
              'Every response in v2.0-beta includes a top-level meta object containing request_id, api_version, and cursor pagination tokens where applicable.',
            ],
            callout: {
              variant: 'warning',
              title: 'Beta Stability Notice',
              content:
                'Endpoints under /v2 are feature-complete for evaluation, but non-breaking additive fields may be introduced prior to general availability.',
            },
          },
          {
            id: 'base-urls',
            heading: 'Base URLs & Environments',
            paragraphs: [
              'All v2 endpoints share the same regional edge gateways as v1 and are distinguished by the /v2 path prefix. Switch environments anytime via the top header dropdown.',
            ],
            table: {
              headers: ['Environment', 'Base URL', 'Version Header'],
              rows: [
                ['Production', 'https://api.specsheet.dev', 'SpecSheet-Version: 2026-11-02.beta'],
                ['Staging', 'https://staging-api.specsheet.dev', 'SpecSheet-Version: 2026-11-02.beta'],
                ['Localhost', 'http://localhost:8080', 'SpecSheet-Version: 2026-11-02.beta'],
              ],
            },
          },
          {
            id: 'conventions',
            heading: 'Idempotency & Traceability',
            paragraphs: [
              'POST and PUT requests in v2.0-beta support the Idempotency-Key header (UUID v4 recommended). Replaying a request with the same key within 24 hours safely returns the original result without duplicating resources.',
            ],
          },
        ],
      },
    },
  },
  {
    kind: 'guide',
    id: 'quickstart',
    section: 'getting-started',
    title: 'Quickstart Guide',
    summary:
      'Make your first authenticated API call in under two minutes using cURL, JavaScript, or Python.',
    readTime: '4 min read',
    versions: {
      'v1.0': {
        blocks: [
          {
            id: 'step-1-key',
            heading: '1. Configure Your API Key',
            paragraphs: [
              'Generate a secret key from your SpecSheet Dashboard or click the "API Key" button in the top bar to save a sandbox key in localStorage.',
              'Secret keys are prefixed with sk_live_ for production and sk_test_ for staging or localhost.',
            ],
          },
          {
            id: 'step-2-first-request',
            heading: '2. List Your Projects',
            paragraphs: [
              'Verify your credentials by calling the List Projects endpoint. A successful call returns a 200 OK status code with an array of project objects.',
            ],
            codeSample: {
              title: 'Fetch active projects (v1.0)',
              curl: `curl -X GET "{{BASE_URL}}/v1/projects?limit=10" \\
  -H "Authorization: Bearer {{API_KEY}}" \\
  -H "Accept: application/json"`,
              javascript: `const response = await fetch("{{BASE_URL}}/v1/projects?limit=10", {
  method: "GET",
  headers: {
    "Authorization": "Bearer {{API_KEY}}",
    "Accept": "application/json"
  }
});

const data = await response.json();
console.log(data.projects);`,
              python: `import requests

response = requests.get(
    "{{BASE_URL}}/v1/projects",
    params={"limit": 10},
    headers={
        "Authorization": "Bearer {{API_KEY}}",
        "Accept": "application/json",
    },
)
print(response.json()["projects"])`,
            },
          },
          {
            id: 'step-3-next',
            heading: '3. Explore Interactive Endpoints',
            paragraphs: [
              'Jump to Core Endpoints in the left navigation to inspect full parameter tables, test error states, or export OpenAPI 3.1 JSON definitions for any operation.',
            ],
          },
        ],
      },
      'v2.0-beta': {
        versionNote: {
          type: 'beta',
          title: 'v2.0-beta Quickstart',
          body: 'Uses the /v2/projects endpoint and cursor pagination.',
        },
        blocks: [
          {
            id: 'step-1-key',
            heading: '1. Configure Your API Key',
            paragraphs: [
              'Authentication in v2.0-beta continues to use standard Bearer tokens. Save your key in the top bar to automatically inject it into every request snippet and playground session.',
            ],
          },
          {
            id: 'step-2-first-request',
            heading: '2. List Your Projects with Cursor Pagination',
            paragraphs: [
              'Call /v2/projects with an optional limit and cursor parameter. The response returns both data and a structured meta.next_cursor token.',
            ],
            codeSample: {
              title: 'Fetch active projects (v2.0-beta)',
              curl: `curl -X GET "{{BASE_URL}}/v2/projects?limit=10" \\
  -H "Authorization: Bearer {{API_KEY}}" \\
  -H "SpecSheet-Version: 2026-11-02.beta" \\
  -H "Accept: application/json"`,
              javascript: `const response = await fetch("{{BASE_URL}}/v2/projects?limit=10", {
  method: "GET",
  headers: {
    "Authorization": "Bearer {{API_KEY}}",
    "SpecSheet-Version": "2026-11-02.beta",
    "Accept": "application/json"
  }
});

const { data, meta } = await response.json();
console.log(data, meta.next_cursor);`,
              python: `import requests

response = requests.get(
    "{{BASE_URL}}/v2/projects",
    params={"limit": 10},
    headers={
        "Authorization": "Bearer {{API_KEY}}",
        "SpecSheet-Version": "2026-11-02.beta",
        "Accept": "application/json",
    },
)
payload = response.json()
print(payload["data"], payload["meta"]["next_cursor"])`,
            },
          },
          {
            id: 'step-3-next',
            heading: '3. Next Steps',
            paragraphs: [
              'Use Cmd/Ctrl + K at any time to jump directly to an endpoint, or switch back to v1.0 in the header to compare legacy schemas.',
            ],
          },
        ],
      },
    },
  },
  {
    kind: 'guide',
    id: 'errors-rate-limits',
    section: 'getting-started',
    title: 'Errors & Rate Limits',
    summary:
      'Understand HTTP status codes, structured validation errors, and rate-limiting headers returned by SpecSheet.',
    readTime: '3 min read',
    versions: {
      'v1.0': {
        blocks: [
          {
            id: 'status-codes',
            heading: 'HTTP Status Codes',
            paragraphs: [
              'SpecSheet uses conventional HTTP response codes to indicate success or failure of an API request. Codes in the 2xx range indicate success, 4xx indicate client errors, and 5xx indicate rare server issues.',
            ],
            table: {
              headers: ['Status', 'Meaning', 'Common Cause'],
              rows: [
                ['200 OK', 'Success', 'Request completed and payload returned'],
                ['201 Created', 'Resource Created', 'POST request succeeded and created a new entity'],
                ['400 Bad Request', 'Validation Error', 'Missing required field, malformed JSON, or invalid parameter'],
                ['401 Unauthorized', 'Authentication Failed', 'Missing, expired, or invalid Bearer token'],
                ['404 Not Found', 'Resource Missing', 'Requested project or webhook ID does not exist'],
                ['429 Too Many Requests', 'Rate Limit Exceeded', 'Exceeded per-minute token bucket; check Retry-After'],
              ],
            },
          },
          {
            id: 'rate-limits',
            heading: 'Rate Limiting Headers',
            paragraphs: [
              'Standard API keys are allowed 1,200 requests per minute per workspace. Every response includes X-RateLimit-Limit, X-RateLimit-Remaining, and X-RateLimit-Reset headers.',
            ],
            callout: {
              variant: 'info',
              title: 'Exponential Backoff',
              content:
                'When receiving a 429 response, honor the Retry-After header (in seconds) and apply jittered exponential backoff before retrying.',
            },
          },
        ],
      },
      'v2.0-beta': {
        versionNote: {
          type: 'beta',
          title: 'RFC 9457 Problem Details in v2.0-beta',
          body: 'v2.0-beta error responses include machine-readable error_code, doc_url, and field-level violations array.',
        },
        blocks: [
          {
            id: 'status-codes',
            heading: 'HTTP Status Codes & Problem Details',
            paragraphs: [
              'All 4xx and 5xx errors in v2.0-beta conform to a standardized error schema containing code, message, request_id, and field_errors for fast debugging.',
            ],
            table: {
              headers: ['Status', 'Error Code', 'Resolution'],
              rows: [
                ['400 Bad Request', 'validation_failed', 'Inspect error.field_errors for specific field constraints'],
                ['401 Unauthorized', 'invalid_credentials', 'Verify your Bearer token in the Authorization header'],
                ['404 Not Found', 'resource_not_found', 'Confirm the ID and active environment (prod vs staging)'],
                ['429 Too Many Requests', 'rate_limit_exceeded', 'Wait until X-RateLimit-Reset UTC epoch before retrying'],
              ],
            },
          },
          {
            id: 'rate-limits',
            heading: 'Adaptive Rate Limits',
            paragraphs: [
              'v2.0-beta increases burst capacity to 2,400 requests/minute for read endpoints while keeping 600 requests/minute for mutating writes.',
            ],
          },
        ],
      },
    },
  },

  // =========================================================================
  // AUTHENTICATION
  // =========================================================================
  {
    kind: 'guide',
    id: 'api-keys',
    section: 'authentication',
    title: 'API Keys & Bearer Tokens',
    summary:
      'Authenticate API requests using workspace secret keys or scoped service tokens via the Authorization header.',
    readTime: '3 min read',
    versions: {
      'v1.0': {
        blocks: [
          {
            id: 'bearer-auth',
            heading: 'Bearer Token Authentication',
            paragraphs: [
              'Authenticate your requests by passing your secret API key in the Authorization HTTP header using the Bearer scheme: Authorization: Bearer sk_live_...',
              'Never expose secret API keys in client-side browser bundles or public Git repositories. Use Staging (sk_test_) keys for CI pipelines and local development.',
            ],
            callout: {
              variant: 'warning',
              title: 'Keep Secret Keys Server-Side',
              content:
                'Requests carrying sk_live_ keys have full read/write permissions according to their assigned scopes. Rotate compromised keys immediately.',
            },
          },
          {
            id: 'key-prefixes',
            heading: 'Key Prefixes & Environments',
            paragraphs: [
              'SpecSheet keys encode their target environment directly in their prefix to help prevent accidental production writes during testing.',
            ],
            table: {
              headers: ['Prefix', 'Environment', 'Recommended Usage'],
              rows: [
                ['sk_live_*', 'Production', 'Backend services & production automation'],
                ['sk_test_*', 'Staging / Localhost', 'Integration tests and local playground'],
                ['whsec_*', 'Webhooks', 'HMAC-SHA256 webhook signature verification'],
              ],
            },
          },
        ],
      },
      'v2.0-beta': {
        versionNote: {
          type: 'beta',
          title: 'Fine-Grained Service Tokens',
          body: 'v2.0-beta supports short-lived JWT service tokens alongside long-lived API keys.',
        },
        blocks: [
          {
            id: 'bearer-auth',
            heading: 'Bearer Token Authentication',
            paragraphs: [
              'Pass either a workspace API key (sk_live_... / sk_test_...) or a short-lived OAuth2 JWT in the Authorization: Bearer <token> header.',
              'You can store your preferred development token in SpecSheet’s top-bar Key Manager; it is persisted locally in your browser via localStorage.',
            ],
          },
          {
            id: 'key-prefixes',
            heading: 'Token Formats',
            paragraphs: [
              'All v2.0-beta endpoints inspect token scopes strictly. If a token lacks the required write scope, the API returns 401/403 with the missing scope name.',
            ],
            table: {
              headers: ['Prefix / Format', 'Lifetime', 'Notes'],
              rows: [
                ['sk_live_*', 'Manual rotation', 'Recommended for server-to-server workflows'],
                ['sk_test_*', 'Manual rotation', 'Isolated to Staging & Localhost clusters'],
                ['eyJ... (JWT)', '15 min – 24 hr', 'Issued via OAuth 2.0 client_credentials grant'],
              ],
            },
          },
        ],
      },
    },
  },
  {
    kind: 'guide',
    id: 'oauth-scopes',
    section: 'authentication',
    title: 'OAuth 2.0 Scopes',
    summary:
      'Apply least-privilege access control across projects, deployments, and webhook subscriptions using granular scopes.',
    readTime: '2 min read',
    versions: {
      'v1.0': {
        blocks: [
          {
            id: 'scope-matrix',
            heading: 'Available Permission Scopes',
            paragraphs: [
              'When provisioning an API key or OAuth application, select only the scopes your integration requires.',
            ],
            table: {
              headers: ['Scope', 'Permitted Operations', 'Endpoints'],
              rows: [
                ['projects:read', 'List and inspect project metadata', 'GET /v1/projects, GET /v1/projects/{id}'],
                ['projects:write', 'Create, update, and archive projects', 'POST, PUT, DELETE /v1/projects'],
                ['deployments:read', 'Read deployment logs and statuses', 'GET /v1/projects/{id}/deployments'],
                ['webhooks:manage', 'Register and delete webhook endpoints', 'POST, DELETE /v1/webhooks'],
              ],
            },
          },
        ],
      },
      'v2.0-beta': {
        blocks: [
          {
            id: 'scope-matrix',
            heading: 'Granular Scopes in v2.0-beta',
            paragraphs: [
              'v2.0-beta introduces separate delete scopes so CI/CD bots can create and update projects without permission to permanently delete them.',
            ],
            table: {
              headers: ['Scope', 'Permitted Operations', 'Endpoints'],
              rows: [
                ['projects:read', 'List and retrieve projects', 'GET /v2/projects, GET /v2/projects/{id}'],
                ['projects:write', 'Create and update project configs', 'POST /v2/projects, PUT /v2/projects/{id}'],
                ['projects:delete', 'Permanently delete a project', 'DELETE /v2/projects/{id}'],
                ['deployments:read', 'Query cross-project deployments', 'GET /v2/deployments'],
                ['webhooks:manage', 'Manage webhook subscriptions', 'POST, DELETE /v2/webhooks'],
              ],
            },
          },
        ],
      },
    },
  },

  // =========================================================================
  // CORE ENDPOINTS
  // =========================================================================
  {
    kind: 'endpoint',
    id: 'list-projects',
    section: 'core-endpoints',
    title: 'List Projects',
    summary:
      'Retrieve a paginated collection of projects accessible to the authenticated workspace.',
    method: 'GET',
    requiresAuth: true,
    scopes: ['projects:read'],
    rateLimit: '1,200 req/min',
    tags: ['Projects'],
    versions: {
      'v1.0': {
        path: '/v1/projects',
        parameters: [
          {
            name: 'page',
            in: 'query',
            type: 'integer',
            required: false,
            defaultValue: '1',
            example: '1',
            description: '1-based page number to retrieve.',
          },
          {
            name: 'limit',
            in: 'query',
            type: 'integer',
            required: false,
            defaultValue: '20',
            example: '10',
            description: 'Maximum number of projects returned per page (1 to 100).',
          },
          {
            name: 'status',
            in: 'query',
            type: 'string',
            required: false,
            enumValues: ['active', 'archived'],
            example: 'active',
            description: 'Filter projects by lifecycle status.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Paginated list of projects returned successfully.',
            schema: [
              {
                name: 'projects',
                type: 'array<Project>',
                required: true,
                description: 'Array of project resource objects.',
                children: [
                  { name: 'id', type: 'string', required: true, description: 'Unique project identifier.', example: 'proj_01J9X4K2' },
                  { name: 'name', type: 'string', required: true, description: 'Human-readable project name.', example: 'Billing Gateway' },
                  { name: 'slug', type: 'string', required: true, description: 'URL-safe project slug.', example: 'billing-gateway' },
                  { name: 'status', type: 'string', required: true, description: 'Current status: active or archived.', example: 'active' },
                  { name: 'created_at', type: 'string', required: true, description: 'ISO 8601 creation timestamp.' },
                ],
              },
              {
                name: 'pagination',
                type: 'object',
                required: true,
                description: 'Offset pagination metadata.',
                children: [
                  { name: 'page', type: 'integer', required: true, description: 'Current page index.' },
                  { name: 'limit', type: 'integer', required: true, description: 'Requested page size.' },
                  { name: 'total', type: 'integer', required: true, description: 'Total matching projects.' },
                ],
              },
            ],
            example: {
              projects: [
                {
                  id: 'proj_01J9X4K2',
                  name: 'Billing Gateway',
                  slug: 'billing-gateway',
                  status: 'active',
                  environment: 'production',
                  created_at: '2026-10-12T09:14:22Z',
                },
                {
                  id: 'proj_01J9X8M5',
                  name: 'Checkout Webhooks',
                  slug: 'checkout-webhooks',
                  status: 'active',
                  environment: 'staging',
                  created_at: '2026-11-04T16:45:10Z',
                },
              ],
              pagination: {
                page: 1,
                limit: 10,
                total: 2,
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid query parameter value (e.g., limit > 100 or invalid status).',
            example: {
              error: {
                code: 'invalid_parameter',
                message: 'Parameter "limit" must be between 1 and 100.',
                param: 'limit',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid Bearer API token.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Invalid or missing Authorization header. Expected "Bearer sk_...".',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/projects',
        versionNote: {
          type: 'beta',
          title: 'Cursor Pagination in v2.0-beta',
          body: 'Replaced page/total offset pagination with cursor/has_more and renamed the top-level projects key to data.',
        },
        parameters: [
          {
            name: 'cursor',
            in: 'query',
            type: 'string',
            required: false,
            example: 'cur_01J9X4K2',
            description: 'Opaque cursor token from a previous response meta.next_cursor.',
          },
          {
            name: 'limit',
            in: 'query',
            type: 'integer',
            required: false,
            defaultValue: '25',
            example: '10',
            description: 'Maximum items to return per slice (1 to 100).',
          },
          {
            name: 'status',
            in: 'query',
            type: 'string',
            required: false,
            enumValues: ['active', 'archived', 'paused'],
            example: 'active',
            description: 'Filter projects by status (adds paused in v2).',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Cursor-paginated list of projects.',
            schema: [
              {
                name: 'data',
                type: 'array<ProjectV2>',
                required: true,
                description: 'Array of v2 project resources.',
                children: [
                  { name: 'id', type: 'string', required: true, description: 'Unique project identifier.' },
                  { name: 'name', type: 'string', required: true, description: 'Display name of the project.' },
                  { name: 'region', type: 'string', required: true, description: 'Primary compute region (e.g., us-east-1).' },
                  { name: 'status', type: 'string', required: true, description: 'active | archived | paused.' },
                  { name: 'updated_at', type: 'string', required: true, description: 'ISO 8601 timestamp of last update.' },
                ],
              },
              {
                name: 'meta',
                type: 'object',
                required: true,
                description: 'Cursor and trace metadata.',
                children: [
                  { name: 'next_cursor', type: 'string | null', required: true, description: 'Cursor for next page, or null.' },
                  { name: 'has_more', type: 'boolean', required: true, description: 'Whether more results exist.' },
                  { name: 'api_version', type: 'string', required: true, description: 'Resolved API version.' },
                ],
              },
            ],
            example: {
              data: [
                {
                  id: 'proj_01J9X4K2',
                  name: 'Billing Gateway',
                  slug: 'billing-gateway',
                  region: 'us-east-1',
                  status: 'active',
                  updated_at: '2026-12-20T11:02:19Z',
                },
                {
                  id: 'proj_01J9X8M5',
                  name: 'Checkout Webhooks',
                  slug: 'checkout-webhooks',
                  region: 'eu-central-1',
                  status: 'active',
                  updated_at: '2026-12-24T08:30:00Z',
                },
              ],
              meta: {
                next_cursor: 'cur_01J9X8M5',
                has_more: false,
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid cursor or limit parameter.',
            example: {
              error: {
                code: 'validation_failed',
                message: 'One or more query parameters failed validation.',
                field_errors: [{ field: 'limit', issue: 'Must be an integer between 1 and 100.' }],
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Authentication token is missing or expired.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization Bearer token is missing or invalid.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'create-project',
    section: 'core-endpoints',
    title: 'Create Project',
    summary:
      'Provision a new SpecSheet API project with custom routing, metadata, and retention settings.',
    method: 'POST',
    requiresAuth: true,
    scopes: ['projects:write'],
    rateLimit: '300 req/min',
    tags: ['Projects'],
    versions: {
      'v1.0': {
        path: '/v1/projects',
        parameters: [
          {
            name: 'X-Workspace-Id',
            in: 'header',
            type: 'string',
            required: false,
            defaultValue: 'ws_default',
            example: 'ws_9941a',
            description: 'Optional workspace override when using an org-wide token.',
          },
        ],
        requestBody: {
          description: 'JSON payload describing the project to create.',
          schema: [
            { name: 'name', type: 'string', required: true, description: 'Project display name (2–64 chars).', example: 'Payments Core' },
            { name: 'slug', type: 'string', required: false, description: 'Custom lowercase slug (auto-generated if omitted).', example: 'payments-core' },
            { name: 'environment', type: 'string', required: false, description: 'Initial environment target (production | staging).', example: 'production' },
            {
              name: 'settings',
              type: 'object',
              required: false,
              description: 'Optional configuration flags.',
              children: [
                { name: 'strict_schema', type: 'boolean', required: false, description: 'Reject undocumented payload fields.' },
                { name: 'retention_days', type: 'integer', required: false, description: 'Audit log retention window (7–365).' },
              ],
            },
          ],
          example: {
            name: 'Payments Core',
            slug: 'payments-core',
            environment: 'production',
            settings: {
              strict_schema: true,
              retention_days: 90,
            },
          },
        },
        responses: [
          {
            status: 201,
            statusText: 'Created',
            description: 'Project created and provisioned.',
            example: {
              id: 'proj_01JB39TZ',
              name: 'Payments Core',
              slug: 'payments-core',
              status: 'active',
              environment: 'production',
              settings: {
                strict_schema: true,
                retention_days: 90,
              },
              created_at: '2026-12-27T14:25:00Z',
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Missing required "name" field or invalid JSON body.',
            example: {
              error: {
                code: 'validation_error',
                message: 'Field "name" is required and must be a non-empty string.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Bearer token missing or lacks projects:write scope.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Valid Bearer token with "projects:write" scope is required.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/projects',
        versionNote: {
          type: 'beta',
          title: 'Region & Idempotency Support',
          body: 'v2.0-beta adds a required region field and supports Idempotency-Key headers to prevent duplicate creation on network retries.',
        },
        parameters: [
          {
            name: 'Idempotency-Key',
            in: 'header',
            type: 'string',
            required: false,
            defaultValue: 'idem_88f10a',
            example: 'idem_88f10a',
            description: 'Unique key (max 64 chars) guaranteeing safe retries for 24 hours.',
          },
        ],
        requestBody: {
          description: 'v2 project creation payload including compute region and key-value metadata.',
          schema: [
            { name: 'name', type: 'string', required: true, description: 'Project display name (2–64 chars).', example: 'Payments Core' },
            { name: 'region', type: 'string', required: true, description: 'Deployment region: us-east-1 | eu-central-1 | ap-southeast-1.', example: 'us-east-1' },
            { name: 'metadata', type: 'object', required: false, description: 'Arbitrary string key-value tags (max 20 keys).' },
          ],
          example: {
            name: 'Payments Core',
            region: 'us-east-1',
            metadata: {
              team: 'platform-core',
              tier: 'enterprise',
            },
          },
        },
        responses: [
          {
            status: 201,
            statusText: 'Created',
            description: 'Project provisioned in the specified region.',
            example: {
              data: {
                id: 'proj_01JB39TZ',
                name: 'Payments Core',
                slug: 'payments-core',
                region: 'us-east-1',
                status: 'active',
                metadata: {
                  team: 'platform-core',
                  tier: 'enterprise',
                },
                created_at: '2026-12-27T14:25:00Z',
              },
              meta: {
                request_id: 'req_v2_9182c',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Validation failed on request body.',
            example: {
              error: {
                code: 'validation_failed',
                message: 'Required fields "name" and "region" must be provided.',
                field_errors: [
                  { field: 'region', issue: 'Must be one of us-east-1, eu-central-1, ap-southeast-1.' },
                ],
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or unauthorized Bearer token.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization Bearer token is missing or invalid.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'get-project',
    section: 'core-endpoints',
    title: 'Get Project',
    summary:
      'Fetch complete configuration, health status, and active deployment details for a single project by ID.',
    method: 'GET',
    requiresAuth: true,
    scopes: ['projects:read'],
    rateLimit: '1,200 req/min',
    tags: ['Projects'],
    versions: {
      'v1.0': {
        path: '/v1/projects/{project_id}',
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'Unique project identifier (use "proj_missing" in playground to test 404).',
          },
          {
            name: 'include_metrics',
            in: 'query',
            type: 'boolean',
            required: false,
            defaultValue: 'true',
            enumValues: ['true', 'false'],
            description: 'Include 24h request volume and p95 latency summary.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project resource retrieved.',
            example: {
              id: 'proj_01J9X4K2',
              name: 'Billing Gateway',
              slug: 'billing-gateway',
              status: 'active',
              metrics_24h: {
                requests: 148290,
                error_rate: 0.02,
                p95_latency_ms: 41,
              },
              created_at: '2026-10-12T09:14:22Z',
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid Bearer token.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Authentication credentials were missing or rejected.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'No project exists with the provided project_id.',
            example: {
              error: {
                code: 'project_not_found',
                message: 'Project "proj_missing" could not be found in this workspace.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/projects/{project_id}',
        versionNote: {
          type: 'info',
          title: 'Expanded Telemetry in v2.0-beta',
          body: 'Use expand=telemetry,webhooks to inline related objects in a single round-trip.',
        },
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'Unique project identifier (try "proj_missing" to simulate 404).',
          },
          {
            name: 'expand',
            in: 'query',
            type: 'string',
            required: false,
            defaultValue: 'telemetry',
            example: 'telemetry,webhooks',
            description: 'Comma-separated sub-resources to inline: telemetry, webhooks.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project v2 resource retrieved.',
            example: {
              data: {
                id: 'proj_01J9X4K2',
                name: 'Billing Gateway',
                slug: 'billing-gateway',
                region: 'us-east-1',
                status: 'active',
                telemetry: {
                  requests_24h: 148290,
                  p95_latency_ms: 38,
                  uptime_pct: 99.99,
                },
                updated_at: '2026-12-20T11:02:19Z',
              },
              meta: {
                request_id: 'req_v2_4410f',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Bearer token invalid or lacking projects:read.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization header is missing or invalid.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Project ID does not exist.',
            example: {
              error: {
                code: 'resource_not_found',
                message: 'No project matches the supplied project_id.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'update-project',
    section: 'core-endpoints',
    title: 'Update Project',
    summary:
      'Replace or update configuration properties, status, and retention policies for an existing project.',
    method: 'PUT',
    requiresAuth: true,
    scopes: ['projects:write'],
    rateLimit: '300 req/min',
    tags: ['Projects'],
    versions: {
      'v1.0': {
        path: '/v1/projects/{project_id}',
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'ID of the project to update.',
          },
        ],
        requestBody: {
          description: 'Updated project attributes.',
          schema: [
            { name: 'name', type: 'string', required: true, description: 'Updated project name.', example: 'Billing Gateway v2' },
            { name: 'status', type: 'string', required: false, description: 'active or archived.', example: 'active' },
            {
              name: 'settings',
              type: 'object',
              required: false,
              description: 'Updated runtime policies.',
              children: [
                { name: 'strict_schema', type: 'boolean', required: false, description: 'Enforce strict OpenAPI validation.' },
                { name: 'retention_days', type: 'integer', required: false, description: 'Audit retention days.' },
              ],
            },
          ],
          example: {
            name: 'Billing Gateway v2',
            status: 'active',
            settings: {
              strict_schema: true,
              retention_days: 180,
            },
          },
        },
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project updated successfully.',
            example: {
              id: 'proj_01J9X4K2',
              name: 'Billing Gateway v2',
              slug: 'billing-gateway',
              status: 'active',
              settings: {
                strict_schema: true,
                retention_days: 180,
              },
              updated_at: '2026-12-27T14:28:12Z',
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid payload or missing required name.',
            example: {
              error: {
                code: 'validation_error',
                message: 'Field "name" cannot be empty.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Authentication failed.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Invalid Bearer token.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Target project does not exist.',
            example: {
              error: {
                code: 'project_not_found',
                message: 'Target project_id could not be found.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/projects/{project_id}',
        versionNote: {
          type: 'beta',
          title: 'Optimistic Concurrency via ETag',
          body: 'v2.0-beta honors optional If-Match headers to prevent lost updates during concurrent edits.',
        },
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'ID of the project to update.',
          },
          {
            name: 'If-Match',
            in: 'header',
            type: 'string',
            required: false,
            example: '"etag_7712a"',
            description: 'Optional ETag from GET /v2/projects/{project_id}.',
          },
        ],
        requestBody: {
          description: 'v2 project update body.',
          schema: [
            { name: 'name', type: 'string', required: true, description: 'Updated project name.' },
            { name: 'status', type: 'string', required: false, description: 'active | paused | archived.' },
            { name: 'metadata', type: 'object', required: false, description: 'Updated metadata dictionary.' },
          ],
          example: {
            name: 'Billing Gateway v2',
            status: 'active',
            metadata: {
              team: 'payments',
              tier: 'enterprise',
            },
          },
        },
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project updated in v2.',
            example: {
              data: {
                id: 'proj_01J9X4K2',
                name: 'Billing Gateway v2',
                region: 'us-east-1',
                status: 'active',
                metadata: { team: 'payments', tier: 'enterprise' },
                updated_at: '2026-12-27T14:28:12Z',
              },
              meta: {
                request_id: 'req_v2_8821d',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Validation failure.',
            example: {
              error: {
                code: 'validation_failed',
                message: 'Field "name" is required.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid token.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Missing or invalid Bearer token.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Project not found.',
            example: {
              error: {
                code: 'resource_not_found',
                message: 'Project does not exist.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'delete-project',
    section: 'core-endpoints',
    title: 'Delete Project',
    summary:
      'Permanently delete a project and revoke all associated deployment targets and webhook subscriptions.',
    method: 'DELETE',
    requiresAuth: true,
    scopes: ['projects:write', 'projects:delete'],
    rateLimit: '120 req/min',
    tags: ['Projects'],
    versions: {
      'v1.0': {
        path: '/v1/projects/{project_id}',
        versionNote: {
          type: 'warning',
          title: 'Irreversible Action',
          body: 'Deleting a project immediately invalidates its deployment endpoints. Use PUT with status: "archived" if you need soft deletion.',
        },
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X8M5',
            example: 'proj_01J9X8M5',
            description: 'Unique ID of the project to delete.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project deleted successfully.',
            example: {
              deleted: true,
              id: 'proj_01J9X8M5',
              deleted_at: '2026-12-27T14:29:00Z',
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Invalid credentials.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Missing or invalid Bearer token.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Project ID was not found.',
            example: {
              error: {
                code: 'project_not_found',
                message: 'Cannot delete non-existent project.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/projects/{project_id}',
        versionNote: {
          type: 'warning',
          title: 'Requires projects:delete Scope',
          body: 'Unlike v1.0, v2.0-beta requires the explicit projects:delete scope and supports a ?force=true flag for projects with active deployments.',
        },
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X8M5',
            example: 'proj_01J9X8M5',
            description: 'Unique ID of the project to delete.',
          },
          {
            name: 'force',
            in: 'query',
            type: 'boolean',
            required: false,
            defaultValue: 'false',
            enumValues: ['false', 'true'],
            description: 'Terminate active deployments before deleting.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Project scheduled for deletion.',
            example: {
              data: {
                id: 'proj_01J9X8M5',
                deleted: true,
                purge_at: '2026-12-28T14:29:00Z',
              },
              meta: {
                request_id: 'req_v2_del91',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing projects:delete scope.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Token requires "projects:delete" scope.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Project ID not found.',
            example: {
              error: {
                code: 'resource_not_found',
                message: 'Project does not exist.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'list-deployments',
    section: 'core-endpoints',
    title: 'List Deployments',
    summary:
      'Inspect recent builds, release commits, and edge rollout statuses across your projects.',
    method: 'GET',
    requiresAuth: true,
    scopes: ['deployments:read'],
    rateLimit: '1,200 req/min',
    tags: ['Deployments'],
    versions: {
      'v1.0': {
        path: '/v1/projects/{project_id}/deployments',
        parameters: [
          {
            name: 'project_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'Parent project identifier.',
          },
          {
            name: 'limit',
            in: 'query',
            type: 'integer',
            required: false,
            defaultValue: '10',
            example: '10',
            description: 'Number of deployments to return (1–50).',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Recent deployments for the given project.',
            example: {
              deployments: [
                {
                  id: 'dep_8831A9',
                  project_id: 'proj_01J9X4K2',
                  version: '2.4.1',
                  state: 'ready',
                  commit_sha: '9f3c12a',
                  created_at: '2026-12-26T18:10:00Z',
                },
              ],
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Invalid Bearer token.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Valid Bearer token required.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Project ID not found.',
            example: {
              error: {
                code: 'project_not_found',
                message: 'No project matches the provided project_id.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/deployments',
        versionNote: {
          type: 'beta',
          title: 'Path Changed in v2.0-beta',
          body: 'Deployments moved from /v1/projects/{project_id}/deployments to top-level /v2/deployments with an optional project_id query filter.',
        },
        parameters: [
          {
            name: 'project_id',
            in: 'query',
            type: 'string',
            required: false,
            defaultValue: 'proj_01J9X4K2',
            example: 'proj_01J9X4K2',
            description: 'Optional filter to restrict deployments to one project.',
          },
          {
            name: 'state',
            in: 'query',
            type: 'string',
            required: false,
            enumValues: ['ready', 'building', 'failed'],
            example: 'ready',
            description: 'Filter by deployment state.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Unified v2 deployments feed.',
            example: {
              data: [
                {
                  id: 'dep_8831A9',
                  project_id: 'proj_01J9X4K2',
                  release_tag: 'v2.4.1',
                  state: 'ready',
                  region: 'us-east-1',
                  duration_sec: 18,
                  created_at: '2026-12-26T18:10:00Z',
                },
              ],
              meta: {
                next_cursor: null,
                has_more: false,
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid state filter.',
            example: {
              error: {
                code: 'validation_failed',
                message: 'Parameter "state" must be ready, building, or failed.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid Bearer token.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization Bearer token is missing or invalid.',
              },
            },
          },
        ],
      },
    },
  },

  // =========================================================================
  // WEBHOOKS
  // =========================================================================
  {
    kind: 'guide',
    id: 'webhooks-overview',
    section: 'webhooks',
    title: 'Webhook Events & Signatures',
    summary:
      'Subscribe to real-time lifecycle events and verify SpecSheet-Signature HMAC-SHA256 headers on your server.',
    readTime: '4 min read',
    versions: {
      'v1.0': {
        blocks: [
          {
            id: 'event-types',
            heading: 'Supported Event Types',
            paragraphs: [
              'Webhooks allow your backend to react immediately when deployments complete, projects are modified, or API quotas approach thresholds.',
            ],
            table: {
              headers: ['Event Name', 'Trigger Condition', 'Retry Policy'],
              rows: [
                ['project.created', 'New project provisioned', 'Up to 5 retries over 24h'],
                ['project.updated', 'Configuration or status changed', 'Up to 5 retries over 24h'],
                ['deployment.ready', 'Edge rollout finished cleanly', 'Up to 5 retries over 24h'],
                ['deployment.failed', 'Build or healthcheck failed', 'Up to 8 retries over 48h'],
              ],
            },
          },
          {
            id: 'signature-verification',
            heading: 'Verifying Webhook Signatures',
            paragraphs: [
              'Every webhook delivery includes a SpecSheet-Signature header containing a timestamp t and an HMAC-SHA256 hex digest v1 computed over t + "." + rawBody.',
            ],
            codeSample: {
              title: 'Verify HMAC signature (Node.js / Python)',
              curl: `# Incoming Webhook Request Headers:
# SpecSheet-Signature: t=1766845200,v1=8c4a...91f2
# Content-Type: application/json`,
              javascript: `import crypto from "node:crypto";

export function verifyWebhook(rawBody, signatureHeader, secret) {
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => kv.split("="))
  );
  const signedPayload = \`\${parts.t}.\${rawBody}\`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(parts.v1),
    Buffer.from(expected)
  );
}`,
              python: `import hmac, hashlib

def verify_webhook(raw_body: bytes, sig_header: str, secret: str) -> bool:
    parts = dict(item.split("=", 1) for item in sig_header.split(","))
    signed = f"{parts['t']}.".encode() + raw_body
    expected = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(parts["v1"], expected)`,
            },
          },
        ],
      },
      'v2.0-beta': {
        versionNote: {
          type: 'beta',
          title: 'v2.0-beta Event Envelope',
          body: 'v2.0-beta adds delivery_attempt and idempotency_id to every webhook payload.',
        },
        blocks: [
          {
            id: 'event-types',
            heading: 'Event Catalog (v2.0-beta)',
            paragraphs: [
              'All v1 webhook events remain supported, plus new security audit events for token rotation.',
            ],
            table: {
              headers: ['Event Name', 'Trigger Condition', 'Guaranteed Ordering'],
              rows: [
                ['project.created', 'New project provisioned', 'Per project_id'],
                ['deployment.ready', 'Multi-region rollout healthy', 'Per project_id'],
                ['deployment.failed', 'Rollout aborted or timed out', 'Per project_id'],
                ['token.rotated', 'Workspace API key rotated', 'Global FIFO'],
              ],
            },
          },
          {
            id: 'signature-verification',
            heading: 'Signature Verification',
            paragraphs: [
              'Always validate the raw HTTP request bytes before JSON parsing and reject timestamps older than 5 minutes to prevent replay attacks.',
            ],
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'register-webhook',
    section: 'webhooks',
    title: 'Register Webhook',
    summary:
      'Create a new HTTPS webhook subscription to receive real-time SpecSheet events.',
    method: 'POST',
    requiresAuth: true,
    scopes: ['webhooks:manage'],
    rateLimit: '120 req/min',
    tags: ['Webhooks'],
    versions: {
      'v1.0': {
        path: '/v1/webhooks',
        parameters: [],
        requestBody: {
          description: 'Webhook destination URL and subscribed event list.',
          schema: [
            { name: 'url', type: 'string', required: true, description: 'HTTPS destination endpoint.', example: 'https://hooks.example.com/specsheet' },
            { name: 'events', type: 'array<string>', required: true, description: 'List of event names to subscribe to.' },
            { name: 'description', type: 'string', required: false, description: 'Optional human note for dashboard.' },
          ],
          example: {
            url: 'https://hooks.example.com/specsheet',
            events: ['deployment.ready', 'deployment.failed'],
            description: 'Production Slack notifier',
          },
        },
        responses: [
          {
            status: 201,
            statusText: 'Created',
            description: 'Webhook endpoint registered with signing secret.',
            example: {
              id: 'wh_01JB40AA',
              url: 'https://hooks.example.com/specsheet',
              events: ['deployment.ready', 'deployment.failed'],
              signing_secret: 'whsec_91f0a8c4e2b1d7',
              enabled: true,
              created_at: '2026-12-27T14:30:00Z',
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid URL or empty events array.',
            example: {
              error: {
                code: 'validation_error',
                message: 'Field "url" must be a valid HTTPS URL and "events" must be non-empty.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Invalid Bearer token.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Token requires "webhooks:manage" scope.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/webhooks',
        versionNote: {
          type: 'beta',
          title: 'Custom Headers & Filtering in v2.0-beta',
          body: 'v2.0-beta lets you scope webhooks to a single project_id and attach custom verification headers.',
        },
        parameters: [],
        requestBody: {
          description: 'v2 webhook subscription payload.',
          schema: [
            { name: 'url', type: 'string', required: true, description: 'HTTPS destination endpoint.' },
            { name: 'events', type: 'array<string>', required: true, description: 'Subscribed event types.' },
            { name: 'project_id', type: 'string', required: false, description: 'Optional project scope filter.' },
          ],
          example: {
            url: 'https://hooks.example.com/v2/specsheet',
            events: ['deployment.ready', 'token.rotated'],
            project_id: 'proj_01J9X4K2',
          },
        },
        responses: [
          {
            status: 201,
            statusText: 'Created',
            description: 'v2 webhook registered.',
            example: {
              data: {
                id: 'wh_01JB40AA',
                url: 'https://hooks.example.com/v2/specsheet',
                events: ['deployment.ready', 'token.rotated'],
                project_id: 'proj_01J9X4K2',
                signing_secret: 'whsec_v2_91f0a8c4e2b1d7',
                status: 'enabled',
              },
              meta: {
                request_id: 'req_v2_wh77',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 400,
            statusText: 'Bad Request',
            description: 'Invalid webhook payload.',
            example: {
              error: {
                code: 'validation_failed',
                message: 'Valid HTTPS "url" and at least one event are required.',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Authentication required.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization Bearer token is missing or invalid.',
              },
            },
          },
        ],
      },
    },
  },
  {
    kind: 'endpoint',
    id: 'delete-webhook',
    section: 'webhooks',
    title: 'Delete Webhook',
    summary:
      'Unsubscribe and remove a registered webhook endpoint so no further events are dispatched to it.',
    method: 'DELETE',
    requiresAuth: true,
    scopes: ['webhooks:manage'],
    rateLimit: '120 req/min',
    tags: ['Webhooks'],
    versions: {
      'v1.0': {
        path: '/v1/webhooks/{webhook_id}',
        parameters: [
          {
            name: 'webhook_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'wh_01JB40AA',
            example: 'wh_01JB40AA',
            description: 'Unique webhook subscription ID.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Webhook subscription removed.',
            example: {
              deleted: true,
              id: 'wh_01JB40AA',
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid Bearer token.',
            example: {
              error: {
                code: 'unauthorized',
                message: 'Invalid Bearer token.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Webhook ID does not exist.',
            example: {
              error: {
                code: 'webhook_not_found',
                message: 'Webhook subscription was not found.',
              },
            },
          },
        ],
      },
      'v2.0-beta': {
        path: '/v2/webhooks/{webhook_id}',
        parameters: [
          {
            name: 'webhook_id',
            in: 'path',
            type: 'string',
            required: true,
            defaultValue: 'wh_01JB40AA',
            example: 'wh_01JB40AA',
            description: 'Unique webhook subscription ID.',
          },
        ],
        responses: [
          {
            status: 200,
            statusText: 'OK',
            description: 'Webhook deleted.',
            example: {
              data: {
                id: 'wh_01JB40AA',
                deleted: true,
              },
              meta: {
                request_id: 'req_v2_whdel',
                api_version: '2026-11-02.beta',
              },
            },
          },
          {
            status: 401,
            statusText: 'Unauthorized',
            description: 'Missing or invalid credentials.',
            example: {
              error: {
                code: 'invalid_credentials',
                message: 'Authorization Bearer token is missing or invalid.',
              },
            },
          },
          {
            status: 404,
            statusText: 'Not Found',
            description: 'Webhook not found.',
            example: {
              error: {
                code: 'resource_not_found',
                message: 'Webhook ID does not exist.',
              },
            },
          },
        ],
      },
    },
  },
];
