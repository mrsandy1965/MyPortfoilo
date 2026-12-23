import { history } from '#owner';
import { safeHref, slugify } from '#lib/text';

const Entry = ({ title, place, dates, note, link, picked }) => (
    <li id={`about-${slugify(title)}`} data-picked={picked || undefined}>
        <p className="entry-dates">{dates}</p>
        <div>
            <h5>{title}</h5>
            <p className="entry-place">{place}</p>
            {note?.length === 1 && <p>{note[0]}</p>}
            {note?.length > 1 && <ul>{note.map((text) => <li key={text}>{text}</li>)}</ul>}
            {link && <a className="link" href={safeHref(link.href)} target="_blank" rel="noopener noreferrer">{link.text}</a>}
        </div>
    </li>
);

// Experience, education and the rest, with one entry marked when a link asked for it.
const History = ({ param }) => history.filter(({ entries }) => entries.length).map(({ id, title, entries }) => (
    <section key={id}>
        <h4>{title}</h4>
        <ol className="entries">{entries.map((entry) => <Entry key={entry.title + entry.dates} {...entry} picked={slugify(entry.title) === param} />)}</ol>
    </section>
));

export default History;
