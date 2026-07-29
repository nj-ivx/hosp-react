# Feras Company Medical Portal — React Version

Same portal, same Supabase backend, rebuilt with React + Vite + React Router.
Every page from the vanilla version has an equivalent here:

| Vanilla page      | React route |
|--------------------|-------------|
| auth.html           | `/auth`     |
| index.html          | `/` (dashboard) |
| form.html            | `/intake`   |
| appointment.html    | `/book`     |

Same features carried over: EN/AR language toggle with RTL, dark/light theme,
role-based dashboard (admin/patient), Our Doctors & Our Hospitals management,
appointment booking with hospital → doctor cascading select, admin appointment
status management, and the Chatbase widget.

## Setup

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173/hosp/` (the `/hosp/` base path matches your
GitHub Pages URL — see `vite.config.js` if you ever move the repo).

Supabase credentials are already filled in `src/lib/supabaseClient.js`.

## Deploying to GitHub Pages

This project ships with a one-command deploy using the `gh-pages` package,
which builds the app and pushes the output to a `gh-pages` branch.

```bash
npm run deploy
```

Then, one-time only: in your `hosp` repo → **Settings → Pages**, set the
source branch to `gh-pages` (instead of `main`). After that, every
`npm run deploy` updates the live site.

**Important:** this replaces how the site is served — your old vanilla
`.html`/`.js`/`.css` files can stay on `main` for reference, but Pages will
now serve from the `gh-pages` branch instead. If you'd rather keep serving
from `main` directly, you can instead run `npm run build`, then manually
copy everything from the generated `dist/` folder into your repo root and
commit/push as usual — just make sure to remove the old `auth.html`,
`index.html`, etc. first so nothing conflicts.

## Project structure

```
src/
  lib/
    supabaseClient.js   Supabase client + getUserRole()
    i18n.js             EN/AR dictionary (ported from i18n.js)
  context/
    AuthContext.jsx      session + role, via Supabase auth state
    ThemeContext.jsx      dark/light, persisted to localStorage
    LangContext.jsx        EN/AR, persisted to localStorage, sets dir=rtl
  components/
    Nav.jsx, Logo.jsx, VitalLine.jsx, ProtectedRoute.jsx
    OverviewPanel.jsx      "About this portal" section
    HospitalsSection.jsx   Our Hospitals (admin CRUD + public view)
    DoctorsSection.jsx     Our Doctors (admin CRUD + public view)
    AdminView.jsx           stats, patient table, appointment management
    PatientView.jsx        overview stats, my appointments
  pages/
    AuthPage.jsx, Dashboard.jsx, IntakeForm.jsx, AppointmentForm.jsx
  App.jsx    routes (HashRouter — required for GitHub Pages static hosting)
  styles.css  full design system, ported + consolidated from the vanilla version
```

## Notes

- Uses `HashRouter` (URLs look like `/hosp/#/book`) instead of `BrowserRouter`
  because GitHub Pages has no server-side rewrite rule — a real path like
  `/hosp/book` would 404 on refresh. Hash routes always resolve to
  `index.html` first, then React Router takes over.
- The Supabase `user_roles` row is created server-side by the Postgres
  trigger you already set up (`handle_new_user`) — no client-side insert
  needed on signup, same as the vanilla version's final fix.
- RLS policies are unchanged — same `patients`, `user_roles`, `appointments`,
  `doctors`, `hospitals` tables and policies you already created.
# hosp-react
# hosp-react
