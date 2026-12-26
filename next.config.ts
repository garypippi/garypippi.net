import { NextConfig } from 'next'
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants'

const nextConfig = (phase: string): NextConfig => ({
    output: 'export',
    // `page.dev.tsx` は開発サーバーでだけルートになる (ドラフトのプレビュー)。
    // 本番ビルドではルートとして存在しないので out/ に出ない
    pageExtensions:
        phase === PHASE_DEVELOPMENT_SERVER
            ? ['dev.tsx', 'tsx', 'ts', 'jsx', 'js']
            : ['tsx', 'ts', 'jsx', 'js'],
})

export default nextConfig
