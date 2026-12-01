import { expect, test } from 'claude-code/testing'

type Step =
  | { start: boolean }
  | { model: string }
  | { switched: string }
  | { turn: true; agentId?: string }
  | { end: string }
  | { hc: 'ok' | 'fails' | 'missing' }

const T1 = { HC_TERMINAL_ID: 't1' }
const set = (model: string) => ['hc', 'label', 't1', `claude_model=${model}`].join(' ')

const CASES: { name: string; env?: Record<string, string>; steps: Step[]; want: string[] }[] = [
  { name: 'start reports', steps: [{ start: true }], want: [set('opus')] },
  { name: 'outside Herdr runs nothing', env: { HC_TERMINAL_ID: '' }, steps: [{ start: true }, { turn: true }, { end: 'other' }], want: [] },
  { name: 'a claude -p run is silent', steps: [{ start: false }, { turn: true }, { end: 'other' }], want: [] },
  { name: 'an unchanged model is told once', steps: [{ start: true }, { turn: true }, { turn: true }], want: [set('opus')] },
  { name: 'a switch is told at once', steps: [{ start: true }, { switched: 'haiku' }], want: [set('opus'), set('haiku')] },
  { name: 'a change nobody announced is told at the next turn', steps: [{ start: true }, { model: 'haiku' }, { turn: true }], want: [set('opus'), set('haiku')] },
  { name: "a subagent's turn is not", steps: [{ start: true }, { model: 'haiku' }, { turn: true, agentId: 'a1' }], want: [set('opus')] },
  { name: 'exit removes the label', steps: [{ start: true }, { end: 'prompt_input_exit' }], want: [set('opus'), set('')] },
  { name: '/clear keeps it', steps: [{ start: true }, { end: 'clear' }], want: [set('opus')] },
  { name: 'a resume keeps it', steps: [{ start: true }, { end: 'resume' }], want: [set('opus')] },
  { name: 'a failed call is tried again', steps: [{ hc: 'fails' }, { start: true }, { hc: 'ok' }, { turn: true }], want: [set('opus'), set('opus')] },
  { name: 'without hc the session goes on', steps: [{ hc: 'missing' }, { start: true }, { switched: 'haiku' }, { model: 'haiku' }, { turn: true }, { end: 'prompt_input_exit' }], want: [set('opus'), set('haiku'), set('haiku'), set('')] },
]

for (const c of CASES) {
  test(c.name, async ($, on) => {
    const ran: string[] = []
    let model = 'opus'
    let hc = 'ok'
    on('env.get', (_, e) => ({ value: (c.env ?? T1 as Record<string, string>)[e.name] }))
    on('session.model', () => ({ value: model }))
    on('process.run', (_, e) => {
      ran.push(e.argv.join(' '))
      if (hc === 'missing') throw new Error('spawn hc ENOENT')
      return { value: { exitCode: hc === 'ok' ? 0 : 1, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
    })
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('session.end', (_, e) => ({ sessionId: e.sessionId }))
    on('turn.start', (_, e) => ({ turnId: e.turnId }))
    on('classic.PostModelSwitch', () => ({}))

    for (const s of c.steps as any[]) {
      if ('hc' in s) hc = s.hc
      if ('model' in s) model = s.model
      if ('start' in s) await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: s.start })
      // As in Claude Code 2.1.333: session.model() still answers the old model here.
      if ('switched' in s)
        expect(
          await $.classic.PostModelSwitch({ from_model: 'opus', to_model: s.switched, requested_model: s.switched, source: 'command' } as any),
        ).toEqual({})
      if ('turn' in s) await $.turn.start({ text: 'hi', turnId: 'x', ...(s.agentId ? { agentId: s.agentId } : {}) } as any)
      if ('end' in s) await $.session.end({ reason: s.end, sessionId: 's' } as any)
    }
    expect(ran).toEqual(c.want)
  })
}
