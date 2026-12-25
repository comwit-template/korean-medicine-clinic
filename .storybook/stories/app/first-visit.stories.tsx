import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import FirstVisit from '../../../src/services/app/page/first-visit'

const meta = {
  id: 'app-first-visit',
  title: '사용자/처음 오시는 분',
  component: FirstVisit,
  parameters: { nextjs: { navigation: { pathname: '/first-visit' } } },
} satisfies Meta<typeof FirstVisit>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
