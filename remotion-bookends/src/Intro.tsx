import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, t } from "./theme";

const mono: React.CSSProperties = {
  fontFamily: "Instrument Sans, sans-serif",
  fontSize: 15,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  fontWeight: 600,
};

const Word: React.FC<{
  children: React.ReactNode;
  at: number;
  size: number;
  color?: string;
  weight?: number;
}> = ({ children, at, size, color = COLORS.cream, weight = 600 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: "0.24em",
        opacity: p,
        filter: `blur(${(1 - p) * 7}px)`,
        fontSize: size,
        fontWeight: weight,
        color,
        lineHeight: 1.08,
        letterSpacing: "-0.035em",
      }}
    >
      {children}
    </span>
  );
};

const LANGUAGE_TILES = [
  { glyph: "ಅ", label: "KANNADA", family: "Noto Sans Kannada, sans-serif", size: 138 },
  { glyph: "Aa", label: "ENGLISH", family: "Instrument Sans, sans-serif", size: 138 },
  { glyph: "123", label: "MATHS", family: "Instrument Sans, sans-serif", size: 116 },
];

const Tile: React.FC<{ index: number; frame: number; fps: number }> = ({
  index,
  frame,
  fps,
}) => {
  const meta = LANGUAGE_TILES[index];
  const enterAt = 59 + index * 8;
  const p = spring({
    frame: frame - enterAt,
    fps,
    config: { damping: 18, stiffness: 110, mass: 0.8 },
  });
  const opacity = interpolate(frame, [enterAt, enterAt + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const morph = interpolate(frame, [102, 144], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const baseX = 390 + index * 420;
  const baseY = 360;
  const targetX = 633 + index * 240;
  const targetY = 232;
  const x = baseX + (targetX - baseX) * morph;
  const y = baseY + (targetY - baseY) * morph;
  const scale = 1 + (0.58 - 1) * morph;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 300,
        height: 360,
        transform: `translateY(${(1 - p) * 34}px) scale(${scale})`,
        transformOrigin: "top left",
        opacity,
        border: "1px solid rgba(247,242,231,0.28)",
        backgroundColor: "rgba(247,242,231,0.035)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "22px 24px 20px",
      }}
    >
      <div style={{ ...mono, color: "rgba(247,242,231,0.45)" }}>
        0{index + 1}
      </div>
      <div
        style={{
          alignSelf: "center",
          fontFamily: meta.family,
          fontSize: meta.size,
          lineHeight: 1,
          color: COLORS.cream,
          letterSpacing: meta.glyph === "123" ? "-0.06em" : "0",
          transform: meta.glyph === "123" ? "translateY(-6px)" : "none",
        }}
      >
        {meta.glyph}
      </div>
      <div
        style={{
          ...mono,
          fontSize: 14,
          color: "rgba(247,242,231,0.62)",
          opacity: 1 - morph,
          borderTop: "1px solid rgba(247,242,231,0.18)",
          paddingTop: 12,
        }}
      >
        {meta.label}
      </div>
    </div>
  );
};

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const questionOut = interpolate(frame, [96, 116], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const questionUp = interpolate(frame, [96, 116], [0, -34], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const markOpacity = interpolate(frame, [0, 24, 52, 70], [0, 0.09, 0.09, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const afterOpacity = interpolate(frame, [100, 116, 132, 142], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const deviceOpacity = interpolate(frame, [134, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const deviceY = interpolate(frame, [134, 152], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const laptopDraw = interpolate(frame, [132, 164], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const baseDraw = interpolate(frame, [150, 172], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const labelOpacity = interpolate(frame, [148, 162], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(to right, rgba(247,242,231,0.045) 0 1px, transparent 1px 120px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 64,
          display: "flex",
          justifyContent: "space-between",
          color: "rgba(247,242,231,0.55)",
        }}
      >
        <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
          <span style={{ ...mono, color: COLORS.cream, fontSize: 17 }}>SparkL Lens</span>
          <span style={{ ...mono, fontSize: 12, color: "rgba(247,242,231,0.42)" }}>
            A field assessment film
          </span>
        </div>
        <span style={{ ...mono, fontSize: 12 }}>01 / The question</span>
      </div>

      <div
        style={{
          position: "absolute",
          right: 60,
          top: 120,
          fontFamily: "Instrument Sans, sans-serif",
          fontSize: 680,
          lineHeight: 1,
          fontWeight: 700,
          color: "transparent",
          WebkitTextStroke: "2px rgba(247,242,231,1)",
          opacity: markOpacity,
          userSelect: "none",
        }}
      >
        ?
      </div>

      <div
        style={{
          position: "absolute",
          left: 120,
          top: 108,
          width: 1180,
          opacity: questionOut,
          transform: `translateY(${questionUp}px)`,
        }}
      >
        <div style={{ whiteSpace: "nowrap" }}>
          <Word at={t(0.0)} size={62}>
            How
          </Word>
          <Word at={t(0.12)} size={62}>
            do
          </Word>
          <Word at={t(0.22)} size={62}>
            you
          </Word>
          <Word at={t(0.3)} size={62}>
            assess
          </Word>
        </div>
        <div style={{ whiteSpace: "nowrap", marginTop: 2 }}>
          <Word at={t(0.46)} size={62}>
            a
          </Word>
          <Word at={t(0.7)} size={62}>
            child&rsquo;s
          </Word>
          <Word at={t(0.96)} size={62}>
            learning
          </Word>
          <Word at={t(1.22)} size={62} color={COLORS.ochreLight}>
            level?
          </Word>
        </div>
        <div
          style={{
            marginTop: 28,
            width: interpolate(frame, [0, 44], [0, 430], {
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            }),
            height: 2,
            backgroundColor: COLORS.ochreLight,
          }}
        />
      </div>

      {LANGUAGE_TILES.map((_, i) => (
        <Tile key={i} index={i} frame={frame} fps={fps} />
      ))}

      <svg
        width={1920}
        height={1080}
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <rect
          x={580}
          y={150}
          width={760}
          height={420}
          fill="rgba(247,242,231,0.025)"
          opacity={laptopDraw}
          stroke={COLORS.cream}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - laptopDraw}
        />
        <path
          d="M500 610 H1420"
          stroke={COLORS.cream}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - baseDraw}
        />
        <path
          d="M520 610 L560 572 M1400 610 L1360 572"
          stroke={COLORS.cream}
          strokeWidth={2}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - baseDraw}
        />
        <circle cx={960} cy={610} r={3} fill={COLORS.ochreLight} opacity={baseDraw} />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 120,
          top: 690,
          color: COLORS.cream,
          fontWeight: 600,
          fontSize: 116,
          lineHeight: 1.02,
          letterSpacing: "-0.045em",
          opacity: afterOpacity,
        }}
      >
        One afternoon.
      </div>

      <div
        style={{
          position: "absolute",
          left: 120,
          top: 690,
          color: COLORS.cream,
          fontWeight: 600,
          fontSize: 112,
          lineHeight: 1.02,
          letterSpacing: "-0.045em",
          opacity: deviceOpacity,
          transform: `translateY(${deviceY}px)`,
        }}
      >
        One laptop. <span style={{ color: COLORS.ochreLight }}>One app.</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 600,
          top: 508,
          width: 720,
          textAlign: "center",
          ...mono,
          fontSize: 13,
          color: "rgba(247,242,231,0.5)",
          opacity: labelOpacity,
        }}
      >
        Three languages. One assessment.
      </div>

      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          bottom: 54,
          display: "flex",
          justifyContent: "space-between",
          ...mono,
          fontSize: 12,
          color: "rgba(247,242,231,0.38)",
        }}
      >
        <span>Project SparkL &middot; Team Syndicate</span>
        <span>2026</span>
      </div>
    </AbsoluteFill>
  );
};
