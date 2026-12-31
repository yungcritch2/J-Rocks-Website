# Turning on the backend

This adds four things to the J Rock's website:

1. **The inquiry form now saves.** Every submission, with the customer's photos, lands in your admin.
2. **An admin at `yourdomain.com/admin`** where you see inquiries and customers and control pop-ups.
3. **Customer accounts** at `/account`: people can sign up and follow their inquiry.
4. **Pop-ups** you create and switch on or off from the admin.

It takes about 15 minutes. You need the GitHub repo and wherever the site is hosted (these
steps assume Vercel).

## 1. Add the files

Unzip `jrocks-backend.zip`. It has the same folders as the repo. Copy everything in it into the
repo on the `claude/jewelry-website-build-FzhnI` branch, replacing files when asked, then commit
and push.

- On github.com: open the branch, **Add file -> Upload files**, drag in the *contents* of the
  unzipped folder (the `src`, `migrations`, `scripts`, `docs` folders and the loose files), commit.
- Or hand `jrocks-backend.patch` to whoever (or whichever Claude session) pushes to the repo:
  `git apply jrocks-backend.patch`, then `npm install`, commit, push.

Nothing is deleted. Nine existing files are replaced: `package.json`, `package-lock.json`,
`next.config.ts`, `.gitignore`, `CLAUDE.md`, `src/app/layout.tsx`, `src/components/Navbar.tsx`,
`src/components/Footer.tsx` and `src/components/ContactForm.tsx`. Everything else is new.

Two of the files start with a dot (`.gitignore`, `.env.example`) and may be hidden on your
computer. The site works without them; the patch route includes them.

## 2. Create the database (free)

In Vercel: open the project -> **Storage** -> **Create Database** -> **Neon (Postgres)** -> free
plan -> connect it to the project. Vercel adds `DATABASE_URL` for you.

(Not on Vercel? Make a free database at neon.tech and copy its *pooled* connection string.)

## 3. Add the settings

Vercel -> project -> **Settings -> Environment Variables**. Add:

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Already there if you used Vercel Storage. Otherwise paste the connection string. |
| `ADMIN_SETUP_CODE` | A long random string you make up, 16+ characters. Letters and numbers only. |
| `SITE_URL` | Your site address, like `https://yourdomain.com` (no slash at the end). |

Then **Deployments -> Redeploy**. The tables are created automatically during the build.

## 4. Create your admin account

Open `https://yourdomain.com/admin/setup?code=` followed by your `ADMIN_SETUP_CODE`.
Enter your name, email and a password (10+ characters). That link works **once**. From then on
you sign in at `https://yourdomain.com/admin`.

## 5. Check it works

1. Fill in the form on the Contact page with a photo attached.
2. Open `/admin` -> **Inquiries**. It should be there, photo included.
3. **Pop-ups -> New pop-up**, tick "Switched on", create it, then open the home page in a
   private window. It appears after a few seconds.

## 6. Optional but recommended: email

Without this everything is still saved in the admin, but you aren't emailed when an inquiry
comes in and "forgot password" links can't be sent.

1. Make a free account at resend.com and verify your domain there (it walks you through adding
   DNS records).
2. Add three more environment variables and redeploy:

| Name | Value |
| --- | --- |
| `RESEND_API_KEY` | The API key from Resend |
| `EMAIL_FROM` | `J Rock's <hello@yourdomain.com>` (must be on the verified domain) |
| `NOTIFY_EMAIL` | Where new-inquiry alerts go, e.g. `jrocks.custom@gmail.com` |

**Settings** in the admin shows whether the database and email are connected.

## Good to know

- **Locked out and email isn't set up?** In Neon's SQL editor run `delete from admins;` and use
  the setup link from step 4 again. Nothing else is lost.
- **Another person needs admin access?** Settings -> "Who can sign in to the admin".
- **The Privacy page** (`/privacy`) is starter text describing what the site collects. Read it
  and change anything that doesn't match how you run the business.
- **Subscribers** from pop-ups can be downloaded as a spreadsheet. Any email you send that list
  has to include a way to unsubscribe.
- Developer notes are in `docs/backend-notes.md`.
