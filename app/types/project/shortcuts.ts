import type { Shortcut } from '../../../shared/types/settings'

export type LaunchShortcut = Exclude<Shortcut, 'links'>
