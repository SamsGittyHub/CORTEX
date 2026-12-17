/** Prepare a Linux development primary-runtime tree backed by system Node, Python, and workspace pnpm. */

import { execFileSync } from 'node:child_process'
import { chmodSync, cpSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const APP_ROOT = resolve(import.meta.dirname, '..')
const REPOSITORY_ROOT = resolve(APP_ROOT, '..', '..')
const LINUX_RUNTIME_ROOT = join(APP_ROOT, '.desktop-build', 'linux')

/** Return the Linux development primary-runtime directory path. */
export function linuxDevelopmentRuntimeDirectory(): string {
  return join(LINUX_RUNTIME_ROOT, 'primary-runtime')
}

/**
 * Prepare `.desktop-build/linux/{primary-runtime,office-skills}` so `dev:desktop` and
 * `start:desktop` work natively on Linux without a packaged macOS/Windows runtime archive.
 * @returns Absolute path to the prepared `primary-runtime` directory.
 */
export function prepareLinuxDevelopmentRuntime(): string {
  const desktopManifest = JSON.parse(readFileSync(join(APP_ROOT, 'package.json'), 'utf8')) as { version?: string }
  const pnpmManifest = JSON.parse(readFileSync(join(APP_ROOT, 'node_modules', 'pnpm', 'package.json'), 'utf8')) as { version?: string }
  if (typeof desktopManifest.version !== 'string' || typeof pnpmManifest.version !== 'string') {
    throw new Error('linux development runtime: missing desktop or pnpm version')
  }

  const systemNode = process.execPath
  const systemNodeVersion = process.versions.node
  const systemPython = execFileSync('which', ['python3'], { encoding: 'utf8' }).trim()
  const pythonVersion = execFileSync(systemPython, ['-c', 'import platform; print(platform.python_version())'], {
    encoding: 'utf8',
  }).trim()
  const pythonMinor = pythonVersion.split('.').slice(0, 2).join('.')
  const workspacePnpmMjs = realpathSync(join(APP_ROOT, 'node_modules', 'pnpm', 'bin', 'pnpm.mjs'))

  const primaryRuntimeDir = linuxDevelopmentRuntimeDirectory()
  const officeSkillsDir = join(LINUX_RUNTIME_ROOT, 'office-skills')

  rmSync(LINUX_RUNTIME_ROOT, { recursive: true, force: true })
  mkdirSync(join(primaryRuntimeDir, 'dependencies', 'node', 'bin'), { recursive: true })
  mkdirSync(join(primaryRuntimeDir, 'dependencies', 'node', 'node_modules'), { recursive: true })
  mkdirSync(join(primaryRuntimeDir, 'dependencies', 'python', 'bin'), { recursive: true })
  mkdirSync(join(primaryRuntimeDir, 'dependencies', 'python', 'lib', `python${pythonMinor}`, 'site-packages'), { recursive: true })
  mkdirSync(join(primaryRuntimeDir, 'dependencies', 'pnpm', 'bin'), { recursive: true })

  const nodeShim = join(primaryRuntimeDir, 'dependencies', 'node', 'bin', 'node')
  writeFileSync(nodeShim, `#!/usr/bin/env bash\nexec ${JSON.stringify(systemNode)} "$@"\n`)
  chmodSync(nodeShim, 0o755)

  const pythonShim = join(primaryRuntimeDir, 'dependencies', 'python', 'bin', 'python3')
  writeFileSync(pythonShim, `#!/usr/bin/env bash\nexec ${JSON.stringify(systemPython)} "$@"\n`)
  chmodSync(pythonShim, 0o755)

  const pnpmShim = join(primaryRuntimeDir, 'dependencies', 'pnpm', 'bin', 'pnpm.mjs')
  writeFileSync(pnpmShim, `import ${JSON.stringify(workspacePnpmMjs)}\n`)

  writeFileSync(
    join(primaryRuntimeDir, 'runtime.json'),
    `${JSON.stringify({
      desktopVersion: desktopManifest.version,
      platform: process.platform,
      arch: process.arch,
      python: pythonVersion,
      node: systemNodeVersion,
      pnpm: pnpmManifest.version,
      pythonPackages: {},
    }, undefined, 2)}\n`,
  )

  const officeAssets = join(REPOSITORY_ROOT, 'packages', 'skill', 'skill-office', 'assets')
  cpSync(officeAssets, officeSkillsDir, { recursive: true })
  return primaryRuntimeDir
}
