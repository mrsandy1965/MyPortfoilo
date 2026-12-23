import usePrefs from '#store/prefs';
import { resolveSystem, SYSTEMS } from './systems';
import { PHONE, useIsPhone } from './useMedia';

// The system on screen right now: { id, title, phone, … }.
const useSystem = () => {
    const phone = useIsPhone();
    const choice = usePrefs((s) => (phone ? s.phoneSystem : s.desktopSystem));
    const id = resolveSystem(choice, phone);
    return { id, ...SYSTEMS[id] };
};

export const systemNow = () => {
    const phone = window.matchMedia(PHONE).matches;
    const { phoneSystem, desktopSystem } = usePrefs.getState();
    return SYSTEMS[resolveSystem(phone ? phoneSystem : desktopSystem, phone)];
};

export default useSystem;
