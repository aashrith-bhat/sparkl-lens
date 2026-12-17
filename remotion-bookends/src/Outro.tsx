import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { COLORS } from "./theme";

const mono: React.CSSProperties = {
  fontFamily: "Instrument Sans, sans-serif",
  fontSize: 13,
  letterSpacing: "0.2em",
  textTransform: "uppercase",
  fontWeight: 600,
};

const Reveal: React.FC<{
  children: React.ReactNode;
  at: number;
  size: number;
  color: string;
  weight?: number;
  tracking?: string;
  style?: React.CSSProperties;
}> = ({ children, at, size, color, weight = 600, tracking = "-0.045em", style }) => {
  const frame = useCurrentFrame();
  const atFrame = at * 30;
  const p = interpolate(frame, [atFrame, atFrame + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: "0.22em",
        opacity: p,
        filter: `blur(${(1 - p) * 8}px)`,
        transform: `translateY(${(1 - p) * 16}px)`,
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight: 1.02,
        letterSpacing: tracking,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

const GLYPHS = [
  { glyph: "ಅ", family: "Noto Sans Kannada, sans-serif", size: 42 },
  { glyph: "Aa", family: "Instrument Sans, sans-serif", size: 40 },
  { glyph: "123", family: "Instrument Sans, sans-serif", size: 34 },
];

const Star: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block" }}>
    <path
      d="M20 0 C22 13 27 18 40 20 C27 22 22 27 20 40 C18 27 13 22 0 20 C13 18 18 13 20 0 Z"
      fill={color}
    />
  </svg>
);

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame / 30;

  const summaryOut = interpolate(local, [2.28, 2.58], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const summaryY = interpolate(local, [2.28, 2.58], [0, -26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const statement = interpolate(local, [2.4, 2.7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const rule = interpolate(local, [5.5, 6.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ochre, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(to right, rgba(23,21,15,0.055) 0 1px, transparent 1px 120px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          top: 64,
          display: "flex",
          justifyContent: "space-between",
          color: "rgba(247,242,231,0.72)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Star size={18} color={COLORS.cream} />
          <span style={{ ...mono, fontSize: 15, color: COLORS.cream }}>SparkL Lens</span>
        </div>
        <span style={{ ...mono, fontSize: 11, color: "rgba(247,242,231,0.55)" }}>
          The close &middot; 2026
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 178,
          opacity: summaryOut,
          transform: `translateY(${summaryY}px)`,
          color: COLORS.cream,
        }}
      >
        <div style={{ fontSize: 74, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.16 }}>
          <Reveal at={0.15} size={74} color={COLORS.cream}>
            One
          </Reveal>
          <Reveal at={0.3} size={74} color={COLORS.cream}>
            laptop.
          </Reveal>
        </div>
        <div style={{ fontSize: 74, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.16 }}>
          <Reveal at={1.0} size={74} color={COLORS.cream}>
            One
          </Reveal>
          <Reveal at={1.15} size={74} color={COLORS.cream}>
            smartphone.
          </Reveal>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            marginTop: 8,
            fontSize: 74,
            fontWeight: 600,
            letterSpacing: "-0.04em",
            lineHeight: 1.16,
          }}
        >
          <div>
            <Reveal at={1.75} size={74} color={COLORS.cream}>
              Three
            </Reveal>
            <Reveal at={1.9} size={74} color={COLORS.cream}>
              languages.
            </Reveal>
          </div>
          <div style={{ display: "flex", gap: 10, paddingTop: 6 }}>
            {GLYPHS.map((g, i) => {
              const p = interpolate(local, [2.0 + i * 0.08, 2.25 + i * 0.08], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.out(Easing.cubic),
              });
              return (
                <div
                  key={g.glyph}
                  style={{
                    width: 84,
                    height: 84,
                    border: "1px solid rgba(247,242,231,0.5)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: g.family,
                    fontSize: g.size,
                    color: COLORS.cream,
                    opacity: p,
                    transform: `translateY(${(1 - p) * 14}px)`,
                  }}
                >
                  {g.glyph}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 222,
          opacity: statement,
        }}
      >
        <div style={{ whiteSpace: "nowrap" }}>
          <Reveal at={2.48} size={110} color={COLORS.cream}>
            Every
          </Reveal>
          <Reveal at={3.48} size={110} color={COLORS.cream}>
            child&rsquo;s
          </Reveal>
          <Reveal at={4.0} size={110} color={COLORS.cream}>
            voice
          </Reveal>
        </div>
        <div style={{ whiteSpace: "nowrap", marginTop: -2 }}>
          <Reveal at={4.24} size={110} color={COLORS.cream}>
            and
          </Reveal>
          <Reveal at={4.68} size={110} color={COLORS.cream}>
            writing
          </Reveal>
        </div>
        <div style={{ whiteSpace: "nowrap", marginTop: 12 }}>
          <Reveal at={5.14} size={186} color={COLORS.ink} weight={700} tracking="-0.055em">
            clearly
          </Reveal>
          <Reveal at={5.9} size={186} color={COLORS.ink} weight={700} tracking="-0.055em">
            seen.
          </Reveal>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 140,
          right: 140,
          bottom: 92,
        }}
      >
        <div
          style={{
            height: 1,
            backgroundColor: "rgba(247,242,231,0.35)",
            transform: `scaleX(${rule})`,
            transformOrigin: "left center",
            marginBottom: 22,
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Star size={26} color={COLORS.cream} />
            <div>
              <div
                style={{
                  color: COLORS.cream,
                  fontSize: 34,
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                }}
              >
                SparkL Lens
              </div>
              <div style={{ ...mono, fontSize: 11, color: "rgba(247,242,231,0.55)", marginTop: 7 }}>
                Project SparkL &times; Team Syndicate
              </div>
            </div>
          </div>
          <div style={{ ...mono, fontSize: 11, color: "rgba(247,242,231,0.55)" }}>
            A field assessment prototype
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
