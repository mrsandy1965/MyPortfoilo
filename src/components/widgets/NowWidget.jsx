import useWindowStore from '#store/window';
import { education, experience } from '#data/profile';
import { slugify } from '#lib/text';

// What Sandesh does at the moment: the first job and the first degree on the résumé.
const NowWidget = () => {
    const openWindow = useWindowStore((s) => s.openWindow);
    return (
        <section className="widget widget-now" aria-label="Now">
            {[experience[0], education[0]].map(({ title, place, dates }) => (
                <button key={title} type="button" onClick={() => openWindow('about', slugify(title))}>
                    <strong>{title}</strong>
                    <span>{place}</span>
                    <small>{dates}</small>
                </button>
            ))}
        </section>
    );
};

export default NowWidget;
