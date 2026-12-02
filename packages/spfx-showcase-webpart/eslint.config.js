const spfxProfile = require('@microsoft/eslint-config-spfx/lib/flat-profiles/react');

module.exports = [
  {
    // Build output is generated, not authored — never lint it.
    ignores: ['sharepoint/solution/**', 'lib/**', 'lib-commonjs/**', 'dist/**', 'temp/**', 'release/**', 'jest-output/**']
  },
  ...spfxProfile,
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: __dirname,
        project: './tsconfig.json'
      }
    }
  }
];
