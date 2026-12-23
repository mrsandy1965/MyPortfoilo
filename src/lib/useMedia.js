import { useSyncExternalStore } from 'react';

const useMedia = (query) => useSyncExternalStore(
    (notify) => {
        const media = window.matchMedia(query);
        media.addEventListener('change', notify);
        return () => media.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
);

export const PHONE = '(max-width: 767px), (max-height: 480px) and (pointer: coarse)';
export const useIsPhone = () => useMedia(PHONE);
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
export const useIsDark = (theme) => {
    const system = useMedia('(prefers-color-scheme: dark)');
    return theme === 'dark' || (theme === 'system' && system);
};
export default useMedia;
