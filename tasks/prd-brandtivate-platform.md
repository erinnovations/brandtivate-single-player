# PRD: Brandtivate Platform MVP

## Overview

Brandtivate is a platform of brandable games for trade shows, POS marketing, promotions, and events. Users create projects by selecting a game from a registry, customizing its content, settings, theme, audio, and branding, then activating it with credits for live use. The MVP delivers the full platform with the Prize Wheel as the first game, supporting all four play modes (kiosk, single-control, BYOD, on-demand).

## Goals

- Deliver a fully functional monorepo with Turborepo + Bun
- Implement game registry architecture supporting multiple games and render engines
- Ship the Prize Wheel game (Phaser.js 4) as the first registered game
- Support all four play modes with server-authoritative game state
- Provide org-based multi-tenancy with roles (admin, creator, operator)
- Implement usage-based credit system with Stripe integration
- Enable full game customization via schema-rendered forms with field-level persistence
- Deliver analytics dashboard with export functionality

## Quality Gates

These commands must pass for every user story:
- `bun typecheck` - Type checking
- `bun lint` - Linting (Biome Ultracite)

For UI stories, also include:
- Verify in browser using dev-browser skill
- Use `frontend-design` skill for all frontend/UI code
- Tailwind CSS v4 with theme tokens and design system
- Visual style: professional with a playful touch

## User Stories

### US-001: Monorepo Scaffolding
**Description:** As a developer, I want the Turborepo + Bun monorepo structure set up so that all packages and apps can be developed independently.

**Acceptance Criteria:**
- [ ] Turborepo configured with `turbo.json` task pipelines
- [ ] Bun workspaces configured in `package.json`
- [ ] `apps/platform` scaffolded as Next.js 16 app with React 19
- [ ] `apps/marketing` scaffolded as Next.js 16 app
- [ ] Biome Ultracite configured for linting and formatting
- [ ] TypeScript 5.x configured with strict mode and path aliases
- [ ] `bun typecheck` and `bun lint` pass across all workspaces
- [ ] Shared `tsconfig` base in a config package

### US-002: Shared UI Package
**Description:** As a developer, I want a shared UI package with shadcn/ui components so that both apps have a consistent design system.

**Acceptance Criteria:**
- [ ] `packages/ui` created with shadcn/ui configured
- [ ] Tailwind CSS configured and shared across apps
- [ ] At least Button, Input, Card, Dialog, Select, Form components installed
- [ ] Both `apps/platform` and `apps/marketing` can import from `@brandtivate/ui`
- [ ] Components render correctly in both apps

### US-003: Shared Types Package
**Description:** As a developer, I want a shared types package so that common TypeScript types and Zod 4 schemas are reusable across all packages.

**Acceptance Criteria:**
- [ ] `packages/shared-types` created
- [ ] Zod 4 installed and configured
- [ ] Common types defined: `Mode`, `ProjectStatus`, `Role`, `Engine`, `GalleryItem`, `Branding`, `LeadField`
- [ ] All packages can import from `@brandtivate/shared-types`

### US-004: Database Package with Mongoose
**Description:** As a developer, I want a database package with Mongoose schemas so that all apps share the same data models and connection logic.

**Acceptance Criteria:**
- [ ] `packages/db` created with Mongoose configured for MongoDB
- [ ] Connection helper with environment-based URI
- [ ] Mongoose schemas defined: Organization, User/OrgMembership, Project, Activation, PlayerSession, Prize
- [ ] Project schema includes fields: gameId, name, status (draft|active|archived), mode, branding, content, settings, theme, audio, themePresetId, locale, leadCapture, prizeLibrary
- [ ] Activation schema includes: projectId, startsAt, expiresAt, baseFeeCredits, includedPlays, playCount, overageEnabled, autoRenewEnabled, status
- [ ] PlayerSession schema includes: activationId, projectId, leadData, playedAt, outcome
- [ ] Prize schema includes: name, type (physical|virtual), image, stock, stockUsed, couponCodes, active
- [ ] TypeScript types generated/exported from Mongoose schemas

