import { useState } from 'react';
import { X } from 'lucide-react';
import { Field } from './Field';
import useContentStore from '#store/content';

const Skills = ({ work, busy }) => {
    const { techStack, save, remove } = useContentStore();
    const [category, setCategory] = useState('');
    const [item, setItem] = useState('');
    const add = async (e) => {
        e.preventDefault();
        if (await work(() => save('tech-stack', null, { category, item }), `Added ${item}`)) setItem('');
    };
    return (
        <>
            <h3>Skills</h3>
            <form className="admin-form admin-row" onSubmit={add}>
                <Field label="Group" required value={category} onChange={setCategory} list="skill-groups" hint="A new name makes a new group" />
                <datalist id="skill-groups">{techStack.map((group) => <option key={group.category} value={group.category} />)}</datalist>
                <Field label="Skill" required value={item} onChange={setItem} />
                <button type="submit" className="button button-main" disabled={busy}>Add</button>
            </form>
            {techStack.map((group) => (
                <section key={group.category}>
                    <h4>{group.category}</h4>
                    <p className="admin-tags">
                        {group.items.map((name) => (
                            <span key={name} className="skill">{name}
                                <button type="button" disabled={busy} onClick={() => work(() => remove('tech-stack/item', { category: group.category, item: name }), `Removed ${name}`)} aria-label={`Remove ${name}`}><X /></button>
                            </span>
                        ))}
                    </p>
                </section>
            ))}
        </>
    );
};

export default Skills;
