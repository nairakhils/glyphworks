import { useState, useEffect, useRef } from "react";

const COLORS = {
  bg: "#F5F0E8",
  bgAlt: "#EDE7DB",
  ink: "#1B2838",
  inkLight: "#3A4A5C",
  inkFaint: "#8A95A3",
  blue: "#2B5F8E",
  blueLight: "#4A7FAE",
  blueFaint: "#C8D8E8",
  sign: "#8B3A3A",
  signLight: "#C45A5A",
  signFaint: "#E8C8C8",
  exponent: "#2B5F8E",
  exponentLight: "#4A7FAE",
  exponentFaint: "#C8D8E8",
  mantissa: "#3A6B4A",
  mantissaLight: "#5A9B6A",
  mantissaFaint: "#C8E0D0",
  gridLine: "#D5CFC3",
  annotationLine: "#B0A898",
};

const FONT = {
  mono: "'DM Mono', 'Courier New', monospace",
  serif: "'Instrument Serif', 'Georgia', serif",
  display: "'DM Mono', monospace",
};

// IEEE 754 single precision helpers
function floatToBits(f) {
  const buf = new ArrayBuffer(4);
  new Float32Array(buf)[0] = f;
  const bits = new Uint32Array(buf)[0];
  return bits;
}

function getBitArray(bits) {
  const arr = [];
  for (let i = 31; i >= 0; i--) {
    arr.push((bits >> i) & 1);
  }
  return arr;
}

function bitsToFloat(bitArray) {
  let bits = 0;
  for (let i = 0; i < 32; i++) {
    bits = (bits << 1) | bitArray[i];
  }
  const buf = new ArrayBuffer(4);
  new Uint32Array(buf)[0] = bits >>> 0;
  return new Float32Array(buf)[0];
}

function formatFloat(f) {
  if (Object.is(f, -0)) return "-0";
  if (f === Infinity) return "∞";
  if (f === -Infinity) return "-∞";
  if (isNaN(f)) return "NaN";
  if (Math.abs(f) >= 1e6 || (Math.abs(f) < 0.001 && f !== 0)) {
    return f.toExponential(4);
  }
  return f.toPrecision(7).replace(/\.?0+$/, "");
}

// --- COMPONENTS ---

function BitCell({ value, index, color, colorLight, colorFaint, onClick, label, isFirst, isLast }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 28,
        height: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONT.mono,
        fontSize: 15,
        fontWeight: 500,
        color: value ? "#F5F0E8" : color,
        backgroundColor: value ? color : hovered ? colorFaint : "transparent",
        border: `1.5px solid ${hovered ? colorLight : color}`,
        borderRadius: isFirst && isLast ? 4 : isFirst ? "4px 0 0 4px" : isLast ? "0 4px 4px 0" : 0,
        borderRight: isLast ? `1.5px solid ${hovered ? colorLight : color}` : "none",
        cursor: "pointer",
        transition: "all 0.15s ease",
        userSelect: "none",
        position: "relative",
      }}
    >
      {value}
      {label && (
        <span style={{
          position: "absolute",
          bottom: -18,
          fontSize: 9,
          color: COLORS.inkFaint,
          fontFamily: FONT.mono,
          whiteSpace: "nowrap",
        }}>{label}</span>
      )}
    </div>
  );
}

function AnnotationLine({ x1, y1, x2, y2, label, labelX, labelY, dashed }) {
  return (
    <g>
      <line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={COLORS.annotationLine}
        strokeWidth={1}
        strokeDasharray={dashed ? "3,3" : "none"}
      />
      {label && (
        <text
          x={labelX || x2} y={labelY || y2}
          fill={COLORS.inkLight}
          fontFamily={FONT.mono}
          fontSize={10}
          textAnchor="middle"
        >
          {label}
        </text>
      )}
    </g>
  );
}

