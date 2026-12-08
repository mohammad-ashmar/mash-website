# M.ASH Website

Official website for **M.ASH** — *Your Vision. Our Code.* A static, dependency-free site presenting M.ASH's web development services, selected projects, process and contact options.

## Structure

```
index.html            Page markup (all sections)
css/style.css         Styles, design tokens and responsive rules
js/index.js           Navigation, project filters, contact form (WhatsApp hand-off)
assets/               Logo and project preview images
```

## Run locally

No build step. Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Adding a project

Copy an existing `<article class="project-card">` inside `.projects-grid` in `index.html` and set:

- `data-category` — one of `websites`, `landing-pages`, `e-commerce`, `full-stack` (matches the filter buttons)
- the preview image in `assets/` (16:10, ~1200×750 JPEG)
- title, description, technology tags and the live link
