# NOCTURNE / Living Matter

An interactive generative art installation exploring light, matter and perception. Version 0.2, December 2026.

## Experience

Five acts: Absence (reveal a hidden sculpture), Discovery (open fractures), Gravity (attract matter), Resonance (generate waves), and Rebirth (reorganize the field).

## Controls

Move the pointer or drag to guide light. Hold to charge, release to burst. Pinch or scroll to change scale; scroll also changes acts after a threshold. Use the chapter navigation or keys 1–5 to select acts, arrows to move light and Space to charge. Audio is off by default and can be enabled using the audio control.

## Run locally

Open `index.html` or serve the repository with `python -m http.server 8000` and visit `http://localhost:8000`.

## Architecture

Static HTML, CSS and vanilla JavaScript. Canvas 2D renders seeded procedural particles with perspective projection and interpolated scene transitions. Pointer Events handle mouse/touch input. Web Audio API synthesizes optional sound. The particle budget is 9,000 on narrow screens and 15,000 otherwise; device pixel ratio is capped at 1.75. No external dependencies or backend.

## Art direction

Obsidian black, mineral white and incandescent red; editorial serif typography, restrained navigation and responsive kinetic composition. The light is the interface.

## Quality and limitations

JavaScript syntax validated. Full browser/device performance, accessibility and gesture testing remain pending. Reduced-motion support is partial. Canvas 2D is retained for this iteration; WebGL and Freeform export are future work.

## Changelog

- v0.1: three acts, interactive light, procedural particles.
- v0.2: five acts, charge/release, gesture scaling, optional procedural audio, kinetic type and energy/scale readouts.

## Deployment

Static hosting on Vercel; no build or environment variables required.
