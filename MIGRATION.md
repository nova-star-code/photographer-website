# Migration: Plain HTML → Astro + Sveltia CMS

## Purpose of this document

This is the **single source of truth** for migrating the current photography portfolio from plain HTML/CSS/JS to an Astro site with Sveltia CMS for content editing.

Read it top-to-bottom before touching any code. Follow the steps in order. Do not deviate from the file structure or naming without updating this document.

---

## 1. Background

### 1.1 Who this is for

Aiden — a working photographer who wants a portfolio site + journal that they can update without editing HTML. They are comfortable with the command line and Git basics. They are not a full-stack developer.

### 1.2 Why migrate

The current plain-HTML site works but has three problems:

1. **Adding an article requires editing JSON + creating a Markdown file by hand.**
2. **Adding a photo requires editing JavaScript arrays.**
3. **All articles render client-side via `fetch()` of `.md` files — bad for SEO and slow on first paint.**

### 1.3 Why Astro + Sveltia (not Next.js + Supabase, not WordPress)

- **Astro** outputs pre-rendered static HTML with minimal JavaScript. Best possible performance for a content site.
- **Sveltia CMS** edits Markdown files in the Git repo via a friendly web UI. No database, no monthly fees, no vendor lock-in.
- The combination keeps everything in Git (versioned, reversible) while giving the user a drag-and-drop editor.

If the user ever needs accounts, payments, or real-time data, a Supabase backend can be added later without rewriting the site.

---

## 2. Current state inventory

### 2.1 Files in the existing project

```
profolio-website/
├── index.html              — home page (hero, manifesto, portfolio, process)
├── journal.html            — journal list + featured article
├── style.css               — all styles (~1100 lines)
├── script.js               — three.js water canvas (WebGL ripple effect)
├── portfolio.js            — category cover grid + lightbox + photo data
├── articles.js             — markdown fetch + render (journal page only)
├── menu.js                 — fullscreen menu overlay
├── articles/
│   ├── articles.json       — article index (slug, title, category, date, cover...)
│   ├── tokyo-five-days.md
│   ├── film-vs-digital.md
│   └── why-i-shoot-grain.md
├── IMG_0561.JPG            — alternate hero photo
└── IMG_1536.JPG            — current hero photo
```

### 2.2 Sections on the current home page (top-to-bottom)

1. **Loader** — full-screen black overlay with cream progress bar; hides when WebGL canvas is ready.
2. **Liquid-glass nav** — fixed pill at the top with logo + search button + menu button.
3. **Hero** — "Hello! Aiden" wordmark with SVG water-distortion filter; signature photo on the right with multi-stop mask fade (left edge + bottom edge).
4. **Manifesto** — sticky-scroll section: six words (Photographer, Programmer, Reader, Writer, Bodybuilder, AI Researcher) highlight in sequence as the user scrolls. Past words stay lit.
5. **Portfolio** — "Portfolio" title, 2-column grid of 4 category cover cards (Portrait, Street, Travel, Event/Lifestyle). Click a card → inline expansion below with a masonry of that category's photos. Click any photo → lightbox.
6. **Process** — "How We Work Together" timeline with 4 steps + a vertical line whose colour fills as the user scrolls down.

### 2.3 Sections on the current journal page

1. Loader + nav (same as home).
2. **Journal header** — title + caption.
3. **Article list** — grid of cards (cover, category, date, title, lede, read time).
4. **Featured article panel** — full Markdown render of the selected article, with hash-based deep linking (`journal.html#slug`).

### 2.4 Cross-page UI

- **Fullscreen menu overlay** — opened by the menu button in the nav. Items: Home, Journal, Portfolio, Process. "Stay in touch" footer with Email / Instagram / X social icons. Staggered slide-in animation on open.
- **Lightbox** — fullscreen photo viewer with prev/next/close, keyboard nav, neighbour preloading.
- **Custom scrollbar** — warm gradient track + cream thumb.

### 2.5 External dependencies (current)

| Dep | Purpose | Loaded via |
|---|---|---|
| `three@0.175.0` | WebGL water canvas | `https://esm.sh/three@0.175.0` |
| `marked@13` | Markdown parsing | `https://esm.sh/marked@13` |
| Google Fonts | Inter, Playfair Display | `fonts.googleapis.com` |

