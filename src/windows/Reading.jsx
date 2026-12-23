import useContentStore from '#store/content';
import { sized } from '#lib/image';
import { hostOf, safeHref } from '#lib/text';

const Reading = () => {
    const posts = useContentStore((s) => s.blogPosts);
    if (!posts.length) return <p className="empty">Nothing on the list yet.</p>;
    return (
        <ul className="reading">
            {posts.map(({ id, title, link, image, tags }) => (
                <li key={id}>
                    <a href={safeHref(link)} target="_blank" rel="noopener noreferrer">
                        {image && <img src={sized(image, 'c_fill,w_160,h_160')} alt="" width="80" height="80" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} />}
                        <span>
                            <strong>{title}</strong>
                            <span className="muted">{hostOf(link)}{tags?.length ? `, about ${tags.join(', ').toLowerCase()}` : ''}</span>
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
};

export default Reading;
