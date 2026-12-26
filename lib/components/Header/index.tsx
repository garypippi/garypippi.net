import { format } from 'date-fns'
import { Post } from '@lib/getPost'
import styles from './styles.module.css'

type Props = Pick<Post['attr'], 'title' | 'tags'> & {
    /** ドラフトは公開時に日付が入るので無い */
    date?: Post['attr']['date']
}

export const Header = ({ title, date, tags }: Props) => {
    return (
        <div className={styles.container}>
            <h1 className={styles.title}>{title}</h1>
            <span className={styles['attr-date']}>
                {date ? format(new Date(date), 'yyyy/MM/dd HH:mm') : 'DRAFT'}
            </span>
            {tags.map((tag, i) => (
                <a key={i} href={`/tags/${tag}`} className={styles['attr-tag']}>
                    {`#${tag}`}
                </a>
            ))}
        </div>
    )
}
