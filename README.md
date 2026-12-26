# Ayengee Labs Web Portal & Google Play Compliance Site

This repository hosts the official website, engineering services showcase, product pages, and legal/privacy policies for **Ayengee Labs** (Nagpur, Maharashtra, India), deployed on GitHub Pages.

- **Live Website**: [https://ayengeelabs.github.io](https://ayengeelabs.github.io)
- **Support**: `support.ayengee@gmail.com` | **Inquiries & Hire Us**: `ayengee@gmail.com`

---

## Site & Google Play Console Mapping

| Resource | Path | Purpose |
| :--- | :--- | :--- |
| **Company Portal & Hire Us** | `index.html` | Developer profile, philosophy, products, 6 engineering services |
| **Contact & Support** | `contact.html` | Support URL, Hire Us CTA & Nagpur registered office address |
| **Pomo-One (Launching Soon)** | `apps/pomoone.html` | Flagship Play Store app page (`com.pomoone.app`) |
| **Pomo-One Privacy Policy** | `privacy/pomoone.html` | Play Console Privacy Policy |
| **Pomo-One Terms & Conditions** | `terms/pomoone.html` | App Terms & Conditions (Nagpur, Maharashtra jurisdiction) |
| **Telepath (Under Dev)** | `apps/telepath.html` | Product page, FAQ & pricing preview |
| **Telepath User Guide** | `guide/telepath.html` | Full user guide & manual |
| **Telepath Privacy Policy** | `privacy/telepath.html` | Play Console Privacy Policy |
| **Telepath Terms of Service** | `terms/telepath.html` | App Terms of Service (Nagpur, Maharashtra jurisdiction) |
| **FortressFi (Under Dev)** | `apps/fortressfi.html` | Product overview & architecture |
| **FortressFi Privacy Policy** | `privacy/fortressfi.html` | Play Console Privacy Policy |
| **Fitrep (Under Dev)** | `apps/fitrep.html` | Product preview |
| **myca (Under Dev / Eduplay)** | `apps/myca.html` | CA Intermediate revision platform preview |
| **Eduplay (EdTech Sub-Branch)** | `apps/eduplay.html` | Educational applications division |
| **Eduplay Privacy Policy** | `privacy/eduplay.html` | Families Policy / COPPA Privacy Policy |
| **404 Error Page** | `404.html` | Fallback error page |
| **Web App Manifest** | `site.webmanifest` | PWA icons & metadata |

---

## Brand & Theme System
- **Logo Assets** (`assets/brand/`): True cropped, bicubic-resampled transparent PNGs derived from `assets/Company_assets/logo/512_clean.png` (`logo-32.png`, `logo-64.png`, `logo-128.png`, `logo-512.png`).
- **4-Mood Theme Switcher** (`assets/brand/theme.css`, `assets/brand/theme.js`): Site-wide CSS-variable theme switcher (`Warm Slate & Oatmeal` default, `Minimalist Cool Frost`, `Warm Editorial Sand`, `Midnight Obsidian`) persisted via `localStorage` with logo-matched cyan/azure brand accents.
- **Tech Stack**: Semantic HTML5, Tailwind CSS CDN, zero build step.