### US-005: Auth Adapter with Clerk
**Description:** As a developer, I want an auth adapter abstraction with a Clerk implementation so that authentication can be swapped to Better Auth later.

**Acceptance Criteria:**
- [ ] `packages/auth` created with `AuthAdapter` interface defined
- [ ] Interface covers: session management, login/signup, OAuth providers, org/membership CRUD, role checking
- [ ] Clerk adapter implements the full interface
- [ ] Google, Microsoft, LinkedIn OAuth providers configured in Clerk
- [ ] `apps/platform` integrates the auth adapter for protected routes
- [ ] Auth middleware protects dashboard routes, play routes remain public

### US-006: Organization Management
**Description:** As an admin, I want to create and manage my organization so that my team can collaborate on game projects.

**Acceptance Criteria:**
- [ ] Org creation flow after first signup
- [ ] Org settings page at `/org/[orgSlug]/settings` with name, slug editing
- [ ] Org-level branding settings (logo upload, colors, background)
- [ ] Org switcher in nav for users belonging to multiple orgs
- [ ] Org data persisted in MongoDB via db package

### US-007: Team Member Management & Invites
**Description:** As an admin, I want to invite team members and assign roles so that my team can use the platform with appropriate permissions.

**Acceptance Criteria:**
- [ ] Members page at `/org/[orgSlug]/members` showing all members and their roles
- [ ] Admin can invite by email — creates invite record, sends email via Resend
- [ ] Invite accept flow: recipient clicks link → signs up or logs in → membership activated
- [ ] Admin can change member roles (admin, creator, operator)
- [ ] Admin can remove members
- [ ] Role-based access enforced: creator cannot manage members, operator cannot create/delete projects

### US-008: Transport Adapter Package
**Description:** As a developer, I want a transport adapter abstraction so that client-server communication can be swapped between SSE and Socket.io.

**Acceptance Criteria:**
- [ ] `packages/transport` created with `TransportAdapter` interface: `sendAction`, `subscribe`, `connect`, `disconnect`
- [ ] SSE + HTTP adapter implemented as default (EventSource for state updates, HTTP POST for actions)
- [ ] Server-side transport handler in platform app (SSE endpoint + action API route)
- [ ] Adapter is injectable — game components receive it via props/context, not direct import

### US-009: Game Registry Package
**Description:** As a developer, I want a game registry package so that games can be registered with a standardized contract and discovered by the platform.

**Acceptance Criteria:**
- [ ] `packages/game-registry` created with `GameRegistryEntry` type defined
- [ ] Registry entry includes: id, name, description, version, engine, supportedModes, thumbnail, gallery
- [ ] Registry entry includes schema exports: contentSchema, settingsSchema, themeSchema, audioSchema
- [ ] Registry entry includes component exports: GameComponent, ControlComponent, PreviewComponent
- [ ] Registry entry includes server logic: handleAction, createInitialState
- [ ] `GameRegistry` class with methods: register, getGame, listGames, getGamesByMode
- [ ] `GameProps` interface defined: content, settings, theme, audio, branding, interactive, sessionState, onAction

### US-010: Phaser.js Engine Package
**Description:** As a developer, I want a Phaser.js 4 engine package so that Phaser-based games can be embedded in the React platform via a canvas wrapper.

**Acceptance Criteria:**
- [ ] `packages/game-engine-phaser` created
- [ ] React wrapper component that mounts/unmounts a Phaser game instance into a canvas element
- [ ] Bridge for passing GameProps (config, state) from React to Phaser scenes
- [ ] Bridge for emitting actions from Phaser back to React (onAction callback)
- [ ] Handles resize/responsive behavior
- [ ] Cleanup on unmount (destroy Phaser instance)

### US-011: React Engine Package
**Description:** As a developer, I want a React 19 engine package with shared utilities so that React-based games have common helpers.

