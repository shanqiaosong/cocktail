import globals from "globals";
import pluginJs from "@eslint/js";
import pluginVue from "eslint-plugin-vue";

export default [
  {files: ["**/*.{js,mjs,cjs,ts,vue,json}"]},
  {files: ["**/*.js"], languageOptions: {sourceType: "commonjs"}},
  {languageOptions: { globals: {...globals.browser, ...globals.node} }},
  pluginJs.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.{js,mjs,cjs,ts,json}"],
    rules: {
      "indent": ["error", 2],
      "no-trailing-spaces": "error"
    }
  },
  {
    files: ["**/*.vue"],
    rules: {
      "vue/html-indent": ["error", 2],
      "vue/script-indent": ["error", 2, { "baseIndent": 0 }],
      "no-trailing-spaces": "error"
    }
  }
];