---

## 3. Target architecture

### 3.1 Tech choices (locked)

| Layer | Tool | Version | Reason |
|---|---|---|---|
| Framework | **Astro** | `^5` | Static-first, native Markdown, vanilla-JS friendly |
| CMS | **Sveltia CMS** | latest | Git-based, free, modern UI, drop-in for Decap |
| Auth (CMS) | **GitHub OAuth via Sveltia's built-in flow** | — | No third-party auth server needed |
| Hosting | **Cloudflare Pages** | — | Free CDN, fast deploys, generous free tier |
| Image optimisation | **Astro `<Image />`** | built-in | Compiles to AVIF/WebP automatically |
| WebGL water | **three.js** | `^0.175` | Same library as today, installed via npm |

### 3.2 Things explicitly NOT in scope

- ❌ Supabase or any database
- ❌ User accounts / login on the public site
- ❌ Booking flow / payments
- ❌ Comments
- ❌ Search functionality (can add later)
- ❌ Multi-language support
- ❌ Server-side rendering (everything is pre-rendered at build time)

If any of these are added later, they get a separate doc.

### 3.3 Target file structure

```
profolio-website/
├── astro.config.mjs
├── package.json
├── tsconfig.json
├── .env.example
├── README.md
├── MIGRATION.md            ← this file (keep after migration)
├── public/
│   ├── admin/
│   │   ├── index.html      ← Sveltia CMS shell
│   │   └── config.yml      ← CMS schema
│   ├── images/
│   │   ├── hero/
│   │   │   └── hero-01.jpg
│   │   ├── portfolio/
│   │   │   ├── portrait/   ← category folders for photos
│   │   │   ├── street/
│   │   │   ├── travel/
│   │   │   └── event/
│   │   └── journal/        ← inline article images
│   └── favicon.svg
├── src/
│   ├── content/
│   │   ├── config.ts       ← Astro content collection schemas
│   │   ├── journal/
│   │   │   ├── tokyo-five-days.md
│   │   │   ├── film-vs-digital.md
│   │   │   └── why-i-shoot-grain.md
│   │   └── portfolio/
│   │       ├── portrait.md
│   │       ├── street.md
│   │       ├── travel.md
│   │       └── event.md
│   ├── layouts/
│   │   └── BaseLayout.astro    ← <html>, head, fonts, nav, water canvas, loader, menu
│   ├── components/
│   │   ├── Nav.astro
│   │   ├── MenuOverlay.astro
│   │   ├── Loader.astro
│   │   ├── WaterCanvas.astro
│   │   ├── Hero.astro
│   │   ├── Manifesto.astro
│   │   ├── Portfolio.astro
│   │   ├── Lightbox.astro
│   │   ├── Process.astro
│   │   ├── ArticleCard.astro
│   │   └── Footer.astro
│   ├── scripts/
│   │   ├── water-canvas.ts
│   │   ├── portfolio.ts
│   │   ├── menu.ts
│   │   ├── manifesto-scroll.ts
│   │   ├── process-scroll.ts
│   │   └── lightbox.ts
│   ├── styles/
│   │   └── global.css      ← migrated from current style.css
│   └── pages/
│       ├── index.astro
│       ├── journal/
│       │   ├── index.astro     ← article list
│       │   └── [slug].astro    ← individual article page
│       └── 404.astro
└── netlify.toml / wrangler.toml ← deploy config (one of)
```

### 3.4 Routing

| URL | Source file |
|---|---|
| `/` | `src/pages/index.astro` |
| `/journal/` | `src/pages/journal/index.astro` |
| `/journal/<slug>/` | `src/pages/journal/[slug].astro` (statically generated from `src/content/journal/*.md`) |
| `/admin/` | `public/admin/index.html` (Sveltia CMS) |
| `/404` | `src/pages/404.astro` |

Note the change: articles get **their own URL** instead of being hash-linked on a single journal page. This is the SEO win.

---

## 4. Content schemas

### 4.1 Journal entries (`src/content/journal/*.md`)

Frontmatter:

