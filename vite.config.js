import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.GITHUB_ACTIONS === 'true' ? '/lab7-project-estimate/' : '/',
  test: {
    include: ['tests/**/*.test.js'],
  },
})
