'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/lib/components/brand-mark'
import type { Clinic } from '@/lib/clinic'
import { cn } from '@/lib/utils'
import { container, figure } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = clinic
  const facts = [
    contact.owner && `대표 ${contact.owner}`,
    contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`,
    contact.licenseNumber && `의료기관 개설신고 ${contact.licenseNumber}`,
    contact.reviewNumber && `의료광고 심의 ${contact.reviewNumber}`,
  ].filter(Boolean)
  return (
    <footer className="mt-auto bg-case text-white">
      <div className={cn(container, 'grid gap-12 py-14 md:grid-cols-[1fr_auto] md:py-20')}>
        <div>
          <BrandMark name={clinic.name} className="text-[2.75rem] md:text-[4rem]" />
          <p className="mt-8 max-w-lg border-l-[3px] border-white pl-4 text-body font-semibold text-pretty">{clinic.urgent} <a href="tel:119" className={cn('underline underline-offset-4', figure)}>119</a></p>
          <address className="mt-8 space-y-1.5 text-label leading-normal not-italic">
            <p className="font-bold">{clinic.koreanName}</p>
            <p>{location.address}</p>
            <p><a href={`tel:${contact.phone}`} className={cn('underline-offset-4 hover:underline', figure)}>{contact.phone}</a></p>
            {contact.email ? <p>{contact.email}</p> : null}
            {facts.length ? <p className="text-white/70">{facts.join(' · ')}</p> : null}
          </address>
        </div>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-2 gap-x-12 text-body md:grid-cols-1">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
