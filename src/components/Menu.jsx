import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';

const apple = /Mac|iPhone|iPad/.test(navigator.platform);
const KEYS = apple ? { mod: '⌘', alt: '⌥' } : { mod: 'Ctrl ', alt: 'Alt ' };
const keysText = (keys) => keys.split(' ').map((key) => KEYS[key] ?? key).join('');

// An open menu. The arrow keys move through it, left and right are passed on to the menu bar.
const Menu = ({ label, items, style, onClose, onSide }) => {
    const ref = useRef(null);

    useEffect(() => { (ref.current.querySelector('button:not(:disabled)') ?? ref.current).focus(); }, []);

    const onKeyDown = (e) => {
        const buttons = [...ref.current.querySelectorAll('button:not(:disabled)')];
        const at = buttons.indexOf(document.activeElement);
        const to = { ArrowDown: at + 1, ArrowUp: at - 1 + buttons.length, Home: 0, End: buttons.length - 1 }[e.key];
        if (to !== undefined && buttons.length) buttons[to % buttons.length]?.focus();
        else if (e.key === 'Escape' || e.key === 'Tab') onClose();
        else if (e.key === 'ArrowLeft') onSide?.(-1);
        else if (e.key === 'ArrowRight') onSide?.(1);
        else return;
        if (e.key !== 'Tab') e.preventDefault();
        e.stopPropagation();
    };

    return (
        <div className="menu" role="menu" tabIndex={-1} aria-label={label} ref={ref} style={style} onKeyDown={onKeyDown}>
            {items.map((item, i) => (item === null ? <hr key={i} /> : (
                <button key={item.label} type="button" tabIndex={-1} disabled={item.disabled}
                    role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={item.checked}
                    onPointerEnter={(e) => e.currentTarget.focus()} onClick={() => { onClose(); item.run(); }}>
                    <span className="menu-check">{item.checked && <Check aria-hidden="true" />}</span>
                    {item.label}
                    {item.keys && <kbd>{keysText(item.keys)}</kbd>}
                </button>
            )))}
        </div>
    );
};

export default Menu;
