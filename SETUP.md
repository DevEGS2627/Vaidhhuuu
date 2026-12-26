# Our Little Love Story · Setup

The gift uses two independent source pages: `gift-ui/index.html` and `gift-ui/admin.html`. They are served through the PIN-protected Worker. It is already configured for your Supabase project with a **public publishable key**, not a service-role key.

## Finish the one-time online setup

1. In your Supabase project, open **SQL Editor**, choose **New query**, paste all of `supabase-setup.sql`, and click Run.
2. In **Authentication → Users**, select **Add user → Create new user**. Choose your own email and a strong password; confirm the email when creating the user. Do not share that password.
3. Copy the created user's UID (UUID). In SQL Editor, run:
   ```sql
   insert into public.gift_admins (user_id)
   values ('PASTE-YOUR-ADMIN-USER-UUID')
   on conflict do nothing;
   ```
4. Disable new public user sign-ups in Authentication settings. Sign in at the deployed site's `/admin.html`.
5. Edit the text, dates and timeline. Upload JPEG/PNG/WebP/GIF photographs (up to 8 MB each) and an audio file you have permission to share (up to 20 MB). Select **Publish changes online**.
6. Open the gift page in a second browser or phone and verify it displays your edits. Updates are fetched when the public page opens, focuses, or every 20 seconds while visible.

The local draft option is browser-only; export its JSON, sign in online, and import it when ready. The preview can display a local text draft before publishing. Local preview does not upload pending files.

## Privacy & security

The website and its bundled gift assets require the recipient PIN. Supabase itself remains a separate service with public-read database and media policies; these are not made private by the website PIN. Only publish photos and words you are comfortable sharing, and get permission from anyone pictured. The site's noindex directive discourages indexing but does not enforce privacy. Admin writes and media uploads require both an authenticated Supabase user and membership in `gift_admins`. Never expose service-role/secret keys. The browser stores admin session tokens only in session storage. Repeated uploads leave old files in storage; remove obsolete files from Storage when no longer referenced.

## Deploying elsewhere

Run `npm run build` to build the server Worker. For PIN protection, deploy it on a compatible Worker host with the D1 database, migration in `drizzle/`, and private runtime values `LOCK_OWNER_EMAIL` and `LOCK_PEPPER`; the Sites owner sign-in headers are a required hosting integration. Do not upload gift-ui as a public static folder if you need the PIN lock.


## Set the recipient PIN

Open the published website at `/lock-admin`, sign in with the ChatGPT account that owns the Site, enter a 4–8 digit PIN twice, and save. The site remains locked until this is done. Set a unique PIN; six or more digits is recommended. Changing the PIN ends previous unlock sessions. You can also use the lock control in the gift to lock your browser again. The PIN is hashed on the server and is not embedded in the front-end.
