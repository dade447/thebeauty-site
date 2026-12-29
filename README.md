# The Beauty Midrand — `thebeauty.co.za` (Option 3: Warm Editorial Monochrome)

Branch: **`redesign/antigravity-warm-monochrome`**  
Zero-build static site built strictly from the independent design brief.

## Key Design Decisions
- **Warm Editorial Monochrome (`assets/css/site.css`)**: Tactile cotton paper (`#FAF9F6`), warm limestone (`#F2EFE9`), and deep soft ink (`#141312`) anchored directly around the official black-and-white logos (`images/logo-light.jpg` and `images/logo-dark.jpg`)—keeping UI chrome monochrome while honest daylight photography and nail lacquer shades bring natural warmth.
- **Instant First Paint & Editorial Hero**: Zero blocking preloader, featured circular brushstroke logo lockup (`images/logo-light.jpg`), bold editorial headline, prominent rotating 5.0 five-star seal (725 Fresha reviews) beside the hero photograph, live SAST status, and immediate Book CTA.
- **3-Column Scannable Discipline Triptych**: *Face & Skin*, *Body & Waxing*, and *Hands & Feet* are all immediately visible with starting prices and direct jump links to each menu category.
- **Single-Tab Default Menu (`assets/js/menu-data.js`, `assets/js/main.js`)**: Defaults to `Face & Brows` (6 treatments) to keep scroll length tight, while instant search, popular quick-chips, and a 1-click `All (56)` tab unlock all 56 live Fresha services and nail enhancement variants immediately.
- **Mobile-Conscious Performance (`assets/js/warm-canvas.js`)**: Subtle ambient light canvas runs **only on desktop (`>= 768px`)** and respects `prefers-reduced-motion`; zero custom cursor on touch devices; zero GSAP dependency needed for fast mobile loads.
- **Legible Wayfinding**: Lightly muted colour Google Map (`saturate(0.72)`) preserves Midrand road and landmark legibility alongside 1-tap address copy, directions, tap-to-call, and live `Africa/Johannesburg` hours.
