import { themeCss } from "../data/themes.js";

// Turns "--paper:#fff;--ink:#000" into a style object React can spread.
export const cssVars = theme =>
  Object.fromEntries(
    themeCss(theme)
      .split(";")
      .map(pair => {
        const i = pair.indexOf(":");
        return [pair.slice(0, i), pair.slice(i + 1)];
      })
  );
