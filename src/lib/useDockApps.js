import useContentStore from '#store/content';
import { apps } from '#constants';

// Apps with nothing in them stay out of sight until there is content.
const useDockApps = () => {
    const photos = useContentStore((s) => s.gallery.length);
    return apps.filter(({ id, dock }) => dock !== false && (id !== 'photos' || photos > 0));
};

export default useDockApps;
