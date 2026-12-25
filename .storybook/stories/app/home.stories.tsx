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
export const Sharp: Story = {
  name: '또렷하게 보기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const chart = await canvas.findByRole('navigation', { name: '검사판 메뉴' })
    await expect(within(chart).getAllByRole('link')).toHaveLength(sampleData.clinic.chart.rows.length + 1)
    // 넓은 화면과 휴대폰의 스위치 가운데 보이는 것을 누른다.
    const shown = canvas.getAllByRole('switch', { name: '또렷하게 보기' })[0]
    if (shown.getAttribute('aria-checked') === 'false') await userEvent.click(shown)
    await expect(shown).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(shown)
  },
}
export const Picking: Story = {
  name: '흐린 거리 고르기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const { spots, when } = sampleData.clinic.focus
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(spots.near.name) }))
    await userEvent.click(canvas.getByRole('button', { name: when[1] }))
    await expect(canvas.getByRole('link', { name: '이 거리를 담아 예약하기' })).toBeVisible()
  },
}
