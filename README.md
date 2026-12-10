# The Front Porch

A welcoming doorstep to everything I make, set on warm parchment and framed by seasonal foliage. Each app is a painted card; the stage tabs along the bottom (Active, In Development, Want To Build, Fun Ideas, On Hold, Archived) choose what you're looking at. There is nothing to maintain.

It is a static site (HTML, CSS and plain JavaScript) with no build step, no dependencies, no backend and no external requests. Open `index.html` directly, or serve the folder from anywhere.

> **The porch is only a path.** Every connected app stays independently deployed and fully functional. Nothing links *back* to the porch, nothing needs it, and if it vanished tomorrow every app would carry on.

---

## Quick start

```bash
# any static server works; or just double-click index.html
npx serve .
# or
python -m http.server 8000
```

## Managing applications

Everything lives in **[`src/config/apps.js`](src/config/apps.js)**. You never touch the interface code.

### Register an app
Add an object to the `C.apps` array:

```js
{
  id: 'garden-notes',                 // unique, stable, kebab-case
  name: 'Garden Notes',
  tagline: 'What is blooming, and when',
  description: 'Longer text, used as the tooltip.',
  url: 'https://example.com/garden/', // or null until it exists
  image: null,                        // optional photo: 'assets/art/garden.jpg'
  icon: { glyph: 'leaf' },            // see "Visual assets"
  motif: 'world',                     // painted scene if there's no image
  accent: '#d9825b',                  // used for the launch wash and chips
  order: 35,                          // default position (lower first)
  status: 'active',                   // lifecycle state, below
  visibility: 'visible',              // 'hidden' = never shown
  favorite: false,
  launch: 'same'                      // 'same' tab or 'new' tab
}
```

Only `id`/`name` and `status` are strictly needed; everything else has a safe default.

### Update or rename
Edit the fields. **Keep the `id`**: saved favourites and ordering are keyed by it. Change `id` only if you want people (you) to lose those preferences for that app.

### Replace
Re-point `url` (and `name`, `icon`, `accent`, `motif`) on the existing entry. Keeping the `id` keeps its place and favourite state.

### Remove
Delete the object, or set `visibility: 'hidden'` to keep it on file but off the porch. Stale ids in saved preferences are ignored automatically.

### Lifecycle states
`status` is one of the states in [`src/config/lifecycle.js`](src/config/lifecycle.js). **Each state is a tab** along the bottom, in the order listed, with a live count:

| status | tab | group (can be hidden in Settings) |
|---|---|---|
| `active` | Active | always shown |
| `in-development` | In Development | always shown |
| `want-to-build` | Want To Build | planned |
| `fun-ideas` | Fun Ideas | planned |
| `on-hold` | On Hold | legacy |
| `archived` | Archived | legacy |

To add a state, add a line to `C.lifecycle` (label, icon, group, tier). The interface only asks "which group, which tier?", so no layout code changes. The tab you last viewed is remembered.

### URLs
Every `url` in the starter registry is `null`; none were invented. A door with no address still renders, shows **Address needed**, and explains itself gently if clicked. Values containing `REPLACE`, `PLACEHOLDER` or `TODO` are treated the same way, and only `http(s)` addresses are accepted. Relative URLs (`../home-base/`) work, which is handy when everything lives under one GitHub Pages domain.

### Visual assets
- **Photos:** drop an image in `assets/art/` and set `image: 'assets/art/home-base.jpg'`. Landscape, roughly 4:3, works best. If it's missing or fails to load, the card falls back to its painted scene.
- **Painted scenes** (`motif`): `hearth`, `wayfinder`, `world`, `ripple`, `stillwater`, `lookout`, or `default`. Add one by adding a key in [`src/ui/art.js`](src/ui/art.js).
- **Icons** (the small line icon above the name): built-in glyphs `people`, `compass`, `mountains`, `ripple`, `water`, `tower`, `hearth`, `leaf`, `door`, or your own: `icon: { src: 'assets/icons/thing.svg', glyph: 'compass' }`. If the file fails to load the glyph is used, then a monogram of the app's name.

---

## Personalization

All optional, all stored in `localStorage` (`frontporch:prefs:v1`) on the device. With nothing saved, the porch shows exactly what the registry says.

