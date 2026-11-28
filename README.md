# MIDRAK Living Knowledge Lab — technical bake-off
**Temporary experiment only. Synthetic Arabic placeholders. No source library, product data, production settings, credentials, MCP, or deployment.**
Status: source prepared; runtime qualification pending. Not a product simulation or preferred-stack decision.

This revises the earlier standalone spike: common deterministic data and ELK layout; renderer adapters for React Flow, Cytoscape and Sigma/Graphology; React reader outside the graph. Five lenses; the layout calculation is deliberately shared to isolate renderer effects. Node bounds used to measure overlap are conservative 220 × 116 logical units; Sigma uses small WebGL glyphs and must not be credited with rich text cards. Native pan/zoom/drag and selection are tested separately from app controls. No custom renderer, layout, camera, minimap or selection geometry. No Motion until required. TypeScript shared contracts + React entry; original JS adapters retained pending runtime qualification.

## First run
The exact direct versions in package.json are candidates, not verified installs. If package-lock.json is absent, the PR workflow only resolves it from the official npm registry and verifies resolved URLs + integrity. The lock is emitted as a GitHub artifact and encoded public dependency metadata in the run log for committing to this branch. Subsequent PR runs require the committed lock, run npm ci, typecheck/build, fixture tests, Gitleaks, installed license inventory, size report, and 100/300 browser bake-off (five repeats per renderer). No automatic 1000/3000 browser benchmark. Stress job is workflow_dispatch only; GitHub requires the workflow on the lab's default branch to expose manual dispatch, so that step may require a separate lab-only decision. No push trigger, standard Ubuntu runner, one run at a time, time limit, short artifact retention, no paid runner or external preview.

Local, after the committed lock exists:
```sh
npm ci
npm run test:fixture
npm run build
npx playwright install chromium
npm run bench -- --nodes=100
npm run size
npm run preview
```
Open localhost preview. For pressure testing only when explicitly authorized: npm run bench -- --nodes=1000. Benchmark results are runner proxies, not desktop/mobile hardware qualification. Browser runtime failure and missing measurements are reported rather than counted as passes. Results include separate layout time, render-ready proxy, frame intervals, heap proxy, overlap count, and actual interactions, with raw data and median/p95. Device emulation does not prove touch or RTL readability. License inventory is not legal clearance. A richer standalone 30-node product simulation and video will be built only after the initial bake-off; this PR is not that simulation. Do not merge dependencies into the product.

## Fair comparison revision
One excluded warm-up per renderer, five rotating measured repetitions at 100/300; fresh contexts. Shared ELK geometry prepared once per lens (five independent timed layouts, deterministic position equality checked). Native box packing per semantic group, ELK layered layout for group order; layout-only links are never scientific edges. Renderer and explicit fit timings are two-animation-frame readiness proxies, not pixel-perfect paint times; Sigma's initial default camera is part of its renderer. Transition is cached-layout mount + fit, not cold ELK; shared layout time is reported separately. Same input positions passed to all renderers. 1000/3000 is one bounded measured attempt per finalist, with one excluded warm-up and two lenses only. No claim of touch, GPU memory or accessibility qualification from runner emulation.

## Owner simulation (not product)
After accepted run 46165882454, XYFlow selected for isolated 30/70 owner simulation. No product dependency approval. Five semantic lenses use bounded RTL chronological/stance/evidence lanes, source clusters, lazy ELK native box packing for claims only; no general internal layout/renderer. The local package includes a Vite build and loopback launcher (Python 3 or Node already installed). No network service or deploy. One-shot pressure is only enabled by exact commit title, with 8-minute step timeout; no push trigger. Full browser receipts and videos are distinct from the build. Arabic typefaces use local Cairo/Amiri if present, fallbacks otherwise; no font assets copied. Evidence stage 'approved' is future. No real source text, links or scientific claims.

One-shot pressure authorization consumed by run 46166891244; both finalists completed. Removed the temporary PR pressure trigger. No repeat on simulation correction commits. First simulation run verified all five layouts, native drag, pin, and wheel zoom, but pan assertion failed because the original coordinate was not proven to hit empty pane. The correction uses browser hit-testing to select a genuine empty pan target, retaining the viewport-motion assertion.

Visual polish after the first successful simulation: isolated header/footer CSS selectors from React Flow panel classes, explicit toolbar contrast, denser deterministic period lanes, smaller minimap. Added a computed-color assertion, close-up semantic zoom assertion/screenshot and a slightly longer capture. No new dependencies or repeat pressure.

## Owner review revision (four bounded changes)
Task-first case entry on every launch; explicit graph, default active-thread edge focus, selected-node focus, opt-in all edges. Witness organization, investigation and argument role are independent manual prototype fields; legacy stage conversion never infers documentation or argument. Evidence lens switches dimension. Comparison retains up to four selections but displays a switchable pair; mobile task sequence precedes optional graph. Existing 30/70 fixture and prior engines/dependencies unchanged. Gap search remains simulated; a saved draft can be resumed from home. No product authorization, no pressure repetition.
