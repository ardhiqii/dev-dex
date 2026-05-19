# dev-dex — Agent Reference

> **Read this first** before writing any code in this project.

## What Is This

**dev-dex** gamifies developer activity using Pokemon-style XP. Developers earn XP from GitHub commits and digital garden posts, leveling up their Pokemon over time.

Two surfaces:
- **Web app** (`apps/web`) — Next.js dashboard + digital garden
- **Browser extension** (`apps/extension`) — injects Pokemon badge into GitHub pages

---

## Architecture

```
dev-dex/
├── apps/
│   ├── web/          # Next.js 16 — dashboard, garden, auth, API
│   └── extension/    # WXT + React — content script + popup
├── packages/
│   ├── types/        # Shared TypeScript types (planned)
│   └── core/         # XP engine, Pokemon utilities (planned)
├── docs/             # Agent reference docs
├── package.json      # Root — pnpm workspace orchestrator
└── pnpm-workspace.yaml
```

**Monorepo**: pnpm workspaces. `apps/*` and `packages/*` are workspace members.

---

## Tech Stack

| Layer | App | Tech |
|---|---|---|
| Framework | web | Next.js 16 (App Router) |
| Framework | extension | WXT (Manifest V3) |
| UI | both | React 19, Tailwind CSS v4 |
| Components | web | shadcn/ui (radix-nova style, lucide icons) |
| Auth | web | NextAuth.js (GitHub OAuth) |
| DB | web | Supabase PostgreSQL + Drizzle ORM |
| Sprites | both | PokeAPI (animated GIF → static PNG fallback) |
| Package | root | pnpm 10, Turborepo-compatible |

---

## How to Run

```bash
# Install all deps
pnpm install

# Run everything in parallel
pnpm dev

# Run individual apps
pnpm dev:web         # → http://localhost:3000
pnpm dev:extension   # → http://localhost:3001

# Build
pnpm build

# Lint
pnpm lint
```

---

## Code Conventions

### Monorepo Rules

- **NEVER** install deps at root unless it's a shared dev tool
- Install in the app that uses it:
  ```bash
  pnpm --filter @dev-dex/web add <package>
  pnpm --filter @dev-dex/extension add <package>
  ```
- Shared packages reference each other with `workspace:*`

### Import Aliases

| App | Alias | Path |
|---|---|---|
| `@dev-dex/web` | `@/` | `src/` |
| `@dev-dex/extension` | `@/` | (WXT auto-configures) |

### TypeScript

- Strict mode in all apps
- Shared types go in `packages/types` (not duplicated between apps)

### shadcn/ui Components

```bash
# Add a component to web
cd apps/web && pnpm dlx shadcn@latest add <component>
```
Config at `apps/web/components.json`. Components land in `apps/web/src/components/ui/`.

---

## Agent Workflow

### Before Writing Code
1. Read this `docs/AGENTS.md`
2. Read `apps/web/AGENTS.md` for Next.js-specific rules
3. Read `docs/extension-agents.md` for WXT/extension rules
4. Read `packages/types/` (if it exists) to avoid duplicating types

### After Making Changes
```bash
pnpm --filter @dev-dex/web lint     # lint web
pnpm --filter @dev-dex/web build    # typecheck web
pnpm --filter @dev-dex/extension compile   # typecheck extension
```

### Git Rules
- Never commit `.env` or secrets
- Never commit `node_modules`
- Never amend commits unless user explicitly requests

---

## Feature Plan

### Phase 1: Foundation (current)
- [ ] `packages/types` — shared TypeScript types
- [ ] Supabase project + Drizzle schema + migrations
- [ ] `packages/core` — XP calculation + Pokemon evolution engine

### Phase 2: Web App
- [ ] Auth — NextAuth.js GitHub OAuth
- [ ] API routes — `/api/github/sync`, `/api/pokemon`, `/api/garden`
- [ ] Dashboard — Pokemon card, XP bar, commit feed
- [ ] Digital Garden — CRUD posts, markdown rendering

### Phase 3: Extension
- [ ] Content script — inject badge onto `github.com/*` pages
- [ ] Popup — quick stats dashboard
- [ ] Background — auth token management, data sync

