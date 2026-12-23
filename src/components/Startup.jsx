import { useEffect } from 'react';
import Mark from './Mark';
import { SYSTEMS } from '#lib/systems';
import usePrefs from '#store/prefs';
import useUi from '#store/ui';

const SWAP = 520; // the new system is put in place behind the screen
const DONE = 1150;

const Startup = ({ id }) => {
    const setSystem = usePrefs((s) => s.setSystem);
    const startSystem = useUi((s) => s.startSystem);
    useEffect(() => {
        const swap = setTimeout(() => setSystem(id, SYSTEMS[id].phone), SWAP);
        const done = setTimeout(() => startSystem(null), DONE);
        return () => { clearTimeout(swap); clearTimeout(done); };
    }, [id, setSystem, startSystem]);
    return (
        <div className="startup" role="status">
            <Mark />
            <i aria-hidden="true" />
            <p>{SYSTEMS[id].title}</p>
        </div>
    );
};

export default Startup;
