import { useMemo } from 'react';
import useContentStore from '#store/content';
import { allProjects } from './projects';
import { describeProject } from './sites';

// The projects with their title, address and what can be opened from here. One that is down comes last.
const useProjects = () => {
    const projects = useContentStore((s) => s.projects);
    return useMemo(() => allProjects(projects).map(describeProject).sort((a, b) => a.down - b.down), [projects]);
};

export default useProjects;
