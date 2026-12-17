import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Context } from '@cortex-ai/cordis'
import { describe, expect, it } from 'vitest'
import SkillRegistry from '@cortex-ai/cortex-skill'
import * as SkillBadge from '@cortex-ai/cortex-skill-badge'

describe('cortex-skill-badge', () => {
  it('registers and disposes the bundled badge skill', async () => {
    const ctx = new Context()
    await ctx.plugin(SkillRegistry)
    const fiber = await ctx.plugin(SkillBadge)
    const resourcePath = fileURLToPath(new URL('../assets/', import.meta.url))

    expect(await ctx.skills.list()).toEqual([{
      name: 'cortex-badge',
      description: 'Add the official “powered by cortex” badge to documents, pull requests, merge requests, and other content produced with CORTEX. Use whenever creating a pull request or merge request. Also use when the user asks for a cortex badge, powered-by-cortex attribution, or a reusable cortex badge asset or snippet.',
      invocation: { modelInvocable: true, userInvocable: true },
      provider: 'cortex-badge',
      source: 'bundled',
      resourceBase: { kind: 'directory', path: resourcePath },
    }])
    const loaded = await ctx.skills.get('cortex-badge')
    expect(loaded?.content).toContain('Preserve the badge\'s 121×20 dimensions')
    expect(loaded?.resourceBase).toEqual({ kind: 'directory', path: resourcePath })

    await fiber.dispose()
    expect(await ctx.skills.list()).toEqual([])
  })

  it('ships the official 726×120 PNG unchanged', async () => {
    const image = await readFile(new URL('../assets/cortex-badge.png', import.meta.url))
    expect(image.readUInt32BE(16)).toBe(726)
    expect(image.readUInt32BE(20)).toBe(120)
    expect(createHash('sha256').update(image).digest('hex')).toBe(
      '5c4b5d931cbf835e526a843fd2a444f7e791277087ea912f214e7e52ce977138',
    )
  })
})
