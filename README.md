# NOCTURNE / Living Matter

An interactive generative art installation exploring light, matter and perception. Version 0.7, December 2026.

## Experience

Five acts: Absence (reveal a hidden sculpture), Discovery (open fractures), Gravity (attract matter), Resonance (generate waves), and Rebirth (reorganize the field).

## v0.3 / Matter Archive

Seven procedural presets: sphere, cube, torus, pyramid, helix, energy can and sports car. Original acts remain available. Presets interpolate particle positions with staggered assembly; Rebuild scatters and reconstructs the selected sculpture. Object shapes are stylized procedural geometry, not imported photorealistic meshes.

Portuguese and English are selectable in the interface, with a locally saved preference and initial browser-language detection.

The particle budget is reduced to 7,200 on narrow screens and 12,500 elsewhere; redundant canvas clearing is removed and numerical readouts are throttled. These changes are intended to improve responsiveness; measured benchmarks and real-device visual validation remain pending.

## Controls

Move the pointer or drag to guide light. Hold to charge, release to burst. Pinch or scroll to change scale; scroll also changes acts after a threshold. Use the chapter navigation or keys 1–5 to select acts, arrows to move light and Space to charge. Audio is off by default and can be enabled using the audio control.

## Run locally

Open `index.html` or serve the repository with `python -m http.server 8000` and visit `http://localhost:8000`.

## Architecture

Static HTML, CSS and vanilla JavaScript. Canvas 2D renders seeded procedural particles with perspective projection and interpolated scene transitions. Pointer Events handle mouse/touch input. Web Audio API synthesizes optional sound. The particle budget is 7,200 on narrow screens and 12,500 otherwise; device pixel ratio is capped at 1.75. No external dependencies or backend.

## Art direction

Obsidian black, mineral white and incandescent red; editorial serif typography, restrained navigation and responsive kinetic composition. The light is the interface.

## Quality and limitations

JavaScript syntax validated. Full browser/device performance, accessibility and gesture testing remain pending. Reduced-motion support is partial. Canvas 2D is retained for this iteration; WebGL and Freeform export are future work.

## Changelog

- v0.1: three acts, interactive light, procedural particles.
- v0.3: procedural preset library, staged assembly, Portuguese localization and rendering optimizations.
- v0.2: five acts, charge/release, gesture scaling, optional procedural audio, kinetic type and energy/scale readouts.

## Deployment

Static hosting on Vercel; no build or environment variables required.

## v0.4 / Construction

Separate Acts and Constructions workspaces. Centered sculpture, lateral selector with swipe support, thumbnail library, reconstruction progress and hue wheel with saturation control. Preferences are stored locally. Staggered curved assembly uses cached target geometry and captures current positions when interrupted. Can assembly runs bottom to top; car assembly is sequenced by component groups.

Source layout: `index.html` (structure), `styles.css` (responsive layout), `app.js` (interaction, audio, rendering and localization), `geometry.js` (portable procedural geometry). Serve over HTTP because native ES modules are used. Canvas 2D remains the renderer; no WebGL or framework migration has been completed. Browser/device QA and measured performance remain pending.

## v0.5 / GPU Engine

WebGL2 point renderer with perspective projection, luminous circular shaders and batched vertex uploads. CPU still computes procedural particle positions; GPU projects and draws them in one draw call. Canvas 2D fallback on unsupported devices or context loss. Construction drag rotates around two axes, with inertial continuation. Nominal assembly duration ~740 ms; scene transitions ~313 ms. Adaptive particle count and capped GPU pixel ratio remain enabled. Actual FPS, shader compatibility and mobile visual QA are not yet verified.

## v0.6 / Resident GPU

Vite build pipeline, TypeScript gesture and pixel-ratio module (`engine/input.ts`), native WebGL2 shader engine. Construction target and origin buffers are uploaded on construction changes only, while progress, camera and deformation uniforms drive the animation. Original acts still use CPU-generated positions and Canvas 2D remains the fallback. Three.js and full TypeScript migration are not included. Run `npm install`, `npm run dev`, `npm run build` or `npm run typecheck`. Performance and real-device validation remain pending.

## v0.7 / GPU-first

Both acts and constructions now use GPU vertex shaders for procedural movement, with static seed buffers and geometry uploads only on construction changes. Mobile budget reduced to 6,000 points (16,000 desktop), with adaptive density and smaller point sprites; expensive fullscreen CSS compositing is disabled on the GPU path. Canvas fallback remains CPU-driven. Vite and a typed input module remain; full TypeScript conversion, Three.js and GSAP are not part of this release. No physical-device FPS or browser shader validation has been performed.

## Hypercar asset

Hypercar by [Collect Cars / drcollect](https://github.com/drcollect/collect-cars), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: surface resampling, coordinate normalization, particle staging and color treatment. The original uncompressed GLB is loaded from the source repository on first car selection, sampled once and discarded; native GPU renderer draws particles. A procedural fallback remains if loading fails. No actual browser load or FPS validation yet.