```yaml
---
title: "Tokyo, Five Days"
lede: "Notes from a city that doesn't sleep when you do."
category: "Travel"        # one of: Travel | Gear | Craft | Lifestyle
date: 2026-05-24
readTime: "6 min read"
cover: "/images/journal/tokyo-cover.jpg"
draft: false              # if true, skip in production build
---

Article body in Markdown here...
```

Astro content config (`src/content/config.ts`):

```ts
import { defineCollection, z } from 'astro:content';

const journal = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    lede: z.string(),
    category: z.enum(['Travel', 'Gear', 'Craft', 'Lifestyle']),
    date: z.date(),
    readTime: z.string(),
    cover: z.string(),
    draft: z.boolean().default(false),
  }),
});

const portfolio = defineCollection({
  type: 'data',
  schema: z.object({
    id: z.string(),
    title: z.string(),
    order: z.number(),
    cover: z.string(),
    photos: z.array(z.object({
      src: z.string(),
      alt: z.string().default(''),
    })),
  }),
});

export const collections = { journal, portfolio };
```

### 4.2 Portfolio categories (`src/content/portfolio/<id>.md`)

Each category is a data file (not Markdown body). Example `src/content/portfolio/travel.md`:

```yaml
---
id: "travel"
title: "Travel"
order: 3
cover: "/images/portfolio/travel/cover.jpg"
photos:
  - { src: "/images/portfolio/travel/01.jpg", alt: "Lisbon, golden hour" }
  - { src: "/images/portfolio/travel/02.jpg", alt: "Tokyo, 4:47 AM" }
  - { src: "/images/portfolio/travel/03.jpg", alt: "" }
---
```

Loading them in `src/pages/index.astro`:

```ts
const categories = (await getCollection('portfolio'))
  .map(c => c.data)
  .sort((a, b) => a.order - b.order);
```

---

## 5. Sveltia CMS configuration

### 5.1 `public/admin/config.yml`

```yaml
backend:
  name: github
  repo: <github-username>/profolio-website   # set during setup
  branch: main

media_folder: "public/images"
public_folder: "/images"

collections:
  - name: "journal"
    label: "Journal"
    folder: "src/content/journal"
    create: true
    slug: "{{slug}}"
    extension: "md"
    format: "frontmatter"
    fields:
      - { name: "title", label: "Title", widget: "string" }
      - { name: "lede", label: "Subtitle (lede)", widget: "string" }
      - { name: "category", label: "Category", widget: "select",
          options: ["Travel", "Gear", "Craft", "Lifestyle"] }
      - { name: "date", label: "Date", widget: "datetime",
          date_format: "YYYY-MM-DD", time_format: false, format: "YYYY-MM-DD" }
      - { name: "readTime", label: "Read time", widget: "string", default: "5 min read" }
      - { name: "cover", label: "Cover image", widget: "image" }
      - { name: "draft", label: "Draft (hidden from site)", widget: "boolean", default: true }
      - { name: "body", label: "Body", widget: "markdown" }

  - name: "portfolio"
    label: "Portfolio Categories"
    folder: "src/content/portfolio"
    create: true
    slug: "{{id}}"
    extension: "md"
    format: "frontmatter"
    fields:
      - { name: "id", label: "ID (slug, lowercase, no spaces)", widget: "string" }
      - { name: "title", label: "Display title", widget: "string" }
      - { name: "order", label: "Display order", widget: "number", value_type: "int", default: 1 }
      - { name: "cover", label: "Cover image", widget: "image" }
      - name: "photos"
        label: "Photos"
        widget: "list"
        fields:
          - { name: "src", label: "Image", widget: "image" }
          - { name: "alt", label: "Alt text", widget: "string", required: false }
```

### 5.2 `public/admin/index.html`

Minimal Sveltia shell — see `https://github.com/sveltia/sveltia-cms` for the current bootstrap snippet. Pin a version to keep behaviour stable.

### 5.3 Auth

GitHub OAuth via Sveltia's built-in flow. No external proxy server needed. The site repo must be a GitHub repo; the editor logs in with their GitHub account; commits are attributed to them.

---

## 6. Feature parity checklist

