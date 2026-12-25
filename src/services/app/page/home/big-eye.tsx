'use client'

import css from './chart.module.css'

/** 검사판 맨 윗줄의 눈. 시력검사 글자처럼 획의 굵기가 모두 같고, 화면이 넓어지면 획의 길이만 늘어난다. */
export function BigEye() {
  return (
    <span className={css.eye}>
      <span className="sr-only">눈</span>
      {['first', 'firstFoot', 'bar', 'stem', 'last', 'lastFoot'].map((stroke) => <span key={stroke} aria-hidden="true" className={css[stroke]} />)}
    </span>
  )
}
