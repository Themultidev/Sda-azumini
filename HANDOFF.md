# SDA Church Azumini — engineering handoff

Last updated: 2026-12-25

This document is for the next engineer/Codex account picking up the Seventh-day Adventist Church Azumini website. It describes the current implementation, the important product decisions, and the work still needed before calling the project production-ready.

## Current state

The app is a Next.js 15 + React 19 + TypeScript project using Tailwind v4/PostCSS and MongoDB. It is a church website with separate Adults, Kids, Archive, Live and secure admin experiences.

The code currently exists in the workspace, but this checkout does **not** contain Git metadata. `git status` returns “not a git repository,” so no commits or pushes have been made from this workspace yet. Start by initializing or cloning the real remote repository before creating commits.

The most recent local verification completed successfully:

- `npm run typecheck`
- `npm run build`

## Main routes

- `/` — public home page
- `/adults` — adults ministry page
- `/kids` — Sabbath Kids, spiritual-only public content
- `/kids/doing` — Doing Kids submissions and reward form
- `/archive` — archive chooser
- `/archive/adults` — adult archive
- `/archive/kids` — mixed Kids archive: Kid of the Day, gallery and story library link
- `/archive/kids/stories` — full Kids stories library
- `/live` — Sabbath sermon/programme broadcast page
- `/ministry-console-4e33d027a14e54a1b293bfd956ac9caa` — private admin login/dashboard route

Legacy routes `/kids/archive` and `/kids/stories` redirect to the new archive routes. The `Archive` top navigation should be active across `/archive/*`; the Kids top navigation should not be active while viewing archive content.

## Implemented product behavior

### Public site

- White/green church visual system based on `design.md`.
- Official Adventist SVG logo at `public/brand/adventist-logo.svg`.
- Responsive header, footer and mobile nav.
- Smooth reveal animations with reduced-motion support.
- Adults page with Sabbath schedule, ministry areas and community messaging.
- Live page with configurable `NEXT_PUBLIC_LIVE_EMBED_URL`.

### Kids

- Shared Kids sub-navigation: Sabbath Kids / Doing Kids.
- Sabbath Kids is the spiritual page. Admin-published content of kind `spiritual` is rendered there with lessons.
- Doing Kids is the submission page. It supports creative work, maths, writing and computer work with reward calculation.
- Doing Kids is locked in Africa/Lagos time from Friday 6:00 PM through Saturday 5:59 PM. The UI shows a dark blur/lock state, and the POST API enforces the same rule server-side.
- Submission uploads support images/PDFs and voice notes through MongoDB GridFS.
- Writing and computer submissions require a voice note. Computer submissions ask the child to explain what the work does or is intended to do.
- Rewards are defined in `lib/rewards.ts`: creative ₦100, maths ₦200, writing ₦100, computer ₦150/₦200.

### Archives

- Archive content is admin-controlled MongoDB content, not hard-coded public content.
- Kids archive supports `kid-of-day`, `gallery`, `story` and `spiritual` content kinds.
- Main `/kids` page shows up to three admin-selected (`featured: true`) stories under the Sabbath Kids section.
- `/archive/kids` shows Kid of the Day, mixed picture gallery and a link to the complete story library.
- `/archive/kids/stories` shows approved children’s stories, poems and articles with optional images, PDFs and audio.
- `/archive/adults` is currently a polished static placeholder archive. It needs the same MongoDB CRUD model later when adult archive content is supplied.

### Admin

- Admin dashboard can review pending submissions.
- Admin can publish a submission to Doing Kids stories, Sabbath Kids spiritual, gallery or Kid of the Day.
- Admin can create, edit, feature, unpublish and delete archive content.
- Admin can upload archive pictures from a camera-capable mobile browser.
- Files are stored in MongoDB GridFS and served through `/api/files/[id]`.

## Authentication/security already in place

- First admin is bootstrapped from `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD`.
- Passwords are stored as salted scrypt hashes; plaintext passwords are not stored in MongoDB.
- Login creates an eight-hour random session. The browser receives an HttpOnly, SameSite=Strict cookie; only a hash of the session verifier is stored in MongoDB.
- Sessions have TTL indexes and are deleted during logout.
- Five failed login attempts for an email/IP pair trigger a 15-minute lock.
- Admin writes check authentication and same-origin headers.
- Admin responses use no-store/security headers in `next.config.ts`.

Do not commit `.env.local`. It is ignored by `.gitignore` and contains the bootstrap credentials created for the current workspace. Transfer secrets through a password manager or deployment secret manager, not through Git or this handoff file. After the first successful production login, remove `ADMIN_BOOTSTRAP_PASSWORD` from the deployed environment; the MongoDB admin record remains.

## Environment variables

Required for a working deployment:

```env
MONGODB_URI=mongodb+srv://...
MONGODB_DB=sda_azumini
NEXT_PUBLIC_LIVE_EMBED_URL=https://www.youtube.com/embed/...
ADMIN_BOOTSTRAP_EMAIL=...
ADMIN_BOOTSTRAP_PASSWORD=...
```

