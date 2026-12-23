import { useState } from 'react';
import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { Field, PictureField } from './Field';
import { valuesOf } from './kinds';
import { sized } from '#lib/image';
import useContentStore from '#store/content';

const Editor = ({ kind, item, work, busy, onDone }) => {
    const save = useContentStore((s) => s.save);
    const [values, setValues] = useState(() => valuesOf(kind, item));
    const [file, setFile] = useState(null);
    const set = (name) => (value) => setValues((now) => ({ ...now, [name]: value }));
    const submit = async (e) => {
        e.preventDefault();
        const kept = Object.fromEntries((kind.keep ?? []).map((name) => [name, item?.[name]]));
        if (await work(() => save(kind.path, item?.id, { ...kept, ...values }, kind.picture, file), item ? 'Saved' : `Added ${kind.nameOf(values)}`)) onDone();
    };
    return (
        <form className="admin-form" onSubmit={submit}>
            <button type="button" className="back" onClick={onDone}><ChevronLeft aria-hidden="true" />{kind.title}</button>
            <h3>{item ? kind.nameOf(item) : `New ${kind.one}`}</h3>
            {kind.fields.map(({ name, read: _, ...field }) => <Field key={name} {...field} value={values[name]} onChange={set(name)} />)}
            {kind.picture && <PictureField value={values[kind.picture]} file={file} required={kind.needsPicture} onValue={set(kind.picture)} onFile={setFile} />}
            <div className="actions">
                <button type="submit" className="button button-main" disabled={busy}>{busy ? 'Saving' : 'Save'}</button>
                <button type="button" className="button" onClick={onDone}>Cancel</button>
            </div>
        </form>
    );
};

// One kind of content: its list, and a form to add or change an item.
const Collection = ({ kind, work, busy, note }) => {
    const items = useContentStore((s) => s[kind.list]);
    const remove = useContentStore((s) => s.remove);
    const [open, setOpen] = useState(null); // an item, 'new', or null for the list
    if (open) return <Editor kind={kind} item={open === 'new' ? null : open} work={work} busy={busy} onDone={() => setOpen(null)} />;

    return (
        <>
            <div className="admin-head">
                <h3>{kind.title}</h3>
                <button type="button" className="button button-main" onClick={() => setOpen('new')}><Plus aria-hidden="true" />New {kind.one}</button>
            </div>
            {!items.length && <p className="empty">Nothing here yet. What you add shows on the site at once.</p>}
            <ul className="admin-list">
                {items.map((item) => {
                    const name = kind.nameOf(item);
                    return (
                        <li key={item.id}>
                            {kind.picture && <span className="admin-thumb">{item[kind.picture] && <img src={sized(item[kind.picture], 'c_fill,w_160,h_100')} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />}</span>}
                            <p><strong>{name}</strong><span>{kind.about(item)}</span></p>
                            <button type="button" className="plain" onClick={() => setOpen(item)} aria-label={`Edit ${name}`}><Pencil /></button>
                            <button type="button" className="plain" disabled={busy} aria-label={`Delete ${name}`}
                                onClick={() => { if (window.confirm(`Delete “${name}”? This cannot be undone.`)) work(() => remove(`${kind.path}/${item.id}`), `Deleted ${name}`); }}><Trash2 /></button>
                        </li>
                    );
                })}
            </ul>
            {note && <p className="hint">{note}</p>}
        </>
    );
};

export default Collection;
