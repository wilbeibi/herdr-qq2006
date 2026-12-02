import type { EngineInterface, Register } from 'claude-code'

// A `claude -p` the agent runs inherits HC_TERMINAL_ID: it must not speak for the terminal.
let interactive = false
let told: string | undefined

async function tell($: EngineInterface, model: string) {
  if (!interactive || model === told) return
  const terminal = await $.env.get('HC_TERMINAL_ID')
  if (!terminal) return
  // Without hc this throws: the engine skips the hook and the session goes on.
  const { exitCode } = await $.process.run(['hc', 'label', terminal, `claude_model=${model}`], {
    timeoutMs: 3000,
  })
  if (exitCode === 0) told = model
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    interactive = e.isInteractive
    await tell($, await $.session.model())
    return started
  })

  on('classic.PostModelSwitch', async ($, e, next) => {
    const result = await next(e)
    // $.session.model() still answers the old model here.
    await tell($, e.to_model)
    return result
  })

  on('turn.start', async ($, e, next) => {
    const started = await next(e)
    if (!e.agentId) await tell($, await $.session.model())
    return started
  })

  // After /clear or a resume the process goes on, and no session.start follows a /clear.
  on('session.end', async ($, e, next) => {
    if (e.reason !== 'clear' && e.reason !== 'resume') await tell($, '')
    return next(e)
  })
}