**Acceptance Criteria:**
- [ ] `packages/game-engine-react` created
- [ ] Shared hooks: useGameState, useGameAction, useTransport
- [ ] Shared animation utilities for React-rendered games
- [ ] Type-safe GameProps integration helpers

### US-012: Schema Renderer Package
**Description:** As a developer, I want a schema renderer package that auto-generates settings UIs from Zod schemas with field-level validation and persistence.

**Acceptance Criteria:**
- [ ] `packages/schema-renderer` created
- [ ] Takes a Zod 4 schema and renders a form with appropriate field components (text, number, color picker, select, toggle, slider, file upload)
- [ ] Each field change validates client-side via Zod
- [ ] Each valid change sends HTTP request to server
- [ ] Server validates with same Zod schema before persisting
- [ ] Server responds with success/error, UI reflects state (saving indicator, error message)
- [ ] No form-level submit button — auto-save per field
- [ ] Supports nested schemas and arrays (e.g. wedge segments list)
- [ ] Uses `@brandtivate/ui` components for consistent styling

### US-013: Assets Package
**Description:** As a developer, I want an assets package that handles file uploads to GCS with CDN URLs so that game graphics and sounds are served fast.

**Acceptance Criteria:**
- [ ] `packages/assets` created
- [ ] Upload helper: accepts file, uploads to GCS bucket, returns CDN URL
- [ ] Supports image formats (PNG, JPG, SVG, WebP) and audio formats (MP3, OGG, WAV)
- [ ] File size and type validation
- [ ] Delete helper: removes file from GCS
- [ ] CDN URL generation with cache-friendly paths

### US-014: Credits Package
**Description:** As a developer, I want a credits package that manages credit balances, purchases, and usage tracking.

**Acceptance Criteria:**
- [ ] `packages/credits` created
- [ ] Functions: checkBalance, deductCredits, addCredits, getTransactionHistory
- [ ] Credit transaction log with type (purchase, activation-fee, overage, refund), amount, timestamp
- [ ] Atomic balance updates (no race conditions on concurrent deductions)
- [ ] Integrates with db package for persistence

### US-015: Stripe Integration for Credit Purchases
**Description:** As a user, I want to buy credits via Stripe so that I can activate games.

**Acceptance Criteria:**
- [ ] Stripe checkout session creation for credit pack purchases
- [ ] Predefined credit packs (e.g. 100, 500, 1000 credits) with pricing
- [ ] Webhook endpoint receives payment confirmation → credits added to org balance
- [ ] Purchase triggered from: dedicated "Buy Credits" page and inline at activation time when balance is insufficient
- [ ] Transaction recorded in credit history
- [ ] Billing page at `/org/[orgSlug]/settings/billing` shows balance and history

### US-016: Modes Package
**Description:** As a developer, I want a modes package that provides infrastructure for all four play modes so that games don't need to implement mode logic.

**Acceptance Criteria:**
- [ ] `packages/modes` created with mode definitions and routing logic
- [ ] Kiosk mode: renders GameComponent with `interactive: true`, single device
- [ ] Single-control mode: renders GameComponent (`interactive: false`) on `/screen`, ControlComponent on `/control`, synced via transport
- [ ] BYOD mode: renders GameComponent + QR code + queue on `/screen`, join flow on `/join`, ControlComponent on `/control` when turn arrives
- [ ] On-demand mode: renders GameComponent with `interactive: true` per player on `/play`
- [ ] Queue management for BYOD: join, turn order, timeout, current player tracking
- [ ] QR code generation for BYOD and single-control URLs
- [ ] Mode-specific session management (per-kiosk, per-control, per-player state on server)

### US-017: Server-Side Game Session Management
**Description:** As a developer, I want server-side session management so that the server is the single source of truth for all game state.

