import { readdir, readFile, stat } from 'fs/promises'
import { join } from 'path'
import { parse } from 'smol-toml'
import { BLOG_PATH } from './environments'
import { Post } from './getPost'

/**
 * ドラフトの置き場所。`cli/blog.mts` の `DRAFTS_DIR` と同じ
 */
const DRAFTS_DIR = '.drafts'

export type Draft = {
    slug: string
    mtime: Date
} & ({ attr: Partial<Post['attr']>; body: string } | { error: string })

const read = async (slug: string): Promise<Draft> => {
    const path = join(BLOG_PATH, DRAFTS_DIR, `${slug}.md`)
    const [buf, { mtime }] = await Promise.all([
        readFile(path, 'utf8'),
        stat(path),
    ])
    const matched = /^\+{3}\s([^]*?(?!\+{3}))\s\+{3}\s([^]*)$/.exec(buf)
    if (matched?.length !== 3) {
        return { slug, mtime, error: 'フロントマターを分割できない' }
    }
    try {
        return {
            slug,
            mtime,
            attr: parse(matched[1]) as Partial<Post['attr']>,
            body: matched[2],
        }
    } catch (e) {
        return { slug, mtime, error: String(e) }
    }
}

/**
 * ドラフトのスラッグ一覧 (開発サーバー専用)
 */
export const getDraftSlugs = async (): Promise<string[]> =>
    readdir(join(BLOG_PATH, DRAFTS_DIR))
        .then(names =>
            names
                .filter(name => name.endsWith('.md'))
                .map(name => name.replace(/\.md$/, '')),
        )
        .catch(() => [])

/**
 * ドラフトを更新の新しい順に返す (開発サーバー専用)。
 * 1本壊れていても一覧は出せるよう、例外にせず `error` に入れる
 */
export const getDrafts = async (): Promise<Draft[]> =>
    getDraftSlugs()
        .then(slugs => Promise.all(slugs.map(read)))
        .then(drafts =>
            drafts.sort((a, b) => b.mtime.getTime() - a.mtime.getTime()),
        )

/**
 * 無ければ null
 */
export const getDraft = async (slug: string): Promise<Draft | null> =>
    read(slug).catch(e => {
        if (e?.code === 'ENOENT') {
            return null
        }
        throw e
    })
