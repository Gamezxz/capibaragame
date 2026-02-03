# Project CLAUDE.md

## Project Overview

**Capybara Go** - A roguelite auto-battler web game.

Players fight through waves of enemies, collect upgrades between battles, and earn permanent progression currency (Chill Points) to spend in the shop.

---

## Tech Stack

- **Framework**: React 19.2 + TypeScript
- **Build**: Vite 7.2
- **Styling**: Tailwind CSS 3.4
- **UI Components**: Radix UI (shadcn/ui pattern)
- **State Management**: Zustand with persistence middleware
- **Icons**: Lucide React

---

## Architecture

### State Management (`src/store/gameStore.ts`)

Central Zustand store with persistence. Persisted to localStorage under key `capybara-go-storage`.

**Persisted State**:
- `chillPoints` - Currency earned across runs
- `baseStats` - Permanent stat bonuses
- `permanentUpgrades` - Shop upgrade levels
- `soundEnabled`, `vibrationEnabled` - Settings

**Session-Only State**:
- Current run progress, combat state, current enemy, rewards

### Component Structure

```
src/
├── components/
│   ├── MainMenu.tsx      # Title screen, play button, shop entry
│   ├── GameScreen.tsx    # Main game view wrapper
│   ├── GameHUD.tsx       # HP, stats, run progress display
│   ├── CombatArea.tsx    # Auto-battle rendering and timing
│   ├── RewardScreen.tsx  # Upgrade selection between fights
│   ├── GameOverScreen.tsx # Run summary, restart
│   └── ShopScreen.tsx    # Permanent upgrade shop
├── types/
│   └── game.ts           # All game types, constants, definitions
├── store/
│   └── gameStore.ts      # Zustand store
├── hooks/
│   └── useSound.ts       # Audio hook
└── App.tsx               # Screen router based on currentScreen
```

### Game Flow

1. `menu` → Player clicks Start
2. `playing` → Auto-battle against spawned enemies
3. Enemy defeated → `reward` → Player selects upgrade
4. `reward` → `playing` → Next enemy spawns
5. Player dies → `gameover` → Summary screen
6. `shop` → Spend Chill Points on permanent upgrades

---

## Game Mechanics

### Combat System

- **Auto-attacking**: Player and enemy attack on independent timers (`attackSpeed`)
- **Damage formula**: `Math.max(1, attack - defense)`
- **Player base stats**: HP 100, ATK 10, DEF 0, Speed 1.0

### Enemy Types (`src/types/game.ts:89-121`)

| Type  | HP  | ATK | DEF | Speed | Range | Reward |
|-------|-----|-----|-----|-------|-------|--------|
| Slime | 30  | 5   | 0   | 0.8   | 50    | 10     |
| Goblin| 50  | 8   | 2   | 1.0   | 60    | 15     |
| Bird  | 25  | 6   | 0   | 1.5   | 55    | 12     |

### Temporary Upgrades (`src/types/game.ts:124-155`)

- `health` - +20 Max HP, heal 10
- `attack` - +3 Attack
- `defense` - +1 Defense
- `speed` - +10% Attack Speed
- `vampirism` - Heal 2 HP per kill

### Permanent Upgrades (`src/types/game.ts:158-186`)

- `baseHealth` - +10 Starting HP (cost: 100, +50 per level)
- `baseAttack` - +2 Starting Attack (cost: 150, +75 per level)
- `baseDefense` - +1 Starting Defense (cost: 200, +100 per level)

---

## Development Commands

```bash
npm run dev     # Start dev server
npm run build   # TypeScript check + Vite build
npm run lint    # ESLint
npm run preview # Preview production build
```

---

## Coding Conventions

### Import Order

1. External dependencies
2. Internal aliases (`@/` for `src/`)
3. Relative imports
4. CSS imports last

### File Naming

- Components: PascalCase (`GameHUD.tsx`)
- Hooks: camelCase with `use` prefix (`useSound.ts`)
- Types: camelCase (`game.ts`)
- Utilities: camelCase (`utils.ts`)

### Component Pattern

- Use functional components with hooks
- Destructure store selectors at component top
- No prop drilling for game state—use store directly

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `src/types/game.ts` | Single source of truth for all game constants |
| `src/store/gameStore.ts` | All game logic and state mutations |
| `src/App.tsx` | Screen routing (5 possible screens) |
| `vite.config.ts` | Build config, `@` alias resolution |

---

## Design Philosophy

- **Minimal, focused mechanics** - Auto-battler with upgrade choices
- **Roguelite loop** - Short runs, permanent progression
- **Mobile-first** - Touch-friendly, portrait orientation
- **Simple graphics** - CSS-based or emoji sprites preferred

---

## Extension Points

**Adding a new enemy**:
1. Add to `EnemyType` in `game.ts`
2. Add definition to `ENEMY_DEFINITIONS`
3. Add to `getRandomEnemyType()` weights

**Adding a new upgrade**:
1. Add to `UpgradeType` in `game.ts`
2. Add definition to `UPGRADE_DEFINITIONS`
3. Add case in `applyUpgrade()` switch

**Adding a new screen**:
1. Add to `GameScreen` type
2. Add render case in `App.tsx`
3. Add navigation call via `setScreen()`
