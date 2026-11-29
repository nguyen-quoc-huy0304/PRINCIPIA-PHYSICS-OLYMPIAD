# Third-party notices

## Rapier 3D

- Component: `rapier3d` Rust crate, version `0.36.1`
- Copyright: Dimforge contributors
- License: Apache License 2.0
- Upstream source: https://github.com/dimforge/rapier
- Official documentation: https://rapier.rs/docs/
- Integrated in PRINCIPIA through the Rust rigid-body lab adapter at `rust/src/rigid_body.rs`.
- PRINCIPIA's adapter is separate from Rapier's upstream source. The analytical formula solvers in `rust/src/physics.rs` remain the reference for closed-form textbook problems; Rapier is used for collisions and time-stepped rigid-body dynamics.

The full upstream Apache-2.0 license text is preserved in `third_party/licenses/RAPIER-APACHE-2.0.txt`.

## CircuitJS1 (embedded service)

- Component: CircuitJS1 browser circuit simulator by Paul Falstad and Iain Sharp.
- License: GNU GPL version 2 or (at your option) any later version (GPL-2.0-or-later).
- Upstream source: https://github.com/pfalstad/circuitjs1
- Hosted simulator: https://www.falstad.com/circuit/
- PRINCIPIA currently embeds the upstream hosted simulator in an iframe; it does not redistribute or modify the CircuitJS1 source.
- Educational-use caution: the upstream project notes that some component models are idealized and does not recommend using the simulator as the sole basis for real-circuit design.


## Uiverse button pattern

- Component: layered press-state action button adapted in `assets/css/principia-uiverse-copy.css` and extended by `assets/css/principia-live-ui-adapter.css`.
- Original creator: Web-Potato.
- Upstream source: https://uiverse.io/Web-Potato/silent-ape-24
- License: MIT, as identified by the upstream Uiverse component listing.
- PRINCIPIA retains source attribution in the stylesheet header. The adapter applies the visual interaction to existing primary-action buttons without replacing their labels, event handlers, or DOM structure.


## BN Lab Simulations (vendored source)

- Component: 40 browser-based physics and mathematics experiments and their Canvas/WebGL runtime.
- Upstream: https://github.com/4mser/bn-lab-simulations
- License: MIT; upstream copyright and permission notice are preserved at `vendor/bn-lab-simulations/LICENSE`.
- Source files are preserved under `vendor/bn-lab-simulations/src/`; PRINCIPIA's adapter is `assets/js/principia-open-physics-lab.js`.
- The upstream third-party fluid solver attribution and MIT notice are preserved at `vendor/bn-lab-simulations/THIRD_PARTY_NOTICES.md`.

## Physics Playground (vendored application)

- Component: seven interactive physics laboratories with 2D and 3D rendering, live telemetry, charts, measurements, and formula-linked simulations.
- Upstream: https://github.com/dnoice/physics-playground
- Pinned upstream commit: d04b4f99edc67f3eee0b0f6a760f332922b0cc81
- License: Apache License 2.0; complete upstream license preserved at `labs/physics-playground/LICENSE`.
- Application source, CSS, JavaScript modules, KaTeX assets, fonts, and upstream third-party register are preserved under `labs/physics-playground/`.
- PRINCIPIA opens the application on demand through `assets/js/principia-physics-playground-launcher.js`; the separate iframe avoids initializing the 3D renderer until requested.
