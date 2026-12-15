# LoganStaub.github.io
Personal portfolio site: projects, resume, and contact info. Information Systems student at BYU's Marriott School, focused on data analytics and healthcare IS. Hosted on GitHub Pages.

## Structure
Plain HTML, CSS and JavaScript. No build step and no dependencies.

| Path | What it is |
| --- | --- |
| `index.html` | Home: hero, 01 Work (bento), 02 About, 03 Contact |
| `projects.html` | SRCA case study and smaller builds |
| `resume.html` | Experience, education and skills |
| `contact.html` | Redirects to `index.html#contact` (keeps old links working) |
| `404.html` | Shown by GitHub Pages for missing pages |
| `css/site.css` | All styles. Design tokens (colors, type scale, spacing, radii, motion) are at the top in `:root` |
| `js/site.js` | Menu drawer (arrow button), scroll-driven 3D wave background, active nav, scroll reveal, carousel, ERD tabs, copy buttons |
| `fonts/` | Self-hosted Inter, JetBrains Mono, Space Mono and Unbounded (OFL) |
| `_parked/` | Pieces taken off the site to rework later (not published: GitHub Pages skips folders starting with `_`) |
| `TODO.md` | Content still needed. Search the HTML for `TODO(content)` |

## Changing the look
- **Colors:** one mid-tone slate theme in `:root`, including the four menu drawer layers (`--drawer-*`). Keep text and accent at 4.5:1 contrast or better against the backgrounds.
- **Waves:** a 3D grid of dots and lines drawn on a canvas by `js/site.js`. Tune `ROWS`, `DX` (dot spacing), `CAM` (camera height), the `height()` sine mix and `RGB` (dot color). The waves move only while the page scrolls, and not at all with reduced motion turned on.
- **Type sizes:** `--fs-*`. **Spacing:** `--sp-*`. **Corners:** `--r`, `--r-sm`. **Motion:** `--dur-*` and `--ease-*`.

## Checking performance and accessibility
1. Serve the folder locally: `python3 -m http.server 8000`
2. In Chrome, open `http://localhost:8000`, then DevTools → **Lighthouse** → run for Mobile and Desktop.
3. Or check the live site at https://pagespeed.web.dev with `https://loganstaub.github.io`.

Last check (Dec 2026, local server): Performance 98–100, Accessibility 100, Best Practices 100, SEO 100 on every page; axe found no issues in light or dark at 375px and 1280px.
