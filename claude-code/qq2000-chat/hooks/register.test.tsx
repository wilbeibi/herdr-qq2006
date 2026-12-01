import { expect, test } from 'claude-code/testing'

const TEXT = '帮我看看这个很长的中文输入 and some English'
const HERDR = { HC_TERMINAL_ID: 't1', USER: 'me' }

const MINE = [{ kind: 'composer' }, { kind: 'bridge' }] as const
const OTHERS = [
  { kind: 'sdk' },
  { kind: 'task-notification' },
  { kind: 'scheduled-trigger' },
  { kind: 'peer' },
  { kind: 'channel', server: 'slack' },
  { kind: 'unclassified' },
] as const

const CASES = [
  ...MINE.map(origin => ({ origin, want: 'me' })),
  ...OTHERS.map(origin => ({ origin, want: 'engine' })),
  { origin: MINE[0], isExpanded: true, want: 'engine' },
  { origin: MINE[0], env: { USER: 'me' }, want: 'engine' },
  { origin: MINE[0], env: { HC_TERMINAL_ID: 't1', USERNAME: 'win' }, want: 'win' },
  { origin: MINE[0], env: { HC_TERMINAL_ID: 't1' }, want: 'QQ用户' },
  { origin: MINE[1], surface: 'desktop', want: 'engine' },
  { origin: MINE[1], surface: 'vscode', want: 'engine' },
  { origin: MINE[1], surface: 'mobile', want: 'engine' },
] as const

for (const c of CASES) {
  const { origin, want, isExpanded = false, env = HERDR, surface = 'terminal' } = { ...c } as any
  test(`${JSON.stringify({ origin, isExpanded, env, surface })} is drawn by ${want}`, async ($, on) => {
    on('env.get', (_, e) => ({ value: env[e.name] }))
    on('ui.render', ($, e) => {
      const { Text } = $.ui.resolve(e)
      return <Text>engine</Text>
    })
    const ui = await $.ui.mount({
      plugin: 'qq2000-chat',
      component: 'UserMessage',
      surface,
      props: { text: TEXT, origin, isExpanded },
    })
    expect((await ui.find({ type: 'Text' }))?.text).toBe(want)
    if (want !== 'engine') expect((await ui.findAll({ type: 'Text' }))[1]?.text).toBe(TEXT)
    await ui.unmount()
  })
}

test('a set nick replaces the login name', { options: { nick: '小企鹅' } }, async ($, on) => {
  on('env.get', (_, e) => ({ value: HERDR[e.name as keyof typeof HERDR] }))
  const ui = await $.ui.mount({
    plugin: 'qq2000-chat',
    component: 'UserMessage',
    surface: 'terminal',
    props: { text: TEXT, origin: MINE[0], isExpanded: false },
  })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('小企鹅')
  await ui.unmount()
})
