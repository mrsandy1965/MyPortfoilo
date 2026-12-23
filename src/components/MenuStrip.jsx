import { useCallback, useRef, useState } from 'react';
import Mark from './Mark';
import Menu from './Menu';
import useDismiss from '#lib/useDismiss';

// A row of menus: the menu bar on macOS, and the one inside each window on Windows.
const MenuStrip = ({ menus, label }) => {
    const ref = useRef(null);
    const [open, setOpen] = useState(null);
    const close = useCallback(() => setOpen(null), []);
    useDismiss(ref, open, close);

    const toSide = (by) => {
        const at = menus.findIndex(({ id }) => id === open);
        setOpen(menus[(at + by + menus.length) % menus.length].id);
    };
    const finish = () => { const id = open; close(); ref.current?.querySelector(`[data-menu="${id}"]`)?.focus(); };

    return (
        <nav className="menustrip" aria-label={label} ref={ref}>
            {menus.map(({ id, title, strong, items }) => (
                <div key={id} className="menustrip-item">
                    <button type="button" data-menu={id} data-strong={strong} aria-haspopup="menu" aria-expanded={open === id}
                        aria-label={id === 'system' ? title : undefined}
                        onClick={() => setOpen(open === id ? null : id)}
                        onPointerEnter={() => { if (open) setOpen(id); }}>
                        {id === 'system' ? <Mark /> : title}
                    </button>
                    {open === id && <Menu label={title} items={items} onClose={finish} onSide={toSide} />}
                </div>
            ))}
        </nav>
    );
};

export default MenuStrip;
