import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-clinic'
import Exams from '../../../src/services/app/page/exams'

const meta = {
  id: 'app-exams',
  title: '사용자/검사 순서',
  component: Exams,
  parameters: { nextjs: { navigation: { pathname: '/exams' } } },
} satisfies Meta<typeof Exams>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Dilating: Story = {
  name: '동공을 넓히는 진료',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const child = sampleData.clinic.treatments.find(({ id }) => id === 'child')!
    await userEvent.click(await canvas.findByRole('button', { name: new RegExp(child.name) }))
    await expect(await canvas.findByText(sampleData.clinic.dilation)).toBeVisible()
  },
}
