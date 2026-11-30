/**
 * 작은 화면의 점으로 찍은 화살표 (Figma 1500:6624 / 1500:6643, 11.38×17.19, 점 1.7px)
 * 왼쪽(<) 기준 점 위치 — 오른쪽은 좌우 반전
 */
const DOTS: [number, number][] = [
  [7.74, 0], [9.68, 0], [5.81, 1.94], [7.74, 1.94], [3.87, 3.87], [5.81, 3.87], [1.94, 5.81], [3.87, 5.81],
  [0, 7.74], [1.94, 7.74], [1.94, 9.68], [3.87, 9.68], [3.87, 11.62], [5.81, 11.62], [5.81, 13.55],
  [7.74, 13.55], [7.74, 15.49], [9.68, 15.49],
]
const R = 0.85

export function DotChevron({ dir, color = '#252525' }: { dir: 'left' | 'right'; color?: string }) {
  return (
    <svg
      width="11.38"
      height="17.19"
      viewBox="0 0 11.38 17.19"
      aria-hidden
      style={{ display: 'block', transform: dir === 'right' ? 'scaleX(-1)' : undefined }}
    >
      {DOTS.map(([x, y], i) => (
        <circle key={i} cx={x + R} cy={y + R} r={R} fill={color} />
      ))}
    </svg>
  )
}
