# Brandtivate Platform — Design Document

A platform of brandable games for trade shows, POS marketing, promotions, and events.

## 1. Monorepo Structure

```
brandtivate-platform/
├── apps/
│   ├── platform/                # Next.js 16 — dashboard, game editor, game runtime
│   └── marketing/               # Next.js 16 — marketing website
├── packages/
│   ├── db/                      # Mongoose schemas + client (MongoDB)
│   ├── auth/                    # Auth adapter interface + Clerk implementation
│   ├── transport/               # Transport adapter interface + SSE implementation
│   ├── schema-renderer/         # Zod schema → auto-generated settings UI
│   ├── game-registry/           # Game registration, types, lifecycle
│   ├── game-engine-react/       # React 19 game engine utilities
│   ├── game-engine-phaser/      # Phaser.js 4 canvas wrapper + React bridge
│   ├── credits/                 # Credit system, activation, usage tracking
│   ├── assets/                  # Asset upload, CDN management, theme presets
│   ├── modes/                   # Mode infrastructure (kiosk, single-control, BYOD, on-demand)
│   ├── ui/                      # Shared shadcn components + design tokens
│   ├── shared-types/            # Shared TypeScript types + Zod schemas
│   └── games/
│       └── prize-wheel/         # First game package
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

**Tech stack:** Next.js 16, React 19, Zod 4, shadcn/ui, Phaser.js 4, Prisma, MongoDB, Clerk (via auth adapter), Stripe, Resend, GCP (Cloud Run).

## 2. Game Registry Architecture

Each game package exports a standardized registry entry:

```typescript
interface GameRegistryEntry {
  // Metadata
  id: string
  name: string
  description: string
  version: string
  engine: 'react' | 'phaser'
  supportedModes: Mode[]
  thumbnail: string
  gallery: GalleryItem[]

  // Schemas (Zod) — drive auto-generated editor forms
  contentSchema: ZodSchema      // game data (wedge segments, questions, etc.)
  settingsSchema: ZodSchema     // game behavior (spin time, celebration, timers)
  themeSchema: ZodSchema        // visual customization (colors, sizes, animations)
  audioSchema: ZodSchema        // sound slots (spin sound, win sound, bg music)

  // Client components
  GameComponent: React.ComponentType<GameProps>
  ControlComponent: React.ComponentType<ControlProps>
  PreviewComponent: React.ComponentType<PreviewProps>

  // Server logic
  serverLogic: GameServerLogic
}

interface GalleryItem {
  type: 'image' | 'video'
  url: string
  label: string
}
```

The `game-registry` package maintains the central registry:

```typescript
import { prizeWheelGame } from '@brandtivate/game-prize-wheel'