**Acceptance Criteria:**
- [ ] API routes for game sessions: create session, send action, get state
- [ ] SSE endpoint for pushing state updates to connected clients
- [ ] Server calls game's `createInitialState` when session starts
- [ ] Server calls game's `handleAction` when action received, returns new state
- [ ] State stored per session (in-memory with MongoDB persistence for recovery)
- [ ] Multiple clients can subscribe to same session (screen + control in single-control mode)
- [ ] Session cleanup on activation expiry

### US-018: Project Dashboard (Figma-style Grid)
**Description:** As a user, I want a project dashboard showing all my game projects as cards so that I can quickly find and manage them.

**Acceptance Criteria:**
- [ ] Project grid at `/org/[orgSlug]/projects` with card layout
- [ ] Each card shows: game preview (PreviewComponent), project name, game type, status badge (draft/active/archived), mode
- [ ] Cards are clickable → navigate to project editor
- [ ] "New Project" card/button → navigate to game picker
- [ ] Filter by status (draft, active, archived)
- [ ] Search by project name
- [ ] Responsive grid layout (like Figma/Miro dashboards)

### US-019: Game Picker
**Description:** As a creator, I want to browse available games and select one to create a new project so that I can set up a game for my event.

**Acceptance Criteria:**
- [ ] Game picker page at `/org/[orgSlug]/projects/new`
- [ ] Shows all registered games from the game registry
- [ ] Each game displays: thumbnail, name, description, supported modes, gallery (images/video)
- [ ] Clicking a game creates a new project (draft status) with default content/settings and navigates to the editor
- [ ] Gallery supports image carousel and video playback

### US-020: Project Editor — Content Tab
**Description:** As a creator, I want to edit game content (e.g. wheel segments, prizes) via auto-generated forms so that I can customize what players experience.

**Acceptance Criteria:**
- [ ] Project editor at `/org/[orgSlug]/projects/[id]` with tabbed interface
- [ ] Content tab renders the game's contentSchema via schema-renderer
- [ ] Each field change validates and persists independently (field-level, not form-level)
- [ ] Prize wheel content: segments with label, color, prize reference (from prize library), probability
- [ ] Adding/removing/reordering segments supported
- [ ] Live preview of changes (PreviewComponent or inline preview)

### US-021: Project Editor — Settings Tab
**Description:** As a creator, I want to edit game settings (e.g. spin duration, celebration) via auto-generated forms.

**Acceptance Criteria:**
- [ ] Settings tab renders the game's settingsSchema via schema-renderer
- [ ] Field-level validation and persistence
- [ ] Prize wheel settings: spinDuration, celebrationType, celebrationDuration, queueTimeout

### US-022: Project Editor — Theme Tab
**Description:** As a creator, I want to customize the game's visual theme so that it matches my brand.

**Acceptance Criteria:**
- [ ] Theme tab renders the game's themeSchema via schema-renderer
- [ ] Supports color pickers, image uploads (via assets package), size/spacing controls
- [ ] Theme preset selector: user can pick a predefined theme as starting point, then customize
- [ ] Field-level validation and persistence

### US-023: Project Editor — Audio Tab
**Description:** As a creator, I want to configure game sounds and music via auto-generated forms.

**Acceptance Criteria:**
- [ ] Audio tab renders the game's audioSchema via schema-renderer
- [ ] Sound slots defined by the game (e.g. spin sound, win sound, background music)
- [ ] Upload custom audio files or select from presets
- [ ] Audio preview/playback in the editor
- [ ] Field-level persistence

### US-024: Project Editor — Branding Tab
**Description:** As a creator, I want to set project-level branding (logo, colors, background) that overrides org defaults.

**Acceptance Criteria:**
- [ ] Branding tab with logo upload, color pickers, background image/color
- [ ] Shows org branding as defaults, project overrides per field
- [ ] Clear override button to revert individual fields to org default
- [ ] Branding resolution: project value ?? org value
- [ ] Field-level persistence

