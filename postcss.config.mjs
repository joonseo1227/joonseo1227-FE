import {fileURLToPath} from "node:url";

const pretendardFontDisplayPlugin = fileURLToPath(
  new URL("./postcss/pretendard-font-display-optional.mjs", import.meta.url),
);

const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    [pretendardFontDisplayPlugin]: {},
  },
};

export default config;