function SectionHeader({ number, title }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "baseline",
      gap: 12,
      marginBottom: 16,
      marginTop: 48,
    }}>
      <span style={{
        fontFamily: FONT.mono,
        fontSize: 13,
        color: COLORS.inkFaint,
        letterSpacing: 1,
      }}>{number}</span>
      <h2 style={{
        fontFamily: FONT.serif,
        fontSize: 28,
        fontWeight: 400,
        color: COLORS.ink,
        margin: 0,
        fontStyle: "italic",
        letterSpacing: -0.5,
      }}>{title}</h2>
    </div>
  );
}

function NumberLineViz({ currentValue }) {
  const width = 680;
  const height = 120;
  const margin = { left: 40, right: 40 };
  const lineY = 50;
  const usableWidth = width - margin.left - margin.right;

  // Show representable floats in a small range
  const rangeMin = 0;
  const rangeMax = 4;

  // Generate representable floats in [0, 4]
  const representable = [];
  for (let exp = -3; exp <= 2; exp++) {
    const base = Math.pow(2, exp);
    const step = Math.pow(2, exp - 23);
    for (let m = 0; m < Math.pow(2, 23); m++) {
      const val = base + m * step;
      if (val >= rangeMin && val <= rangeMax) {
        representable.push(val);
      }
      if (val > rangeMax) break;
    }
  }
  // Also add 0
  representable.unshift(0);

  const toX = (v) => margin.left + (v / rangeMax) * usableWidth;

  // Sample every Nth float to avoid overdraw
  const maxTicks = 200;
  const step = Math.max(1, Math.floor(representable.length / maxTicks));
  const sampled = representable.filter((_, i) => i % step === 0);

  // Power of 2 markers
  const powers = [0.25, 0.5, 1, 2, 4];

  return (
    <svg width={width} height={height} style={{ display: "block", margin: "0 auto" }}>
      {/* Main line */}
      <line x1={margin.left} y1={lineY} x2={width - margin.right} y2={lineY}
        stroke={COLORS.ink} strokeWidth={1.5} />

      {/* Tick marks for representable floats */}
      {sampled.map((v, i) => (
        <line key={i}
          x1={toX(v)} y1={lineY - 6} x2={toX(v)} y2={lineY + 6}
          stroke={COLORS.blue} strokeWidth={0.7} opacity={0.5}
        />
      ))}

      {/* Power of 2 markers */}
      {powers.map((p) => (
        <g key={p}>
          <line x1={toX(p)} y1={lineY - 12} x2={toX(p)} y2={lineY + 12}
            stroke={COLORS.ink} strokeWidth={1.5} />
          <text x={toX(p)} y={lineY + 28}
            fill={COLORS.ink} fontFamily={FONT.mono} fontSize={11}
            textAnchor="middle">{p}</text>
        </g>
      ))}

      {/* Density brackets */}
      {[0.5, 1, 2].map((p, i) => {
        const x1 = toX(p);
        const x2 = toX(p * 2);
        const bracketY = lineY - 24 - i * 2;
        return (
          <g key={p}>
            <line x1={x1} y1={bracketY} x2={x2} y2={bracketY}
              stroke={COLORS.exponentLight} strokeWidth={1} />
            <line x1={x1} y1={bracketY} x2={x1} y2={bracketY + 5}
              stroke={COLORS.exponentLight} strokeWidth={1} />
            <line x1={x2} y1={bracketY} x2={x2} y2={bracketY + 5}
              stroke={COLORS.exponentLight} strokeWidth={1} />
            <text x={(x1 + x2) / 2} y={bracketY - 5}
              fill={COLORS.exponentLight} fontFamily={FONT.mono} fontSize={9}
              textAnchor="middle">
              {`2²³ values`}
            </text>
          </g>
        );
      })}

      {/* Current value indicator */}
      {currentValue >= rangeMin && currentValue <= rangeMax && isFinite(currentValue) && (
        <g>
          <line x1={toX(currentValue)} y1={lineY + 14} x2={toX(currentValue)} y2={lineY + 40}
            stroke={COLORS.sign} strokeWidth={1.5} />
          <circle cx={toX(currentValue)} cy={lineY} r={4}
            fill={COLORS.sign} />
          <text x={toX(currentValue)} y={lineY + 52}
            fill={COLORS.sign} fontFamily={FONT.mono} fontSize={10}
            textAnchor="middle" fontWeight="500">
            {formatFloat(currentValue)}
          </text>
        </g>
      )}

      {/* Arrow at far left */}
      <text x={margin.left - 8} y={lineY + 4}
        fill={COLORS.ink} fontFamily={FONT.serif} fontSize={14}
        textAnchor="end">0</text>

      {/* Label */}
      <text x={width / 2} y={height - 4}
        fill={COLORS.inkFaint} fontFamily={FONT.mono} fontSize={9}
        textAnchor="middle" letterSpacing={1}>
        REPRESENTABLE FLOATS IN [0, 4] — NOTICE THE GAPS WIDENING
      </text>
    </svg>
  );
}