### US-025: Project Editor — Lead Capture Tab
**Description:** As a creator, I want to configure lead capture fields so that I can collect player information before they play.

**Acceptance Criteria:**
- [ ] Lead capture tab with enable/disable toggle
- [ ] Predefined fields: name, email, phone, company — each with toggle (on/off) and required/optional switch
- [ ] Field order is fixed (predefined list, not drag-and-drop)
- [ ] Preview of the lead capture form as players will see it
- [ ] Field-level persistence

### US-026: Project Editor — Prize Library Tab
**Description:** As a creator, I want to manage a prize library for my project so that game outcomes can reference real prizes with stock tracking.

**Acceptance Criteria:**
- [ ] Prize library tab with list of prizes
- [ ] Add prize: name, type (physical/virtual), image upload, stock count (or unlimited), active toggle
- [ ] Virtual prizes: bulk-add coupon codes (paste or CSV upload)
- [ ] Edit and delete prizes
- [ ] Stock display: used/total
- [ ] Game content (e.g. wheel segments) can reference prizes by ID from this library

### US-027: Project Editor — Mode Selection
**Description:** As a creator, I want to select the play mode for my project so that the game runs correctly for my event setup.

**Acceptance Criteria:**
- [ ] Mode selector in project editor (only shows modes supported by the selected game)
- [ ] Mode descriptions and visual explanations for each option
- [ ] Changing mode persists immediately
- [ ] Mode-specific settings appear when relevant (e.g. queue timeout for BYOD)

### US-028: Project Activation Flow
**Description:** As a user, I want to activate a project so that players can use it at my event.

**Acceptance Criteria:**
- [ ] Activate button on project page (only for draft/expired projects)
- [ ] Activation dialog shows: base fee credits, included plays, overage toggle, auto-renew toggle
- [ ] If sufficient credits → deduct and activate immediately
- [ ] If insufficient credits → inline Stripe checkout → credits added → activate
- [ ] Project status changes to active, activation record created with 24h expiry
- [ ] Active project shows: time remaining, play count, overage status
- [ ] Manual deactivate/cancel option
- [ ] Auto-renew: at expiry, deduct base fee and extend 24h (if enabled and sufficient credits)

### US-029: Draft/Test Mode Enforcement
**Description:** As a developer, I want draft projects to have test mode restrictions so that users must pay to go live.

**Acceptance Criteria:**
- [ ] Draft projects render with "TEST MODE" watermark overlay on the game
- [ ] Maximum 3 concurrent device connections enforced at API level
- [ ] No credits consumed during draft/test usage
- [ ] Watermark is visually prominent but doesn't block interaction
- [ ] Connection limit returns clear error message to additional devices

### US-030: Prize Wheel Game — Phaser.js Implementation
**Description:** As a developer, I want the Prize Wheel game implemented in Phaser.js 4 so that it renders a customizable spinning wheel.

**Acceptance Criteria:**
- [ ] `packages/games/prize-wheel` created as a game registry package
- [ ] Exports full GameRegistryEntry with all required fields
- [ ] Phaser.js 4 game renders a wheel with configurable segments (labels, colors, images)
- [ ] Wheel spins to server-determined target wedge with configurable spin duration
- [ ] Celebration animation on win (confetti, glow, or similar)
- [ ] Responsive — works on phone screens up to large displays
- [ ] Supports `interactive: true` (tap to spin) and `interactive: false` (display only)
- [ ] Receives branding and applies logo/colors

### US-031: Prize Wheel — Control Component
**Description:** As a developer, I want the Prize Wheel control component so that players can spin the wheel remotely in single-control and BYOD modes.

**Acceptance Criteria:**
- [ ] ControlComponent renders a spin button and current state info
- [ ] Spin button triggers onAction with spin action
- [ ] Button disabled while wheel is spinning (based on sessionState)
- [ ] Shows player name and turn info (for BYOD queue)
- [ ] Shows win result after spin completes
- [ ] Styled with branding colors

