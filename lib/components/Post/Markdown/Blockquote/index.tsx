import { Blockquote as MdastBlockquote } from 'mdast'
import { Post } from '../..'
import styles from './styles.module.css'

type Props = {
    node: MdastBlockquote
}

export const Blockquote = ({ node }: Props) => {
    const alert = node.data?.alert

    return (
        <blockquote
            className={
                alert ? `${styles.alert} ${styles[alert]}` : styles.blockquote
            }
        >
            {alert && <div className={styles.label}>{alert.toUpperCase()}</div>}
            {node.children.map((node, key) => (
                <Post key={key} node={node} />
            ))}
        </blockquote>
    )
}