function FormulaDisplay({ sign, exponent, mantissa }) {
  const signVal = sign;
  const expVal = parseInt(exponent.join(""), 2);
  const biasedExp = expVal - 127;

  // Calculate mantissa fraction
  let mantissaFrac = 1;
  for (let i = 0; i < mantissa.length; i++) {
    mantissaFrac += mantissa[i] * Math.pow(2, -(i + 1));
  }

  const isSubnormal = expVal === 0;
  const isSpecial = expVal === 255;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      fontFamily: FONT.serif,
      fontSize: 20,
      color: COLORS.ink,
      padding: "20px 0",
      flexWrap: "wrap",
    }}>
      <span style={{ color: COLORS.sign, fontFamily: FONT.mono, fontSize: 16 }}>
        (−1)<sup>{signVal}</sup>
      </span>
      <span style={{ color: COLORS.inkFaint, fontSize: 18 }}>×</span>
      <span style={{ color: COLORS.exponent, fontFamily: FONT.mono, fontSize: 16 }}>
        2<sup style={{ fontSize: 12 }}>{isSubnormal ? "−126" : `${expVal}−127`}</sup>
      </span>
      <span style={{ color: COLORS.inkFaint, fontSize: 18 }}>×</span>
      <span style={{ color: COLORS.mantissa, fontFamily: FONT.mono, fontSize: 16 }}>
        {isSubnormal ? "0" : "1"}.mantissa
      </span>

      <div style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginTop: 8,
      }}>
        <span style={{ color: COLORS.inkFaint, fontFamily: FONT.mono, fontSize: 13 }}>=</span>
        <span style={{ color: COLORS.sign, fontFamily: FONT.mono, fontSize: 14 }}>
          {signVal === 0 ? "+1" : "−1"}
        </span>
        <span style={{ color: COLORS.inkFaint, fontSize: 14 }}>×</span>
        <span style={{ color: COLORS.exponent, fontFamily: FONT.mono, fontSize: 14 }}>
          {isSpecial ? (mantissa.some(b => b) ? "NaN" : "∞") : Math.pow(2, isSubnormal ? -126 : biasedExp).toExponential(2)}
        </span>
        <span style={{ color: COLORS.inkFaint, fontSize: 14 }}>×</span>
        <span style={{ color: COLORS.mantissa, fontFamily: FONT.mono, fontSize: 14 }}>
          {mantissaFrac.toFixed(6)}
        </span>
      </div>
    </div>
  );
}

