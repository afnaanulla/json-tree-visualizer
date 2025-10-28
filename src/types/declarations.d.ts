// Minimal ambient module declarations to silence missing type errors for
// third-party packages that don't ship TypeScript declarations in this project.
// Keep these minimal to avoid changing runtime logic.

declare module 'dagre';
declare module '@reactflow/image-renderer';

// If you later want proper typings, install community types (e.g. `@types/dagre`)
// or add complete .d.ts files with the shapes you need.
