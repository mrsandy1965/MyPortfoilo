import { useEffect, useState } from 'react';
import SystemPicker from './SystemPicker';
import { contributions } from '#data/contributions';
import { education, experience } from '#data/profile';
import { loadGithub } from '#lib/github';
import { slugify } from '#lib/text';
import useWindowStore from '#store/window';

// The proof, in one row. Each fact opens the place it comes from.
const Facts = () => {
    const openWindow = useWindowStore((s) => s.openWindow);
    const [merged, setMerged] = useState(contributions.length); // until GitHub gives today's number
    const [job, degree] = [experience[0], education[0]];

    useEffect(() => {
        let wanted = true;
        loadGithub().then((facts) => { if (wanted && facts.merged) setMerged(facts.merged); }).catch(() => {});
        return () => { wanted = false; };
    }, []);

    return (
        <div className="facts">
            <button type="button" className="fact" onClick={() => openWindow('about', slugify(job.title))}>
                <small>Now</small><strong>{job.place.split(',')[0]}</strong><span>{job.title}</span>
            </button>
            <button type="button" className="fact" onClick={() => openWindow('about', slugify(degree.title))}>
                <small>Studying</small><strong>AI and ML engineering</strong><span>Newton School of Technology</span>
            </button>
            <button type="button" className="fact" onClick={() => openWindow('opensource', null)}>
                <small>Open source</small><strong>{merged} merged pull requests</strong><span>Mongoose and Axios among them</span>
            </button>
            <div className="fact fact-system">
                <small>See this site as</small><SystemPicker />
            </div>
        </div>
    );
};

export default Facts;
