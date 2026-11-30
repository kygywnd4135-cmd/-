import { defineConfig, type PluginOption } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages 배포 시 BASE_PATH=/sticard/ 로 빌드한다 (.github/workflows/deploy.yml)
const base = process.env.BASE_PATH ?? '/'

/**
 * 빌드 모드
 * - (기본)  웹/PWA — GitHub Pages 링크, 아이패드 "홈 화면에 추가"
 * - ios     아이패드 네이티브 앱(Capacitor) — 파일을 앱 안에 담으므로 서비스워커(PWA 캐시)는 끈다
 * - https   로컬 HTTPS 개발 서버 (마이크·카메라 테스트)
 */
export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [
    react(),
    VitePWA({
      disable: mode === 'ios',
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'Sticard',
        short_name: 'Sticard',
        description: 'Sticard 듀얼 스크린 프로토타입',
        lang: 'ko',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#000000',
        theme_color: '#000000',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 오프라인에서도 아이패드 앱처럼 동작하도록 빌드 결과물과 폰트를 모두 캐시한다
        globPatterns: ['**/*.{js,css,html,png,jpg,jpeg,webp,svg,woff2,mp3,m4a,json}'],
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
      },
    }),
  ]

  // 마이크·카메라 등은 HTTPS에서만 동작한다. `npm run dev:https` 로 로컬 HTTPS 서버를 띄운다.
  if (mode === 'https') plugins.push(basicSsl())

  return {
    base,
    plugins,
    server: { host: true, port: 5173 },
    preview: { host: true, port: 4173 },
  }
})
