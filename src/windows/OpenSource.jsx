import { ArrowUpRight, ChevronLeft, GitMerge } from 'lucide-react';
import useWindowStore from '#store/window';
import { contributions, linkOf, profile } from '#owner';

const day = new Intl.DateTimeFormat(profile.locale, { day: 'numeric', month: 'long', year: 'numeric' });

const OpenSource = () => {
    const param = useWindowStore((s) => s.windows.opensource?.param);
    const setParam = useWindowStore((s) => s.setParam);
    const picked = contributions.find(({ id }) => id === param);
    const shown = picked ?? contributions[0];

    return (
        <div className="split inbox" data-open={!!picked}>
            <nav className="inbox-list" aria-label="Merged pull requests">
                {contributions.map((item) => (
                    <button key={item.id} type="button" aria-current={item === shown || undefined} onClick={() => setParam('opensource', item.id)}>
                        <span>{item.repo}</span>
                        <strong>{item.title}</strong>
                        <small>{item.kind}</small>
                    </button>
                ))}
            </nav>
            <article className="project" key={shown.id}>
                <button type="button" className="back" onClick={() => setParam('opensource', null)}><ChevronLeft aria-hidden="true" />All pull requests</button>
                <p className="merged"><GitMerge aria-hidden="true" />Merged into {shown.repo} on {day.format(new Date(shown.date))}</p>
                <h3>{shown.title}</h3>
                <p className="lede">{shown.why}</p>
                {shown.diff && (
                    <>
                        <h4>What people saw</h4>
                        <dl className="before-after">
                            <div><dt>Before</dt><dd>{shown.before}</dd></div>
                            <div><dt>After</dt><dd>{shown.after}</dd></div>
                        </dl>
                        <h4>The change</h4>
                        <figure className="diff">
                            <figcaption>{shown.file}</figcaption>
                            <pre>{shown.diff.map(([sign, line], i) => <span key={i} data-sign={sign}>{sign} {line}{'\n'}</span>)}</pre>
                        </figure>
                    </>
                )}
                <p className="muted">{shown.added} {shown.added === 1 ? 'line' : 'lines'} added, {shown.removed} removed</p>
                <div className="actions">
                    <a className="button button-main" href={linkOf(shown)} target="_blank" rel="noopener noreferrer">Read it on GitHub<ArrowUpRight aria-hidden="true" /></a>
                </div>
            </article>
        </div>
    );
};

export default OpenSource;
