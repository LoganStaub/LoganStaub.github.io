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
| `js/site.js` | Active nav, scroll reveal, carousel, ERD tabs, copy buttons |
| `fonts/` | Self-hosted Inter, JetBrains Mono, Space Mono and Unbounded (OFL) |
| `TODO.md` | Content still needed. Search the HTML for `TODO(content)` |

## Changing the look
- **Colors:** there is one theme; edit the color values in `:root`. Keep text and accent at 4.5:1 contrast or better against the backgrounds and tints.
- **Display font:** `--font-display` (name, headings, nav brand) is Space Mono. To preview Unbounded instead, open any page with `?font=unbounded`; your browser remembers it until you open a page with `?font=mono`. Visitors always get Space Mono. Remove the preview (the inline script in each page head and the `data-font` rule in `site.css`) once a font is picked.
- **Type sizes:** `--fs-*`. **Spacing:** `--sp-*`. **Corners:** `--r`, `--r-sm`. **Motion:** `--dur-*` and `--ease-*`.

## Checking performance and accessibility
1. Serve the folder locally: `python3 -m http.server 8000`
2. In Chrome, open `http://localhost:8000`, then DevTools → **Lighthouse** → run for Mobile and Desktop.
3. Or check the live site at https://pagespeed.web.dev with `https://loganstaub.github.io`.

Last check (Dec 2026, local server): Performance 98–100, Accessibility 100, Best Practices 100, SEO 100 on every page; axe found no issues in light or dark at 375px and 1280px.
