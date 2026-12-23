import { useMemo } from 'react';
import useContentStore from '#store/content';
import { experience } from '#data/profile';
import { buildStations } from './stations';

const useStations = () => {
    const projects = useContentStore((s) => s.projects);
    return useMemo(() => buildStations(projects, experience), [projects]);
};

export default useStations;
