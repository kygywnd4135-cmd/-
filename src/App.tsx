import { DeviceStage } from './device/DeviceStage'
import { Screen } from './device/Screen'
import { useIosGuards } from './device/useIosGuards'
import { useMouseScroll } from './device/useMouseScroll'
import { DevLayer } from './dev/DevLayer'
import { SceneSlot } from './flow/SceneSlot'
import { DragLayer } from './touch/dnd/DragLayer'

export default function App() {
  useIosGuards()
  useMouseScroll()

  return (
    <>
      <DeviceStage>
        <Screen id="small">
          <SceneSlot screen="small" />
        </Screen>
        <Screen id="main">
          <SceneSlot screen="main" />
        </Screen>
        {/* 화면 사이를 넘나드는 드래그 물체 */}
        <DragLayer />
      </DeviceStage>
      <DevLayer />
    </>
  )
}
