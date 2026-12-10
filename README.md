# Astray — Library Corridors

A WebGL maze game built with Three.js and Box2dWeb. This branch gives the maze a library interior: low, four-sided bookcases form the corridor walls, books use a restrained range of spine colors, the floor has a warmer tone, and the camera follows the ball from an angled view to make the shelving visible.

## Launching

1. Clone or download the repository.
2. Navigate to the repository directory.
3. Start a local HTTP server, for example: `python3 -m http.server 8000`.
4. Open `http://localhost:8000` in a WebGL-capable browser.

The game uses local assets and does not require a remote runtime service. Run it through HTTP rather than opening `index.html` directly, so browser texture loading works consistently.

## Controls

- Arrow keys — move the ball.
- H / J / K / L — alternative movement controls.
- Hold I — show instructions.

## Library-corridor implementation

- Replaces solid brick-looking maze blocks with procedural bookshelf geometry.
- Keeps the existing maze generation and Box2D collision layout intact.
- Uses locally relative texture paths so the game can be hosted from a subdirectory.
- Uses an angled follow camera to expose the bookshelf faces.

This is a visual pass, not a modernization of the legacy Three.js or Box2dWeb dependencies.
