import { Link } from "react-router-dom";
import visualizations from "../visualizations/registry";

const COLORS = {
  bg: "#F5F0E8",
  bgAlt: "#EDE7DB",
  ink: "#1B2838",
  inkLight: "#3A4A5C",
  inkFaint: "#8A95A3",
  blue: "#2B5F8E",
  blueFaint: "#C8D8E8",
  gridLine: "#D5CFC3",
};

const FONT = {
  mono: "'DM Mono', 'Courier New', monospace",
  serif: "'Instrument Serif', 'Georgia', serif",
};

export default function Gallery() {
  return (
    <div style={{ backgroundColor: COLORS.bg, minHeight: "100vh", padding: "60px 0" }}>
      <div style={{ maxWidth: 740, margin: "0 auto", padding: "0 30px" }}>
        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <div style={{
            fontFamily: FONT.mono,
            fontSize: 11,
            color: COLORS.inkFaint,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 12,
          }}>
            Glyphwork
          </div>
          <h1 style={{
            fontFamily: FONT.serif,
            fontSize: 42,
            fontWeight: 400,
            color: COLORS.ink,
            margin: 0,
            lineHeight: 1.1,
            fontStyle: "italic",
            letterSpacing: -1,
          }}>
            Interactive Visualizations
          </h1>
          <p style={{
            fontFamily: FONT.serif,
            fontSize: 18,
            color: COLORS.inkLight,
            marginTop: 12,
            lineHeight: 1.6,
            maxWidth: 500,
          }}>
            A collection of explorable explanations for ideas
            that benefit from seeing, not just reading.
          </p>
        </div>

        {/* Grid */}
        <div style={{ borderTop: `1px solid ${COLORS.gridLine}`, paddingTop: 32 }}>
          {visualizations.map((viz) => (
            <Link
              key={viz.slug}
              to={`/v/${viz.slug}`}
              style={{ textDecoration: "none", color: "inherit", display: "block" }}
            >
              <div
                style={{
                  backgroundColor: COLORS.bgAlt,
                  border: `1px solid ${COLORS.gridLine}`,
                  borderRadius: 8,
                  padding: "28px 32px",
                  marginBottom: 16,
                  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = COLORS.blue;
                  e.currentTarget.style.boxShadow = `0 2px 12px rgba(43, 95, 142, 0.08)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.gridLine;
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{
                  fontFamily: FONT.mono,
                  fontSize: 10,
                  color: COLORS.inkFaint,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  marginBottom: 8,
                }}>
                  {viz.chapter}
                </div>
                <div style={{
                  fontFamily: FONT.serif,
                  fontSize: 26,
                  fontWeight: 400,
                  color: COLORS.ink,
                  fontStyle: "italic",
                  letterSpacing: -0.5,
                  marginBottom: 6,
                }}>
                  {viz.title}
                </div>
                <div style={{
                  fontFamily: FONT.serif,
                  fontSize: 15,
                  color: COLORS.inkLight,
                  lineHeight: 1.5,
                }}>
                  {viz.subtitle}
                </div>
                <div style={{
                  fontFamily: FONT.mono,
                  fontSize: 11,
                  color: COLORS.blue,
                  marginTop: 16,
                  letterSpacing: 0.5,
                }}>
                  Explore →
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
