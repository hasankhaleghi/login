# Login and dashboard

The site uses `form.html` for sign-in and registration. After a successful
sign-in, the user is redirected to `index.html`, where the dashboard loads their
username, role, and email from the `public.profiles` table.

## Supabase setup

1. Put the project's URL and **publishable** (or legacy `anon`) key in
   `supabase-config.js`. Never put a `service_role` or secret key in browser code.
2. Open the Supabase SQL Editor and run all statements in `supabase-setup.sql`.
   It creates the `profiles` table, protects it with Row Level Security, creates
   profiles for new Auth users, and backfills existing users.
3. If you do not want email confirmation, open Authentication settings for the
   Email provider and turn off **Confirm email**. This is a Supabase dashboard
   setting; it cannot be disabled by frontend code. Disabling it means users
   can sign up without proving they own the email address.
4. In Supabase Authentication URL Configuration, set the Site URL to
   `https://hasankhaleghi.github.io/login/`.
5. Add both `https://hasankhaleghi.github.io/login/` and
   `https://hasankhaleghi.github.io/login/form.html` to the allowed Redirect
   URLs list.
6. Publish the files from the repository root using GitHub Pages. The form URL
   is `https://hasankhaleghi.github.io/login/form.html`.

Username and role are collected during signup and copied from Auth metadata into
`public.profiles` by a database trigger. The role shown here is display
information only; do not use user-editable metadata to authorize access to
private data. The profile table allows users to read only their own row.