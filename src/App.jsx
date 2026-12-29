import { Suspense } from "react";
import { Routes, Route, useParams, Link } from "react-router-dom";
import Gallery from "./pages/Gallery";
import visualizations from "./visualizations/registry";
import { FONT } from "./fonts";

function VisualizationPage() {
  const { slug } = useParams();
  const viz = visualizations.find((v) => v.slug === slug);

  if (!viz) {
    return (
      <div style={{ padding: 40, fontFamily: FONT.text, color: "#3A4A5C" }}>
        <p>Visualization not found.</p>
        <Link to="/" style={{ color: "#2B5F8E" }}>← Back to gallery</Link>
      </div>
    );
  }

  if (viz.htmlPath) {
    return (
      <iframe
        src={viz.htmlPath}
        style={{
          width: "100vw",
          height: "100vh",
          border: "none",
          display: "block",
        }}
        title={viz.title}
      />
    );
  }

  const Component = viz.component;

  return (
    <Suspense fallback={null}>
      <Component />
    </Suspense>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Gallery />} />
      <Route path="/v/:slug" element={<VisualizationPage />} />
    </Routes>
  );
}
