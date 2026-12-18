# ECHOBOUND

Atmospheric pixel-art adventure game.  
**Tagline:** Every action leaves an echo.

## Current Status: V0.3 — Procedural World

### Implemented Features
- Phaser 3 game with responsive canvas (Phaser via CDN)
- Playable character with four-directional movement
- Camera following + collision
- **Echo system**: Records last 8 seconds; press Q to spawn cyan ghost
- Pressure plates and doors
- **Procedural world generation**:
  - Seeded random generation (reproducible)
  - Room templates with graph-based connectivity
  - Puzzle rooms with plate/door pairs
  - World validation (ensures connectivity)
- Add `?seed=12345` to the URL to generate a specific world

### Controls
- **WASD** or **Arrow Keys**: Move
- **Q**: Activate Echo

### Running Locally
```bash
npm install
npm run dev
```

### Live
https://echobound-dev-org2.vercel.app

---

Built with Phaser 3, TypeScript, and Vite.
