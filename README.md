# M.ASH Website

Official website for **M.ASH** — *Your Vision. Our Code.* A static site with no build step presenting M.ASH's services, selected work, studio principles, process and contact options.

Live: https://mash-dev.mashdevs.workers.dev/ (Cloudflare Worker `mash-dev`, deployed by Workers Builds on every push to `main`).

## Structure

```
index.html            Page markup (all sections, SEO meta, JSON-LD)
404.html              Not-found page (wired via wrangler.jsonc)
css/style.css         Design tokens, layout, components, motion
js/index.js           Header, mobile menu, scroll reveals, filters, contact form
js/motion.js          Scroll- and pointer-linked motion (GSAP); optional layer
js/vendor/            Self-hosted GSAP 3.15.1 + ScrollTrigger
fonts/                Self-hosted variable fonts (Unbounded, Instrument Sans — SIL OFL)
assets/img/           Optimised AVIF/WebP images used by the page
assets/               Original source images, OG image
_headers              Cache + security headers for Cloudflare static assets
robots.txt, sitemap.xml, favicon.svg, apple-touch-icon.png
```

## Design system (summary)

- **Concept — "Source → Render":** the logo is a self-closing tag `<M.ASH/>`; lime brackets frame the hero, purple and cyan appear only as syntax colours.
- **Colour tokens:** `--ink #0D0F17`, `--lime #B8FF3B` (primary), `--purple #A855F7` / `--cyan #00E5FF` (syntax + ambient only).
- **Type:** Unbounded (display) + Instrument Sans (body).
- **Motion:** two easings (`--ease-out`, `--ease-io`), three durations. The hero entrance is pure CSS; scroll reveals are added by JS (`.motion-ready`), so content is always visible without JavaScript. Everything respects `prefers-reduced-motion`.

## Run locally

No build step. Serve the folder:

```bash
npx serve .
```

## Adding a project

Copy an existing `<article class="case">` inside `[data-cases]` in `index.html` and set:

- `data-category` — one of `websites`, `landing-pages`, `e-commerce`, `full-stack`. Category filter buttons appear automatically once projects span two or more categories.
- `data-launched` — the project's launch date (first production deployment), `YYYY-MM-DD`. Projects are sorted newest first by this date automatically; undated projects go last.
- `style="--stage: #hex"` — a colour from the client's own brand, used as the soft glow behind the device.
- Device frame: `device--phone` for portrait/mobile screenshots, `device--browser` (plus `case--wide` on the article) for 16:10 desktop screenshots.
- Images: put the original in `assets/`, then export AVIF + WebP variants to `assets/img/` (phone: 420/600/840 wide; desktop: 720/1440 wide) and keep `width`/`height` on the `<img>`.
- Title, type, description, the `case-meta` rows and the live link (both the stage link and the "Visit the live site" link).
