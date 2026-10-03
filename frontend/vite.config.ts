import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// Rollup still emits chunks for dynamic imports in dead branches, so with mocks
// off the demo-login module is swapped for a stub to keep credentials out of dist/.
function stubMockAuth(): Plugin {
  const target = path.resolve(__dirname, 'src/mocks/auth.ts')
  return {
    name: 'stub-mock-auth',
    enforce: 'pre',
    load(id) {
      if (path.resolve(id) !== target) return null
      return "export function mockLogin() { throw new Error('Mock login is disabled') }"
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const useMocks = env.VITE_USE_MOCKS !== 'false'

  return {
    plugins: [react(), tailwindcss(), ...(useMocks ? [] : [stubMockAuth()])],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
