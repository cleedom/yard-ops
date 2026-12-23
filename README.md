# Yard Ops

A local PlayCanvas third-person shooter. Pick one of three kits and fight bots on a compact container yard.

Play the current build: <https://cleedom.github.io/yard-ops/>

## Kits

1. **Marksman** — sniper, pistol, bandage kit
2. **Support** — LMG, SMG, med kit
3. **CQB** — SMG, knife, med kit

## Controls

Desktop:

- Click the yard to lock the mouse
- WASD move, mouse look, Space jump, Shift sprint
- LMB fire, RMB aim, R reload
- 1 / 2 swap weapons, Q use the kit heal

Phone:

- Left stick moves; push it fully or hold Sprint to run
- Drag the right side of the screen to look
- Fire, Aim, Jump, Reload, Heal, and Swap buttons sit on the right
- Double-tap also jumps

## Prerequisites

Node.js 22.23.2 or later.

## Getting started

```bash
npm install
npm run dev
```

The app runs at <http://localhost:5173>.

The GitHub play-test build is published from `main` to <https://cleedom.github.io/yard-ops/>.

## Scripts

| Script      | Description                        |
| ----------- | ---------------------------------- |
| `dev`       | Start the Vite dev server          |
| `build`     | Production build                   |
| `start`     | Preview the production app         |
| `lint`      | Run ESLint                         |
| `fmt`       | Check formatting                   |
| `typecheck` | Run TypeScript checks              |
| `test`      | Typecheck, lint, format, and build |