export const gameRegistry = new GameRegistry([
  prizeWheelGame,
  // future games registered here
])
```

### Game Server Logic

Each game exports server-side logic. The server is always authoritative — clients are renderers + input collectors only.

```typescript
interface GameServerLogic {
  handleAction: (state: SessionState, action: GameAction) => SessionState
  createInitialState: (content: unknown, settings: unknown) => SessionState
}
```

Example: player taps spin → HTTP action to server → server calculates winning wedge based on probabilities → returns new state with target wedge → client animates the spin to the determined result.

### Game Component Props

```typescript
interface GameProps {
  content: unknown
  settings: unknown
  theme: unknown
  audio: unknown
  branding: ResolvedBranding
  interactive: boolean            // false on big screen modes
  sessionState: SessionState      // from server via transport
  onAction: (action: GameAction) => void  // to server via transport
}
```

The `GameComponent` is always the full interactive game. In big screen modes, `interactive: false` disables touch targets — the `ControlComponent` on the player's device sends the actions instead.

## 3. Schema-Rendered Forms

The `schema-renderer` package (ported from existing bare repo) takes Zod schemas and auto-generates editor UIs. Used for:

- Game content editor (wedge data, prizes)
- Game settings editor (spin time, celebration)
- Game theme editor (colors, sizes)
- Game audio editor (sound slots)
- Lead capture field toggles

**Field-level validation and persistence:** Each field change validates client-side (Zod), sends to server (HTTP), validates server-side (same Zod schema), persists, and responds. No form-level submit. Auto-save on every atomic change.

## 4. Play Modes

Four modes, managed by the `modes` package. Games declare supported modes but the platform provides sensible defaults (e.g. queue management for BYOD).

### Kiosk Mode
- Single device (iPad, touch screen)
- `GameComponent` rendered full-screen with `interactive: true`
- Player interacts directly with the screen
- Actions sent to server, state received via transport

### Single Control Mode
- Two URLs per activation:
  - `/play/[projectId]/screen` → `GameComponent` with `interactive: false` (big screen)
  - `/play/[projectId]/control` → `ControlComponent` (iPad)
- Control sends actions via transport, screen receives state updates

### BYOD (Bring Your Own Device) Mode
- Three pieces:
  - `/play/[projectId]/screen` → `GameComponent` + QR code + queue display (big screen)
  - `/play/[projectId]/join` → QR code target, player enters queue
  - `/play/[projectId]/control` → `ControlComponent` (shown when it's player's turn)
- Platform manages queue (join, turn order, timeout)

### On-Demand Mode
- Each player gets their own independent instance
- `/play/[projectId]` → `GameComponent` with `interactive: true` on player's phone
- No shared screen, no queue, multi-kiosk style

**Server-authoritative in all modes.** Every action goes to the server. Server maintains single source of truth state per kiosk, per control, per player — depending on the mode.

## 5. Transport Layer

Abstracted behind an adapter interface in `packages/transport/`. Decoupled from game logic and the registry.

```typescript
interface TransportAdapter {
  sendAction: (action: GameAction) => Promise<void>
  subscribe: (onState: (state: SessionState) => void) => () => void
  connect: (sessionId: string) => Promise<void>
  disconnect: () => void
}
```

**Default implementation:** SSE + HTTP (EventSource for state updates, HTTP POST for actions).

Future: Socket.io adapter can be swapped in without changing game or platform code.

## 6. Auth, Organizations & Roles

Auth is abstracted behind an adapter in `packages/auth/`. Starting with Clerk, designed to migrate to Better Auth later.

```typescript
interface AuthAdapter {
  // Session, login, signup, OAuth (Google, Microsoft, LinkedIn)
  // Organization CRUD, membership management
  // Role checking
}
```

### Data Model

```
User
├── email, name, avatar
└── memberships[] → OrgMembership

OrgMembership
├── organizationId
├── role: admin | creator | operator
├── status: active | invited

