import { readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const ROOT_DIR = process.cwd()
const LOGIC_EXTENSIONS = new Set(['.ts', '.js', '.mjs', '.glsl'])
const OTHER_EXTENSIONS = new Set(['.vue', '.css', '.json', '.html'])
const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.nuxt',
  '.output',
  '.git',
  'dist',
  'coverage',
  'playwright-report',
  'test-results'
])
const EXCLUDED_FILES = new Set(['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock'])

const MAX_LOGIC_LINES = 200
const MAX_OTHER_LINES = 500

/**
 * Extracts line count of the <script> section inside a Vue SFC.
 */
function countVueScriptLines(content) {
  const match = content.match(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/i)
  if (!match) return 0
  return match[1].split(/\r?\n/).length
}

/**
 * Recursively collects authored files outside build/dependency directories.
 */
function walk(dir, results = []) {
  for (const entry of readdirSync(dir)) {
    if (EXCLUDED_DIRS.has(entry) || EXCLUDED_FILES.has(entry)) continue
    const fullPath = join(dir, entry)
    const stats = statSync(fullPath)
    if (stats.isDirectory()) {
      walk(fullPath, results)
    } else {
      results.push(fullPath)
    }
  }
  return results
}

const files = walk(ROOT_DIR)
const violations = []

for (const filePath of files) {
  const ext = extname(filePath)
  const relPath = relative(ROOT_DIR, filePath).replaceAll('\\', '/')
  if (!LOGIC_EXTENSIONS.has(ext) && !OTHER_EXTENSIONS.has(ext)) continue

  const content = readFileSync(filePath, 'utf8')
  const totalLines = content.split(/\r?\n/).length

  if (LOGIC_EXTENSIONS.has(ext) && totalLines > MAX_LOGIC_LINES) {
    violations.push(`${relPath}: ${totalLines} linhas (limite lógica: ${MAX_LOGIC_LINES})`)
  }

  if (OTHER_EXTENSIONS.has(ext) && totalLines > MAX_OTHER_LINES) {
    violations.push(`${relPath}: ${totalLines} linhas (limite arquivo: ${MAX_OTHER_LINES})`)
  }

  if (ext === '.vue') {
    const scriptLines = countVueScriptLines(content)
    if (scriptLines > MAX_LOGIC_LINES) {
      violations.push(
        `${relPath} (<script>): ${scriptLines} linhas (limite lógica Vue: ${MAX_LOGIC_LINES})`
      )
    }
  }
}

if (violations.length > 0) {
  console.error('Violações de limite de linhas detectadas:')
  for (const item of violations) {
    console.error(` - ${item}`)
  }
  process.exit(1)
}

console.log(`check-line-limits: ${files.length} arquivos verificados sem violações.`)
