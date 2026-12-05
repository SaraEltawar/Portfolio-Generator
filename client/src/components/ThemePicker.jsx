import { THEMES, themeName } from "../data/themes.js";
import { heroArt } from "../utils/art.js";
import { cssVars } from "../utils/cssVars.js";

export default function ThemePicker({ value, name, onChange }) {
  return (
    <>
      <h2>Theme</h2>
      <div className="themes" role="radiogroup" aria-label="Theme">
        {Object.entries(THEMES).map(([key, theme]) => (
          <button
            key={key}
            role="radio"
            aria-checked={themeName(value) === key}
            className={"theme" + (themeName(value) === key ? " on" : "")}
            onClick={() => onChange(key)}
          >
            <span className="thumb" style={cssVars(key)} dangerouslySetInnerHTML={{ __html: heroArt(key, name || "Preview") }} />
            <span>{theme.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
