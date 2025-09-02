// tailwind.config.js
const themes = require("daisyui/src/theming/themes");

module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx,html}"],
  darkMode: "class",                     // 👈 importante
  theme: { extend: {} },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["dark", "cupcake", "pastel", "nord"],
    darkTheme: "dark",
  },
};
