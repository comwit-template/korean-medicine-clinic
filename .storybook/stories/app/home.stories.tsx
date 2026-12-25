import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-clinic'
import Home from '../../../src/services/app/page/home'

const meta = {
  id: 'app-home',
  title: '사용자/홈',
  component: Home,
  parameters: { nextjs: { navigation: { pathname: '/' } } },
} satisfies Meta<typeof Home>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Opening: Story = {
  name: '서랍 하나만 열기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const { drawers, open } = sampleData.clinic.cabinet
    const next = drawers.find(({ opens }) => opens !== open && opens !== 'today')!
    const front = await canvas.findByRole('button', { name: next.label })
    await userEvent.click(front)
    await expect(front).toHaveAttribute('aria-expanded', 'true')
    await expect(canvas.getAllByRole('button', { expanded: true })).toHaveLength(1)
  },
}
