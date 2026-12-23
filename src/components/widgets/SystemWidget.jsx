import SystemPicker from '#components/SystemPicker';
import { detected, SYSTEMS } from '#lib/systems';
import useSystem from '#lib/useSystem';

const SystemWidget = () => {
    const system = useSystem();
    const own = detected(system.phone);
    return (
        <section className="widget widget-system" aria-label="System">
            <strong>This looks like {system.title}</strong>
            <p>{own === system.id ? 'That is what you use. See it on another system:' : `You use ${SYSTEMS[own].title}. Switch back any time:`}</p>
            <SystemPicker />
        </section>
    );
};

export default SystemWidget;
