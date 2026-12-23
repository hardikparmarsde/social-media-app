# LinkSphere

A social app for sharing what you're building: posts with photos and #tags, threaded comments, likes, follows, a following feed and notifications. Sign in with Google or with email.

**Live:** https://linksphere-social.vercel.app · **API:** [hardikparmarsde/social-media-api](https://github.com/hardikparmarsde/social-media-api)

| Light | Dark |
| --- | --- |
| ![Feed, light theme](docs/feed-light.png) | ![Feed, dark theme](docs/feed-dark.png) |
| ![Profile](docs/profile-light.png) | ![Post with comments](docs/post-dark.png) |

<p align="center">
  <img src="docs/mobile-feed-light.png" width="260" alt="Feed on a phone, light theme">
  <img src="docs/mobile-feed-dark.png" width="260" alt="Feed on a phone, dark theme">
</p>

## What you can do

- **Sign up in one click with Google**, or with email and password. New accounts pick a username (checked live, with suggestions), add a photo and bio, then follow a few people.
- **Post** text and a photo up to 10 MB (pick, drag in or paste). Photos upload straight from the browser to Cloudinary. `#tags`, `@mentions` and links become clickable. Edit or delete your own posts.
- **Read** an endless feed: *For you* (everyone) or *Following*. Every post has its own page with threaded replies.
- **Like and follow** with instant feedback; the change is undone if the server says no.
- **Get notified** when someone likes, comments, replies or follows. The bell shows the unread count.
- **Search** people and posts, browse trending tags, and see who to follow.
- **Look around without an account.** Liking or posting asks you to sign in and brings you back afterwards.
- Light and dark themes, a phone layout with a bottom menu, keyboard-friendly dialogs and visible focus rings.

## Tech

| | |
| --- | --- |
| App | React 19, TypeScript, Vite, React Router 7 |
| Data | TanStack Query 5: infinite lists, cache updates, optimistic likes and follows |
| Forms | react-hook-form + Zod |
| UI | Tailwind CSS 4, lucide icons, sonner toasts, native `<dialog>` |
| Sign-in | Google Identity Services (`@react-oauth/google`); the API checks the Google token and sets an httpOnly cookie |
| Tests | Vitest + Testing Library (units), Playwright (whole app against the real API) |
| CI | GitHub Actions: types, lint, unit tests, build |

**How the parts fit.** The app always calls `/api/...` on its own domain. In development Vite forwards those calls to the API; in production a Vercel rewrite does. Because the browser only ever talks to one site, the session cookie stays first-party and `SameSite=Lax`, and no token is kept in JavaScript or `localStorage`.

Pages other than the home feed load on demand, so the first visit downloads less.

## Run it

You need Node 22 and the API repo next to this one:

```
Projects/
  social-media-api/
  social-media-app/   <- this repo
```

```bash
# 1. API with an in-memory database and demo data (no MongoDB to install)
cd social-media-api && npm install && npm run dev:memory

# 2. This app, in a second terminal
cd social-media-app && npm install && npm run dev
```

Open http://localhost:5173 and press **Try the demo account** on the sign-in page.

### Google sign-in (optional)

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type *Web application*.
2. Under *Authorized JavaScript origins* add `http://localhost:5173` and your live domain.
3. Copy `.env.example` to `.env.local` and set `VITE_GOOGLE_CLIENT_ID`. Give the API the same ID as `GOOGLE_CLIENT_ID`.

Without the ID the Google button is simply hidden and email sign-in still works.

## Tests

```bash
npm test            # unit tests
npm run test:e2e    # starts the API and the app, then runs the browser tests
npm run typecheck && npm run lint
```

The browser tests sign up a new person, go through onboarding, post, comment, open a tag, sign in with the demo account, like a post, and check that visitors are asked to sign in.

To refresh the pictures in `docs/`: `SCREENSHOTS=1 npx playwright test screenshots`.

## Deploy (Vercel)

- Framework preset **Vite**, build `npm run build`, output `dist`.
- Environment variable: `VITE_GOOGLE_CLIENT_ID`.
- `vercel.json` sends `/api/*` to the API (`social-media-api-flame.vercel.app`) and every other path to the app. Change that address there if the API moves.

## License

MIT
