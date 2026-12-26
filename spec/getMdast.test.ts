import { getMdast } from '@lib/getMdast'

const types = (body: string) => getMdast(body).children.map(node => node.type)

describe('getMdast', () => {
    it('本文をブロック単位の mdast にする', () => {
        expect(types('# 見出し\n\n段落\n\n```js\n1\n```\n')).toEqual([
            'heading',
            'paragraph',
            'code',
        ])
    })

    it('GFM のテーブルを有効にしている', () => {
        const root = getMdast('| a | b |\n| - | - |\n| 1 | 2 |\n')

        expect(root.children[0].type).toBe('table')
    })

    it('テーブルの align を保持する', () => {
        const [table] = getMdast('| a | b |\n| :- | -: |\n| 1 | 2 |\n').children

        expect(table.type === 'table' && table.align).toEqual(['left', 'right'])
    })

    // テーブル以外の GFM は意図的に入れていない。
    // 有効化するとこのテストが落ちるので、そのときは記法の対応も一緒に考えること
    it('取り消し線は GFM として解釈しない', () => {
        const root = getMdast('~~消し~~\n')
        const [paragraph] = root.children

        expect(paragraph.type === 'paragraph' && paragraph.children).toEqual([
            { type: 'text', value: '~~消し~~', position: expect.anything() },
        ])
    })

    it('autolink literal を解釈しない', () => {
        const root = getMdast('https://example.com\n')
        const [paragraph] = root.children
        const kinds =
            paragraph.type === 'paragraph'
                ? paragraph.children.map(child => child.type)
                : []

        expect(kinds).toEqual(['text'])
    })

    describe('アラート', () => {
        const alertOf = (body: string) => {
            const [node] = getMdast(body).children
            return node.type === 'blockquote' ? node.data?.alert : undefined
        }

        it.each(['note', 'tip', 'important', 'warning', 'caution'])(
            '%s に種別を付ける',
            type => {
                expect(alertOf(`> [!${type.toUpperCase()}]\n> 本文`)).toBe(type)
            },
        )

        it('小文字でも、> の後の空白がなくても認める', () => {
            expect(alertOf('>[!note]\n>本文')).toBe('note')
        })

        it('マーカーの次がテキスト以外でも認める', () => {
            expect(alertOf('> [!NOTE]\n> `code`')).toBe('note')
        })

        it('マーカーだけの段落は取り除く', () => {
            const [node] = getMdast('> [!NOTE]\n>\n> - a').children

            expect(
                node.type === 'blockquote' && node.children.map(c => c.type),
            ).toEqual(['list'])
        })

        it.each([
            ['普通の引用', '> 引用'],
            ['知らない種別', '> [!FOO]\n> 本文'],
            ['同じ行に続きがある', '> [!NOTE] タイトル\n> 本文'],
            ['同じ行にコードが続く', '> [!NOTE]`code`'],
            ['本文がない', '> [!NOTE]'],
        ])('%s なら種別を付けない', (_name, body) => {
            expect(alertOf(body)).toBeUndefined()
        })
    })
})
