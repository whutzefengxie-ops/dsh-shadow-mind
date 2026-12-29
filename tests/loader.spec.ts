import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { readPluginMeta } from '@deepseek-ai/dsh-app-boot'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import { mountAgentLoopTestDependencies } from '@deepseek-ai/dsh-agent-loop-testkit'
import CommandRuntime from '@deepseek-ai/dsh-commands'
import SubagentRuntime from '@deepseek-ai/dsh-subagent'
import ApprovalService from '@deepseek-ai/dsh-user-approval'
import { MemorySettings } from './memory-settings.ts'

describe('built plugin entry points', () => {
  it('exposes the bundle title to the plugin manager', () => {
    const meta = readPluginMeta('@whutzefengxie-ops/dsh-shadow-mind', import.meta.url)
    expect(meta?.title).toMatchObject({ en: 'Shadow Mind', zh: 'Shadow Mind' })
  })

  it('activates the runtime and management tools through a real Loader', async () => {
    const dshHome = await mkdtemp(join(tmpdir(), 'dsh-shadow-loader-'))
    const ctx = new Context()
    try {
      await mountAgentLoopTestDependencies(ctx, { workingDirectory: true })
      await ctx.plugin(MemorySettings)
      await ctx.plugin(SubagentRuntime)
      await ctx.plugin(CommandRuntime)
      await ctx.plugin(ApprovalService, { policy: 'never' })
      await ctx.plugin(Loader)

      const runtimeUrl = pathToFileURL(join(import.meta.dirname, '..', 'lib', 'index.js')).href
      const toolUrl = pathToFileURL(join(import.meta.dirname, '..', 'lib', 'tool.js')).href
      await ctx.loader.create({ name: runtimeUrl, config: { dshHome } })
      await ctx.loader.create({ name: toolUrl })
      await ctx.loader.await()

      expect(ctx.get('shadowMind')).toBeDefined()
      expect(ctx.tools.getAll().map(schema => schema.name)).toEqual([
        'list_shadows',
        'update_default_shadow',
        'get_shadow_config',
        'update_shadow_config',
      ])
    } finally {
      await ctx.fiber.dispose()
      await rm(dshHome, { recursive: true, force: true })
    }
  })
})
