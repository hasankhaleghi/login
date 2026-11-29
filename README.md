# Login and dashboard

The site uses `form.html` for sign-in and registration. After a successful
sign-in, the user is redirected to `index.html`, where the dashboard loads their
username, role, and email from Supabase Auth.

## Supabase setup

1. Put the project's URL and **publishable** (or legacy `anon`) key in
   `supabase-config.js`. Never put a `service_role` or secret key in browser code.
2. In Supabase Authentication URL Configuration, set the Site URL to
   `https://hasankhaleghi.github.io/login/`.
3. Keep that site URL in the allowed Redirect URLs list as well.
4. Publish the files from the repository root using GitHub Pages. The form URL
   is `https://hasankhaleghi.github.io/login/form.html`.

Username and role are stored as Supabase Auth user metadata. The role shown here
is display information only; do not use user-editable metadata to authorize
access to private data. Protect database data with Row Level Security policies.