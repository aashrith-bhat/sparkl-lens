import type { ReactNode } from "react";
import type { SimulatedPalette, SimulatedScene } from "../types";

const PALETTES: Record<
  SimulatedPalette,
  { bgA: string; bgB: string; accent: string; accent2: string; ink: string; paper: string }
> = {
  rose: {
    bgA: "#f8e7e5",
    bgB: "#eac6c4",
    accent: "#a75c69",
    accent2: "#e9b98f",
    ink: "#4b2d34",
    paper: "#fffaf5",
  },
  sage: {
    bgA: "#eaf1e5",
    bgB: "#cbdcc1",
    accent: "#3f6b54",
    accent2: "#e4bf6a",
    ink: "#273b30",
    paper: "#fffdf6",
  },
  gold: {
    bgA: "#fbf1d0",
    bgB: "#eed992",
    accent: "#987215",
    accent2: "#d88f6b",
    ink: "#4e3c10",
    paper: "#fffdf4",
  },
  sky: {
    bgA: "#e8eff6",
    bgB: "#c3d4e5",
    accent: "#47627e",
    accent2: "#e5b28b",
    ink: "#273646",
    paper: "#fbfdff",
  },
  plum: {
    bgA: "#f1e8f2",
    bgB: "#d8c3dc",
    accent: "#7a4c82",
    accent2: "#ecc278",
    ink: "#3d2a41",
    paper: "#fffaff",
  },
  terracotta: {
    bgA: "#f9e8de",
    bgB: "#eac2ab",
    accent: "#ae5f3d",
    accent2: "#7d9e85",
    ink: "#4b2c21",
    paper: "#fffaf5",
  },
};

function Backdrop({
  palette,
}: {
  palette: (typeof PALETTES)[SimulatedPalette];
}) {
  return (
    <>
      <rect width="400" height="260" fill={palette.bgA} />
      <circle cx="342" cy="42" r="86" fill={palette.bgB} opacity="0.72" />
      <circle cx="52" cy="232" r="92" fill={palette.bgB} opacity="0.5" />
      <path
        d="M0 214c74-28 132-15 205 4 78 20 132 8 195-13v55H0Z"
        fill={palette.bgB}
        opacity="0.55"
      />
      <circle cx="66" cy="52" r="18" fill={palette.paper} opacity="0.65" />
      <circle cx="96" cy="38" r="7" fill={palette.accent2} opacity="0.75" />
      <path
        d="M330 198c16-9 30-8 42 1M318 213c22-12 41-11 58 1"
        fill="none"
        stroke={palette.accent}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.24"
      />
    </>
  );
}

function SceneReading({
  palette,
  story = false,
}: {
  palette: (typeof PALETTES)[SimulatedPalette];
  story?: boolean;
}) {
  return (
    <>
      <ellipse cx="200" cy="218" rx="118" ry="13" fill={palette.ink} opacity="0.1" />
      <rect x="126" y="176" width="148" height="22" rx="8" fill={palette.accent} opacity="0.92" />
      <path d="M200 86c-22-15-48-19-78-14v104c30-5 56-1 78 14Z" fill={palette.paper} />
      <path d="M200 86c22-15 48-19 78-14v104c-30-5-56-1-78 14Z" fill={palette.paper} opacity="0.86" />
      <path d="M200 86v104" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M142 101c18-1 32 2 45 9M142 119c18-1 32 2 45 9M142 137c18-1 32 2 45 9M213 110c13-7 27-10 45-9M213 128c13-7 27-10 45-9M213 146c13-7 27-10 45-9"
        fill="none"
        stroke={palette.accent}
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.38"
      />
      {story ? (
        <>
          <path
            d="m284 62 5 12 13 2-10 8 3 13-11-7-11 7 3-13-10-8 13-2Z"
            fill={palette.accent2}
          />
          <circle cx="318" cy="96" r="6" fill={palette.accent} opacity="0.7" />
          <circle cx="108" cy="72" r="5" fill={palette.accent2} />
        </>
      ) : (
        <>
          <rect x="292" y="118" width="30" height="38" rx="6" fill={palette.accent2} opacity="0.78" />
          <path d="M300 118c0-16 14-23 24-17" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" />
          <rect x="80" y="106" width="24" height="30" rx="5" fill={palette.paper} opacity="0.85" />
          <path d="M86 114h12M86 122h10" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        </>
      )}
    </>
  );
}

