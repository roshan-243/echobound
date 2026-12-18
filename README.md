# ECHOBOUND

Atmospheric pixel-art adventure game.  
**Tagline:** Every action leaves an echo.

## Current Status: V0.2 — Echo Engine

### Implemented Features
- Phaser 3 game with responsive canvas (Phaser via CDN)
- Playable character with four-directional movement (WASD / Arrows)
- Camera following
- Collision detection
- **Echo system**: Records last 8 seconds of movement
- **Echo Ghost**: Press Q to spawn a translucent cyan ghost that replays your path
- Pressure plates and doors (basic puzzle)
- Modular project structure

### Controls
- **WASD** or **Arrow Keys**: Move
- **Q**: Activate Echo (replays last 8 seconds as a ghost)

### Running Locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

### Deploy
```bash
npm run build
vercel
```

---

Built with Phaser 3, TypeScript, and Vite.
