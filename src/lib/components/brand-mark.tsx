import { siteConfig } from '@/lib/seo/site-config'
import { cn } from '@/lib/utils/cn'

const SIZES = ['1em', '0.78em', '0.6em']

/** 로고 글자. 검사표의 줄처럼 낱말이 뒤로 갈수록 작아진다. 그림 로고는 없다. */
export function BrandMark({ name = siteConfig.wordmark, className }: { name?: string; className?: string }) {
  return (
    <span className={cn('inline-block font-name leading-none font-semibold tracking-[-0.03em] whitespace-nowrap', className)}>
      {name.split(' ').map((word, index) => (
        <span key={index}>
          {index ? ' ' : ''}
          <span style={{ fontSize: SIZES[Math.min(index, SIZES.length - 1)] }}>{word}</span>
        </span>
      ))}
    </span>
  )
}