### US-032: Prize Wheel — Server Logic
**Description:** As a developer, I want the Prize Wheel server logic so that the server determines winning outcomes based on configured probabilities.

**Acceptance Criteria:**
- [ ] `handleAction` processes "spin" action: selects winning wedge based on probability weights
- [ ] Considers prize stock — skips out-of-stock prizes
- [ ] `createInitialState` initializes wheel state from project content/settings
- [ ] Returns new state with targetWedge, spinning status, result
- [ ] Virtual prize: pulls coupon code from pool, marks used
- [ ] If player has email in leadData, triggers email send via Resend with prize info

### US-033: Prize Wheel — Schemas
**Description:** As a developer, I want the Prize Wheel Zod schemas defined so that the schema-renderer can auto-generate its editor forms.

**Acceptance Criteria:**
- [ ] contentSchema: segments array with label, color, prizeId (optional), probability weight
- [ ] settingsSchema: spinDuration, celebrationType, celebrationDuration, queueTimeout
- [ ] themeSchema: wheelBorderColor, segmentFontSize, pointerStyle, backgroundColor, wheelSize
- [ ] audioSchema: spinSound (URL + volume), winSound (URL + volume), backgroundMusic (URL + volume + loop toggle)
- [ ] All schemas use Zod 4 with descriptive field metadata for the schema-renderer

### US-034: Play Routes — Kiosk & On-Demand
**Description:** As a player, I want to access the game directly via a URL so that I can play on a kiosk or my own device.

**Acceptance Criteria:**
- [ ] `/play/[projectId]` route (public, no auth required)
- [ ] Checks activation status — shows "game not active" if no valid activation
- [ ] If lead capture enabled, shows lead capture form first
- [ ] Renders GameComponent with `interactive: true`
- [ ] Creates server session, connects transport
- [ ] For on-demand: each visitor gets independent session
- [ ] For kiosk: single session, resets after each play (configurable reset delay)

### US-035: Play Routes — Screen (Big Display)
**Description:** As an operator, I want to display the game on a big screen so that the audience can watch.

**Acceptance Criteria:**
- [ ] `/play/[projectId]/screen` route (public, no auth)
- [ ] Renders GameComponent with `interactive: false` (display only)
- [ ] Subscribes to session state via transport (SSE)
- [ ] For BYOD: shows QR code linking to `/play/[projectId]/join` and current queue
- [ ] Full-screen optimized layout
- [ ] Shows branding (logo, colors, background)

### US-036: Play Routes — Control & Join (BYOD)
**Description:** As a player, I want to scan a QR code, join a queue, and control the game from my phone.

**Acceptance Criteria:**
- [ ] `/play/[projectId]/join` — QR landing page, shows lead capture form (if enabled), then adds player to queue
- [ ] Queue view: shows position, estimated wait
- [ ] When player's turn arrives, redirects to `/play/[projectId]/control`
- [ ] `/play/[projectId]/control` — renders ControlComponent connected via transport
- [ ] Turn timeout: if player doesn't act within configured time, skip to next in queue
- [ ] After play completes, shows result and returns to queue or thank-you page

### US-037: Player-Facing Internationalization
**Description:** As a creator, I want to set the language for player-facing content so that international audiences can use my games.

**Acceptance Criteria:**
- [ ] Project-level locale setting in project editor
- [ ] Translatable strings: lead capture form labels, queue messages, game UI text (spin, win, etc.), countdown, button labels
- [ ] Default language: English
- [ ] At least support for: English, German, Spanish, French (expandable)
- [ ] Translation strings stored per game package with overrides possible per project

### US-038: Analytics Dashboard
**Description:** As a user, I want to see analytics for my game projects so that I can measure event success.

**Acceptance Criteria:**
- [ ] Analytics view per project showing: total plays, plays over time (chart), unique players, lead capture conversion rate, prize distribution breakdown
- [ ] Per-activation stats: plays used vs included, overage count, active time
- [ ] Org-level overview: total plays across all projects, credit usage over time
- [ ] Real-time updates during active games
- [ ] Date range filtering

