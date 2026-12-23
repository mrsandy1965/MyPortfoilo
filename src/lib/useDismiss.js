import { useEffect } from 'react';

// Closes a panel when the visitor presses Escape or clicks outside it. `except` is the button that opens it.
const useDismiss = (ref, open, close, except) => {
    useEffect(() => {
        if (!open) return;
        const dismiss = (e) => {
            if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target) && !(except && e.target.closest(except))) close();
        };
        document.addEventListener('pointerdown', dismiss);
        document.addEventListener('keydown', dismiss);
        return () => {
            document.removeEventListener('pointerdown', dismiss);
            document.removeEventListener('keydown', dismiss);
        };
    }, [ref, open, close, except]);
};

export default useDismiss;