Organization
├── name, slug
├── branding: { logo, colors, background }  // org-wide defaults
├── members[] → OrgMembership
├── creditBalance
└── projects[]
```

### Role Permissions

| Action                          | Admin | Creator | Operator |
|---------------------------------|-------|---------|----------|
| Manage org settings & billing   | yes   | -       | -        |
| Invite/remove members           | yes   | -       | -        |
| Buy credits                     | yes   | yes     | -        |
| Create/delete projects          | yes   | yes     | -        |
| Edit project settings           | yes   | yes     | yes      |
| Activate a game                 | yes   | yes     | yes      |
| Operate a live game             | yes   | yes     | yes      |

### Invite Flow
Admin enters email → invite record created → email sent (via Resend) → recipient signs up or logs in → membership activated.

### URL Structure
`/org/[orgSlug]/projects`, `/org/[orgSlug]/settings`, `/org/[orgSlug]/members`

## 7. Data Model (MongoDB + Prisma)

### Project

```
Project
├── organizationId
├── gameId               → 'prize-wheel' (references registry)
├── name                 → 'CES 2026 Booth Wheel'
├── status               → draft | active | archived
├── mode                 → kiosk | single-control | byod | on-demand
├── branding             → { logo, colors, background } (overrides org branding)
├── content              → JSON (validated against game's contentSchema)
├── settings             → JSON (validated against game's settingsSchema)
├── theme                → JSON (validated against game's themeSchema)
├── audio                → JSON (validated against game's audioSchema)
├── themePresetId?       → selected preset (optional)
├── locale               → player-facing language
├── leadCapture          → LeadCaptureConfig
├── prizeLibrary[]       → Prize
└── activations[]        → Activation
```

**Branding resolution:** Project branding overrides org branding with fallback:
```typescript
const branding = {
  logo: project.branding?.logo ?? org.branding.logo,
  colors: project.branding?.colors ?? org.branding.colors,
  background: project.branding?.background ?? org.branding.background,
}
```

**Draft = test mode:** "TEST MODE" watermark overlay, max 3 concurrent device connections, no credits consumed.

### Lead Capture

```typescript
interface LeadCaptureConfig {
  enabled: boolean
  fields: LeadField[]
}

interface LeadField {
  id: string
  type: 'text' | 'email' | 'phone' | 'select' | 'checkbox'
  label: string
  required: boolean
  options?: string[]  // for select type
}
```

Predefined common fields (name, email, phone, company). Users toggle on/off and set required/optional via the management UI.

**Lead capture form timing:**
- Kiosk / on-demand: shown before game starts on the same screen
- BYOD: shown after scanning QR, before entering queue
- Single control: shown on control device before interaction

### Prize Library

```
Prize
├── name                → "AirPods Pro"
├── type                → physical | virtual
├── image               → CDN URL
├── stock               → number (null = unlimited)
├── stockUsed           → number
├── couponCodes[]       → string[] (pool for virtual prizes)
├── active              → boolean
```

Game content references prizes by ID from the library (e.g. a wheel wedge points to a prize ID).

**On win:**
- Physical prize → outcome logged, visible in dashboard for manual fulfillment
- Virtual prize → coupon code pulled from pool, marked used. If player provided email, auto-sent via Resend.
- Stock depleted → prize becomes unavailable, game logic skips it

### Activation

```
Activation
├── projectId
├── startsAt             → timestamp
├── expiresAt            → startsAt + 24h
├── baseFeeCredits       → credits deducted at start
├── includedPlays        → 100
├── playCount            → current plays consumed
├── overageEnabled       → boolean
├── autoRenewEnabled     → boolean
├── status               → active | expired | cancelled
```

### Player Session

```
PlayerSession
├── activationId
├── projectId
├── leadData             → { email, name, phone, company... }
├── playedAt
├── outcome              → game result (which wedge, prize won, etc.)
```

## 8. Credits & Activation

### Credit System
- Org buys credit packs via Stripe (e.g. $50 for 500 credits)
- Credits can be purchased upfront or on-demand at activation time
- If insufficient credits at activation → inline Stripe checkout → credits added → activation proceeds

### Activation Lifecycle
- Activation lasts **24 hours** from activation time
- Base fee deducted at activation (includes 100 plays)
- **Overage toggle:** when enabled, plays beyond 100 continue (charged per play). When disabled, game stops accepting new players at cap.
- **Auto-renew toggle:** when enabled, automatically deducts base fee and starts new 24h window at expiration. Fails gracefully if insufficient credits.

### Stripe Integration
- Checkout sessions for credit pack purchases
- Webhook receives payment confirmation → credits added to org balance
- Transactional, usage-based — no subscriptions

## 9. Asset Management

Cloud storage (GCS) with CDN (Cloud CDN / Cloudflare) in front. `packages/assets/` handles upload, URL generation, and metadata.

- Users upload graphics and sounds via the management UI
- Files stored in GCS, CDN URLs saved in MongoDB
- Theme presets are predefined asset + config bundles that users can select as a starting point

## 10. Platform App Routes

```
apps/platform/app/
├── (auth)/                       # Login, signup, invite accept
├── (dashboard)/
│   └── org/[orgSlug]/
│       ├── projects/             # Figma-style project grid
│       ├── projects/new/         # Game picker (registry gallery)
│       ├── projects/[id]/        # Project editor (schema-rendered forms)
│       ├── settings/             # Org settings, branding, billing
│       └── members/              # Team management, invites
└── (play)/
    └── play/[projectId]/
        ├── page.tsx              # Kiosk / on-demand game view
        ├── screen/               # Big screen (single-control, BYOD)
        ├── control/              # Remote control (single-control)
        └── join/                 # QR code landing (BYOD queue)
```

Play routes (`/play/*`) are **unauthenticated** — players don't need platform accounts.

## 11. Analytics & Reporting

Dashboard with real-time stats during events and historical data:
- Plays per activation, per day
- Lead capture conversion rates
- Prize distribution
- Player session timelines

Export: CSV download of all player data + outcomes for post-event follow-up.

## 12. Internationalization

Player-facing content only. Management UI stays English.

Project-level locale setting controls the language for:
- Lead capture form labels
- Queue messages (BYOD)
- Game text (countdown, win messages)

## 13. Phaser.js Integration

Phaser games are embedded via a React canvas wrapper component in `packages/game-engine-phaser/`:
- Mounts Phaser game instance into a canvas element
- Bridge passes config/state between React and Phaser
- Same `GameProps` interface — Phaser games receive state and emit actions like React games

## 14. Key Architecture Principles

1. **Server-authoritative** — all game outcomes determined server-side. Clients are renderers + input collectors.
2. **Schema-driven** — game customization UIs are auto-generated from Zod schemas. Field-level validation and persistence.
3. **Adapter pattern** — auth (Clerk → Better Auth) and transport (SSE → Socket.io) are abstracted behind interfaces.
4. **Games are packages** — each game exports components, schemas, and server logic. Games don't know about modes or transport.
5. **Platform handles infrastructure** — modes, queues, lead capture, credits, and branding are platform concerns, not game concerns.
