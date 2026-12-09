# Bhargavsinh Sisodiya Portfolio — V21.4 Corporate

**Released:** 8 December 2026

## What changed

- **Visual style:** Full redesign to clean Corporate aesthetic (navy / slate / gold accents).
- **Structure:** Three-portal system (Visitor / HR-Recruiter / Book-Publications-Reader) removed. Single unified site.
- **Chrome:** Shared `assets/partials/header.html` and `footer.html` loaded on every page via `site.js`.
- **Security:** Level-4 content protection (copy / right-click / select / common shortcuts blocked).
- **Content:** Text and substance preserved; presentation modernised.
- **Performance:** Minimal CSS/JS, no heavy frameworks, semantic HTML5.

## File structure

```
/
  index.html
  about.html
  vanshavali.html
  resume.html
  projects.html
  publications.html
  research.html
  archives.html
  blog.html
  contact.html
  sitemap.html
  changelog.html
  404.html
  assets/
    css/corporate.css
    css/protect-l4.css
    js/protect-l4.js
    js/site.js
    partials/header.html
    partials/footer.html
    images/brand/
  policies/
    privacy-policy.html
    terms-of-use.html
    copyright-policy.html
    disclaimer.html
    policy-center.html
```

## Local preview

Open `index.html` in a browser. Because header/footer are loaded via `fetch`, serve the folder with a local static server for full chrome (e.g. `npx serve .` or Python `http.server`).
