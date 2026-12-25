'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/lib/components/brand-mark'
import type { Clinic } from '@/lib/clinic'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { SharpSwitch } from '@/services/app/_components'
import { menu } from './menu'

/** 검사판을 두른 검은 테두리의 윗변. 홈에는 판 아래에 영어 이름이 있으므로 한글 이름만 적는다. */
export function Header({ clinic }: { clinic: Clinic }) {
  const pathname = usePathname()
  const link = (href: string) => cn('flex h-full items-center text-body font-medium underline-offset-8 hover:underline', focusRing, pathname === href && 'font-bold underline decoration-2')
  return (
    <header className="sticky top-0 z-sticky bg-case text-white">
      <div className="flex min-h-14 flex-wrap items-stretch justify-between pl-5 md:h-14 md:flex-nowrap md:pl-6 lg:h-18">
        <Link href="/" aria-label={`${clinic.koreanName} 첫 화면`} className={cn('flex items-center', focusRing)}>
          {pathname === '/' ? <span className="text-[1.0625rem] font-bold tracking-[0.06em] lg:text-[1.25rem]">{clinic.koreanName}</span> : <BrandMark name={clinic.name} className="text-[1.5rem] lg:text-[1.75rem]" />}
        </Link>
        <nav aria-label="주요 메뉴" className="flex">
          <ul className="flex items-stretch gap-9 pr-5 md:pr-8">
            {menu.map(({ href, label }) => <li key={href} className="max-lg:hidden"><Link href={href} aria-current={pathname === href ? 'page' : undefined} className={link(href)}>{label}</Link></li>)}
            {pathname === '/' ? <li className="flex items-center md:hidden"><SharpSwitch /></li> : null}
            <li className={cn(pathname === '/' && 'max-md:hidden')}><Link href="/booking" aria-current={pathname === '/booking' ? 'page' : undefined} className={link('/booking')}>예약 확인</Link></li>
          </ul>
          <Link href="/reserve" className={cn('my-2.5 mr-2.5 flex items-center bg-white px-8 text-body font-bold text-black hover:bg-edge max-md:hidden lg:px-10', focusRing)}>예약</Link>
        </nav>
      </div>
      {/* 태블릿에는 아래 막대가 없으므로 메뉴를 한 줄 더 둔다. */}
      <nav aria-label="둘러보기" className="border-t border-white/20 max-md:hidden lg:hidden">
        <ul className="flex h-12 items-stretch gap-8 px-6">
          {menu.map(({ href, label }) => <li key={href}><Link href={href} aria-current={pathname === href ? 'page' : undefined} className={link(href)}>{label}</Link></li>)}
        </ul>
      </nav>
    </header>
  )
}
