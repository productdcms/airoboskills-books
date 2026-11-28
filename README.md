# Bookstore Website

A responsive Next.js, TypeScript, and Tailwind CSS bookstore showcase featuring a 2-second delayed bookshelf reveal, seamless circular carousel with touch/keyboard support, dedicated two-page sample reader, purchase links, and server-side email delivery for enquiries and bulk orders.

## Quick Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   Update `.env.local` with:
   - `BOOKSTORE_ENQUIRY_EMAIL` — Destination inbox for all enquiries and bulk orders
   - `EMAIL_FROM` — Verified sender address (e.g. `"My Bookstore <noreply@yourdomain.com>"`)
   - Either **SMTP** credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`) or `RESEND_API_KEY`.

3. **Run locally**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Customizing Your Store, Books & Samples

All store branding and book catalog entries live in one editable file:

- **`src/data/catalog.ts`**
  - Edit `bookstoreConfig` to set your bookstore `name`, `heroSubtitle`, optional `announcement`, `logoUrl`, and `copyright`.
  - Edit `BOOKS_CATALOG` to replace the clearly labeled demo books with your own titles. Each book supports:
    - `id`: URL-safe slug
    - `title` & `author`
    - `cover`, `coverWidth`, `coverHeight`: Cover image path (e.g. in `public/covers/`) and original pixel dimensions so aspect ratios are preserved
    - `description` & optional `price`
    - `samplePages`: Tuple of `[page1Url, page2Url]` (only two pages are ever served; keep full manuscripts out of `public/`)
    - `purchaseUrl`: External or store checkout link. Leave `undefined` for titles that should display **Enquire to Purchase** instead.

### Adding Two-Page Samples Securely

- Demo sample pages are stored outside `public/` in `src/content/samples/<book-id>/page-1.svg` and `page-2.svg` and served strictly via `/api/books/[id]/sample?page=1|2`.
- You can replace those files, or point `samplePages` in `src/data/catalog.ts` to dedicated 2-page sample images or a 2-page sample PDF in `public/samples/`. Never place full manuscripts inside `public/`.

## Production Build

```bash
npm run typecheck
npm run build
npm start
```
