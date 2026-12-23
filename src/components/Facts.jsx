import { useEffect, useState } from 'react';
import SystemPicker from './SystemPicker';
import { contributions, facts } from '#owner';
import { loadGithub } from '#lib/github';
import useWindowStore from '#store/window';

// The proof, in one row. Each fact opens the place it comes from.
const Facts = () => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [merged, setMerged] = useState(contributions.length); // until GitHub gives today's number

    useEffect(() => {
        let wanted = true;
        loadGithub().then((facts) => { if (wanted && facts.merged) setMerged(facts.merged); }).catch(() => {});
        return () => { wanted = false; };
    }, []);

    return (
        <div className="facts">
            {facts.map(({ label, title, text, open }) => (
                <button key={label} type="button" className="fact" onClick={() => openWindow(open[0], open[1] ?? null)}>
                    <small>{label}</small><strong>{title.replace('{merged}', merged)}</strong><span>{text.replace('{merged}', merged)}</span>
                </button>
            ))}
            <div className="fact fact-system">
                <small>See this site as</small><SystemPicker />
            </div>
        </div>
    );
};

export default Facts;
