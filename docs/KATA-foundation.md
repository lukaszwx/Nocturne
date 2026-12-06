# KATA — Foundation
Product: programmable matter playground, not a studio. Orange #FF5940, Fragment symbol, PT/EN.
Local-first: all rendering and simulation on device. PreferencesRepository is the persistence boundary; future cloud implementation must be optional. No accounts or network requirement for packaged shapes.
Migration: preserve original main; develop in kata/foundation. First bridge existing renderer into one field and replace navigation. Next introduce persistent position/velocity simulation, then forces, morph and material-specific rendering. WebGL2 first; WebGPU only after capability tests. No claims of liquid physics or unsupported forces in Foundation.
Acceptance: build and typecheck; mobile touch and pinch; all existing shapes including licensed hypercar; no regression in frame pacing; accessible controls. Target 60fps, not a guarantee. Test on actual devices before merging.
Asset attribution: Collect Cars hypercar, CC BY 4.0, https://github.com/drcollect/collect-cars. Current remote loading is a limitation; precompute and package before offline claims.
