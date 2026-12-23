import useStart from '#lib/useStart';

// Where each system keeps its bars, as a small picture.
const LAYOUT = {
    macos: <><rect width="60" height="4" opacity="0.9" /><rect x="15" y="31" width="30" height="6" rx="2.5" opacity="0.9" /></>,
    windows: <><rect y="34" width="60" height="6" opacity="0.9" /><rect x="22" y="13" width="16" height="17" rx="2" opacity="0.5" /></>,
    linux: <><rect width="60" height="4" opacity="0.9" /><rect y="4" width="8" height="36" opacity="0.6" /></>,
    ios: <><rect x="21" y="30" width="18" height="6" rx="2.5" opacity="0.9" />{[0, 1, 2].map((i) => <rect key={i} x={21 + i * 7} y="8" width="4" height="4" rx="1.3" />)}</>,
    android: <><rect x="21" y="31" width="18" height="4" rx="2" opacity="0.9" />{[0, 1, 2].map((i) => <circle key={i} cx={23 + i * 7} cy="24" r="2" />)}</>,
};

const SystemPicker = () => {
    const { system, systems, start } = useStart();
    return (
        <div className="systems" role="group" aria-label="System">
            {systems.map(({ id, title }) => (
                <button key={id} type="button" aria-pressed={id === system.id} onClick={() => start(id)}>
                    <svg viewBox="0 0 60 40" data-system={id} fill="#fff" aria-hidden="true">{LAYOUT[id]}</svg>
                    {title}
                </button>
            ))}
        </div>
    );
};

export default SystemPicker;
