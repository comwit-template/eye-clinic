'use client'

import Link from 'next/link'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, Picture, sectionTitle, textLink } from '@/services/app/_components'

/** 휴대폰용 사진이 있는 방 하나를 화면 폭으로 보여 준다. */
export function RoomRow({ rooms }: { rooms: Clinic['rooms'] }) {
  const room = rooms.find(({ mobileImage }) => mobileImage) ?? rooms[0]
  if (!room) return null
  const { name, text, image, mobileImage } = room
  return (
    <section className="mt-24 bg-case text-white md:mt-40">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[2fr_1fr]">
        <Picture image={image} mobileImage={mobileImage ?? image} alt={name} className={cn('w-full md:aspect-[3/2]', mobileImage ? 'aspect-[4/5]' : 'aspect-[3/2]')} />
        <div className={cn(container, 'flex flex-col justify-end pt-8 pb-10 lg:px-12 lg:py-14')}>
          <h2 className={sectionTitle}>{name}</h2>
          <p className="mt-4 max-w-md text-body text-pretty text-white/80">{text}</p>
          <Link href="/exams" className={cn(textLink, 'mt-6 self-start decoration-white/50')}>검사 순서와 걸리는 시간</Link>
        </div>
      </div>
    </section>
  )
}
