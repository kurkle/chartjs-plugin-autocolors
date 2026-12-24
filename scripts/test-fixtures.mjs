/**
 * Installs the browsers the fixture tests run in, then runs the tests with the
 * given arguments.
 *
 * A headless run in CI uses the Chrome Headless Shell for Chromium, so the full
 * Chromium build is not downloaded for it. Every other run gets it, because a
 * headed run (`--browser.headless=false`) needs it. This is not an npm
 * pre-script, because npm does not pass the arguments on to one.
 */

import { parseCLI } from 'vitest/node'

import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

// Run each package's own CLI with this Node binary instead of looking `npx` up on PATH.
const require = createRequire(import.meta.url)
const run = (name, cli, args) => {
  const pkg = require.resolve(`${name}/package.json`)
  const result = spawnSync(process.execPath, [join(dirname(pkg), cli), ...args], {
    stdio: 'inherit',
  })
  return result.status ?? 1
}

const args = ['run', '--config', 'vitest.browser.config.ts', '--coverage', ...process.argv.slice(2)]

// Vitest's own parser knows every spelling of the option.
const headed = parseCLI(['vitest', ...args]).options.browser?.headless === false
const shellOnly = process.env.CI && !headed ? ['--only-shell'] : []

const installed = run('playwright', 'cli.js', ['install', ...shellOnly, 'chromium', 'firefox'])
process.exit(installed || run('vitest', 'vitest.mjs', args))
