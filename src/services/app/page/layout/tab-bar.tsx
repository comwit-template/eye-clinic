'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '검사판' },
  { href: '/treatments', label: '진료' },
  { href: '/reserve', label: '예약' },
  { href: '/exams', label: '검사' },
  { href: '/location', label: '오시는 길' },
]

/** 휴대폰의 아래 막대. 검은 테두리의 아랫변이고 지금 있는 칸에만 불이 켜진다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] bg-case md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar bg-case pb-[env(safe-area-inset-bottom)] text-white md:hidden">
        <ul className="grid h-14 grid-cols-5 items-stretch p-1">
          {tabs.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn('flex h-full items-center justify-center text-label whitespace-nowrap', pathname === href ? 'bg-white font-bold text-black' : 'font-medium')}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
