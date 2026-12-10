# Astray — Library Corridors

A browser-based WebGL maze game built on the original bundled Three.js and Box2D libraries. Procedural, four-sided bookcases form the corridor walls while the original physics and controls remain in place.

## Run locally

Serve the repository directory over HTTP (required for reliable local texture loading):

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a WebGL-capable browser. The game has no build step and no remote runtime dependency.

## Controls

- Arrow keys — move the ball.
- H / J / K / L — alternative movement controls.
- Hold I — show instructions.

## Project structure

- `index.html` — page markup and stylesheet.
- `game.js` — game lifecycle, rendering, physics integration, camera and input.
- `library-shelves.js` — procedural bookshelf geometry.
- `maze.js` — iterative maze generation with an injectable random source.
- Bundled legacy files — Three.js, Box2D, jQuery and KeyboardJS.

The legacy rendering and physics libraries are intentionally retained. Replacing them requires a separate compatibility pass.

## Tests

Requires Node.js 20 or newer. No third-party test packages are required.

```sh
npm test
```

Tests cover maze structure, connectivity, deterministic generation, input validation, browser script ordering and local asset presence. They do not replace a real WebGL browser smoke test.
