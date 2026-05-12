const themeInitScript = `
(function () {
  var storageKey = "joonseo-theme";
  var root = document.documentElement;
  var preference = "system";

  try {
    var stored = window.localStorage.getItem(storageKey);
    if (stored === "light" || stored === "dark" || stored === "system") {
      preference = stored;
    }
  } catch {
    // localStorage may be unavailable in private or restricted contexts.
  }

  var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;
  root.dataset.theme = theme;
  root.dataset.themePreference = preference;
})();
`;

export function ThemeInitScript() {
    return (
        <script
            dangerouslySetInnerHTML={{__html: themeInitScript}}
            id="theme-init"
        />
    );
}
