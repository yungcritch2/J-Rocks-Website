# Backend notes

How the backend works, where each piece lives and what must stay true. Built on the same
pattern as the VOIDSZN store, cut down to what a custom-jewelry showcase needs: no cart,
no payments, no books.

## What it is

One Next.js app. The public pages, the admin at `/admin`, the customer account pages and the
API routes are the same codebase and the same deploy. Everything is kept in one Postgres
database. Email (Resend) is optional.

| Area | Where | What it does |
| --- | --- | --- |
| Database | `src/db/index.ts`, `src/db/queries/*`, `migrations/*.sql` | One connection, one query file per concern. Plain SQL through `postgres`. |
| Database setting | `src/db/url.mjs` | Reads `DATABASE_URL`, or the names Vercel may use instead (`POSTGRES_URL`, `<PREFIX>_DATABASE_URL`, `<PREFIX>_POSTGRES_URL`). |
| Migrations | `scripts/migrate.mjs` | Runs any new `.sql` in `migrations/` before every build. To change the database, add `0002_*.sql`; never edit an applied file. |
| Inquiry form | `src/components/ContactForm.tsx` -> `POST /api/inquiries` | Saves the inquiry and up to 4 photos, then emails the owner and the customer. |
| Admin | `src/app/admin/(panel)/*`, actions in `(panel)/actions.ts` | Overview, Inquiries, Customers, Pop-ups, Subscribers, Settings. |
| Admin sign-in | `src/lib/auth/admin.ts`, `src/app/admin/auth-actions.ts` | Password + session cookie. First account through the one-time setup link. |
| Customer accounts | `src/app/account/*`, `src/lib/auth/customer.ts` | Sign up, sign in, see own inquiries and their status, edit details. |
| Pop-ups | `src/components/SitePopup.tsx`, `PopupCard.tsx`, `GET /api/popup`, `POST /api/subscribe` | Made and switched on/off in the admin. Two kinds: collect emails, or announcement. |
| Password reset | `src/lib/auth/reset-actions.ts` | Emailed link, one use, one hour. Needs email set up. |
| Email | `src/lib/email.ts` | Resend over HTTP. Off unless `RESEND_API_KEY` and `EMAIL_FROM` are set. |
| Rate limits | `src/lib/rate-limit.ts` | Counted in Postgres per connection, keys hashed. |
| Business details | `src/lib/site-config.ts` | Name, contact email, time zone. |
| Form choices | `src/lib/inquiry-options.ts` | Piece types, budgets, timelines, statuses: one list for the form, the server and the admin. |

## Rules that must stay true

- **Every admin page and every admin action starts with `requireAdmin()`.** The admin API
  routes (`/api/admin/*`) check `getAdmin()` and answer 404 to anyone else.
- **Passwords are scrypt hashes.** Session cookies hold a random token; the database holds
  only its SHA-256 hash. Cookies are `httpOnly`, `SameSite=Lax`, and `Secure` in production.
- **A customer session is never an admin session.** Separate cookies (`jr_session`,
  `jr_admin`) and separate tables.
- **The setup link works once.** `createFirstAdmin` inserts only when the `admins` table is
  empty, in one statement.
- **Nothing from the browser is trusted.** Every input is checked with zod on the server.
  Photo types are read from the file's bytes. Pop-up button links must start with `/` or
  `https://`.
- **Public endpoints that write take a rate limit first**: inquiries 5/hour, pop-up sign-ups
  10/hour, account sign-ups 5/hour, sign-in 10 per 15 minutes per connection and per email,
  reset requests 5/hour. Each also has a hidden field that only bots fill in.
- **Answers don't reveal who has an account**, except sign-up, which has to say an email is
  taken. Reset requests and pop-up sign-ups answer the same either way.
- **Customers see status, never notes.** `admin_notes` is only read by admin pages.
- **An inquiry is linked to an account only when it was sent while signed in.** Sign-up does
  not adopt older inquiries with the same email, because the email isn't verified and that
  would show one person's inquiries to whoever signs up with their address.
- **Side effects never break the request.** Emails are sent after the response
  (`after()`), with a timeout, and failures are logged without customer details.
- **Photos are admin-only.** They live in the database (`inquiry_images`) and are served only
  through `/api/admin/inquiries/[id]/images/[imageId]`.
- **Pop-ups stay out of the way**: never on `/contact`, `/account`, `/privacy` or `/admin`.

## Things left out on purpose

No payments, cart, orders or accounting. No second sign-in step (authenticator app) for the
admin: add it before the admin holds anything more sensitive than contact details. No
email-address verification at customer sign-up. No sending of campaigns to subscribers: the
list can be downloaded as a spreadsheet; any email sent to it needs an unsubscribe link and a
postal address. No bot check beyond the hidden field and rate limits (Cloudflare Turnstile is
the next step if spam shows up).

## If the owner is locked out

With email set up: "Forgot your password?" on `/admin/sign-in`. Without it: in the database
host's SQL editor run `delete from admins;` then open `/admin/setup?code=<ADMIN_SETUP_CODE>`
again. Inquiries and customers are untouched.

## Testing locally

```bash
cp .env.example .env.local   # set DATABASE_URL to a local or test Postgres, and ADMIN_SETUP_CODE
npm run db:migrate
npm run dev
# then open http://localhost:3000/admin/setup?code=<ADMIN_SETUP_CODE>
```
