import { Blockquote, Nodes } from 'mdast'

export type AlertType = 'note' | 'tip' | 'important' | 'warning' | 'caution'

declare module 'mdast' {
    interface BlockquoteData {
        alert?: AlertType
    }
}

/**
 * マーカーは1行に単独で書かれたときだけ認める
 */
const MARKER = /^\[!(note|tip|important|warning|caution)\][ \t]*(\r?\n|$)/i

const markAlert = (node: Blockquote) => {
    const [paragraph, ...blocks] = node.children
    if (paragraph?.type !== 'paragraph') {
        return
    }
    const [text, ...inlines] = paragraph.children
    const match = text?.type === 'text' ? MARKER.exec(text.value) : null
    if (text?.type !== 'text' || !match) {
        return
    }

    const [marker, type, newline] = match
    // 改行なしで後ろに何か続くなら、マーカーは行に単独ではない
    if (!newline && inlines.length > 0) {
        return
    }

    const value = text.value.slice(marker.length)
    const rest = value ? [{ ...text, value }, ...inlines] : inlines
    // 本文が空なら普通の引用として残す
    if (rest.length === 0 && blocks.length === 0) {
        return
    }

    node.data = {
        ...node.data,
        alert: type.toLowerCase() as AlertType,
    }
    node.children =
        rest.length > 0 ? [{ ...paragraph, children: rest }, ...blocks] : blocks
}

/**
 * `> [!NOTE]` で始まる引用に種別を付け、本文からマーカーを取り除く。
 * ノードの型は blockquote のまま変えない
 */
export const markAlerts = (node: Nodes) => {
    if (node.type === 'blockquote') {
        markAlert(node)
    }
    if ('children' in node) {
        node.children.forEach(markAlerts)
    }
}
