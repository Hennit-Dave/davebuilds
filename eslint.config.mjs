import js from "@eslint/js";
import globals from "globals";
import html from "eslint-plugin-html";

const shared = Object.fromEntries([
  "PROJECTS", "SITE", "createDotSounds", "renderProjectCard", "renderProjectName", "renderProjectImage", "renderShot", "escapeMarkup"
].map(name => [name, "readonly"]));

export default [
  { ignores: ["dist/**", "assets/vendor/**", "node_modules/**", ".claude/**", "docs/evidence/**"] },
  {
    files: ["*.js", "*.html"],
    ignores: ["convert-tokens-to-css.js"],
    plugins: { html },
    languageOptions: {
      sourceType: "script",
      globals: { ...globals.browser, ...shared }
    },
    rules: { ...js.configs.recommended.rules }
  },
  {
    files: ["project-card.js"],
    languageOptions: { globals: { renderProjectCard: "off", renderProjectName: "off", renderProjectImage: "off", renderShot: "off", escapeMarkup: "off" } }
  },
  {
    files: ["data.js"],
    languageOptions: { globals: { PROJECTS: "off" } }
  },
  {
    files: ["dot-sounds.js"],
    languageOptions: { globals: { createDotSounds: "off" } }
  },
  {
    files: ["site.js"],
    languageOptions: { globals: { SITE: "off" } }
  },
  {
    files: ["*.mjs", "scripts/**/*.mjs", "convert-tokens-to-css.js"],
    languageOptions: { globals: globals.node },
    rules: { ...js.configs.recommended.rules }
  },
  {
    files: ["convert-tokens-to-css.js"],
    languageOptions: { sourceType: "commonjs" }
  }
];
