# FTL WEAR — Design System

## Brand Identity
- **Brand**: FTL WEAR — premium football & streetwear
- **Logo**: Gold crown + FTL monogram on dark forest green (use /logo.png)
- **Tagline**: Premium Futebol & Streetwear

## Color Palette
```css
--color-primary: #0B2F21;       /* Dark Forest Green — dominant background */
--color-secondary: #D4AF37;     /* Luxury Gold — CTAs, accents, highlights */
--color-white: #FFFFFF;
--color-black: #000000;
--color-gray-dark: #111111;
--color-gray-mid: #222222;
--color-gray-light: #333333;
--color-surface: #0d3525;       /* Slightly lighter green for cards */
--color-surface-2: #0f3d2b;    /* Hover states */
--color-gold-dark: #b8962e;     /* Darker gold for hover */
--color-gold-light: #e8c85a;    /* Light gold for text on dark */
--color-red: #E53E3E;           /* Error / sale badges */
--color-text-muted: #8a9e92;    /* Muted green-gray text */
```

## Typography
- **Display/Headings**: Montserrat — bold, extrabold, black weights
- **Body**: Inter — regular, medium, semibold
- **Scale**:
  - Hero: 72-96px / Montserrat Black
  - Section titles: 40-56px / Montserrat ExtraBold
  - Card titles: 18-24px / Montserrat Bold
  - Body: 14-16px / Inter Regular
  - Labels/badges: 11-12px / Montserrat SemiBold uppercase
- **Import**: Google Fonts — Montserrat (400,600,700,800,900) + Inter (300,400,500,600)

## Visual Style
- **Aesthetic**: Premium minimalist sportswear — Nike/Adidas/JD Sports energy
- **Feel**: Editorial, dark, luxury streetwear
- **Reference**: Full-bleed imagery, bold overlapping text, strong grid
- Backgrounds: Deep forest green with subtle noise texture
- Cards: Slightly lighter green surfaces, gold borders on hover
- Badges: Gold pill labels, red for sale/hot

## Layout
- **Grid**: 12-column, max-width 1440px, generous gutters (24-40px)
- **Mobile-first**: Breakpoints sm(640) md(768) lg(1024) xl(1280) 2xl(1440)
- **Spacing scale**: 4px base (Tailwind defaults)
- **Nav**: Fixed, blur backdrop, height 72px
- **Hero**: Full-viewport, full-bleed image bg, massive Montserrat headline
- **Section pattern**: Dark bg, gold section label, bold heading, content grid
- Asymmetric layouts — offset grids, overlapping elements, editorial feel

## Components
### Navbar
- Fixed top, backdrop-blur, bg-primary/90
- Logo left, nav links center, icons (search/cart/account) right
- Cart badge in gold
- Mobile: hamburger menu, full-screen overlay

### Product Card
- Dark surface, image top (aspect 3:4), info below
- Club badge overlay top-left
- Sale/New badge top-right (gold/red pill)
- Product name Montserrat bold, price Inter
- PIX price in gold, smaller
- Quick add to cart on hover
- Border: transparent → gold on hover
- Smooth transition all 300ms

### Hero Section
- Full viewport height
- Full-bleed background image (dark overlay gradient)
- Large Montserrat Black headline with gold accent word
- Subtitle Inter, muted
- Two CTAs: primary (gold bg, black text) + secondary (outline gold)
- Scroll indicator bottom

### Buttons
- Primary: bg-[#D4AF37] text-black font-bold uppercase tracking-wider hover:bg-[#b8962e]
- Secondary: border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10
- Ghost: text-white hover:text-[#D4AF37]
- Danger: bg-red-600 text-white

### Badges
- New: bg-[#D4AF37] text-black
- Sale: bg-red-600 text-white
- Hot: bg-orange-500 text-white
- Esgotado: bg-gray-600 text-white

## Motion
- Page transitions: fade + slight translateY (0 → -8px) 300ms ease
- Card hover: translateY(-4px) + shadow + gold border 300ms
- Hero text: staggered reveal, each line slides up 60ms apart
- Buttons: scale(0.97) on click
- Images: scale(1.05) on card hover
- Skeleton loading: pulse animation in dark green tones

## Icons
- lucide-react throughout
- WhatsApp: custom SVG or react-icons/fa

## Forms
- Input: bg-[#0d3525] border-[#1a4a32] text-white focus:border-[#D4AF37] rounded-lg
- Label: text-[#8a9e92] text-sm Montserrat uppercase tracking-wider
- Error: text-red-400

## Admin Panel
- Same dark green base
- Sidebar: bg-[#0B2F21] with gold active states
- Cards: bg-[#0d3525] with subtle border
- Charts: gold + green color scheme
- Tables: striped dark rows

## WhatsApp Button
- Fixed bottom-right
- Circular, green (#25D366), gold icon ring
- Pulse animation
- Opens wa.me link
