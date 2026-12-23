import usePrefs from '#store/prefs';
import useUi from '#store/ui';
import { systemsFor } from './systems';
import { useReducedMotion } from './useMedia';
import useSystem from './useSystem';

// Changes the system. It starts up like a computer does, or at once for visitors who asked for less motion.
const useStart = () => {
    const system = useSystem();
    const still = useReducedMotion();
    const setSystem = usePrefs((s) => s.setSystem);
    const startSystem = useUi((s) => s.startSystem);
    const start = (id) => {
        if (id === system.id) return;
        if (still) setSystem(id, system.phone);
        else startSystem(id);
    };
    return { system, systems: systemsFor(system.phone), start };
};

export default useStart;
