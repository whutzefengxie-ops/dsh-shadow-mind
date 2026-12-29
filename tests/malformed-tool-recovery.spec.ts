import { afterEach, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { Context } from '@deepseek-ai/cordis'
import AgentLoop from '@deepseek-ai/dsh-agent-loop'
import { createTestAgent, mountAgentLoopTestDependencies } from '@deepseek-ai/dsh-agent-loop-testkit'
import { SessionId } from '@deepseek-ai/dsh-session'
import * as Retry from '@deepseek-ai/dsh-llm-retry'
import SubagentRuntime from '@deepseek-ai/dsh-subagent'
import { ToolCallId, type StreamChunk } from '@deepseek-ai/dsh-llm'
import { type ObjectJsonSchema } from '@deepseek-ai/dsh-tools'
import { installShadowMindProvider, startShadowMindRun } from '../src/runtime/subagent-provider.ts'
import { MockAdapter, textResponse, toolCallResponse } from './mock-adapter.ts'

const contexts: Context[] = []
afterEach(async () => { for (const ctx of contexts.splice(0).reverse()) await ctx.fiber.dispose() })
const fixture = JSON.parse(readFileSync(new URL('./fixtures/deepseek-dsml-leak.json', import.meta.url), 'utf8')) as { deltas: string[] }
const schema: ObjectJsonSchema = { type: 'object', properties: { status: { type: 'string' }, content: { type: 'string' }, verdict: { type: 'string' }, refs: { type: 'array', items: { type: 'integer' } } }, required: ['status', 'content', 'verdict', 'refs'] }
const report = () => toolCallResponse('result', 'structured_output', { status: 'report', content: 'Verified.', verdict: 'confirm', refs: [] })
function failure(): StreamChunk[] {
  const args = fixture.deltas.join('')
  const id = ToolCallId('malformed-call')
  return [
    { type: 'block-start', index: 0, blockType: 'reasoning' },
    { type: 'reasoning-delta', index: 0, text: 'Short review reasoning.' },
    { type: 'block-end', index: 0, block: { type: 'reasoning', text: 'Short review reasoning.' } },
    { type: 'block-start', index: 1, blockType: 'tool-call' },
    { type: 'tool-call-delta', index: 1, id, name: 'structured_output', argumentsDelta: args },
    { type: 'block-end', index: 1, block: { type: 'tool-call', id, name: 'structured_output', arguments: args } },
    { type: 'finish', reason: { kind: 'error', failure: { code: 'INVALID_TOOL_ARGUMENTS', message: 'Invalid tool arguments' } } },
  ]
}
async function setup(script: ConstructorParameters<typeof MockAdapter>[0]) {
  const ctx = new Context(); contexts.push(ctx)
  await mountAgentLoopTestDependencies(ctx, { workingDirectory: true })
  await ctx.plugin(Retry)
  await ctx.plugin(AgentLoop, { agents: [] }); await ctx.plugin(SubagentRuntime)
  installShadowMindProvider(ctx)
  const adapter = new MockAdapter(script); ctx.llm.registerAdapter(['selected'], adapter)
  const parent = await createTestAgent(ctx, SessionId('parent'), { provider: 'selected', model: 'review' })
  const start = (signal = new AbortController().signal, thinkFirst = false) => startShadowMindRun(ctx, { parent, prompt: [{ type: 'text', text: 'Review.' }], signal, maxDepth: 1, outputSchema: schema, thinkFirst })
  return { adapter, start }
}

describe('Shadow malformed tool JSON recovery', () => {
  it('uses DSH retry for the failed investigation request, retaining the attempt without exposing it as model history', async () => {
    const { adapter, start } = await setup([textResponse('Plan.'), failure(), report()])
    const run = await start(undefined, true)
    await expect(run.result).resolves.toMatchObject({ stopReason: 'completed', structured: { content: 'Verified.' } })
    expect(adapter.requests).toHaveLength(3)
    expect(adapter.requests[0]!.tools ?? []).toEqual([])
    expect(adapter.requests[2]!.tools!.map(t => t.name)).toContain('structured_output')
    expect(adapter.requests[2]!.messages).toEqual(adapter.requests[1]!.messages)
    expect(JSON.stringify(adapter.requests[2]!.messages)).not.toContain('DSML')
    const events = run.localAgent!.session.snapshotEvents()
    expect(events.filter(e => e.type === 'assistant/attempt')).toHaveLength(1)
    expect(events.filter(e => e.type === 'tool/call')).toHaveLength(1)
    expect(events.filter(e => e.type === 'turn/end')).toHaveLength(1)
    expect(events.filter(e => e.type === 'llm/retry')).toMatchObject([
      { data: { failure: { code: 'INVALID_TOOL_ARGUMENTS' } } },
    ])
    await run.dispose()
  })
})
