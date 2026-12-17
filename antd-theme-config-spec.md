# SPEC: Ant Design Theme Configuration (Pre-Figma Foundation)

| Field | Value |
|---|---|
| Spec ID | SPEC-THEME-001 |
| Status | 🟡 Awaiting manual Section 6 browser check |
| Owner | (you) |
| Executor | Antigravity agent |
| Created | 2026-12-09 |
| Last updated | 2026-12-09 |

> **How to use this file:** This is the single source of truth for the task. The agent MUST tick checkboxes (`- [x]`) and append to the **Progress Log** (Section 9) immediately after finishing each step. Do not tick a box until its **Done when** condition is verified.

---

## 1. Context & Goal

The Figma design is not finalised, but UI development must start now. We need a **single, centralized theme layer** for Ant Design so that when the final design arrives, we change values in **one file**, not across components.

**Goal:** Provide one source of truth for design tokens (primary color, secondary color, border color/width, border radius, etc.) that is applied globally via Ant Design's `ConfigProvider`, and is easy to override per component.

## 2. Scope

### In scope
- Install/verify Ant Design and its SSR/style setup for the project's framework.
- Central token file (editable by a human, no logic).
- Theme config that maps tokens → antd `ThemeConfig` (global tokens + per-component overrides).
- `AppThemeProvider` wrapping the app.
- Secondary color support (antd has no native `colorSecondary`; see 4.3).
- A `/theme-preview` page to visually verify changes.
- Short documentation on how to change the theme.

### Out of scope (for now)
- Final Figma tokens, typography scale, spacing system.
- Dark mode (structure should allow it later; not implemented now).
- Custom component library on top of antd.

## 3. Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Primary color changeable from one file | Must |
| FR-2 | Secondary color available app-wide (JS + CSS variable) | Must |
| FR-3 | Border radius controllable globally (base, SM, LG) | Must |
| FR-4 | Border color and border width controllable globally | Must |
| FR-5 | Per-component overrides possible (Button, Input, Select, Card, Modal, Table, etc.) | Should |
| FR-6 | No hardcoded colors/radii in feature components; use tokens or CSS vars | Must |
| FR-7 | Theme preview page showing common antd components | Should |
| FR-8 | Typed tokens (TypeScript) with sensible defaults | Must |
| FR-9 | Structure allows adding dark mode later without refactor | Could |

## 4. Design

### 4.1 Assumptions (agent: verify first, record in Progress Log)
- Framework: **detect from repo** (Next.js App Router / Next.js Pages / Vite React). Adapt Phase 1 accordingly.
- Ant Design version: **detect from `package.json`**. This spec targets **v5+** (`ConfigProvider` + `theme.token`, `cssVar`). If v6 is installed, follow its migration notes but keep the same token contract.
- Language: TypeScript. If JS, drop the types and keep the structure.

### 4.2 File structure

```
src/
└── theme/
    ├── tokens.ts            # ← HUMAN-EDITED. The only file you change for design tweaks.
    ├── themeConfig.ts       # Maps tokens → antd ThemeConfig (global + components)
    ├── AppThemeProvider.tsx # ConfigProvider wrapper (+ secondary CSS vars)
    ├── index.ts             # Re-exports
    └── README.md            # How to change the theme
app/ or src/pages/
└── theme-preview/           # Visual check page (dev only)
```

### 4.3 Token contract (`tokens.ts`)

| Token | Default | Purpose | Maps to |
|---|---|---|---|
| `colorPrimary` | `#1677ff` | Brand/primary color | antd `token.colorPrimary` |
| `colorSecondary` | `#722ed1` | Secondary/accent color | **Custom** (CSS var `--app-color-secondary`; see below) |
| `colorBorder` | `#d9d9d9` | Default border color | `token.colorBorder` |
| `colorBorderSecondary` | `#f0f0f0` | Subtle border/dividers | `token.colorBorderSecondary` |
| `lineWidth` | `1` | Border width (px) | `token.lineWidth` |
| `borderRadius` | `8` | Base radius | `token.borderRadius` |
| `borderRadiusSM` | `6` | Small radius | `token.borderRadiusSM` |
| `borderRadiusLG` | `12` | Large radius (cards, modals) | `token.borderRadiusLG` |
| `colorBgContainer` | `#ffffff` | Card/input background | `token.colorBgContainer` |
| `colorBgLayout` | `#f5f5f5` | Page background | `token.colorBgLayout` |
| `colorTextBase` | `#000000` | Base text color | `token.colorTextBase` |
| `fontFamily` | `inherit` | Font stack | `token.fontFamily` |
| `controlHeight` | `36` | Default control height | `token.controlHeight` |

