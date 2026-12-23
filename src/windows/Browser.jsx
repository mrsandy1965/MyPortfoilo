import { useState } from 'react';
import { ArrowUpRight, House, Lock, RotateCw } from 'lucide-react';
import Picture from '#components/Picture';
import useProjects from '#lib/useProjects';
import { useCommand } from '#store/ui';
import useWindowStore from '#store/window';

// Opens the live projects inside the desktop. Each site was checked to allow it (see lib/sites.js).
const Site = ({ item }) => {
    const [loaded, setLoaded] = useState(false);
    return (
        <div className="site">
            {!loaded && <p className="site-wait">Opening {item.host}. The first visit can take a few seconds.</p>}
            <iframe src={item.live} title={`${item.title}, live site`} onLoad={() => setLoaded(true)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />
        </div>
    );
};

const Browser = () => {
    const sites = useProjects().filter(({ live }) => live);
    const param = useWindowStore((s) => s.windows.browser?.param);
    const setParam = useWindowStore((s) => s.setParam);
    const [round, setRound] = useState(0);
    const item = sites.find(({ slug, framed }) => framed && slug === param);
    const home = () => setParam('browser', null);
    const reload = () => setRound(round + 1);
    useCommand('browser', { home, reload });

    return (
        <div className="browser">
            <div className="browser-bar">
                <button type="button" className="plain" onClick={home} aria-label="Start page"><House /></button>
                <p className="address-bar">{item ? <><Lock aria-hidden="true" />{item.host}</> : 'Pick a project to open it here'}</p>
                <button type="button" className="plain" disabled={!item} onClick={reload} aria-label="Reload"><RotateCw /></button>
                {item && <a className="button" href={item.live} target="_blank" rel="noopener noreferrer">New tab<ArrowUpRight aria-hidden="true" /></a>}
            </div>
            {item ? (
                <>
                    {item.note && <p className="site-note">{item.note}</p>}
                    <Site key={`${item.slug}-${round}`} item={item} />
                </>
            ) : (
                <div className="page page-wide">
                    <h3>Live projects</h3>
                    <p className="lede">These are the real sites. Click around in them.</p>
                    <ul className="cards">
                        {sites.map(({ slug, title, host, image, framed, live }) => (
                            <li key={slug}>
                                <button type="button" onClick={() => (framed ? setParam('browser', slug) : window.open(live, '_blank', 'noopener,noreferrer'))}>
                                    <Picture key={image} src={image} title={title} />
                                    <strong>{title}</strong>
                                    <span className="card-tech">{framed ? host : `${host}, in a new tab`}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default Browser;
