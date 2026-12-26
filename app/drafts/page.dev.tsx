import { format } from 'date-fns'
import { getDrafts } from '@lib/getDrafts'

export const metadata = { title: 'drafts' }

/**
 * ドラフトの一覧。開発サーバーでだけ存在する (next.config.ts)
 */
export default async function Page() {
    const drafts = await getDrafts()

    return (
        <ul>
            {drafts.map(draft => (
                <li key={draft.slug}>
                    <a href={`/drafts/${encodeURIComponent(draft.slug)}`}>
                        {'error' in draft
                            ? draft.slug
                            : draft.attr.title || draft.slug}
                    </a>{' '}
                    <small>
                        {format(draft.mtime, 'yyyy/MM/dd HH:mm')}
                        {'error' in draft && ` — ${draft.error}`}
                    </small>
                </li>
            ))}
        </ul>
    )
}
