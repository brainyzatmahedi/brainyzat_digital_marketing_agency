# Project brief

Project: 3D scroll-animated marketing agency website (Next.js App Router, TypeScript).

Content: a full-service digital marketing agency in Dhaka with three pillars: Design, Tech, Marketing.

Visual concept: ONE fixed full-screen WebGL canvas behind normal HTML sections. Scrolling drives the 3D scene (object pose, camera, colors, light rays, bokeh). Dark cinematic look, violet / blue / teal palette.



## Hard rules

1. All text, buttons and links live in HTML, never inside the canvas.

2. The canvas is position:fixed, inset:0, pointer-events:none, aria-hidden, mounted once in the root layout.

3. Scene state lives in a zustand store and is read inside useFrame via getState(). Never trigger React re-renders per frame.

4. Renderer dpr capped at [1, 2]. Pause rendering when the tab is hidden.

5. Respect prefers-reduced-motion. Provide a no-WebGL fallback (static gradient).

6. No hotlinked external images. BrainyZat brand assets (logo, client logos, photos) are used only from files placed by the owner in public/brand and public/clients. Do not copy assets or code from any other website, including the design reference.

7. Every phase must pass: npm run typecheck, npm run lint, npm run build.

8. Never run git commit or git push. The owner commits manually.

9. Before using a library API, check the installed version in node_modules. Do not assume from memory.

10. Strict TypeScript, no any. Small files. Comments only where intent is not obvious.



## Performance budget

Max 100 draw calls, max 300k triangles, textures max 1024px, the 3D code is lazy-loaded.



## Workflow

Each task ends with a FINAL REPORT: summary, files changed, commands run and results, how to verify manually, known issues.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
