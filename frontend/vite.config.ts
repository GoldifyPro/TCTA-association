import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

// Replaces mock modules with same-named empty stubs so sample data and demo
// credentials never reach dist/ once they're unused (Rollup would otherwise
// still bundle them, e.g. as chunks for dynamic imports in dead code).
function stubMocks(shouldStub: (fileName: string) => boolean): Plugin {
  const mocksDir = path.resolve(__dirname, 'src/mocks') + path.sep
  return {
    name: 'stub-mocks',
    enforce: 'pre',
    load(id) {
      const file = path.resolve(id.split('?')[0])
      if (!file.startsWith(mocksDir) || path.basename(file) === 'index.ts') return null
      if (!shouldStub(path.basename(file))) return null
      const source = fs.readFileSync(file, 'utf8')
      const constants = [...source.matchAll(/^export const (\w+)/gm)].map(m => `export const ${m[1]} = undefined`)
      const functions = [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map(
        m => `export function ${m[1]}() { throw new Error('Mock data is disabled') }`,
      )
      return [...constants, ...functions].join('\n')
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const mocksDisabled = env.VITE_USE_MOCKS === 'false'
  const liveFeatures = (env.VITE_LIVE_FEATURES ?? '').split(',').map(f => f.trim())
  const authLive = mocksDisabled || liveFeatures.includes('auth')

  return {
    plugins: [
      react(),
      tailwindcss(),
      // All mocks go when the backend serves everything; the demo login goes as soon as auth is live.
      stubMocks(file => mocksDisabled || (authLive && file === 'auth.ts')),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
