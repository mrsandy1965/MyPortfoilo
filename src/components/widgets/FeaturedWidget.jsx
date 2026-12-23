import { useState } from 'react';
import { sized } from '#lib/image';
import { featuredOf } from '#lib/sites';
import { techOf } from '#lib/stack';
import useWindowStore from '#store/window';

const FeaturedWidget = ({ projects }) => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [failed, setFailed] = useState(null);
    const item = featuredOf(projects);
    if (!item) return null;
    return (
        <button type="button" className="widget widget-featured" onClick={() => openWindow('projects', item.slug)}>
            {item.image && failed !== item.image && <img src={sized(item.image, 'c_fill,g_north,w_400,h_360')} alt="" onError={() => setFailed(item.image)} />}
            <span>
                <small>Today’s project</small>
                <strong>{item.title}</strong>
                <span>{item.subtitle || techOf(item.project).slice(0, 4).join(', ')}</span>
            </span>
        </button>
    );
};

export default FeaturedWidget;
