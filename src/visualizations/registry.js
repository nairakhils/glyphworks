import { lazy } from "react";

// React component visualizations use `component` (lazy-loaded).
// Standalone HTML visualizations use `htmlPath` (served from public/viz/).
const visualizations = [
  {
    slug: "floating-point",
    title: "How Floating Point Works",
    subtitle: "32 bits of beautiful approximation",
    chapter: "03 — Numbers",
    component: lazy(() => import("./floating-point")),
  },
];

export default visualizations;
