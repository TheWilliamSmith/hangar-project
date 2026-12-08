import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectReadmeSection from '../../../../../../app/components/project/details/readme/ProjectReadmeSection.vue'
import type { ProjectReadme, ReadmeBlock } from '../../../../../../shared/types/readme'

function readme(blocks: ReadmeBlock[], truncated = false): ProjectReadme {
  return { file: 'README.md', blocks, truncated }
}

const paragraph = (value: string): ReadmeBlock => ({ type: 'paragraph', children: [{ type: 'text', value }] })

describe('ProjectReadmeSection', () => {
  it('renders headings one level below the page and escapes text', async () => {
    const wrapper = await mountSuspended(ProjectReadmeSection, {
      props: { readme: readme([{ type: 'heading', depth: 1, children: [{ type: 'text', value: '<img src=x onerror=alert(1)>' }] }]) },
    })

    expect(wrapper.find('h3').text()).toBe('<img src=x onerror=alert(1)>')
    expect(wrapper.find('[data-testid="readme"] img').exists()).toBe(false)
    expect(wrapper.find('.file').text()).toBe('README.md')
  })

  it('opens web links in a new tab without referrer and keeps local links as text', async () => {
    const wrapper = await mountSuspended(ProjectReadmeSection, {
      props: {
        readme: readme([{
          type: 'paragraph',
          children: [
            { type: 'link', href: 'https://example.com/', children: [{ type: 'text', value: 'site' }] },
            { type: 'link', href: null, children: [{ type: 'text', value: 'docs' }] },
          ],
        }]),
      },
    })
    const links = wrapper.findAll('a')

    expect(links).toHaveLength(1)
    expect(links[0]!.attributes()).toMatchObject({ href: 'https://example.com/', target: '_blank', rel: 'noopener noreferrer nofollow' })
    expect(wrapper.find('.readme-local-link').text()).toBe('docs')
  })

  it('shows images as their alt text without loading them', async () => {
    const wrapper = await mountSuspended(ProjectReadmeSection, {
      props: { readme: readme([{ type: 'paragraph', children: [{ type: 'image', alt: 'build status' }] }]) },
    })

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('[data-testid="readme-image"]').text()).toBe('build status')
  })

  it('renders lists, tasks, code and tables', async () => {
    const wrapper = await mountSuspended(ProjectReadmeSection, {
      props: {
        readme: readme([
          { type: 'list', ordered: true, start: 3, items: [{ checked: null, children: [paragraph('three')] }] },
          { type: 'list', ordered: false, start: null, items: [{ checked: true, children: [paragraph('done')] }] },
          { type: 'code', lang: 'sh', value: 'pnpm dev' },
          { type: 'table', align: [null, 'right'], rows: [[[{ type: 'text', value: 'Name' }], [{ type: 'text', value: 'Port' }]], [[{ type: 'text', value: 'app' }], [{ type: 'text', value: '3000' }]]] },
        ]),
      },
    })

    expect(wrapper.find('ol').attributes('start')).toBe('3')
    expect(wrapper.find('input[type="checkbox"]').attributes()).toHaveProperty('disabled')
    expect(wrapper.find('pre').text()).toBe('pnpm dev')
    expect(wrapper.findAll('th').map(cell => cell.text())).toEqual(['Name', 'Port'])
    expect(wrapper.findAll('td')[1]!.attributes('style')).toContain('text-align: right')
  })

  it('folds a long README until asked', async () => {
    const wrapper = await mountSuspended(ProjectReadmeSection, {
      props: { readme: readme(Array.from({ length: 12 }, (_, index) => paragraph(`line ${index}`))) },
    })
    const toggle = wrapper.find('[data-testid="readme-toggle"]')

    expect(wrapper.find('[data-testid="readme"]').classes()).toContain('collapsed')
    await toggle.trigger('click')
    expect(wrapper.find('[data-testid="readme"]').classes()).not.toContain('collapsed')
    expect(toggle.attributes('aria-expanded')).toBe('true')
  })

  it('says when the README is cut or empty', async () => {
    const cut = await mountSuspended(ProjectReadmeSection, { props: { readme: readme([paragraph('start')], true) } })
    const empty = await mountSuspended(ProjectReadmeSection, { props: { readme: readme([]) } })

    expect(cut.text()).toContain('only its beginning is shown')
    expect(empty.text()).toContain('README.md is empty.')
  })
})
