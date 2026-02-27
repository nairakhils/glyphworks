# Glyphworks

Interactive visualizations built with React + Vite.

Live site: https://glyphworks.vercel.app/

## What this project is

Glyphworks is a small gallery-style site for explorable explanations.

Current visualization:
- **How Floating Point Works** (`/v/floating-point`)

The app has:
- A gallery route (`/`) that lists visualizations.
- A dynamic visualization route (`/v/:slug`) that loads each entry from a registry.

## Tech stack

- React 19
- React Router
- Vite
- ESLint
- Vercel (SPA rewrite config in `vercel.json`)

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Start the dev server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

4. Preview the production build:

```bash
npm run preview
```

5. Lint:

```bash
npm run lint
```

## Project structure

```txt
src/
  App.jsx                       # Routes: / and /v/:slug
  pages/
    Gallery.jsx                 # Gallery UI
  visualizations/
    registry.js                 # Visualization metadata + loaders
    floating-point/
      index.jsx                 # Current React visualization
```

## Adding a new visualization

Edit `src/visualizations/registry.js` and add a new entry.

### React component visualization

```js
{
  slug: "my-topic",
  title: "My Topic",
  subtitle: "Short description",
  chapter: "04 — Category",
  component: lazy(() => import("./my-topic")),
}
```

Then create:

```txt
src/visualizations/my-topic/index.jsx
```

### Standalone HTML visualization

If you want to embed a plain HTML artifact, use `htmlPath`:

```js
{
  slug: "my-static-viz",
  title: "My Static Viz",
  subtitle: "Short description",
  chapter: "05 — Category",
  htmlPath: "/viz/my-static-viz/index.html",
}
```

Place the HTML file in:

```txt
public/viz/my-static-viz/index.html
```

## Deployment notes

- `vercel.json` rewrites all routes to `index.html`, so direct visits to routes like `/v/floating-point` work in production.
