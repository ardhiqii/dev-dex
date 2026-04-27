# dev-dex

A developer experience platform that gamifies your GitHub activity using a Pokemon-style EXP system, combined with a personal digital garden.

Grind your commits. Level up your Pokemon. Tend your garden.

---

## What Is This

**dev-dex** tracks your GitHub commits and converts them into EXP — the same way Pokemon gain experience from battles. The more you code, the more your Pokemon grows. Pair that with a digital garden where you publish your notes and learnings, and you have a space that rewards the grind and documents the journey.

---

## Project Structure

```
dev-dex/
├── apps/
│   ├── web/          # Next.js web platform — EXP dashboard + digital garden
│   └── extension/    # Browser extension — Pokemon badge overlay on GitHub
└── packages/
    ├── types/        # Shared TypeScript types (coming soon)
    └── core/         # Shared business logic — EXP calculation, Pokemon utils (coming soon)
```

### Apps

| App | Tech | Description |
|---|---|---|
| `web` | Next.js 16, Tailwind v4, shadcn/ui | Main platform — GitHub OAuth, EXP dashboard, digital garden |
| `extension` | WXT, React | Browser extension — shows your Pokemon and EXP on GitHub profile pages |

### Packages

| Package | Description |
|---|---|
| `@dev-dex/types` | Shared TypeScript interfaces used across apps |
| `@dev-dex/core` | Shared EXP calculation and Pokemon evolution logic |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 20+
- [pnpm](https://pnpm.io) 10+

### Install

```bash
pnpm install
```

### Development

Run all apps in parallel:

```bash
pnpm dev
```

Or run individually:

```bash
pnpm dev:web        # web app only  → http://localhost:3000
pnpm dev:extension  # extension only → http://localhost:3001
```

### Build

Build all apps:

```bash
pnpm build
```

Or build individually:

```bash
pnpm build:web
pnpm build:extension
```

---

## Monorepo

This project uses **pnpm workspaces**. Key things to know:

- Install dependencies in the app that uses them, not at the root
- Use `--filter` to target a specific app from the root:
  ```bash
  pnpm --filter @dev-dex/web add <library>
  pnpm --filter @dev-dex/extension add <library>
  ```
- Shared packages (in `packages/`) are referenced with `workspace:*` and never published to npm

---

## License

ISC
