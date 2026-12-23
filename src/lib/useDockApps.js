import { useMemo } from 'react';
import useContentStore from '#store/content';
import { apps } from '#constants';

// Every app a visitor can open. Apps with nothing in them stay out of sight until there is content.
export const useAllApps = () => {
    const photos = useContentStore((s) => s.gallery.length);
    const posts = useContentStore((s) => s.blogPosts.length);
    return useMemo(
        () => apps.filter(({ id, hidden }) => !hidden && (id !== 'photos' || photos > 0) && (id !== 'reading' || posts > 0)),
        [photos, posts],
    );
};

const useDockApps = () => useAllApps().filter(({ dock }) => dock !== false);

export default useDockApps;