Every item in this list MUST work after migration. Mark complete with `[x]` as you go.

### 6.1 Layout & chrome

- [ ] Loader appears on first load, hides when WebGL canvas + content ready
- [ ] Liquid-glass nav fixed at top
- [ ] Nav logo (the 4-triangle SVG) renders correctly with gradient fills
- [ ] Nav search button visible (no functionality needed — visual only)
- [ ] Nav menu button opens the fullscreen menu overlay
- [ ] Menu overlay shows: Home, Journal, Portfolio, Process + 3 social icons
- [ ] Menu items stagger in (~80ms apart) when overlay opens
- [ ] Active page link is highlighted in the menu
- [ ] Menu closes on: × button, backdrop click, Escape key, link click
- [ ] `body.menu-open` locks page scroll while menu is open
- [ ] Custom warm-gradient scrollbar visible on Chrome / WebKit / Firefox

### 6.2 Background system

- [ ] three.js water canvas runs at `position: fixed; z-index: -1`
- [ ] Mouse movement adds ripples
- [ ] Auto-drops add random ripples every 3s
- [ ] Canvas resizes on window resize
- [ ] HTML background `#1a0814` shows under scrollbar gutter

### 6.3 Home page

- [ ] Hero text "Hello! Aiden" with SVG `feTurbulence` distortion filter
- [ ] Hero signature photo on the right, fades into water on left and bottom (multi-axis mask + `mask-composite: intersect`)
- [ ] Mobile: hero photo becomes a low-opacity background
- [ ] Manifesto: 6 words pinned in viewport, accumulate-highlight as user scrolls
- [ ] Manifesto stagger length tunable via section height (currently 240vh)
- [ ] Portfolio: 4 cover cards in 2-column grid (1-column mobile)
- [ ] Click cover card → expanded masonry of photos below, smooth fade
- [ ] Only one category open at a time; close button + Escape support
- [ ] Click photo → lightbox opens
- [ ] Lightbox: prev/next/×, keyboard arrows, Escape, click backdrop closes
- [ ] Process timeline: 4 step cards along a vertical line
- [ ] Process line fills cream as user scrolls past each step (CSS variable `--line-progress` updated via rAF)
- [ ] Mobile breakpoints behave identically to current

### 6.4 Journal

- [ ] `/journal/` lists all non-draft articles, newest first
- [ ] Each article has its own URL `/journal/<slug>/`
- [ ] Article page renders Markdown with: paragraphs, blockquotes, inline images (with optional captions), headings, links, bold/italic, code
- [ ] Article reading panel: max-width 54rem, padding 4rem, line-height 1.75, font-size 1.1rem, body colour `#e7e3d6`
- [ ] Inline images extend slightly outside the text column with soft drop shadow
- [ ] Blockquotes: 3px cream left border, italic, cream text
- [ ] Article metadata strip: category · date · read time
- [ ] Back to Journal link at top of each article page

### 6.5 CMS

- [ ] `/admin/` loads Sveltia CMS UI
- [ ] Editor can log in with GitHub
- [ ] Editor can create a new journal entry: fill all fields, drag-drop a cover image, write Markdown body, save
- [ ] New draft is committed to `main` (or to a PR if editorial workflow enabled — optional)
- [ ] Astro rebuilds and deploys within ~60s of commit
- [ ] Drafts (`draft: true`) are excluded from production builds
- [ ] Editor can add a new photo to a portfolio category (upload image, add alt text)
- [ ] Editor can reorder photos within a category by drag-drop in the list widget
- [ ] Editor can add a new category with `id`, title, order, cover, photos array

### 6.6 Performance targets

- [ ] Lighthouse Performance ≥ 90 (mobile + desktop)
- [ ] Lighthouse SEO ≥ 95
- [ ] Lighthouse Accessibility ≥ 90
- [ ] First Contentful Paint ≤ 1.5s on 3G
- [ ] Total JavaScript on home page ≤ 100KB gzipped (three.js is heaviest — split via dynamic import)
- [ ] All photos served as AVIF with JPEG fallback via Astro `<Image />`

### 6.7 Accessibility

