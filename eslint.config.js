import ts from "typescript-eslint";
export default [
  { ignores: ["static/**", "node_modules/**", "docs/**"] },
  {
    files: ["**/*.ts"],
    languageOptions: { parser: ts.parser },
    rules: {
      "no-debugger": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-constant-condition": "error",
    },
  },
];
