import { AppWindow, GitFork } from 'lucide-vue-next'
import { siBitbucket, siGithub, siGitlab, siWarp } from 'simple-icons'
import { defineComponent, h, type Component, type PropType, type VNode } from 'vue'
import { REMOTE_PROVIDERS, type RemoteProvider } from '../../../shared/types/insight'

const sizeProps = {
  size: { type: Number, default: 16 },
}

const REMOTE_PATHS: Record<Exclude<RemoteProvider, 'other'>, string> = {
  github: siGithub.path,
  gitlab: siGitlab.path,
  bitbucket: siBitbucket.path,
}

function square(size: number): { width: string, height: string } {
  return { width: `${size}px`, height: `${size}px` }
}

export function brandSvg(path: string, size: number, attributes: Record<string, string>): VNode {
  return h('svg', {
    'width': size,
    'height': size,
    'viewBox': '0 0 24 24',
    'fill': 'currentColor',
    'aria-hidden': 'true',
    'class': 'brand-icon',
    ...attributes,
  }, [h('path', { d: path })])
}

export const VscodeIcon = defineComponent({
  name: 'VscodeIcon',
  props: sizeProps,
  setup: props => () => h('img', {
    'src': '/brands/vscode.svg',
    'width': props.size,
    'height': props.size,
    'alt': '',
    'aria-hidden': 'true',
    'draggable': 'false',
    'class': 'brand-icon',
    'data-brand': 'vscode',
  }),
})

export const WarpIcon = defineComponent({
  name: 'WarpIcon',
  props: sizeProps,
  setup: props => () => brandSvg(siWarp.path, props.size, { 'data-brand': 'warp' }),
})

export const WarpWindowIcon = defineComponent({
  name: 'WarpWindowIcon',
  props: sizeProps,
  setup: props => (): VNode => {
    const badge = Math.round(props.size * 0.62)
    return h('span', { 'class': 'brand-icon brand-icon-stack', 'style': square(props.size), 'data-brand': 'warp-window' }, [
      h(WarpIcon, { size: props.size }),
      h('span', { class: 'brand-icon-badge', style: square(badge) }, [h(AppWindow, { size: badge - 3, strokeWidth: 2.5 })]),
    ])
  },
})

export const RemoteIcon = defineComponent({
  name: 'RemoteIcon',
  props: {
    ...sizeProps,
    provider: { type: String as PropType<RemoteProvider>, required: true },
  },
  setup: props => (): VNode => (props.provider === 'other'
    ? h(GitFork, { 'size': props.size, 'data-provider': 'other' })
    : brandSvg(REMOTE_PATHS[props.provider], props.size, { 'data-provider': props.provider })),
})

function providerIcon(provider: RemoteProvider): Component {
  return defineComponent({
    name: `${provider}RemoteIcon`,
    props: sizeProps,
    setup: props => () => h(RemoteIcon, { provider, size: props.size }),
  })
}

const REMOTE_ICONS = Object.fromEntries(REMOTE_PROVIDERS.map(provider => [provider, providerIcon(provider)])) as Record<RemoteProvider, Component>

export function remoteIconOf(provider: RemoteProvider): Component {
  return REMOTE_ICONS[provider]
}
