import type { Register } from 'claude-code'

const NAME = '#008000'
const PAPER = '#d9f2d0'

export const register: Register = (on, options) => {
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    const { text, origin, isExpanded } = e.props
    const mine = origin.kind === 'composer' || origin.kind === 'bridge'
    if (e.surface !== 'terminal' || !mine || isExpanded) return next(e)

    // Another agent's `hc send` arrives as typed text.
    if (text.startsWith('<hc ')) return next(e)

    // Set in every herdr-core terminal, whichever layout is shown.
    if (!(await $.env.get('HC_TERMINAL_ID'))) return next(e)

    const nick =
      options.nick || (await $.env.get('USER')) || (await $.env.get('USERNAME')) || 'QQ用户'
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" marginTop={1}>
        <Text color={NAME}>{nick}</Text>
        <Box marginLeft={2} backgroundColor={PAPER}>
          <Text color="#000000">{text}</Text>
        </Box>
      </Box>
    )
  })
}
