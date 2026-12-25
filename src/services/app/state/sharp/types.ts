export type SharpState = { on: boolean }

export type SharpActions = {
  /** 이 브라우저에서 켜 둔 적이 있으면 다시 켠다. */
  restore(): void
  turn(on: boolean): void
}