- [ ] All buttons and links have descriptive `aria-label` or visible text
- [ ] Keyboard navigation works for: nav buttons, menu overlay, lightbox, portfolio cards
- [ ] `prefers-reduced-motion` disables stagger animations and parallax effects
- [ ] Colour contrast meets WCAG AA on all text

---

## 7. Migration plan (ordered steps)

Each step should be a separate Git commit. **Do not skip ahead** — later steps depend on earlier ones.

### Step 1 — Scaffold Astro

- [ ] `npm create astro@latest` → choose: empty template, TypeScript "Strict", install deps
- [ ] Install `three`: `npm i three`
- [ ] Install Astro image deps if not bundled
- [ ] Verify `npm run dev` boots a blank page on `localhost:4321`
- [ ] Commit: "scaffold: empty Astro project"

### Step 2 — Migrate global styles

- [ ] Copy `style.css` → `src/styles/global.css`
- [ ] Import in `BaseLayout.astro` via `import '../styles/global.css'`
- [ ] Verify no syntax errors
- [ ] Commit: "styles: migrate global.css"

### Step 3 — Build `BaseLayout.astro`

- [ ] Move `<head>` content (meta, Google Fonts) from `index.html`
- [ ] Add `<slot />` for page content
- [ ] Include Nav, Loader, WaterCanvas, MenuOverlay, Lightbox as siblings
- [ ] Pass page props for `<title>`, body classes (`page-journal`, etc.)
- [ ] Commit: "layout: BaseLayout component"

### Step 4 — Port chrome components

Port these in order: `Loader`, `WaterCanvas`, `Nav`, `MenuOverlay`, `Lightbox`. For each:

- [ ] Copy HTML structure from `index.html` into a `.astro` component
- [ ] Move client JS to `src/scripts/<name>.ts`, import it via `<script>` tag inside the component
- [ ] Use TypeScript with permissive types if conversion is awkward — convert later
- [ ] Test in browser after each component is added
- [ ] Commit per component

### Step 5 — Port home page sections

Port these in order: `Hero`, `Manifesto`, `Portfolio`, `Process`. For each:

- [ ] Create `.astro` component
- [ ] Move HTML in
- [ ] Wire any client script
- [ ] Add the component to `src/pages/index.astro`
- [ ] Verify visual parity with current home page (open both in tabs, compare)
- [ ] Commit per component

### Step 6 — Migrate articles to content collection

- [ ] Create `src/content/config.ts` with the schema from §4.1
- [ ] For each existing `articles/*.md`:
  - [ ] Move to `src/content/journal/<slug>.md`
  - [ ] Add frontmatter pulled from `articles/articles.json`
- [ ] Delete `articles/articles.json` (now redundant)
- [ ] Commit: "content: migrate journal entries to content collection"

### Step 7 — Build journal pages

- [ ] Create `src/pages/journal/index.astro`: list of articles, sorted by date desc, filter out drafts
- [ ] Create `src/pages/journal/[slug].astro`: uses `getStaticPaths()` to generate one page per article
- [ ] Reuse `ArticleCard` component for list items
- [ ] Add "Back to Journal" link to article pages
- [ ] Delete old `journal.html` and `articles.js`
- [ ] Commit: "journal: per-article URLs via content collection"

### Step 8 — Migrate portfolio data

- [ ] Create `src/content/portfolio/{portrait,street,travel,event}.md` files
- [ ] Replace picsum URLs with real photos if available, otherwise keep picsum for now
- [ ] Update `Portfolio.astro` to read from `getCollection('portfolio')` instead of inline data
- [ ] Verify category cards + lightbox still work
- [ ] Commit: "portfolio: migrate to content collection"

### Step 9 — Set up Sveltia CMS