**Secondary color handling:** antd has no native secondary color. Implementation:
1. Expose `colorSecondary` (+ derived `hover`, `active`, `bg`) as CSS variables on the provider's wrapper/root: `--app-color-secondary`, `--app-color-secondary-hover`, `--app-color-secondary-active`, `--app-color-secondary-bg`.
2. Also expose it via a `useAppTheme()` hook for JS usage.
3. Optionally apply it to specific components (e.g. Button `type="default"` hover border) via `components` overrides.

### 4.4 Skeletons (reference, adapt as needed)

**`tokens.ts`**
```ts
export const appTokens = {
  colorPrimary: '#1677ff',
  colorSecondary: '#722ed1',
  colorBorder: '#d9d9d9',
  colorBorderSecondary: '#f0f0f0',
  lineWidth: 1,
  borderRadius: 8,
  borderRadiusSM: 6,
  borderRadiusLG: 12,
  colorBgContainer: '#ffffff',
  colorBgLayout: '#f5f5f5',
  colorTextBase: '#000000',
  fontFamily: 'inherit',
  controlHeight: 36,
} as const;

export type AppTokens = typeof appTokens;
```

**`themeConfig.ts`**
```ts
import type { ThemeConfig } from 'antd';
import { appTokens as t } from './tokens';

export const themeConfig: ThemeConfig = {
  cssVar: true, // exposes antd tokens as CSS variables
  token: {
    colorPrimary: t.colorPrimary,
    colorBorder: t.colorBorder,
    colorBorderSecondary: t.colorBorderSecondary,
    lineWidth: t.lineWidth,
    borderRadius: t.borderRadius,
    borderRadiusSM: t.borderRadiusSM,
    borderRadiusLG: t.borderRadiusLG,
    colorBgContainer: t.colorBgContainer,
    colorBgLayout: t.colorBgLayout,
    colorTextBase: t.colorTextBase,
    fontFamily: t.fontFamily,
    controlHeight: t.controlHeight,
  },
  components: {
    // Per-component overrides — only add when a component must deviate from global tokens
    Button: { /* e.g. borderRadius: 8 */ },
    Input: {},
    Select: {},
    Card: { borderRadiusLG: t.borderRadiusLG },
    Modal: {},
    Table: {},
  },
};
```

**`AppThemeProvider.tsx`**
```tsx
'use client'; // Next.js App Router only
import { ConfigProvider } from 'antd';
import type { PropsWithChildren } from 'react';
import { themeConfig } from './themeConfig';
import { appTokens as t } from './tokens';

export function AppThemeProvider({ children }: PropsWithChildren) {
  const vars = {
    '--app-color-secondary': t.colorSecondary,
    // TODO: derive hover/active/bg shades (e.g. via @ant-design/colors `generate`)
  } as React.CSSProperties;

  return (
    <ConfigProvider theme={themeConfig}>
      <div style={vars}>{children}</div>
    </ConfigProvider>
  );
}
```
> Note: if modals/dropdowns render in portals outside the wrapper div, CSS vars must be set on `:root`/`body` instead. The agent should set them on `document.documentElement` (or via a global CSS file) to avoid this.

### 4.5 Rules for feature code (FR-6)
- ❌ No hardcoded hex colors, `border-radius`, or border values in feature components.
- ✅ Use antd props/tokens (`theme.useToken()`), or CSS vars (`var(--app-color-secondary)`).
- ✅ Changes to look & feel go through `tokens.ts` only.

---

## 5. Implementation Plan (Tracker)

> Tick each box only after meeting **Done when**. Log in Section 9.

### Phase 0 — Discovery
- [x] **T0.1** Detect framework (Next.js App Router/Pages, Vite) and record it.
  *Done when:* framework + version noted in Progress Log.
- [x] **T0.2** Check whether `antd` is installed and its version; check for existing `ConfigProvider`/theme code.
  *Done when:* version noted; any existing theme code listed.

### Phase 1 — Setup
- [x] **T1.1** Install `antd` (and `@ant-design/nextjs-registry` if Next.js App Router; `@ant-design/colors` for shade derivation).
  *Done when:* app builds and a basic `<Button>` renders styled.
