// ESLint yapılandırması (Vite + React şablonundaki öneriler).
// Çalıştırmak için (frontend klasöründe):  npm run denetle
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist/**", "public/**", "src/GECICI-*.js"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      // Klasik kanca kuralları. React Compiler'a özgü yeni kurallar (refs, set-state-in-effect…) bu projede
      // React Compiler kullanılmadığı için açılmadı; bilinçli kullanılan desenleri hata sayıyorlar.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      // JSX içinde kullanılan bileşenler "kullanılmıyor" sayılmasın
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]", argsIgnorePattern: "^_" }],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  {
    // Testler ve yapılandırma dosyaları Node ortamında çalışır
    files: ["**/*.test.js", "*.config.js"],
    languageOptions: { globals: { ...globals.node } },
  },
];