Use `.env.example` as the non-secret template. The current `.env.local` is local-only and must be securely transferred or recreated on the new account/deployment.

## What remains to do

### Priority 0 — repository and deployment

1. Initialize or clone the actual Git repository. This workspace currently has no `.git` directory.
2. Add the remote origin and confirm the intended default branch before pushing.
3. Create a deployment environment with MongoDB connectivity and set the production secrets in the platform secret manager.
4. Deploy the Next.js app and verify the real production URL, not only the local build.
5. Configure the live YouTube/embed URL and verify the stream on the actual Live page.

### Priority 1 — admin hardening

1. Add a one-time admin setup/rotation flow or a documented CLI/script for changing the bootstrap admin password. The current bootstrap intentionally only creates the first admin when the collection is empty.
2. Add admin user management: create/deactivate editors, change roles, revoke all sessions and rotate passwords.
3. Add an audit log for publish, edit, delete, login and logout events.
4. Decide whether editor roles may publish spiritual content; currently the dashboard has a role field but does not enforce role-specific permissions yet.
5. Consider MFA/passkeys for the admin account before public production use.
6. Add automated rate limiting backed by a shared store if the app is deployed across multiple instances/regions. Current login throttling is MongoDB-backed and functional, but should be load-tested.

### Priority 1 — content and media

1. Add media cleanup when archive records are deleted; current delete flow removes the content document but does not yet delete every referenced GridFS object.
2. Validate image dimensions, audio duration and PDF safety more strictly.
3. Add image alt text fields and require them for public gallery content.
4. Add pagination/search/filtering to the admin dashboard when the submission/archive volume grows.
5. Add adult archive MongoDB CRUD and admin publishing once adult submissions/content requirements are defined.
6. Add explicit moderation states (`pending`, `approved`, `rejected`, `published`) to the admin UI rather than relying mainly on the current publish action.

### Priority 1 — product QA

1. Test the Friday 6:00 PM/Saturday 5:59 PM lock at the exact boundary in Africa/Lagos time.
2. Test upload behavior on iOS Safari, Android Chrome and desktop browsers.
3. Test the private admin route with no MongoDB, bad credentials, locked credentials, expired sessions and logout.
4. Add automated tests for reward calculation, Sabbath locking, auth/session behavior and archive filtering.
5. Run accessibility checks: keyboard navigation, form labels, focus states, audio controls, image alt text and color contrast.
6. Replace or self-host external Unsplash imagery if long-term asset stability/licensing policy requires it.

### Priority 2 — polish

1. Add loading, empty, error and success states to every MongoDB-backed archive view.
2. Add an admin preview before publishing content.
3. Add an archive date/Sabbath grouping model so gallery entries can be browsed by Saturday.
4. Add adult story submissions later without changing the Kids submission rules.

## Suggested professional commit sequence

Do not make one giant “build website” commit. After Git is initialized, use small commits that each build and test independently:

1. `chore: initialize Next.js church app`
2. `feat: add shared church layout and navigation`
3. `feat: add home and adults ministry pages`
4. `feat: add Kids Sabbath and Doing Kids pages`
5. `feat: add Sabbath lock and reward calculation`
6. `feat: add MongoDB submissions and GridFS media uploads`
7. `feat: add archive content model and Kids archive routes`
8. `feat: add admin dashboard CRUD workflow`
9. `feat: add secure admin sessions and login throttling`
10. `feat: split archive into adults and kids sections`
11. `chore: add deployment configuration and production checks`

Before each commit, run `npm run typecheck`; run `npm run build` before the final push and after any routing/auth/deployment change. Keep commit messages factual and scoped. Do not commit `.env.local`, MongoDB credentials, generated `.next`, `node_modules`, or deployment tokens.

## First steps on the new Codex account

1. Open this workspace and read this file plus `design.md`.
2. Confirm whether the intended remote repository already exists. If yes, clone/use it; if no, initialize Git and create the remote before changing code.
3. Copy `.env.example` to local environment secrets and fill MongoDB/live-stream/admin values securely.
4. Run `npm install`, `npm run typecheck`, and `npm run build`.
5. Start with the Priority 0 repository/deployment checklist.
6. Commit in the sequence above, reviewing `git diff --staged` before every commit.
7. Push only after the user confirms the remote and branch; then record the production URL and deployment commit in the next handoff.

## Important files

- `app/kids/page.tsx` — Sabbath Kids page
- `app/kids/doing/page.tsx` — Doing Kids submission page
- `app/archive/page.tsx` — archive chooser
- `app/archive/kids/page.tsx` — Kids archive
- `app/archive/adults/page.tsx` — Adults archive placeholder
- `app/api/submissions/route.ts` — submission API
- `app/api/admin/dashboard/route.ts` — admin CRUD API
- `lib/admin.ts` — password hashing, sessions and throttling
- `lib/kids-content.ts` — public content query model
- `lib/uploads.ts` — GridFS media handling
- `components/AdminDashboard.tsx` — admin UI
- `app/globals.css` — design system and responsive styling
- `.env.example` — environment variable template

