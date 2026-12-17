/** Private and secret-shaped text never reaches the database. */

import { describe, expect, it } from 'vitest'
import { REDACTED, scrub } from '../src/privacy.ts'

describe('scrub', () => {
  it('removes private blocks, including across lines and in any case', () => {
    expect(scrub('keep <private>hide</private> keep')).toBe('keep  keep')
    expect(scrub('a<PRIVATE>x\ny</Private>b')).toBe('ab')
  })

  it('removes everything after an unclosed private tag', () => {
    expect(scrub('keep <private>hide forever')).toBe('keep ')
  })

  it.each([
    'sk-abcdefghijklmnop1234',
    'rk_live_1234567890abcdef1234',
    'AIzaSyAbCdEfGhIjKlMnOpQrStUvWxYz0123456',
    'ghp_abcdefghijklmnopqrstuvwx',
    'xoxb-1234567890-abcdef1234',
    'AKIAABCDEFGHIJKLMNOP',
    'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.signature123456',
    'Bearer abcdefghijklmnop.qrstuv',
    'api_key=abcd1234efgh',
    'password: "hunter2hunter2"',
  ])('replaces the credential-shaped string %s', (secret) => {
    expect(scrub(`use ${secret} now`)).toBe(`use ${REDACTED} now`)
  })

  it('redacts PEM private key blocks and URL credentials', () => {
    expect(scrub('key:\n-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAK\n-----END RSA PRIVATE KEY-----\ndone'))
      .toBe(`key:\n${REDACTED}\ndone`)
    expect(scrub('clone https://alice:supersecret@github.com/org/repo.git'))
      .toBe(`clone https://${REDACTED}@github.com/org/repo.git`)
  })

  it('leaves ordinary text alone', () => {
    expect(scrub('the token budget is small')).toBe('the token budget is small')
  })
})
