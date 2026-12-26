import 'highlight.js/styles/atom-one-dark.css'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Post } from '@lib/components/Post'
import { Header } from '@lib/components/Header'
import { getMdast } from '@lib/getMdast'
import { getDraft, getDraftSlugs } from '@lib/getDrafts'

/**
 * `output: 'export'` は開発サーバーでも generateStaticParams を要求する。
 * 開発サーバーではリクエストごとに呼ばれるので、新しいドラフトもそのまま開ける
 */
export async function generateStaticParams() {
    return getDraftSlugs().then(slugs => slugs.map(slug => ({ slug })))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const draft = await getDraft(decodeURIComponent((await params).slug))
    if (!draft) {
        return {}
    }
    return { title: 'error' in draft ? draft.slug : draft.attr.title }
}

/**
 * ドラフトのプレビュー。開発サーバーでだけ存在する (next.config.ts)。
 * 未対応の Markdown ノードは本番ビルドと同じく例外になる
 */
export default async function Page({ params }: Props) {
    const draft = await getDraft(decodeURIComponent((await params).slug))
    if (!draft) {
        notFound()
    }
    if ('error' in draft) {
        throw new Error(`${draft.slug}: ${draft.error}`)
    }
    const { attr, body } = draft

    return (
        <>
            <Header
                title={attr.title ?? ''}
                date={attr.date}
                tags={attr.tags ?? []}
            />
            <Post node={getMdast(body)} />
        </>
    )
}
