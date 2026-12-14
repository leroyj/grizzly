export default {
  default: {
    paths: ['features/**/*.feature'],
    import: ['features/step-definitions/**/*.mjs'],
    format: ['progress'],
    formatOptions: { snippetInterface: 'synchronous' },
  },
};
