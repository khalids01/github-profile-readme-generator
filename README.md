# Profile README Studio

Create polished GitHub profile READMEs with a fast editor, massive icon catalog, and theme-adaptive icon output for both GitHub light and dark modes.

## Highlights

- React + Vite + TypeScript single-page app
- Tailwind + shadcn-style UI in dark-first design
- Live markdown preview and raw markdown output
- 3400+ searchable tech icons
- Missing icon fallback via custom icon URL with live validation
- Adaptive Simple Icons URLs compatible with light/dark GitHub themes
- Local autosave + JSON export/import for reusable profiles

## Quick Start

```bash
bun install
bun run dev
```

Open `http://localhost:5173`.

## Scripts

- `bun run dev` - start dev server
- `bun run build` - production build
- `bun run preview` - preview production build
- `bun run test` - run unit/component tests
- `bun run test:ui` - run Vitest UI
- `bun run test:e2e` - run Playwright e2e tests
- `bun run icons:download` - download full icon catalog and generate metadata

## Icon Pipeline

Icon assets and metadata live in `public/icons/tech`.

```bash
bun run icons:download
```

This command:

- syncs all Simple Icons SVG files
- generates `public/icons/tech/index.json`
- includes `hex`, `lightHex`, and `darkHex` metadata for adaptive URL rendering

## Project Structure

- `src/App.tsx` - main editor + preview UI
- `src/lib/readme.ts` - deterministic markdown generator
- `src/lib/icon-url.ts` - adaptive icon URL builder
- `src/lib/config.ts` - profile config model, parsing, persistence, export/import
- `src/components/icon-picker.tsx` - fast searchable icon picker
- `scripts/download-tech-icons.mjs` - icon sync pipeline

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Add/adjust tests where relevant.
4. Open a PR with a clear description and screenshots for UI changes.

Please keep PRs focused and avoid unrelated formatting churn.

## Roadmap

- multiple README templates
- GitHub profile import helper
- shareable config URLs
- template marketplace for community presets

## License

MIT

## Acknowledgments

- [Simple Icons](https://simpleicons.org/)
- [Vite](https://vitejs.dev/)
- [shadcn/ui](https://ui.shadcn.com/)
