import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { clock } from '../../../src/lib/booking'
import { nextVisits, type Doctor } from '../../../src/lib/clinic'
import { sampleCalendar, sampleData } from '../../../src/lib/sample-clinic'
import Reserve from '../../../src/services/app/page/reserve'

const [first] = sampleData.clinic.treatments
const doctors: Doctor[] = sampleData.doctors.map((doctor) => ({ ...doctor, id: doctor.slug }))
/** 첫 화면에서 누른 것과 같은 가장 가까운 날 */
const [near] = nextVisits(sampleData.clinic, doctors, sampleCalendar(), first)
const chosen = { treatment: first.id, day: near.day, at: clock(near.time.start) }

const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: { nextjs: { navigation: { pathname: '/reserve' } } },
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '진료 고르기' }
export const Time: Story = {
  name: '담당과 시각 고르기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { treatment: first.id } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [day] = await canvas.findAllByRole('button', { name: /월 .*일.*가능/ })
    await expect(day).toBeEnabled()
  },
}
export const Picking: Story = {
  name: '진료 누르기',
  play: async ({ canvasElement }) => {
    await userEvent.click(await within(canvasElement).findByRole('button', { name: new RegExp(first.name) }))
  },
}
export const Marks: Story = {
  name: '하루 위에 표시하기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { ...chosen, step: 'marks' } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const day = await canvas.findByRole('slider', { name: '불편한 때' })
    day.focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await userEvent.click(await canvas.findByRole('button', { name: sampleData.clinic.day.words[0][0] }))
    await userEvent.click(canvas.getAllByRole('button', { name: '다음' })[0])
    await expect(await canvas.findByText('동의하거나 표시를 비워 주세요.')).toBeVisible()
  },
}
export const Skipped: Story = {
  name: '표시하지 않고 건너뛰기',
  parameters: { nextjs: { navigation: { pathname: '/reserve', query: { ...chosen, step: 'marks' } } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(await canvas.findByRole('button', { name: /건너뛰기/ }))
    // 스토리북의 주소는 흉내라 화면은 바뀌지 않는다. 다음 단계로 보내는지만 본다.
    await expect(new URLSearchParams(window.location.search).get('step')).toBe('person')
  },
}
