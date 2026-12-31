# J Rock's Custom Jewelry: Website

Repository: https://github.com/yungcritch2/J-Rocks-Website
Working branch: `claude/jewelry-website-build-FzhnI`

## What the website is

A marketing and portfolio site for J Rock's Custom Jewelry, a custom jewelry studio. It shows
finished pieces, explains how a custom order works, and invites visitors to start their own piece.
It is a custom-service site, not an online store: there is no cart, checkout, or pricing.

**Based on:** the owner's original brief for a clean, modern luxury look. That means a white marble
theme, lots of whitespace, charcoal and soft gray, restrained gold accents, and subtle animation.
Avoid neon, flashy gradients, dark "streetwear" styling, and ecommerce clutter.

**Voice:** luxurious, confident, personal, concise. The owner is personally involved in every piece.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4 (theme colors are in `src/app/globals.css`; there is no `tailwind.config` file)
- Framer Motion for animation
- Google Fonts loaded in `src/app/layout.tsx`: Cormorant Garamond (headings, `font-heading`) and Inter (body)
- No backend, database, or environment variables. Every page is static.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # run before every push
npm run lint
```

## Pages

| Route | Main file | Contents |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Hero, Custom Categories, How It Works, Featured Pieces, Why Choose J Rock's, testimonials, call to action |
| `/gallery` | `src/app/gallery/GalleryContent.tsx` | Pieces with filter tabs and a click-to-enlarge popup |
| `/process` | `src/app/process/ProcessContent.tsx` | Five ordering steps and typical timelines |
| `/about` | `src/app/about/AboutContent.tsx` | The owner's story and values |
| `/contact` | `src/app/contact/ContactContent.tsx` | Inquiry form, contact details, social links |

Each inner route's `page.tsx` holds its SEO metadata. Homepage and default metadata is in
`src/app/layout.tsx`. Shared components are in `src/components/`.

## Common edits

- **Add a gallery piece:** put the photo in `public/`, then add
  `{ title, category, image: "/File Name.jpg" }` to `allPieces` in `GalleryContent.tsx`. File names
  must match exactly, including spaces (`7CT Tennis Bracelet .png` has a space before `.png`).
- **Homepage Featured Pieces:** `galleryItems` in `src/app/page.tsx`. The owner wants this kept at six.
- **Gallery tabs:** `filters` in `GalleryContent.tsx`. A category missing from this list is also hidden from "All".
- **Email and phone:** in both `Footer.tsx` and `ContactContent.tsx`.
- **Instagram:** `src/components/InstagramLink.tsx`, used in the footer and on the contact page.

## What has been done

- Built all five pages, the shared components, responsive layouts, and basic SEO.
- Hero: marble photo background, slow gold shimmer, light grain, tagline "Designed around your story.
  Crafted to last forever.", main button with a "View Gallery" text link below it.
- Category cards: frosted-glass style, hover lift, custom ring and gemstone pendant icons.
- Added the owner's photos of eight pieces: three pendants, three rings, one pair of earrings, one bracelet.
- Added an Earrings gallery tab.
- Rewrote the category, How It Works, and Why Choose copy; added the owner's own story to About.
- Set the contact email to jrocks.custom@gmail.com and linked Instagram (@jrocks.jewelry).

## Owner decisions to keep

- Chains are hidden for now. The gallery entries are still in the code; add `"Chains"` back to `filters` to
  restore them. The homepage chain card and the form's chain option were deleted, so recover those from git history.
- Custom Bracelets is not a homepage category card, but bracelets stay in the gallery and form.
- Social links are Instagram and TikTok only.
- The pendant icon stays solid; the ring icon stays a thin outline.
- Large original photos are left uncompressed.
- "Expert handcrafted construction" was removed from the Production step and may be replaced.
- "Timeless Craftsmanship" was removed from the About values for now. Its text was: "Our artisans combine
  traditional techniques with modern precision. The result is jewelry that looks stunning today and holds
  its beauty for generations."

## Before launch

- [ ] **The inquiry form does not send or save anything.** `ContactForm.tsx` only shows a thank-you popup. The owner has postponed connecting it.
- [ ] The inspiration image upload box is visual only.
- [ ] **Testimonials are made-up placeholders** under a subtitle that says "Real experiences from real clients". Replace them with real reviews or remove the section.
- [ ] The phone number (555) 123-4567 is a placeholder.
- [ ] TikTok links go nowhere (`#`).
- [ ] Two gallery cards have no photo: Gold Cuff Bracelet and Charm Link Bracelet.
- [ ] The photo beside the About story is a gray placeholder.
- [ ] SEO descriptions and keywords still mention chains and do not mention earrings.
- [ ] The footer copyright line is missing a space after the year.
- [ ] Confirm the claims on timelines, 24-hour replies, free consultations, and ethically sourced diamonds.
