import { useEffect, useState } from 'react';
import { ago, loadGithub } from '#lib/github';
import { safeHref } from '#lib/text';
import useWindowStore from '#store/window';

// Leaves its place empty when GitHub cannot be reached, so the desktop never shows an error.
const GithubWidget = () => {
    const [facts, setFacts] = useState(null);
    const openWindow = useWindowStore((s) => s.openWindow);

    useEffect(() => {
        let wanted = true;
        loadGithub().then((loaded) => { if (wanted) setFacts(loaded); }).catch(() => {});
        return () => { wanted = false; };
    }, []);

    if (!facts) return null;
    return (
        <section className="widget widget-github" aria-label="GitHub">
            <button type="button" className="widget-main" onClick={() => openWindow('opensource')}>
                <strong className="widget-number">{facts.merged}</strong>
                <span>pull requests merged into other people’s repositories</span>
            </button>
            <ul aria-label="Latest work">
                {facts.repos.map(({ name, pushed, url }) => (
                    <li key={name}><a href={safeHref(url)} target="_blank" rel="noopener noreferrer">{name}</a><span>{ago(pushed)}</span></li>
                ))}
            </ul>
        </section>
    );
};

export default GithubWidget;