function SceneClassroom({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <rect x="72" y="42" width="256" height="132" rx="12" fill={palette.accent} />
      <rect x="84" y="54" width="232" height="108" rx="6" fill="none" stroke={palette.paper} strokeWidth="3" opacity="0.5" />
      <text x="110" y="118" fontFamily="Instrument Sans, sans-serif" fontSize="42" fontWeight="700" fill={palette.paper} opacity="0.94">
        A
      </text>
      <text x="166" y="118" fontFamily="Instrument Sans, sans-serif" fontSize="42" fontWeight="700" fill={palette.accent2}>
        B
      </text>
      <text x="222" y="118" fontFamily="Instrument Sans, sans-serif" fontSize="42" fontWeight="700" fill={palette.paper} opacity="0.86">
        C
      </text>
      <path d="M110 138h158M110 148h108" stroke={palette.paper} strokeWidth="4" strokeLinecap="round" opacity="0.35" />
      <rect x="96" y="190" width="208" height="18" rx="6" fill={palette.accent2} />
      <rect x="122" y="208" width="14" height="30" rx="4" fill={palette.accent} opacity="0.7" />
      <rect x="264" y="208" width="14" height="30" rx="4" fill={palette.accent} opacity="0.7" />
      <g transform="rotate(-24 320 166)">
        <rect x="304" y="128" width="11" height="72" rx="4" fill={palette.accent} />
        <path d="m304 200 5.5 16 5.5-16Z" fill={palette.paper} />
        <rect x="304" y="122" width="11" height="10" rx="3" fill={palette.accent2} />
      </g>
      <circle cx="66" cy="68" r="20" fill={palette.paper} opacity="0.9" />
      <path d="M66 68v-9M66 68l7 5" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

function SceneArt({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <rect x="96" y="48" width="190" height="156" rx="10" fill={palette.paper} transform="rotate(-4 191 126)" />
      <rect x="124" y="66" width="164" height="144" rx="10" fill={palette.paper} transform="rotate(5 206 138)" />
      <path d="M164 145c8-26 34-35 54-16 15 14 35 11 48-5 10 33-4 54-29 58-34 5-65-9-73-37Z" fill={palette.accent2} opacity="0.88" />
      <path d="M184 112c15 1 23 8 26 22" fill="none" stroke={palette.accent} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      <circle cx="250" cy="170" r="12" fill={palette.accent} opacity="0.74" />
      <circle cx="152" cy="98" r="9" fill={palette.accent} opacity="0.55" />
      <g transform="rotate(32 314 152)">
        <rect x="306" y="84" width="15" height="94" rx="6" fill={palette.accent} />
        <rect x="304" y="60" width="19" height="30" rx="6" fill={palette.accent2} />
        <path d="M304 90h19" stroke={palette.paper} strokeWidth="4" />
      </g>
      <path d="M64 190c22-19 44-22 68-8" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.28" />
    </>
  );
}

function ScenePlay({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <path d="M20 214c84-28 204-30 360 0" fill="none" stroke={palette.paper} strokeWidth="5" strokeLinecap="round" opacity="0.65" />
      <circle cx="196" cy="138" r="46" fill={palette.paper} />
      <circle cx="196" cy="138" r="46" fill="none" stroke={palette.ink} strokeWidth="4" opacity="0.75" />
      <path d="m196 112 23 17-9 27h-28l-9-27Z" fill={palette.accent} />
      <path d="m196 112 2-26M181 156l-18 20M211 156l18 20M173 129l-26-7M219 129l26-7" stroke={palette.ink} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="m84 188 26-58 26 58Z" fill={palette.accent2} />
      <path d="m96 162 28 0" stroke={palette.paper} strokeWidth="5" />
      <path d="m284 190 24-54 24 54Z" fill={palette.accent} opacity="0.8" />
      <path d="m296 166 24 0" stroke={palette.paper} strokeWidth="5" opacity="0.8" />
      <circle cx="330" cy="72" r="19" fill={palette.accent2} opacity="0.85" />
      <path d="M52 70c12-12 24-12 36 0M42 88c18-16 37-16 56 0" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.45" />
    </>
  );
}

function SceneMusic({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <ellipse cx="180" cy="220" rx="98" ry="12" fill={palette.ink} opacity="0.1" />
      <path d="M116 124h128l-13 82h-102Z" fill={palette.paper} />
      <path d="M116 124h128l-4 24H121Z" fill={palette.accent} />
      <path d="M120 148c25 16 93 17 121 0M126 170c22 13 83 14 108 0" fill="none" stroke={palette.accent2} strokeWidth="5" strokeLinecap="round" />
      <path d="M138 108h84l8 16H130Z" fill={palette.accent2} />
      <g fill={palette.accent}>
        <circle cx="288" cy="96" r="12" />
        <path d="M298 94V54l26-9v14l-16 6v29a12 12 0 0 1-10 12Z" />
        <circle cx="326" cy="82" r="10" opacity="0.8" />
        <path d="M335 80V49l16-5v12l-8 3v21a10 10 0 0 1-8 10Z" opacity="0.8" />
      </g>
      <path d="M72 86c10-14 20-14 30 0s20 14 30 0" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.35" />
      <path d="M60 110c10-14 20-14 30 0s20 14 30 0" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.22" />
    </>
  );
}

function SceneGarden({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <circle cx="318" cy="66" r="28" fill={palette.accent2} opacity="0.9" />
      <path d="M318 24v-10M356 32l8-8M366 66h11M356 102l9 8M280 32l-8-8" stroke={palette.accent2} strokeWidth="4" strokeLinecap="round" />
      <path d="M150 206h118l-14 38H164Z" fill={palette.accent} />
      <rect x="140" y="190" width="138" height="22" rx="7" fill={palette.accent} />
      <path d="M209 190V94" stroke={palette.accent} strokeWidth="6" strokeLinecap="round" />
      <path d="M209 132c-36 2-54-15-58-42 34-2 54 13 58 42Z" fill={palette.ink} opacity="0.78" />
      <path d="M209 112c36 2 54-15 58-42-34-2-54 13-58 42Z" fill={palette.ink} opacity="0.88" />
      <path d="M209 166c-26 1-39-10-43-30 24-2 39 10 43 30Z" fill={palette.ink} opacity="0.62" />
      <g transform="translate(296 144)">
        <path d="M0 18h58l-6 42H12Z" fill={palette.paper} />
        <path d="M58 28c22-4 26 22 4 24" fill="none" stroke={palette.paper} strokeWidth="8" strokeLinecap="round" />
        <path d="M-10 18h76" stroke={palette.accent} strokeWidth="7" strokeLinecap="round" />
        <path d="M50 18V6h16M58 6l-12-6" fill="none" stroke={palette.accent} strokeWidth="6" strokeLinecap="round" />
      </g>
      <path d="M62 224c18-11 36-11 54 0M74 240c12-7 25-7 37 0" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.28" />
    </>
  );
}

function SceneNumbers({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <rect x="92" y="158" width="76" height="76" rx="12" fill={palette.accent} />
      <text x="130" y="211" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="44" fontWeight="700" fill={palette.paper}>
        1
      </text>
      <rect x="162" y="116" width="76" height="76" rx="12" fill={palette.accent2} />
      <text x="200" y="169" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="44" fontWeight="700" fill={palette.ink}>
        2
      </text>
      <rect x="232" y="158" width="76" height="76" rx="12" fill={palette.paper} />
      <text x="270" y="211" textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="44" fontWeight="700" fill={palette.accent}>
        3
      </text>
      <path d="M91 96h222M91 116h222M91 136h222" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.45" />
      <circle cx="110" cy="96" r="12" fill={palette.accent2} />
      <circle cx="146" cy="96" r="12" fill={palette.paper} />
      <circle cx="182" cy="96" r="12" fill={palette.accent} />
      <circle cx="128" cy="116" r="12" fill={palette.accent} opacity="0.8" />
      <circle cx="164" cy="116" r="12" fill={palette.accent2} />
      <circle cx="200" cy="116" r="12" fill={palette.paper} />
      <circle cx="236" cy="116" r="12" fill={palette.accent} opacity="0.65" />
      <circle cx="146" cy="136" r="12" fill={palette.paper} />
      <circle cx="182" cy="136" r="12" fill={palette.accent2} />
      <circle cx="218" cy="136" r="12" fill={palette.accent} opacity="0.75" />
      <circle cx="254" cy="136" r="12" fill={palette.paper} />
      <path d="M334 84v54M322 96l12-12 12 12" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.45" />
    </>
  );
}

function SceneStory({ palette }: { palette: (typeof PALETTES)[SimulatedPalette] }) {
  return (
    <>
      <SceneReading palette={palette} story />
      <path d="M106 54c8-12 16-12 24 0M152 42c6-9 12-9 18 0" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
      <path d="m296 112 5 11 12 2-9 8 2 12-10-6-11 6 2-12-9-8 12-2Z" fill={palette.paper} opacity="0.92" />
      <path d="M72 116c10-7 20-7 30 0v34c-10-7-20-7-30 0Z" fill={palette.accent} opacity="0.7" />
    </>
  );
}

const SCENES: Record<SimulatedScene, (props: { palette: (typeof PALETTES)[SimulatedPalette] }) => ReactNode> = {
  reading: SceneReading,
  classroom: SceneClassroom,
  art: SceneArt,
  play: ScenePlay,
  music: SceneMusic,
  garden: SceneGarden,
  numbers: SceneNumbers,
  story: SceneStory,
};

export function SimulatedMediaArt({
  scene,
  palette,
  className,
}: {
  scene: SimulatedScene;
  palette: SimulatedPalette;
  className?: string;
}) {
  const colors = PALETTES[palette] ?? PALETTES.rose;
  const SceneComponent = SCENES[scene] ?? SceneReading;
  return (
    <svg
      className={className}
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <Backdrop palette={colors} />
      <SceneComponent palette={colors} />
    </svg>
  );
}