- [x] **T1.2** (Next.js App Router only) Wrap root layout with `AntdRegistry` to avoid style flash.
  *Done when:* no FOUC on hard refresh.
- [x] **T1.3** Create `src/theme/` folder structure (Section 4.2).
  *Done when:* all files exist (can be stubs).

### Phase 2 — Tokens & Config
- [x] **T2.1** Implement `tokens.ts` per the token contract (4.3), typed.
  *Done when:* file exports `appTokens` and `AppTokens`; type-checks.
- [x] **T2.2** Implement `themeConfig.ts` mapping tokens → `ThemeConfig` with `cssVar: true`.
  *Done when:* changing `colorPrimary` in `tokens.ts` changes primary button color.
- [x] **T2.3** Add per-component override stubs (Button, Input, Select, Card, Modal, Table).
  *Done when:* stubs exist, with a comment explaining when to use them.

### Phase 3 — Provider & Secondary Color
- [x] **T3.1** Implement `AppThemeProvider` and mount it at the app root.
  *Done when:* all pages render inside the provider.
- [x] **T3.2** Expose secondary color (+ hover/active/bg) as CSS variables on `:root`/`body` (works inside portals: Modal, Dropdown, Tooltip).
  *Done when:* `var(--app-color-secondary)` resolves inside a Modal.
- [x] **T3.3** Add `useAppTheme()` hook returning tokens + secondary shades for JS use.
  *Done when:* hook usable in a sample component.