| Feature | How |
|---|---|
| Favourites | Star on a card. Favourites sit first within their tab. The star in the top-right shows only favourites, across all tabs. |
| Search | Magnifier (or press `/`). Searches names and descriptions across every visible tab. |
| Reorder | Settings → *Arrange cards*. Drag, or use the arrows (keyboard and touch friendly). Order is kept per tab. *Reset order* returns to registry order. |
| Show/hide planned & legacy | Settings hides those tabs. |
| Last tab | Remembered. |
| Open in | Each app's default, or always this tab / a new tab. |
| Season | Autumn (default), winter, spring, summer, or follow the calendar. Changes the foliage and drifting details. |
| Ambient motion | Follow the system reduced-motion setting, or keep it calm. |
| Restore defaults | Settings, with a two-step confirm. |

Keyboard: press **1–9** to open the nth visible card, `/` to search.

---

## Architecture

```
index.html                 shell + dialog markup; loads scripts in order
css/porch.css              parchment, foliage layer, cards, tabs, dialog
assets/                    favicon, and a place for app icons
src/
  config/                  ← DATA (edit these)
    apps.js                the application registry
    lifecycle.js           lifecycle states → tabs, groups, card tiers
    site.js                greetings, sublines, footer copy
  core/                    ← LOGIC (no DOM)
    registry.js            validates/normalizes config; never throws
    prefs.js               observable preference store + localStorage
    arrange.js             pure ordering functions
  ui/                      ← PRESENTATION
    art.js                 icons and painted scenes
    foliage.js             seeded corner foliage, per-season palette
    render.js              tabs, cards, search, favourites, arrange, launching
    settings.js            settings dialog
  atmosphere/              ← AMBIENCE
    atmosphere.js          season → foliage palette + particles
    particles.js           leaves / snow / petals / pollen motes
  main.js                  bootstrap
```

**Separation:** config is data only; `core` knows nothing about the DOM; `ui` renders a function of (registry, prefs); `atmosphere` and `foliage` are cosmetic and can be deleted without affecting navigation.

**Classic scripts, not ES modules.** Modules are blocked on `file://` in most browsers; classic scripts under one `window.FrontPorch` namespace let the page work when opened straight from disk and on Pages alike. Script order in `index.html` is the dependency order.

**Performance & accessibility:** a single small canvas (≈8–26 particles, DPR-capped, paused when the tab is hidden); real `<a>` links; the favourite star is a sibling of the link, never nested; visible focus rings; native `<dialog>` (focus trap, Esc); `aria-live` toasts; honours `prefers-reduced-motion` (all animation and particles off) plus an in-app "Keep it calm"; dark-green-on-parchment text for strong contrast.

**Resilience:** unknown status → treated as want-to-build; duplicate id → second skipped; bad accent → neutral grey; missing URL → inert door; missing photo → painted scene; missing icon file → glyph → monogram; blocked storage → in-memory only. All with a console warning, never a crash.

---

## Deployment (GitHub Pages)

Paths are all relative, so it works at `https://<user>.github.io/<repo>/` or a custom domain.

**Option A: GitHub Actions (included).** Repo → *Settings → Pages → Source: GitHub Actions*. Pushing to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml) and publishes the site.

**Option B: branch.** *Settings → Pages → Deploy from a branch → `main` / root*. (`.nojekyll` is included so files are served as-is.)

Use one option, not both.

---

## Recommended future integration

Deliberately **not built yet**; the seams are in place so each can be added on purpose, one at a time, without disturbing the rest:

| Capability | Where it would attach |
|---|---|
| Availability / status indicators | A small optional module that reads `app.meta.health` (a URL) and decorates doors; failure = no indicator, never an error. Respect CORS: a `no-cors` ping or a static `status.json` each app publishes itself. |
| Application previews | `app.meta.preview` (image or short loop) shown on hover/focus; `art.js` is the only renderer to extend. |
| Deep linking | Add `app.meta.links` (named routes). Render as a secondary menu on a door; the door's `url` stays the plain entry point. |
| Shared themes | Export the CSS variables in `:root` / `[data-phase]` as `theme.css` published at a stable URL. Apps *may* opt in with a `<link>`; none are required to. |
| Shared preferences / cross-app events | Use a tiny versioned contract (`frontporch:prefs:v1`-style keys, or `BroadcastChannel`) on a shared origin. Apps read it if present and ignore it if not. |
| Consistent cross-app navigation | A tiny standalone "back to the porch" snippet each app can *optionally* include. It must degrade to nothing when the porch is absent. |
| Centralized settings | Grow `prefs.js` behind the same `get/set/subscribe` interface; swap its storage without touching UI. |

**Rules for any integration:** it is opt-in per app; absence of the porch changes nothing; no app gains a runtime dependency on this repo; shared contracts are versioned and documented here before use.

---

## Non-goals

No calendars, tasks, habits, feeds, analytics, gamification, check-ins or notifications, and no consolidating the apps into one codebase.
