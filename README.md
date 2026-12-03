# Shoonyansh Engineering & Technology — Production Static Website

A zero-dependency, semantic HTML5 and modular CSS static corporate website built for technical SEO, accessibility, and fast Core Web Vitals.

## Folder Structure

```text
ShoonWeb/
├── index.html                  # Home page
├── 404.html                    # Custom 404 error page (noindex)
├── robots.txt                  # Search engine crawl directives
├── sitemap.xml                 # Canonical XML sitemap (19 URLs)
├── llms.txt                    # AI search discovery summary
├── site.webmanifest            # Web app manifest
├── vercel.json / .htaccess     # Security, cache & clean URL headers
├── about/index.html            # Corporate profile, values, team practices, FAQ
├── services/
│   ├── index.html              # Services directory & integration matrix
│   ├── embedded-systems/
│   ├── electronics-solutions/
│   ├── electrical-solutions/
│   ├── industrial-automation/
│   ├── iot-solutions/
│   ├── web-mobile-apps/
│   └── technology-consulting/
├── portfolio/index.html        # Filterable engineering case studies
├── careers/index.html          # Engineering tracks & culture
├── blog/
│   ├── index.html              # Technical journal hub
│   ├── industrial-protocol-selection-modbus-can-mqtt/
│   ├── plc-scada-modernization-uptime/
│   └── emi-emc-pcb-design-guidelines/
├── contact/index.html          # Project scoping RFQ form & channels
├── privacy-policy/index.html
├── terms-and-conditions/index.html
├── assets/
│   ├── css/                    # Modular design tokens, reset, layout & components
│   ├── js/                     # Deferred progressive enhancement interactions
│   ├── icons/                  # Vector favicon
│   └── images/                 # Self-hosted, JPEG-optimized local assets
└── scripts/
    └── validate-seo.mjs        # Automated SEO, link & JSON-LD audit script
```

## SEO & Performance Highlights
- **Zero CSS Runtime Bloat**: Replaces browser-side Tailwind CDN compilation with modular static stylesheets (`tokens.css`, `base.css`, `layout.css`, `components.css`).
- **Complete Structured Data**: JSON-LD `@graph` blocks (`Organization`, `WebSite`, `AboutPage`, `Service`, `BlogPosting`, `ContactPage`, `FAQPage`, `BreadcrumbList`).
- **Core Web Vitals Safe**: Explicit `width` & `height` on all `<img>` tags, `fetchpriority="high"` on hero LCP images, `loading="lazy"` below the fold, and self-hosted inline SVGs instead of heavy icon fonts.
- **Portability**: Relative internal paths resolve properly under `file://`, subdirectory mounts, and custom domains while canonical tags and `sitemap.xml` enforce `https://www.shoonyansh.com/...`.

## Validation & Local Preview

Run the automated SEO & link audit:
```powershell
node scripts/validate-seo.mjs
```

Preview locally over HTTP (or open `index.html` directly):
```powershell
npx serve .
```

## Before Going Live
- Update `https://www.shoonyansh.com` in `<link rel="canonical">`, Open Graph URLs, JSON-LD, `robots.txt`, and `sitemap.xml` if deploying to a different production domain.
- Connect the Contact form (`contact/index.html`) to your backend endpoint or form provider (`action="..."`).