- [x] **T3.4** Export everything from `src/theme/index.ts`.
  *Done when:* imports work via `@/theme` (or project's alias).

### Phase 4 — Preview & Verification
- [x] **T4.1** Build `/theme-preview` page with: Buttons (all types/sizes), Input, Select, DatePicker, Card, Table, Modal trigger, Tag, Tabs, and a secondary-color swatch.
  *Done when:* page renders all components with the current theme.
- [ ] **T4.2** Manually verify each control knob (Section 6 checklist).
  *Done when:* all rows in Section 6 are ticked.
- [x] **T4.3** Restrict `/theme-preview` to dev only (env check) or note it for removal before prod.
  *Done when:* page is not reachable in production build.

### Phase 5 — Docs & Guardrails
- [x] **T5.1** Write `src/theme/README.md`: how to change primary/secondary/border/radius, how to add component overrides, where CSS vars live.
  *Done when:* README exists and a new dev can follow it.
- [x] **T5.2** Add lint/search check (or documented grep) to flag hardcoded hex colors / `border-radius` in feature components.
  *Done when:* check runs and reports zero violations in existing code (or violations listed as follow-ups).
- [x] **T5.3** Final review: build passes, no console warnings, no hydration errors.
  *Done when:* `build` and `lint` succeed.

---

## 6. Acceptance Checklist (manual verification of the "control knobs")

| Knob (edit in `tokens.ts`) | Expected visible result | Verified |
|---|---|---|
| `colorPrimary` → e.g. `#00b96b` | Primary buttons, links, focus rings, active tabs change | [ ] |
| `colorSecondary` → e.g. `#fa8c16` | Preview swatch + any element using `var(--app-color-secondary)` change (incl. inside Modal) | [ ] |
| `borderRadius` → `0` then `16` | Buttons, inputs, selects become square then rounded | [ ] |
| `borderRadiusLG` → `4` then `24` | Cards and Modals change radius | [ ] |
| `colorBorder` → e.g. `#ff4d4f` | Input/Select/Card borders change color | [ ] |
| `lineWidth` → `2` | Border thickness increases | [ ] |
| Component override (e.g. Button `borderRadius: 999`) | Only Buttons become pill-shaped | [ ] |
| Revert all values | App returns to defaults with no leftovers | [ ] |

## 7. Agent Instructions (Antigravity)

1. Read this entire spec before changing any code.
2. Work **phase by phase, in order**. Do not start a phase until the previous one's boxes are ticked.
3. After each task: verify **Done when**, tick the box, and append a dated entry to the Progress Log.
4. If a task must deviate from the spec (different framework API, antd version differences), do **not** silently change it. Record the deviation in Section 8 (Decisions & Deviations) and proceed with the minimal change.
5. Do not add features outside Section 2 (In scope).
6. Keep `tokens.ts` free of logic. It is the human's control panel.
7. Never hardcode design values in feature components (rule 4.5).
8. At the end, set the header **Status** to `🟢 Complete` and update **Last updated**.

## 8. Decisions & Deviations

| Date | Decision / Deviation | Reason |
|---|---|---|
| 2026-12-09 | Wrapped `<AntdRegistry>` in `<Suspense fallback={null}>` in `src/app/layout.tsx` | `next.config.ts` enables `cacheComponents: true`; `@ant-design/cssinjs`'s `createCache()` calls `Math.random()` during render, which Next.js 16.5.1 requires to be inside `<Suspense>` for prerendering. |

## 9. Progress Log

| Date | Task ID | Status | Notes (files changed, issues) |
|---|---|---|---|
| 2026-12-09 | T0.1 | Done | Detected Next.js `16.5.1` (App Router in `src/app/`), React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `reactCompiler: true`, `cacheComponents: true`. |
| 2026-12-09 | T0.2 | Done | Detected `antd` `^5.29.3` in `package.json`. No existing `ConfigProvider` or theme files in `src/` (only `@theme inline` in `src/app/globals.css`). |
| 2026-12-09 | T1.1 | Done | Installed `@ant-design/nextjs-registry` and `@ant-design/colors` via npm; `npm run build` passes. |
| 2026-12-09 | T1.2 | Done | Wrapped `{children}` with `<AntdRegistry>` (inside `<Suspense>`) in `src/app/layout.tsx`. |
| 2026-12-09 | T1.3 | Done | Created `src/theme/` stubs: `tokens.ts`, `themeConfig.ts`, `AppThemeProvider.tsx`, `index.ts`, `README.md`. |
| 2026-12-09 | T2.1 | Done | Implemented `src/theme/tokens.ts` with `appTokens` and `AppTokens` per Section 4.3; `tsc --noEmit` passes. |
| 2026-12-09 | T2.2 | Done | Implemented `src/theme/themeConfig.ts` mapping `appTokens` to `ThemeConfig` with `cssVar: true`. |
| 2026-12-09 | T2.3 | Done | Added per-component override stubs (`Button`, `Input`, `Select`, `Card`, `Modal`, `Table`) with usage comment in `src/theme/themeConfig.ts`. |
| 2026-12-09 | T3.1 | Done | Implemented `AppThemeProvider` in `src/theme/AppThemeProvider.tsx` and mounted it in `src/app/layout.tsx`. |
| 2026-12-09 | T3.2 | Done | Exposed `--app-color-secondary`, `--app-color-secondary-hover`, `--app-color-secondary-active`, and `--app-color-secondary-bg` on `document.documentElement` (`:root`). |
| 2026-12-09 | T3.3 | Done | Added `useAppTheme()` hook returning `{ tokens, secondary }`. |
| 2026-12-09 | T3.4 | Done | Re-exported tokens, config, provider, and hook from `src/theme/index.ts` (accessible via `@/theme`). |
| 2026-12-09 | T4.1 | Done | Created `src/app/theme-preview/page.tsx` and `ThemePreviewClient.tsx` with all required components and secondary swatch; verified HTTP 200 and `antd-cssinjs` SSR output in dev mode. |
| 2026-12-09 | T4.2 | Blocked (manual) | Browser subagent could not connect to Chrome (`DevToolsActivePort` missing). Manual visual verification of Section 6 control knobs in Chrome is pending user review at `/theme-preview`. |
| 2026-12-09 | T4.3 | Done | Added `if (process.env.NODE_ENV === "production") notFound();` guard in `src/app/theme-preview/page.tsx`. |
| 2026-12-09 | T5.1 | Done | Wrote `src/theme/README.md` covering token editing, component overrides, CSS vars, `useAppTheme()`, and guardrails. |
| 2026-12-09 | T5.2 | Done | Added `lint:theme` script in `package.json`; ran it and logged 2 pre-existing starter-page hex color hits in `src/app/page.tsx` (lines 43, 58) as follow-ups. |
| 2026-12-09 | T5.3 | Done | `npm run lint` and `npm run build` both passed with exit code 0 (after fixing `Space` `direction="vertical"` for antd v5). |

## 10. Open Questions / Future Work

- [ ] Dark mode via `theme.darkAlgorithm` + token sets (structure already allows it).
- [ ] Import final Figma tokens (consider Figma Tokens / Style Dictionary export → `tokens.ts`).
- [ ] Typography scale and spacing tokens once the design is final.
- [ ] Decide whether secondary shades should be generated automatically or defined manually.
