import nextConfig from 'eslint-config-next/core-web-vitals'

/** @type {import('eslint').Linter.Config[]} */
const config = [
  ...nextConfig,
  {
    rules: {
      // Disable react/no-unescaped-entities globally — apostrophes in JSX are fine
      'react/no-unescaped-entities': 'off',
    },
  },
]

export default config
