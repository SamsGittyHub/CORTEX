/**
 * Text that must never reach the memory database: anything the user wrapped
 * in `<private>` tags, and strings shaped like credentials.
 * @module @cortex-ai/cortex-memory/privacy
 */

const PRIVATE_BLOCK = /<private>[\s\S]*?<\/private>/giu
const PRIVATE_OPEN = /<private>[\s\S]*$/iu
const PEM_BLOCK = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/gu
const PEM_OPEN = /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*$/u
const URL_CREDENTIALS = /\b(https?:\/\/)[^/\s:@]+:[^/\s@]+@/giu

const SECRET_PATTERNS: readonly RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{16,}/gu,
  /\b[rs]k_(?:live|test)_[0-9A-Za-z]{16,}\b/gu,
  /\bAIza[0-9A-Za-z_-]{35}\b/gu,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/gu,
  /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/gu,
  /\bAKIA[0-9A-Z]{16}\b/gu,
  /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/gu,
  /\bBearer\s+[A-Z0-9._~+/=-]{16,}/giu,
  /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*["']?[^\s"']{8,}["']?/giu,
]

/** The text that replaces a removed secret. */
export const REDACTED = '[redacted]'

/**
 * Remove private and secret-shaped text.
 * @param text - text bound for the memory database.
 * @returns the text without `<private>…</private>` blocks (an unclosed tag removes the rest),
 *   with each credential-shaped string replaced by {@link REDACTED}.
 */
export function scrub(text: string): string {
  let clean = text
    .replace(PRIVATE_BLOCK, '')
    .replace(PRIVATE_OPEN, '')
    .replace(PEM_BLOCK, REDACTED)
    .replace(PEM_OPEN, REDACTED)
    .replace(URL_CREDENTIALS, `$1${REDACTED}@`)
  for (const pattern of SECRET_PATTERNS) clean = clean.replace(pattern, REDACTED)
  return clean
}
