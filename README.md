# The Beauty Midrand — `thebeauty.co.za` (Atelier Redesign)

Branch: **`redesign/antigravity-atelier`**  
Zero-build static site ready for GitHub Pages. Edit the files and push.

## Architecture & Highlights
- **Editorial Visual System** (`assets/css/site.css`): Alternating warm silk alabaster (`#FBF8F3`), architectural travertine (`#F2EBE0`), deep obsidian espresso (`#110E0C`), and champagne gold (`#C5A059`), paired with `Anton`, `Cormorant Garamond` / `Bodoni Moda`, and `Outfit`.
- **Ambient WebGL Hero** (`assets/js/ambient-webgl.js`): Custom fragment shader rendering slow champagne-gold light caustics over obsidian espresso, responding smoothly to pointer movement and pausing automatically when off-screen.
- **Single-Source Treatment Catalog** (`assets/js/menu-data.js`): All 56 live Fresha treatments across 8 categories, ritual highlights, curated gel shades, and concierge pairing rules live in one file so prices and durations stay in sync everywhere.
- **Interactive UX** (`assets/js/main.js`):
  - **Interactive Gel Shade & Finish Studio**: 10 curated shades, 3 finishes (High-Gloss, Velvet Matte, Pearl Chrome), 3 silhouettes (Almond, Square, Coffin), and real-time pointer-tracked specular light.
  - **Searchable Treatment Ledger & Visit Builder**: Live search, category filters, and `+ Add` buttons that calculate total estimated duration and Rand total, generating a pre-filled WhatsApp ritual booking message or Fresha link.
  - **2-Step Ritual Concierge**: Recommends tailored treatment pairings based on available time and mood.
  - **Live SAST Salon Status**: Real-time open/closing/closed state in `Africa/Johannesburg` time with today's hours highlighted.
  - **Mobile Visit Occasion Composer**: Dynamic WhatsApp enquiries for home pamper sessions, bridal parties, and group events.
- **Bespoke Editorial Imagery & Official Logos** (`images/`): Five sunlit luxury editorial photographs (WebP + JPEG fallbacks) paired seamlessly with the original `images/logo-light.jpg` and `images/logo-dark.jpg`.

## File Map
```
index.html                   Full editorial page, modals, visit drawer & JSON-LD SEO
404.html                     Matching Atelier 404 page
assets/css/site.css          Complete design system & responsive layout
assets/js/ambient-webgl.js   Hero WebGL champagne caustic shader
assets/js/menu-data.js       All 56 live Fresha treatments, gel shades & concierge recommendations
assets/js/main.js            Interactive logic, Visit Builder, live hours & GSAP motion
assets/vendor/               Self-hosted GSAP 3.13 + ScrollTrigger
assets/fonts/                Self-hosted Anton, Bodoni Moda & Outfit webfonts
images/                      Official salon logos + 5 bespoke editorial images
```
