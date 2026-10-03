import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

// With mocks off, every module in src/mocks is replaced by same-named empty
// stubs so sample data and demo credentials never reach dist/ (Rollup would
// otherwise still bundle them, e.g. as chunks for dynamic imports in dead code).
function stubMocks(): Plugin {
  const mocksDir = path.resolve(__dirname, 'src/mocks') + path.sep
  return {
    name: 'stub-mocks',
    enforce: 'pre',
    load(id) {
      const file = path.resolve(id.split('?')[0])
      if (!file.startsWith(mocksDir) || path.basename(file) === 'index.ts') return null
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
  const useMocks = env.VITE_USE_MOCKS !== 'false'

  return {
    plugins: [react(), tailwindcss(), ...(useMocks ? [] : [stubMocks()])],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
