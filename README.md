# ECHOBOUND

Atmospheric pixel-art adventure game.  
**Tagline:** Every action leaves an echo.

## Current Status: V0.4 — Gameplay

### Implemented Features
- Procedural seeded world generation
- Echo system (Q to spawn cyan ghost that replays 8 seconds)
- Pressure plates and doors
- **Collectibles**: Memory Shards that can be picked up
- **Inventory**: Tracks collected shards (shown in UI)
- **Enemies**: Simple patrolling Fragments in empty rooms
- Camera, collision, responsive layout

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
Add `?seed=42` for a specific world.

---

Built with Phaser 3, TypeScript, and Vite.
