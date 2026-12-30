import { useLayoutEffect, useState } from "react";
import { assetUrl } from "../lib/extensions";

export default function ThemeHeader() {
  const [dark, setDark] = useState(() => document.body.classList.contains("dark"));

  useLayoutEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);

  return (
    <header className="top-nav">
      <div className="brand" role="img" aria-label="Extensions">
        <img className="logo-light" src={assetUrl("assets/images/logo.svg")} alt="" />
        <img className="logo-dark" src={assetUrl("assets/images/logo-white.svg")} alt="" />
      </div>
      <button
        type="button"
        className="theme-toggle"
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        onClick={() => setDark((previous) => !previous)}
      >
        <img src={assetUrl("assets/images/icon-moon.svg")} alt="" className="moon-icon" />
        <img src={assetUrl("assets/images/icon-sun.svg")} alt="" className="sun-icon" />
      </button>
    </header>
  );
}
