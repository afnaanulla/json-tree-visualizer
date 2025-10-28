# JSON Tree Visualizer

A lightweight React + Vite application that visualizes JSON as an interactive node graph using React Flow. Nodes and edges are generated from JSON input and can be exported as PNG images.

---

## Features

- Visualize arbitrary JSON structures as a node graph (React Flow).
- Custom node rendering and color mapping.
- Search and highlight nodes (matched node is enlarged and elevated).
- Export the current view as PNG. The export includes SVG edges and excludes UI controls.

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS (v4)
- React Flow
- html-to-image (export to PNG)

## Quick start

Requirements
- Node 18+ (or your preferred Node version)
- npm

Install dependencies

```bash
npm install
```

Run the dev server

```bash
npm run dev
```

Build for production

```bash
npm run build
```

Preview the production build

```bash
npm run preview
```

## Exporting PNGs

Click the Download button in the top-right controls to export the current view as a PNG. The app uses a clone-and-inline-styles approach to capture SVG edges correctly and temporarily hides floating UI controls during capture so they don't appear in the exported image.

If you see UI controls in exported images, try the following:

- Ensure the app is fully rendered and there are no dialogs or overlays open.
- Add the CSS class `controls-panel-exclude` to any custom overlay elements so the exporter will exclude them.
- Open an issue with browser/version details and a screenshot.

## Where to change colors & node appearance

- Node color mapping is in: `src/lib/jsonParser.ts` — edit the `nodeColors` mapping to change Tailwind classes used for node backgrounds.
- Custom node markup and layout: `src/components/CustomNode.tsx`.

## Important files

- `src/App.tsx` — main application, React Flow wrapper, search and node/edge state.
- `src/components/Controls.tsx` — zoom/fit/clear and PNG export logic. The export implementation hides controls live and removes them from the cloned DOM before capture.
- `src/lib/jsonParser.ts` — converts JSON input into React Flow nodes and edges.
- `tailwind.config.js` — Tailwind configuration (darkMode: 'class').

## Notes about theming

The project previously included theme toggling code. If you need to re-enable or modify theme behavior, look for theme-related state and class toggles in `src/App.tsx` and `src/components/Controls.tsx`.

## Troubleshooting

- Export missing edges: ensure the DOM is fully rendered and fonts/CSS aren't blocked. The exporter clones the React Flow container and inlines computed styles to capture SVG elements reliably.
- Controls appearing in export: the exporter hides selectors `.react-flow__controls`, `.react-flow__minimap`, `.react-flow__panel`, and `.controls-panel-exclude`. If you add custom overlay elements, add the `controls-panel-exclude` class or update the selectors in `src/components/Controls.tsx`.

## Contributing

Contributions welcome. Open issues or PRs on the repository.

## License

No license file is included. Add a license (e.g., MIT) if you intend to publish this project as open source.
