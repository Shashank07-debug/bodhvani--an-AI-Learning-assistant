# Backend Requests & OpenAPI Notes

Items discovered while integrating against `api-docs.json`. No backend changes were made by the frontend.

1. **`POST /api/documents?language=xx-IN` OpenAPI content type mismatch**
   - `api-docs.json` declares `requestBody.content["application/json"]`, whereas the live endpoint expects `multipart/form-data` with field name `file`.
   - Frontend workaround: sends `FormData` with field `file` and omits the `Content-Type` header so the browser sets the multipart boundary.

2. **Confirm `GET /api/sessions/{id}` and `TurnResponse` nullability**
   - Schema marks fields as optional without `nullable: true`. In particular, please confirm whether `TurnResponse.question` can be `null`/empty when `action` is `FINISH`, whether `ExplainResponse.diagram` can be `null`, and whether `Result.nextDueAt` is `null` when `mastered` is `true`.
   - Frontend workaround: parses these fields defensively as optional/nullable in Zod.

3. **Confirm OpenAPI server URL**
   - `api-docs.json` lists `http://localhost:8089`. Production is `https://bodhvani.duckdns.org` (configured via `VITE_API_URL`).

4. **CORS origins reminder**
   - Allowed headers are restricted to `Authorization` and `Content-Type`, and dev origin is `http://localhost:5173`. Please ensure the deployed production frontend domain is also allow-listed when deploying.
