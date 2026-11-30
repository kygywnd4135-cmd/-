/** className 합치기 — falsy 값은 건너뛴다 */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ')
}