---

## Pokemon / XP Mechanics

### Leveling
- Levels: 1–100
- XP curve: Medium-Slow (Pokemon game formula)
- Formula: `XP_for_level(n) = (6/5) * n³ - 15n² + 100n - 140`

### Evolution
- Triggers at specific level thresholds (species-dependent)
- Follows canonical Pokemon evolution chains (from PokeAPI)
- Typical: Level 16 → Stage 1, Level 36 → Stage 2

### XP Sources
| Source | Description |
|---|---|
| GitHub commit | XP per commit (TBD: flat rate or weighted) |
| Garden post | XP for publishing a digital garden post |
| Streak bonus | (Future) XP bonus for consecutive days |

### Sprites
- Primary: `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/{id}.gif`
- Fallback: `raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png`
- Pokemon #1–649 have animated sprites; newer mons get static fallback

---

## Database Schema (Supabase PostgreSQL)

```
users
  id: uuid (PK)
  github_id: int (unique)
  username: text
  avatar_url: text
  created_at: timestamp

pokemon
  id: uuid (PK)
  user_id: uuid (FK → users)
  species_id: int
  xp: int (default 0)
  level: int (default 1)
  evolution_stage: int (default 0)
  created_at: timestamp

garden_posts
  id: uuid (PK)
  user_id: uuid (FK → users)
  title: text
  content: text (markdown)
  slug: text (unique)
  xp_earned: int
  published_at: timestamp

commit_log
  id: uuid (PK)
  user_id: uuid (FK → users)
  repo: text
  sha: text
  message: text
  xp_earned: int
  committed_at: timestamp
```

---

## API Routes (Web App)

| Route | Method | Purpose |
|---|---|---|
| `/api/auth/*` | ALL | NextAuth.js (GitHub OAuth) |
| `/api/github/sync` | POST | Pull recent commits, award XP |
| `/api/pokemon` | GET | Current user's Pokemon state |
| `/api/pokemon` | PUT | Update Pokemon (admin/internal) |
| `/api/garden` | GET | List garden posts |
| `/api/garden` | POST | Create garden post |
| `/api/garden/[id]` | GET | Single post |
| `/api/garden/[id]` | PUT | Update post |
| `/api/garden/[id]` | DELETE | Delete post |

---

## Extension Architecture

| Entrypoint | File | Purpose |
|---|---|---|
| Content script | `entrypoints/content.ts` | Injects Pokemon badge into GitHub profile pages |
| Popup | `entrypoints/popup/App.tsx` | Quick stats when clicking extension icon |
| Background | `entrypoints/background.ts` | Handles auth token, periodic data sync |

**Content script matches**: `*://github.com/*`

**Communication**: Content script → Background (via `browser.runtime.sendMessage`) → Web API

---

## Key Files Reference

| File | What it is |
|---|---|
| `pnpm-workspace.yaml` | Workspace member list |
| `package.json` | Root scripts, package manager version |
| `apps/web/package.json` | Web dependencies + scripts |
| `apps/web/components.json` | shadcn/ui config (aliases, style) |
| `apps/web/next.config.ts` | Next.js config |
| `apps/web/tsconfig.json` | TypeScript config (`@/` → `src/`) |
| `apps/web/AGENTS.md` | Next.js 16 specific rules |
| `apps/extension/wxt.config.ts` | WXT config (manifests, ports) |
| `apps/extension/tsconfig.json` | Extends `.wxt/tsconfig.json` |
| `docs/extension-agents.md` | WXT/extension-specific rules |

---

## Common Pitfalls

- **DON'T** use `npm` or `yarn` — only `pnpm`
- **DON'T** install deps globally at root — use `--filter`
- **DON'T** modify `.wxt/` directory — it's auto-generated
- **DON'T** duplicate types between apps — put them in `packages/types`
- The web app uses Next.js 16, which has breaking API changes from v13/v14 — read `apps/web/AGENTS.md`
- WXT generates manifest.json at build time — don't edit it manually
- Supabase connection string goes in `apps/web/.env.local` (never committed)
