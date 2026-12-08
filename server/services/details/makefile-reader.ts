import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { MAKE_TARGET_MAX_LENGTH, MAKE_TARGET_PATTERN } from '../../../shared/schemas/run'
import type { MakeTarget } from '../../../shared/types/makefile'
import type { MakefileReader } from '../../types/details'
import { readRegularFile } from '../filesystem/safe-files'

const MAKEFILE_NAMES = ['GNUmakefile', 'makefile', 'Makefile']
const MAKEFILE_MAX_BYTES = 256 * 1024
const TARGET_LIMIT = 80
const RECIPE_LINE_LIMIT = 12
const TEXT_MAX_LENGTH = 200

const RULE = /^([^\s:#=][^:#=]*?)\s*::?(.*)$/
const ASSIGNMENT = /^:?=/
const INLINE_DESCRIPTION = /\s##\s*(.*)$/
const COMMENT = /^#+\s?(.*)$/
const DEFINE = /^(?:override\s+|export\s+)?define\b/
const ENDEF = /^endef\b/

function clip(value: string): string {
  return value.trim().slice(0, TEXT_MAX_LENGTH)
}

function logicalLines(content: string): string[] {
  return content.replace(/\r\n?/g, '\n').replace(/[ \t]*\\\n[ \t]*/g, ' ').split('\n')
}

function isTargetName(name: string): boolean {
  return name.length <= MAKE_TARGET_MAX_LENGTH && MAKE_TARGET_PATTERN.test(name)
}

interface Rule {
  names: string[]
  description: string | null
  recipe: string | null
}

function parseRule(line: string, comment: string | null): Rule | null {
  const match = RULE.exec(line)
  const rest = match?.[2] ?? ''
  if (!match || ASSIGNMENT.test(rest)) {
    return null
  }
  const [prerequisites = '', recipe = ''] = rest.split(/;(.*)/s)
  const inline = INLINE_DESCRIPTION.exec(prerequisites)
  if ((inline ? prerequisites.slice(0, inline.index) : prerequisites).includes('=')) {
    return null
  }
  const description = inline?.[1] ?? comment
  return {
    names: (match[1] ?? '').split(/\s+/).filter(isTargetName),
    description: description ? clip(description) : null,
    recipe: recipe.trim() ? clip(recipe) : null,
  }
}

export function parseMakefile(content: string): MakeTarget[] {
  const targets = new Map<string, MakeTarget>()
  let current: MakeTarget[] = []
  let comment: string | null = null
  let inDefine = false

  for (const line of logicalLines(content)) {
    if (inDefine) {
      inDefine = !ENDEF.test(line.trim())
      continue
    }
    if (line.startsWith('\t')) {
      const step = clip(line)
      current.filter(target => step && target.recipe.length < RECIPE_LINE_LIMIT).forEach(target => target.recipe.push(step))
      continue
    }
    const text = line.trim()
    if (!text) {
      comment = null
      continue
    }
    const note = COMMENT.exec(text)
    inDefine = DEFINE.test(text)
    const rule = note || inDefine ? null : parseRule(line, comment)
    current = (rule?.names ?? []).filter(name => !targets.has(name)).map((name) => {
      const target: MakeTarget = { name, description: rule?.description ?? null, recipe: rule?.recipe ? [rule.recipe] : [] }
      targets.set(name, target)
      return target
    })
    comment = note ? clip(note[1] ?? '') || comment : null
  }
  return [...targets.values()]
}

export function createMakefileReader(): MakefileReader {
  return {
    async read(path: string) {
      const entries = await readdir(path, { withFileTypes: true }).catch(() => [])
      const present = new Set(entries.filter(entry => entry.isFile()).map(entry => entry.name))
      const file = MAKEFILE_NAMES.find(name => present.has(name))
      const content = file ? await readRegularFile(join(path, file), MAKEFILE_MAX_BYTES) : null
      if (!file || content === null) {
        return null
      }
      const targets = parseMakefile(content)
      return { file, targets: targets.slice(0, TARGET_LIMIT), truncated: targets.length > TARGET_LIMIT }
    },
  }
}
