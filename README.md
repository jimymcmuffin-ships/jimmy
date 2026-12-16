# Bohannon Service Company LLC — Static Website

Multi-page static website for **Bohannon Service Company LLC** (Duncanville, TX — serving North Texas), built with plain semantic HTML, Tailwind CSS, self-hosted fonts (`Barlow Condensed` and `Plus Jakarta Sans`), and lightweight TypeScript bundled with Vite.

## Pages

- `/` (`index.html`) — Home
- `/services/` (`services/index.html`) — Services
- `/maintenance-plans/` (`maintenance-plans/index.html`) — Maintenance Plans
- `/service-area/` (`service-area/index.html`) — Service Area (Dallas, Denton, Bedford, Grand Prairie)
- `/about/` (`about/index.html`) — About
- `/contact/` (`contact/index.html`) — Contact & Book

## Owner Setup: Form Endpoint

1. Create a free Formspree form configured to deliver submissions to `bohannonservice@gmail.com`.
2. Open `src/utils/booking.ts` and replace `YOUR_FORMSPREE_FORM_ID` in `FORM_CONFIG.endpoint`:

```ts
export const FORM_CONFIG = {
  endpoint: 'https://formspree.io/f/YOUR_FORMSPREE_FORM_ID',
  ...
};
```

The form includes a hidden honeypot field (`_gotcha`) in addition to Formspree's built-in spam protection.

## Owner Checklist: Placeholders to Fill In or Confirm

1. **Form Endpoint (`src/utils/booking.ts`)**: Replace `YOUR_FORMSPREE_FORM_ID` in `FORM_CONFIG.endpoint` with your real Formspree form URL pointing to `bohannonservice@gmail.com`.
2. **Logo & Favicon (`public/assets/logo.png`, `public/assets/logo-horizontal.png`, `public/favicon.ico`, `public/favicon.svg`, `public/apple-touch-icon.png`)**: Replace the placeholder star-emblem files with your new final logo (do not use the old logo that mentions Arlington), and regenerate the favicon if needed.
3. **Texas License Number (all pages)**: Confirm `TACLB75588E` is accurate before launch.
4. **Maintenance Plans (`maintenance-plans/index.html`)**: Confirm specific plan inclusions, seasonal visit schedule, and any pricing/terms you want published.
5. **About Page (`about/index.html`)**: Fill in `[Owner Name Placeholder]`, the company story placeholder, and replace `[Owner & Team Photos Placeholder]` with real photos.
6. **Services Page (`services/index.html`)**: Optionally replace the `Owner Photo Placeholder` card with real installation/technician photos.

## Local Development & Build

```bash
npm install
npm run dev      # Starts local dev server on port 3000
npm run lint     # Type-checks TypeScript
npm run build    # Builds static output into dist/
```

Run unit tests for booking validation and submission logic:

```bash
npx --yes tsx --test src/utils/booking.test.ts
```

## Deploying (HTTPS)

Every deployment target builds with `npm run build` and publishes the `dist/` directory. Attach `bohannonservicecompany.com` in your host's custom domain settings to enable automatic HTTPS.

### Vercel

1. Import the repository in Vercel.
2. Framework Preset: **Vite** (or **Other**).
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add domain `bohannonservicecompany.com` in **Project Settings -> Domains**.

### Netlify

1. Import the repository in Netlify.
2. Build Command: `npm run build`
3. Publish Directory: `dist`
4. Add domain `bohannonservicecompany.com` in **Domain management** and enable HTTPS (Let's Encrypt).

### Cloudflare Pages

1. Connect the repository in Cloudflare Pages.
2. Build Command: `npm run build`
3. Build Output Directory: `dist`
4. Add custom domain `bohannonservicecompany.com` (HTTPS is provisioned automatically).
