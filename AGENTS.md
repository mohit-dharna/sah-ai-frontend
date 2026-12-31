<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Data Fetching & API Calls (RTK Query Only)

- Never make direct API calls with `fetch`, `axios`, or raw Axios clients (`apiClient`, `authClient`, `complaintsClient`, `axiosInstance`, `authAxiosInstance`) inside components, pages, or hooks.
- Always define endpoints using RTK Query `injectEndpoints` and consume the generated `use*Query`, `useLazy*Query`, or `use*Mutation` hooks:
  - `baseApi` (`src/store/api/baseApi.ts`, `NEXT_PUBLIC_API_BASE`) for general `/api` routes
  - `authBaseApi` (`NEXT_PUBLIC_AUTH_BASE_URL`) for auth microservice routes
  - `complaintsBaseApi` (`NEXT_PUBLIC_COMPLAINTS_BASE_URL`) for complaints microservice routes
- For a new backend service, create a dedicated `createApi` slice in `src/store/api/baseApi.ts` using `axiosBaseQuery` with its Axios client, and register its reducer and middleware in `src/store/store.ts`.
- Keep API request, args, and response types in the owning feature's `types.ts` (e.g. `src/features/complaints/types.ts`).
- When unwrapping mutations (`.unwrap()`), handle RTK Query's `AxiosBaseQueryError` shape (`{ status, data, message }`) rather than `axios.isAxiosError(...)`.
- Only `src/store/axiosBaseQuery.ts` and server-side auth internals (e.g. NextAuth route/options) may call HTTP clients directly.
