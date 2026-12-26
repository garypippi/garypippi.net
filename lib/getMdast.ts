import { fromMarkdown } from 'mdast-util-from-markdown'
import { gfmTable } from 'micromark-extension-gfm-table'
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table'
import { markAlerts } from './markAlerts'

/**
 * Get Mdast object from Markdown body
 */
export const getMdast = (body: string) => {
    const root = fromMarkdown(body, {
        extensions: [gfmTable()],
        mdastExtensions: [gfmTableFromMarkdown()],
    })
    markAlerts(root)
    return root
}
