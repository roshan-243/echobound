# ECHOBOUND

Atmospheric pixel-art adventure game.  
**Tagline:** Every action leaves an echo.

## Current Status: V0.4 — Polished Gameplay

### Features
- Procedural seeded world generation (`?seed=123`)
- Echo system: Press **Q** to spawn a translucent cyan ghost that replays your last 8 seconds
- Pressure plates and doors
- Memory Shards (collectibles) with inventory counter
- Patrolling enemies with knockback on contact
- **Dash** ability (Space key, short cooldown)
- Camera follow, collision, responsive layout

### Controls
- **WASD** or **Arrow Keys**: Move
- **Q**: Activate Echo
- **Space**: Dash

### Live
https://echobound.vercel.app  
(also available at previous aliases)

### Running Locally
```bash
npm install
npm run dev
```

---

Built with Phaser 3, TypeScript, and Vite.
