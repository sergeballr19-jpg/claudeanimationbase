import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const C = {
  navy: "#0B1533",
  navy2: "#13214D",
  navy3: "#1C2E66",
  ink: "#0E1430",
  cream: "#F6EEDD",
  cream2: "#EADFC8",
  white: "#FFFFFF",
  blue: "#1F6BFF",
  blue2: "#4C8DFF",
  blueGlow: "#5EA1FF",
  skin: "#A8673F",
  skinShade: "#8C5232",
  hair: "#1B1412",
  tee: "#1D2A5C",
  pants: "#F1E5CB",
  pantsShade: "#DCCBA8",
  orange: "#FF8A1E",
  orange2: "#FFB04D",
  orangeDark: "#F06B00",
};

export const FONT = "Montserrat";
let loaded = false;
export const ensureFonts = () => {
  if (loaded) return;
  loaded = true;
  for (const w of ["600", "700", "800", "900"]) {
    loadFont({ family: FONT, url: staticFile(`fonts/montserrat-latin-${w}-normal.woff2`), weight: w });
  }
};
