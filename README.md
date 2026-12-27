# AI Code Review Assistant

An API that reviews unified Git diffs using the OpenAI Responses API and Structured Outputs. It returns typed, machine-readable findings for bugs, security, performance, maintainability and testing concerns.

> This is an engineering portfolio project, not an autonomous security scanner. Always have a human verify findings before merging code.

## Features

- `POST /api/v1/reviews` accepts a unified diff and optional language, context and review focus.
- OpenAI Structured Outputs + Zod schema for predictable response shape.
- Findings include severity, category, file, line, confidence and a concrete recommendation.
- Input validation, diff size limit, request rate limiting, Helmet headers and centralized errors.
- OpenAI timeout/retry configuration; no API key required for tests.
- Dockerfile, Docker Compose, health endpoint and automated tests.
- Requests use `store: false` for the Responses API.

## Requirements

- Node.js 20+ (Docker path uses Node 22)
- An OpenAI API key with API access/billing enabled
- Docker (optional)

## Run locally

```bash
git clone <your-repository-url>
cd ai-code-review-assistant
cp .env.example .env
# Set OPENAI_API_KEY in .env
npm install
npm run dev
```

The API starts at `http://localhost:3000`.

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | Required for live reviews. Keep secret. |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model used for review. |
| `PORT` | `3000` | HTTP port. |
| `NODE_ENV` | `development` | Runtime environment. |
| `MAX_DIFF_CHARS` | `20000` | Maximum diff size in characters. |
| `RATE_LIMIT_MAX` | `30` | Requests per IP per 15-minute window. |

## API

### `GET /api/v1/health`

```bash
curl http://localhost:3000/api/v1/health
```

Response:

```json
{ "status": "ok" }
```

### `POST /api/v1/reviews`

Request:

```json
{
  "diff": "diff --git a/src/a.ts b/src/a.ts\\n--- a/src/a.ts\\n+++ b/src/a.ts\\n@@ -1 +1,2 @@\\n const x = 1;\\n+console.log(x);",
  "language": "typescript",
  "context": "This is an Express API handling user data.",
  "focus": ["bugs", "security", "performance"]
}
```

Only `diff` is required. `focus` values: `bugs`, `security`, `performance`, `maintainability`, `tests`.

Example using a real diff file:

```bash
DIFF="$(cat examples/sample.diff)"
jq -n --arg diff "$DIFF" '{diff: $diff, language: "typescript"}' > /tmp/review-request.json
curl -s http://localhost:3000/api/v1/reviews \
  -H 'Content-Type: application/json' \
  --data-binary @/tmp/review-request.json | jq
```

Successful response shape:

```json
{
  "data": {
    "summary": "The diff introduces a possible null dereference.",
    "overallRisk": "medium",
    "findings": [
      {
        "severity": "high",
        "category": "bug",
        "title": "Possible null dereference",
        "filePath": "src/user.service.ts",
        "lineNumber": 4,
        "description": "The query can return null, but profile is accessed without a guard.",
        "recommendation": "Check that user exists and profile is present before reading email.",
        "confidence": 0.94
      }
    ],
    "positiveNotes": [],
    "testingSuggestions": ["Add a test for a missing user and a user without a profile."]
  },
  "meta": { "model": "gpt-4o-mini", "durationMs": 1200 }
}
```

The above is an illustrative response; model findings and latency vary.

## Run with Docker

```bash
cp .env.example .env
# Add OPENAI_API_KEY to .env
docker compose up --build
```

Then call `http://localhost:3000/api/v1/health`.

## Tests and build

Tests mock the review service and do not call OpenAI or require an API key.

```bash
npm test
npm run typecheck
npm run build
```

## Architecture

```mermaid
flowchart TD
    A[Client / CI] --> B[Express API]
    B --> C[Helmet, rate limit, JSON parser]
    C --> D[Zod request validation]
    D --> E[Review controller]
    E --> F[Review service]
    F --> G[OpenAI Responses API]
    G --> H[Structured Outputs + Zod schema]
    H --> I[Typed review JSON]
    I --> A
```

## Design decisions

- **Responses API:** uses the current OpenAI API interface.
- **Structured Outputs:** model output is constrained to a Zod-derived schema rather than relying on free-form JSON parsing.
- **No autonomous code execution:** the service reviews text diffs only; it never checks out or executes submitted code.
- **Bounded input:** request body and diff character limits reduce accidental oversized requests and cost surprises.
- **Stateless API:** no source code or review results are persisted by this application.
- **Human in the loop:** AI suggestions can be wrong; reviewers must verify line references and recommendations.

## Production hardening ideas

Before exposing this publicly, add authentication, per-user quotas, a queue for long reviews, request correlation IDs, metrics/tracing, secret scanning/redaction, a GitHub App integration with least-privilege permissions, and an explicit retention policy. Consider storing a hash of the diff for idempotency rather than storing source code.

## Suggested resume bullet

**AI Code Review Assistant | Node.js, TypeScript, OpenAI Responses API, Zod, Docker**
- Built an AI-powered code review API that analyzes unified Git diffs and returns schema-validated findings across correctness, security, performance and maintainability.
- Implemented structured LLM outputs, input constraints, rate limiting, timeout/retry handling, centralized error responses and automated tests with mocked model calls.

Only include performance claims or measured impact after you have benchmarked the project yourself.

## License

MIT