- [ ] Push the repo to GitHub (if not already)
- [ ] Create `public/admin/index.html` with the Sveltia bootstrap snippet (pin to a specific Sveltia version)
- [ ] Create `public/admin/config.yml` with the schema from §5.1
- [ ] Replace `<github-username>` placeholder in `config.yml`
- [ ] Set up GitHub OAuth app for the CMS (instructions: https://decapcms.org/docs/github-backend/ — Sveltia uses the same flow)
- [ ] Deploy preview to Cloudflare Pages or Netlify
- [ ] Verify `/admin/` loads and login works
- [ ] Verify creating a new journal entry from the UI commits to the repo
- [ ] Commit: "cms: Sveltia configuration"

### Step 10 — Optimise images

- [ ] Replace `<img>` with Astro `<Image />` everywhere except the water canvas
- [ ] Set widths appropriate to each context (e.g., hero 2400px, gallery thumbs 800px, lightbox 2000px)
- [ ] Enable AVIF + WebP outputs
- [ ] Compress source images (no source should exceed 3000px wide / 500KB)
- [ ] Run Lighthouse; verify Performance ≥ 90
- [ ] Commit: "perf: switch to Astro <Image />"

### Step 11 — Deploy

- [ ] Pick host: Cloudflare Pages (recommended) or Netlify
- [ ] Connect GitHub repo
- [ ] Build command: `npm run build`
- [ ] Output directory: `dist`
- [ ] Push to `main` → verify auto-deploy succeeds
- [ ] Map custom domain (optional, can defer)
- [ ] Commit: nothing — just deploy

### Step 12 — Clean up

- [ ] Delete old files from the root: `index.html`, `journal.html`, `style.css`, `script.js`, `portfolio.js`, `articles.js`, `menu.js`, `articles/`
- [ ] Update `README.md` with the new dev workflow
- [ ] Keep `MIGRATION.md` (this file) as historical reference
- [ ] Final commit: "cleanup: remove legacy HTML site"

---

## 8. Open questions for the user (resolve before Step 9)

These need the user's input before the CMS can go live. The migration can proceed up through Step 8 without them.

1. **GitHub username + repo name** for the CMS backend config.
2. **Domain name** for production (or "use the free Cloudflare/Netlify subdomain for now").
3. **Email address** for the menu overlay's mailto link (currently placeholder `hello@aiden.com`).
4. **Real Instagram / X handles** for the menu overlay socials (or remove those icons).

---

## 9. Acceptance test (run after Step 11)

A reviewer should be able to verify the migration succeeded by doing all of:

1. Visit the production URL → home page renders identical to the old site, all animations work.
2. Visit `/journal/` → all 3 articles listed.
3. Visit `/journal/tokyo-five-days/` → article renders, has unique URL, shareable.
4. Visit `/admin/` → Sveltia loads.
5. Log in with GitHub → access granted.
6. Create a new journal entry titled "Migration test" → save → commit appears in GitHub → site rebuilds → entry appears on `/journal/`.
7. Delete the test entry from GitHub → site rebuilds → entry disappears.
8. Run Lighthouse on the home page (mobile) → Performance ≥ 90, SEO ≥ 95.
9. Tab through the entire home page using only the keyboard → all interactive elements reachable.

If any of these fail, fix before considering the migration done.

---

## 10. Glossary

| Term | Meaning |
|---|---|
| **Content collection** | Astro's typed schema for a folder of Markdown / data files. Gives autocomplete and validation. |
| **Frontmatter** | The YAML block at the top of a Markdown file between `---` markers. |
| **Static generation** | Pre-rendering HTML at build time, not on request. |
| **Liquid glass** | The translucent-with-blur-and-rim aesthetic used on the nav and cards. Mimics Apple's "Liquid Glass" design language. |
| **Mask composite** | CSS feature that combines multiple `mask-image` gradients into one via `intersect` / `add` / etc. |
| **Sticky scroll section** | A tall section whose inner content is `position: sticky`, so it pins in the viewport while the section scrolls past. |

---

## 11. Reference links

- Astro docs: https://docs.astro.build
- Astro Content Collections: https://docs.astro.build/en/guides/content-collections/
- Sveltia CMS: https://github.com/sveltia/sveltia-cms
- Decap CMS config reference (Sveltia uses the same): https://decapcms.org/docs/configuration-options/
- Cloudflare Pages: https://pages.cloudflare.com
- Lighthouse: https://developer.chrome.com/docs/lighthouse/

---

## 12. Changelog

| Date | Change | Author |
|---|---|---|
| 2026-06-01 | Initial document | Claude (sonnet 4.6 / opus 4.7 session) |