### US-039: Data Export
**Description:** As a user, I want to export player data and analytics so that I can follow up on leads and report on events.

**Acceptance Criteria:**
- [ ] CSV export of player sessions: lead data fields, play timestamp, game outcome, prize won
- [ ] CSV export of activation summary: date, plays, overage, credits used
- [ ] Export available per project and per activation
- [ ] Download triggered from analytics dashboard

### US-040: Marketing Website
**Description:** As a visitor, I want to see a marketing website that explains the platform, its features, and pricing.

**Acceptance Criteria:**
- [ ] `apps/marketing` renders at the marketing domain
- [ ] Landing page with hero, feature highlights, game showcase
- [ ] Pricing page explaining credit-based model
- [ ] CTA buttons linking to platform signup
- [ ] Responsive design, mobile-friendly
- [ ] SEO-optimized with meta tags

## Functional Requirements

- FR-1: All game outcomes must be determined server-side; clients are renderers and input collectors only
- FR-2: Game customization UIs must be auto-generated from Zod schemas with field-level validation and persistence
- FR-3: Auth and transport layers must be abstracted behind adapter interfaces
- FR-4: Games are packages exporting components, schemas, and server logic — games must not contain mode or transport logic
- FR-5: Project branding overrides org branding with field-level fallback
- FR-6: Draft projects must display TEST MODE watermark and enforce 3-device limit
- FR-7: Activations last exactly 24 hours from activation time
- FR-8: Play routes must be publicly accessible without authentication
- FR-9: Role-based access must be enforced at the API level, not just UI
- FR-10: Credit balance updates must be atomic to prevent race conditions
- FR-11: Out-of-stock prizes must be automatically skipped in game logic
- FR-12: Virtual prizes with coupon codes must be sent via email (Resend) when player email is available

## Non-Goals (Out of Scope)

- Offline/service worker support
- Custom lead capture field creation (predefined fields only)
- Subscription billing (credits are transactional only)
- White-label/agency tier
- Custom game development by end users (only platform-registered games)
- Management UI internationalization (English only)
- Real-time multiplayer games (games are single-player interactions)
- Native mobile apps (web only)

## Technical Considerations

- **Monorepo:** Turborepo for task orchestration, Bun as package manager and runtime
- **Database:** Mongoose + MongoDB — flexible schemas for game content
- **Auth:** Clerk adapter now, Better Auth migration path via adapter interface
- **Transport:** SSE + HTTP now, Socket.io migration path via adapter interface
- **Game engines:** Phaser.js 4 via React canvas wrapper, React 19 engine package for simpler games
- **Deployment:** GKE (Google Kubernetes Engine) on GCP
- **File storage:** GCS + CDN for game assets (images, audio)
- **Email:** Resend for invites and virtual prize delivery
- **Payments:** Stripe checkout sessions for credit purchases, webhooks for confirmation

## Success Metrics

- Platform can register, customize, and run a Prize Wheel game in all 4 modes
- Server-authoritative game state works reliably across kiosk, single-control, BYOD, and on-demand modes
- Schema-rendered forms correctly auto-generate from game Zod schemas with field-level persistence
- Credit purchase → activation → play → overage flow works end to end
- Lead capture data is exportable as CSV
- Analytics dashboard shows real-time play data during active games
- Auth adapter can be swapped from Clerk to Better Auth without changing platform code
- Transport adapter can be swapped from SSE to Socket.io without changing game code

## Open Questions

- Exact credit pack pricing and base activation fee amounts
- CDN provider choice (Cloud CDN vs Cloudflare)
- Number of initial languages for player-facing i18n
- Theme preset designs for Prize Wheel launch
- Rate limiting strategy for play routes (prevent abuse)
- Session state persistence strategy for server restarts during active games