function PrecisionDiagram() {
  const width = 680;
  const height = 180;
  const margin = { left: 50, right: 50 };

  const ranges = [
    { exp: -2, label: "2⁻²", start: 0.25, end: 0.5 },
    { exp: -1, label: "2⁻¹", start: 0.5, end: 1 },
    { exp: 0, label: "2⁰", start: 1, end: 2 },
    { exp: 1, label: "2¹", start: 2, end: 4 },
    { exp: 2, label: "2²", start: 4, end: 8 },
    { exp: 3, label: "2³", start: 8, end: 16 },
  ];

  const barHeight = 24;
  const barGap = 6;
  const startY = 20;
  const barWidth = (width - margin.left - margin.right) / ranges.length;

  return (
    <svg width={width} height={height} style={{ display: "block", margin: "0 auto" }}>
      {ranges.map((r, i) => {
        const x = margin.left + i * barWidth;
        const tickCount = 8;
        const gap = Math.pow(2, r.exp - 23);

        return (
          <g key={i}>
            {/* Range bar */}
            <rect x={x + 2} y={startY} width={barWidth - 4} height={barHeight}
              fill={COLORS.exponentFaint}
              stroke={COLORS.exponent}
              strokeWidth={1}
              rx={3}
            />

            {/* Tick marks inside bar representing spacing */}
            {Array.from({ length: tickCount + 1 }, (_, t) => (
              <line key={t}
                x1={x + 2 + t * ((barWidth - 4) / tickCount)}
                y1={startY}
                x2={x + 2 + t * ((barWidth - 4) / tickCount)}
                y2={startY + barHeight}
                stroke={COLORS.exponent}
                strokeWidth={t === 0 || t === tickCount ? 1 : 0.5}
                opacity={t === 0 || t === tickCount ? 1 : 0.4}
              />
            ))}

            {/* Exponent label */}
            <text x={x + barWidth / 2} y={startY + barHeight + 18}
              fill={COLORS.ink} fontFamily={FONT.mono} fontSize={11}
              textAnchor="middle">{r.label}</text>

            {/* Range label */}
            <text x={x + barWidth / 2} y={startY + barHeight + 32}
              fill={COLORS.inkFaint} fontFamily={FONT.mono} fontSize={9}
              textAnchor="middle">[{r.start}, {r.end})</text>

            {/* Gap size */}
            <text x={x + barWidth / 2} y={startY - 8}
              fill={COLORS.exponentLight} fontFamily={FONT.mono} fontSize={9}
              textAnchor="middle">gap: {gap.toExponential(0)}</text>
          </g>
        );
      })}

      {/* Arrow showing increasing gaps */}
      <line x1={margin.left + 20} y1={startY + barHeight + 52}
        x2={width - margin.right - 20} y2={startY + barHeight + 52}
        stroke={COLORS.inkFaint} strokeWidth={1}
        markerEnd="url(#arrowhead)" />
      <defs>
        <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={COLORS.inkFaint} />
        </marker>
      </defs>
      <text x={width / 2} y={startY + barHeight + 66}
        fill={COLORS.inkFaint} fontFamily={FONT.mono} fontSize={9}
        textAnchor="middle" letterSpacing={1.5}>
        GAPS DOUBLE WITH EACH POWER OF 2
      </text>
    </svg>
  );
}

