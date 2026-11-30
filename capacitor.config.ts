import type { CapacitorConfig } from '@capacitor/cli'

/**
 * 아이패드 네이티브 앱 설정 (Capacitor).
 * 웹 코드(dist/)를 그대로 iOS 앱 안에 담는다 — 화면 코드는 웹과 100% 같다.
 *
 *   npm run ios        웹 빌드 → ios/ 에 복사 → Xcode 열기 (Xcode 필요)
 *   npm run ios:sync   웹 코드만 다시 복사
 */
const config: CapacitorConfig = {
  appId: 'com.sticard.prototype',
  appName: 'Sticard',
  webDir: 'dist',
  backgroundColor: '#000000',
  ios: {
    backgroundColor: '#000000',
    // 화면 전체를 앱이 쓰고(안전 영역은 CSS env() 로 처리), 웹뷰 자체 스크롤·튕김은 끈다
    contentInset: 'never',
    scrollEnabled: false,
    allowsLinkPreview: false,
  },
}

export default config
