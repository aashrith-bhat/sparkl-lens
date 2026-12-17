import React from "react";
import { staticFile } from "remotion";

export const FontStyles: React.FC = () => (
  <style>
    {`
@font-face {
  font-family: "Instrument Sans";
  src: url("${staticFile("fonts/instrument-sans.woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "Literata";
  src: url("${staticFile("fonts/literata.woff2")}") format("woff2");
  font-weight: 200 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "Literata";
  src: url("${staticFile("fonts/literata.woff2")}") format("woff2");
  font-weight: 200 900;
  font-style: italic;
  font-display: block;
}
@font-face {
  font-family: "Noto Sans Kannada";
  src: url("${staticFile("fonts/noto-sans-kannada.woff2")}") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
`}
  </style>
);
