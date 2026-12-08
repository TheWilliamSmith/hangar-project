import { describe, expect, it } from 'vitest'
import { renderTabConfig, tomlString } from '../../../../server/services/launch/tab-config'

describe('tomlString', () => {
  it('escapes quotes, backslashes and control characters', () => {
    expect(tomlString('say "hi" \\ bye')).toBe('"say \\"hi\\" \\\\ bye"')
    expect(tomlString(`a\nb${String.fromCharCode(0x7f)}`)).toBe('"a\\u000ab\\u007f"')
    expect(tomlString('café ✈')).toBe('"café ✈"')
  })

  it('replaces lone surrogates', () => {
    expect(tomlString(`a${String.fromCharCode(0xd800)}b`)).toBe(`"a${String.fromCharCode(0xfffd)}b"`)
  })
})

describe('renderTabConfig', () => {
  it('opens one pane in the project folder for one command', () => {
    expect(renderTabConfig({ name: 'Hangar: api', directory: '/Users/me/dev/api', commands: ['pnpm dev'] })).toBe([
      'name = "Hangar: api"',
      '',
      '[[panes]]',
      'id = "pane_1"',
      'type = "terminal"',
      'directory = "/Users/me/dev/api"',
      'commands = ["pnpm dev"]',
      'is_focused = true',
      '',
    ].join('\n'))
  })

  it('splits the tab side by side for several commands', () => {
    const config = renderTabConfig({ name: 'Hangar: api', directory: '/dev/api', commands: ['docker compose up', 'pnpm dev'] })

    expect(config).toContain('[[panes]]\nid = "root"\nsplit = "horizontal"\nchildren = ["pane_1", "pane_2"]')
    expect(config).toContain('id = "pane_2"\ntype = "terminal"\ndirectory = "/dev/api"\ncommands = ["pnpm dev"]')
    expect(config.match(/is_focused/g)).toHaveLength(1)
  })

  it('lets Warp pick the folder when there is none', () => {
    const config = renderTabConfig({ name: 'Hangar: stop api', directory: null, commands: ['docker stop \'api\''] })

    expect(config).not.toContain('directory')
    expect(config).toContain('commands = ["docker stop \'api\'"]')
  })

  it('keeps hostile names and paths inside their strings', () => {
    const config = renderTabConfig({ name: 'x"\n[[panes]] {{evil}}', directory: '/dev/a"b', commands: ['echo "a\\b"'] })

    expect(config).toContain('name = "x\\"\\u000a[[panes]] evil"')
    expect(config).toContain('directory = "/dev/a\\"b"')
    expect(config).toContain('commands = ["echo \\"a\\\\b\\""]')
    expect(config.split('\n').filter(line => line === '[[panes]]')).toHaveLength(1)
  })
})