export default function FloatingPointIllustration() {
  const [bits, setBits] = useState(() => getBitArray(floatToBits(6.625)));

  const sign = bits.slice(0, 1);
  const exponent = bits.slice(1, 9);
  const mantissa = bits.slice(9, 32);
  const currentValue = bitsToFloat(bits);

  const toggleBit = (index) => {
    const newBits = [...bits];
    newBits[index] = newBits[index] === 0 ? 1 : 0;
    setBits(newBits);
  };

  const presets = [
    { label: "6.625", value: 6.625 },
    { label: "0.1", value: 0.1 },
    { label: "1.0", value: 1.0 },
    { label: "−0", value: -0 },
    { label: "∞", value: Infinity },
    { label: "π", value: Math.PI },
  ];

  return (
    <div style={{
      backgroundColor: COLORS.bg,
      minHeight: "100vh",
      padding: "40px 0",
    }}>
      <div style={{
        maxWidth: 740,
        margin: "0 auto",
        padding: "0 30px",
      }}>
        {/* Header */}
        <div style={{
          borderBottom: `1px solid ${COLORS.gridLine}`,
          paddingBottom: 24,
          marginBottom: 8,
        }}>
          <div style={{
            fontFamily: FONT.mono,
            fontSize: 11,
            color: COLORS.inkFaint,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 12,
          }}>
            Chapter 03 — Numbers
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
            How Floating Point Works
          </h1>
          <p style={{
            fontFamily: FONT.serif,
            fontSize: 18,
            color: COLORS.inkLight,
            marginTop: 12,
            lineHeight: 1.6,
            maxWidth: 540,
          }}>
            Every number your computer stores is an approximation. Here's how
            32 bits encode the vast range from 0.000000001 to 340,000,000,000,000,000,000,000,000,000,000,000,000.
          </p>
        </div>

        {/* SECTION 01: ANATOMY */}
        <SectionHeader number="01" title="The Anatomy of a Float" />

        <p style={{
          fontFamily: FONT.serif,
          fontSize: 16,
          color: COLORS.inkLight,
          lineHeight: 1.7,
          marginBottom: 24,
        }}>
          A 32-bit floating point number is split into three fields. The{" "}
          <span style={{ color: COLORS.sign, fontWeight: 500, fontFamily: FONT.mono, fontSize: 14 }}>sign bit</span>{" "}
          determines positive or negative. The{" "}
          <span style={{ color: COLORS.exponent, fontWeight: 500, fontFamily: FONT.mono, fontSize: 14 }}>exponent</span>{" "}
          sets the scale — how big or small the number is. And the{" "}
          <span style={{ color: COLORS.mantissa, fontWeight: 500, fontFamily: FONT.mono, fontSize: 14 }}>mantissa</span>{" "}
          (or significand) holds the precision — the actual digits of the number.
        </p>

        <p style={{
          fontFamily: FONT.mono,
          fontSize: 11,
          color: COLORS.inkFaint,
          marginBottom: 8,
          letterSpacing: 1,
        }}>
          CLICK ANY BIT TO TOGGLE IT
        </p>

        {/* Bit display */}
        <div style={{
          backgroundColor: COLORS.bgAlt,
          borderRadius: 8,
          padding: "28px 24px 44px",
          border: `1px solid ${COLORS.gridLine}`,
        }}>
          {/* Bit labels */}
          <div style={{ display: "flex", gap: 0, marginBottom: 6, justifyContent: "center" }}>
            <div style={{
              width: 28,
              textAlign: "center",
              fontFamily: FONT.mono,
              fontSize: 9,
              color: COLORS.sign,
              fontWeight: 500,
              letterSpacing: 0.5,
            }}>S</div>
            <div style={{
              width: 28 * 8,
              textAlign: "center",
              fontFamily: FONT.mono,
              fontSize: 9,
              color: COLORS.exponent,
              fontWeight: 500,
              letterSpacing: 0.5,
            }}>EXPONENT</div>
            <div style={{
              width: 28 * 23,
              textAlign: "center",
              fontFamily: FONT.mono,
              fontSize: 9,
              color: COLORS.mantissa,
              fontWeight: 500,
              letterSpacing: 0.5,
            }}>MANTISSA (SIGNIFICAND)</div>
          </div>

          {/* Bits */}
          <div style={{ display: "flex", gap: 0, justifyContent: "center" }}>
            {/* Sign bit */}
            <BitCell
              value={bits[0]}
              index={0}
              color={COLORS.sign}
              colorLight={COLORS.signLight}
              colorFaint={COLORS.signFaint}
              onClick={() => toggleBit(0)}
              isFirst={true}
              isLast={true}
            />
            <div style={{ width: 6 }} />
            {/* Exponent bits */}
            {bits.slice(1, 9).map((b, i) => (
              <BitCell
                key={i + 1}
                value={b}
                index={i + 1}
                color={COLORS.exponent}
                colorLight={COLORS.exponentLight}
                colorFaint={COLORS.exponentFaint}
                onClick={() => toggleBit(i + 1)}
                isFirst={i === 0}
                isLast={i === 7}
              />
            ))}
            <div style={{ width: 6 }} />
            {/* Mantissa bits */}
            {bits.slice(9, 32).map((b, i) => (
              <BitCell
                key={i + 9}
                value={b}
                index={i + 9}
                color={COLORS.mantissa}
                colorLight={COLORS.mantissaLight}
                colorFaint={COLORS.mantissaFaint}
                onClick={() => toggleBit(i + 9)}
                isFirst={i === 0}
                isLast={i === 22}
              />
            ))}
          </div>

          {/* Bit indices */}
          <div style={{ display: "flex", gap: 0, justifyContent: "center", marginTop: 20 }}>
            <div style={{ width: 28, textAlign: "center", fontFamily: FONT.mono, fontSize: 8, color: COLORS.inkFaint }}>31</div>
            <div style={{ width: 6 }} />
            <div style={{ width: 28, textAlign: "center", fontFamily: FONT.mono, fontSize: 8, color: COLORS.inkFaint }}>30</div>
            <div style={{ width: 28 * 6 }} />
            <div style={{ width: 28, textAlign: "center", fontFamily: FONT.mono, fontSize: 8, color: COLORS.inkFaint }}>23</div>
            <div style={{ width: 6 }} />
            <div style={{ width: 28, textAlign: "center", fontFamily: FONT.mono, fontSize: 8, color: COLORS.inkFaint }}>22</div>
            <div style={{ width: 28 * 21 }} />
            <div style={{ width: 28, textAlign: "center", fontFamily: FONT.mono, fontSize: 8, color: COLORS.inkFaint }}>0</div>
          </div>

          {/* Formula */}
          <FormulaDisplay sign={sign[0]} exponent={exponent} mantissa={mantissa} />

          {/* Result */}
          <div style={{
            textAlign: "center",
            marginTop: 4,
            padding: "12px 0",
            borderTop: `1px solid ${COLORS.gridLine}`,
          }}>
            <span style={{
              fontFamily: FONT.mono,
              fontSize: 11,
              color: COLORS.inkFaint,
              letterSpacing: 1,
            }}>DECIMAL VALUE: </span>
            <span style={{
              fontFamily: FONT.mono,
              fontSize: 22,
              color: COLORS.ink,
              fontWeight: 500,
            }}>{formatFloat(currentValue)}</span>
          </div>

          {/* Presets */}
          <div style={{
            display: "flex",
            gap: 8,
            justifyContent: "center",
            marginTop: 12,
          }}>
            {presets.map((p) => (
              <button
                key={p.label}
                onClick={() => setBits(getBitArray(floatToBits(p.value)))}
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 12,
                  color: COLORS.blue,
                  backgroundColor: "transparent",
                  border: `1px solid ${COLORS.blueFaint}`,
                  borderRadius: 4,
                  padding: "4px 10px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = COLORS.blueFaint;
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "transparent";
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* SECTION 02: THE NUMBER LINE */}
        <SectionHeader number="02" title="Where Do Floats Live?" />

        <p style={{
          fontFamily: FONT.serif,
          fontSize: 16,
          color: COLORS.inkLight,
          lineHeight: 1.7,
          marginBottom: 24,
        }}>
          Floating point numbers aren't evenly spaced. They're packed densely near zero and
          spread further apart as numbers grow larger. Between any two consecutive powers of 2,
          there are exactly 2²³ (8,388,608) representable values — but the <em>gap</em> between
          them doubles each time the exponent increases.
        </p>

        <div style={{
          backgroundColor: COLORS.bgAlt,
          borderRadius: 8,
          padding: "20px 12px",
          border: `1px solid ${COLORS.gridLine}`,
          marginBottom: 8,
        }}>
          <NumberLineViz currentValue={currentValue} />
        </div>

        <p style={{
          fontFamily: FONT.mono,
          fontSize: 10,
          color: COLORS.inkFaint,
          textAlign: "center",
          marginBottom: 8,
          letterSpacing: 0.5,
        }}>
          Toggle the bits above — the red dot shows where your number falls
        </p>

        {/* SECTION 03: PRECISION GAPS */}
        <SectionHeader number="03" title="The Precision Trade-off" />

        <p style={{
          fontFamily: FONT.serif,
          fontSize: 16,
          color: COLORS.inkLight,
          lineHeight: 1.7,
          marginBottom: 24,
        }}>
          This is the fundamental trade-off: the exponent gives you <em>range</em> (you can
          represent astronomically large numbers) but at the cost of <em>precision</em>.
          The gaps between consecutive representable numbers grow exponentially with the
          exponent. Near 1.0, the gap is about 10⁻⁷. Near 16 million, the gap
          is exactly 1 — you can no longer represent fractions at all.
        </p>

        <div style={{
          backgroundColor: COLORS.bgAlt,
          borderRadius: 8,
          padding: "20px 12px",
          border: `1px solid ${COLORS.gridLine}`,
        }}>
          <PrecisionDiagram />
        </div>

        {/* SECTION 04: Why 0.1 + 0.2 ≠ 0.3 */}
        <SectionHeader number="04" title="Why 0.1 + 0.2 ≠ 0.3" />

        <p style={{
          fontFamily: FONT.serif,
          fontSize: 16,
          color: COLORS.inkLight,
          lineHeight: 1.7,
          marginBottom: 20,
        }}>
          The number 0.1 in binary is a repeating fraction — like ⅓ in decimal
          (0.333...). It can never be represented exactly in a finite number of bits.
          So your computer stores the <em>closest representable float</em> instead.
        </p>

        <div style={{
          backgroundColor: COLORS.bgAlt,
          borderRadius: 8,
          padding: "24px 28px",
          border: `1px solid ${COLORS.gridLine}`,
          fontFamily: FONT.mono,
          fontSize: 14,
          color: COLORS.ink,
          lineHeight: 2.2,
        }}>
          <div>
            <span style={{ color: COLORS.inkFaint }}>{"// "}</span>
            <span style={{ color: COLORS.inkFaint }}>What you write</span>
          </div>
          <div>
            <span style={{ color: COLORS.mantissa }}>0.1</span>
            {" + "}
            <span style={{ color: COLORS.mantissa }}>0.2</span>
          </div>
          <div style={{ height: 8 }} />
          <div>
            <span style={{ color: COLORS.inkFaint }}>{"// "}</span>
            <span style={{ color: COLORS.inkFaint }}>What your computer actually computes</span>
          </div>
          <div>
            <span style={{ color: COLORS.exponent }}>0.1000000014901161</span>
            {" + "}
            <span style={{ color: COLORS.exponent }}>0.2000000029802322</span>
          </div>
          <div style={{ height: 8 }} />
          <div>
            <span style={{ color: COLORS.inkFaint }}>{"// "}</span>
            <span style={{ color: COLORS.inkFaint }}>Result</span>
          </div>
          <div>
            <span style={{ color: COLORS.sign }}>= 0.30000000447034836</span>
            <span style={{ color: COLORS.inkFaint }}> ≠ 0.3</span>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 56,
          paddingTop: 20,
          borderTop: `1px solid ${COLORS.gridLine}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <span style={{
            fontFamily: FONT.mono,
            fontSize: 10,
            color: COLORS.inkFaint,
            letterSpacing: 1,
          }}>
            IEEE 754 SINGLE PRECISION
          </span>
          <span style={{
            fontFamily: FONT.mono,
            fontSize: 10,
            color: COLORS.inkFaint,
            letterSpacing: 1,
          }}>
            32 BITS
          </span>
        </div>
      </div>
    </div>
  );
}
