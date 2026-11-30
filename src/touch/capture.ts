/**
 * 손가락(포인터)을 이 요소에 붙잡아 둔다 — 요소 밖으로 나가도 move/up 이 계속 온다.
 * 이미 떨어진 손가락이면 브라우저가 예외를 던지는데, 그때 제스처가 반쯤 시작된 채 멈추지 않도록 삼킨다.
 */
export function capturePointer(el: Element, pointerId: number) {
  try {
    el.setPointerCapture?.(pointerId)
  } catch {
    // 이미 끝난 포인터 — 붙잡지 않아도 이벤트는 정상 처리된다
  }
}
