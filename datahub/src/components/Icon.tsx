import type { SVGProps } from "react";

export type IconName =
  | "spark"
  | "overview"
  | "centres"
  | "children"
  | "educators"
  | "settings"
  | "lock"
  | "search"
  | "plus"
  | "chevron-right"
  | "chevron-down"
  | "arrow-left"
  | "arrow-right"
  | "close"
  | "menu"
  | "check"
  | "alert"
  | "download"
  | "cloud"
  | "refresh"
  | "edit"
  | "archive"
  | "phone"
  | "mail"
  | "calendar"
  | "pin"
  | "clock"
  | "book"
  | "sync"
  | "offline"
  | "filter"
  | "upload"
  | "chart"
  | "eye"
  | "eye-off"
  | "play"
  | "pause"
  | "image"
  | "video"
  | "logout";

const paths: Record<IconName, React.ReactNode> = {
  spark: (
    <path d="M12 2.5c.7 5.4 1.6 6.3 7 7-5.4.7-6.3 1.6-7 7-.7-5.4-1.6-6.3-7-7 5.4-.7 6.3-1.6 7-7Z" />
  ),
  overview: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  centres: (
    <>
      <path d="M4 21V9l8-5 8 5v12" />
      <path d="M9 21v-6h6v6" />
      <path d="M4 21h16" />
      <path d="M9 9h.01M15 9h.01" />
    </>
  ),
  children: (
    <>
      <circle cx="9" cy="7.5" r="3.2" />
      <path d="M2.8 20c0-3.4 2.8-6 6.2-6s6.2 2.6 6.2 6" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M16.4 14.4c2.6.3 4.6 2.4 4.6 5.1" />
    </>
  ),
  educators: (
    <>
      <path d="M3 9.5 12 4l9 5.5-9 5.5-9-5.5Z" />
      <path d="M6.5 12v4.5c1.7 2.2 3.6 3.3 5.5 3.3s3.8-1.1 5.5-3.3V12" />
      <path d="M21 9.5V16" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h8" />
      <path d="M17 7h3" />
      <circle cx="15" cy="7" r="2" />
      <path d="M4 17h3" />
      <path d="M11 17h9" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2" />
      <path d="M8.2 10.5V7.6a3.8 3.8 0 0 1 7.6 0v2.9" />
      <path d="M12 14.4v2.2" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m16 16 4.2 4.2" />
    </>
  ),
  plus: (
    <>
      <path d="M12 4v16" />
      <path d="M4 12h16" />
    </>
  ),
  "chevron-right": <path d="m9 5 7 7-7 7" />,
  "chevron-down": <path d="m5 9 7 7 7-7" />,
  "arrow-left": (
    <>
      <path d="M20 12H4" />
      <path d="m10 6-6 6 6 6" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M4 12h16" />
      <path d="m14 6 6 6-6 6" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5 10-11" />,
  alert: (
    <>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9v5" />
      <path d="M12 17.2v.1" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  upload: (
    <>
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 20h16" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18a4 4 0 0 1-.7-7.9 5.5 5.5 0 0 1 10.6-1.6A3.8 3.8 0 0 1 17 18H7Z" />
    </>
  ),
  sync: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M5.5 8.5A7.5 7.5 0 0 1 19 9" />
      <path d="M18.5 15.5A7.5 7.5 0 0 1 5 15" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M5.5 8.5A7.5 7.5 0 0 1 19 9" />
      <path d="M18.5 15.5A7.5 7.5 0 0 1 5 15" />
    </>
  ),
  edit: (
    <>
      <path d="m4 20 1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 2Z" />
      <path d="m14.5 5.5 3.5 3.5" />
    </>
  ),
  archive: (
    <>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v12h14V8" />
      <path d="M9.5 12h5" />
    </>
  ),
  phone: <path d="M5 3h4l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M3.5 10h17" />
      <path d="M8 3v4" />
      <path d="M16 3v4" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  book: (
    <>
      <path d="M4 4.8c2.7-.9 5.3-.9 8 .6 2.7-1.5 5.3-1.5 8-.6v14.2c-2.7-.9-5.3-.9-8 .6-2.7-1.5-5.3-1.5-8-.6V4.8Z" />
      <path d="M12 5.4v14.2" />
    </>
  ),
  offline: (
    <>
      <path d="M3 3l18 18" />
      <path d="M8.5 8.7A8.5 8.5 0 0 1 19 9" />
      <path d="M5.5 8.5A7.5 7.5 0 0 1 7 7" />
      <path d="M18.5 15.5A7.5 7.5 0 0 1 5 15" />
      <path d="M12 20h.01" />
    </>
  ),
  filter: (
    <>
      <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6.2 9.5-6.2S21.5 12 21.5 12s-3.5 6.2-9.5 6.2S2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.4 6.1c.5-.1 1-.2 1.6-.2 6 0 9.5 6.1 9.5 6.1a17 17 0 0 1-2.8 3.6" />
      <path d="M6.3 7.4A16 16 0 0 0 2.5 12s3.5 6.1 9.5 6.1c1.4 0 2.7-.3 3.8-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  play: <path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="6.5" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="2.2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m4 17 4.8-4.6 3.4 3.2 2.8-2.5L20 17.2" />
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="12.5" height="12" rx="2.2" />
      <path d="m15.5 10.2 5-3v9.6l-5-3" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 8l4 4-4 4" />
      <path d="M19 12H9" />
    </>
  ),
};

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "spark" ? "currentColor" : "none"}
      stroke={name === "spark" ? "none" : "currentColor"}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
