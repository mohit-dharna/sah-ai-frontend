# Ant Design Theme System (`src/theme`)

Centralized, pre-Figma theme layer for Ant Design (`antd` v5) in Next.js App Router.

## Files

- `tokens.ts` — **Human-edited control panel.** The only file you should edit for global design tweaks (no logic).
- `themeConfig.ts` — Maps `appTokens` to Ant Design's `ThemeConfig` (`cssVar: true` + per-component overrides).
- `AppThemeProvider.tsx` — Client provider wrapping `ConfigProvider` + Ant Design `<App>`, deriving secondary color shades and setting CSS variables on `:root`.
- `index.ts` — Barrel re-exports (import via `@/theme`).

## How to Change Global Tokens

Edit `src/theme/tokens.ts`:

- **Primary color**: `colorPrimary` (updates primary buttons, links, active tabs, focus rings).
- **Secondary color**: `colorSecondary` (updates `--app-color-secondary` and derived `--app-color-secondary-hover`, `--app-color-secondary-active`, `--app-color-secondary-bg` on `:root`, plus `useAppTheme().secondary`).
- **Border color & width**: `colorBorder`, `colorBorderSecondary`, `lineWidth`.
- **Border radius**: `borderRadius` (base), `borderRadiusSM` (small), `borderRadiusLG` (cards, modals).
- **Surfaces & typography**: `colorBgContainer`, `colorBgLayout`, `colorTextBase`, `fontFamily` (defaults to **Jost** for all Ant Design components), `fontFamilyMarcellus` (explicit **Marcellus** stack for opt-in headings/paragraphs via `className="font-marcellus"` or `tokens.fontFamilyMarcellus`), `controlHeight`.

## How to Add Per-Component Overrides

Edit `components` in `src/theme/themeConfig.ts`. Only add overrides when a specific Ant Design component must deviate from the global tokens:

```ts
components: {
  Button: {
    borderRadius: 999, // pill-shaped buttons only
  },
}
```

## Using Theme Values in Feature Components

**Do not hardcode hex colors, `border-radius`, or border widths in feature components.**

1. **Ant Design tokens in JS/TS**:
   ```tsx
   import { theme } from "antd";
   const { token } = theme.useToken();
   // e.g. token.colorPrimary, token.borderRadius, token.colorBorder
   ```
2. **Secondary color in JS/TS**:
   ```tsx
   import { useAppTheme } from "@/theme";
   const { secondary } = useAppTheme();
   // secondary.base, secondary.hover, secondary.active, secondary.bg
   ```
3. **CSS variables** (work everywhere, including portals like `Modal`, `Dropdown`, `Tooltip`):
   - Ant Design tokens: `var(--ant-color-primary)`, `var(--ant-border-radius)`, etc.
   - Secondary color: `var(--app-color-secondary)`, `var(--app-color-secondary-hover)`, `var(--app-color-secondary-active)`, `var(--app-color-secondary-bg)`.

## Guardrail Check

Run `npm run lint:theme` to scan feature code in `src/` (excluding `src/theme/` and `src/app/theme-preview/`) for hardcoded hex colors or `border-radius` / `borderRadius` values.

## Visual Preview (Dev Only)

Start the dev server (`npm run dev`) and visit `/theme-preview` to inspect all common components and verify token changes. This route returns 404 in production builds.
